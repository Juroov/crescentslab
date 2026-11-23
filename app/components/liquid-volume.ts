import * as THREE from "three";
import type { Perfume } from "../perfumes";

const radius = .771;
const floor = .407;
const fillHeight = .885;
const maximumSlope = .43;

// The opaque refraction pass and the liquid volume share the same light field.
export const studioBackplate = `
  vec3 studioLight(vec2 point, vec3 tint) {
    float glow = exp(-length(point * vec2(1.25, .37)) * .77);
    float stripOffset = (point.x + 1.4) * 2.2;
    float strip = exp(-stripOffset * stripOffset);
    return vec3(.013, .017, .023) + glow * tint * .74 + strip * .08;
  }
`;

const freeSurface = `
  uniform vec2 slope;
  uniform vec2 ripple;
  uniform float bowl;
  float surfaceHeight(vec2 point) {
    vec2 unitPoint = point / ${radius};
    float r2 = dot(unitPoint, unitPoint);
    // Each dynamic term averages to zero across the circular cross section.
    float wave = dot(ripple, unitPoint) * (1.65 * r2 - .65);
    float meniscus = .021 * (exp(-21. * max(1. - r2, 0.)) - 1. / 21.);
    return ${fillHeight} + dot(slope, point) + wave + bowl * (r2 - .5) + meniscus;
  }
`;

type Mode = { value: number; velocity: number };

// Closed-form damped oscillation. Different modes represent long sloshes,
// the shorter returning wave at the wall, and the rotation-driven bowl.
function advance(mode: Mode, target: number, dt: number, frequency: number, damping: number) {
  const offset = mode.value - target;
  const decay = damping * frequency;
  const omega = frequency * Math.sqrt(1 - damping * damping);
  const coefficient = (mode.velocity + decay * offset) / omega;
  const cos = Math.cos(omega * dt);
  const sin = Math.sin(omega * dt);
  const fade = Math.exp(-decay * dt);
  const displacement = offset * cos + coefficient * sin;
  mode.value = target + fade * displacement;
  mode.velocity = fade * (omega * (coefficient * cos - offset * sin) - decay * displacement);
}

const mode = (): Mode => ({ value: 0, velocity: 0 });

function cavity() {
  const points = [[0, floor], [.59, floor], [.7, .437], [.756, .51], [radius, .548], [radius, fillHeight]];
  // Cluster the last few rings near the wall to resolve the capillary curve.
  for (const r of [.766, .757, .743, .72, .69, .64, .56, .45, .32, .16, 0]) points.push([r, fillHeight]);
  const geometry = new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 80);
  const position = geometry.getAttribute("position");
  const surface = new Float32Array(position.count);
  for (let i = 0; i < position.count; i++) surface[i] = Number(position.getY(i) > fillHeight - .001);
  geometry.setAttribute("surface", new THREE.BufferAttribute(surface, 1));
  return geometry;
}

function liquidOptics(perfume: Perfume) {
  if (perfume.tone === "amber") {
    const color = new THREE.Color(perfume.liquid);
    return {
      absorption: new THREE.Vector3(-Math.log(color.r) * .45, -Math.log(color.g) * .62, -Math.log(color.b) * .75),
      scatter: new THREE.Color("#d99947").multiplyScalar(.15),
    };
  }
  return {
    absorption: new THREE.Vector3(.135, .085, .105),
    scatter: new THREE.Color("#afbfca").multiplyScalar(.023),
  };
}

export function createLiquidVolume(initial: Perfume, studioTint: THREE.Color, cavityOffset: number) {
  const tone = liquidOptics(initial);
  let targetTone = tone;
  const material = new THREE.ShaderMaterial({
    uniforms: {
      slope: { value: new THREE.Vector2() },
      ripple: { value: new THREE.Vector2() },
      bowl: { value: 0 },
      localCamera: { value: new THREE.Vector3() },
      worldBasis: { value: new THREE.Matrix3() },
      absorption: { value: tone.absorption.clone() },
      scattering: { value: tone.scatter.clone() },
      tint: { value: studioTint },
    },
    vertexShader: `
      attribute float surface;
      varying vec3 localPoint;
      varying vec3 worldPoint;
      varying float waterline;
      ${freeSurface}
      void main() {
        localPoint = position;
        localPoint.y = mix(position.y, surfaceHeight(position.xz), surface);
        waterline = surface;
        worldPoint = (modelMatrix * vec4(localPoint, 1.)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(worldPoint, 1.);
      }
    `,
    fragmentShader: `
      uniform vec3 localCamera;
      uniform mat3 worldBasis;
      uniform vec3 absorption;
      uniform vec3 scattering;
      uniform vec3 tint;
      varying vec3 localPoint;
      varying vec3 worldPoint;
      varying float waterline;
      ${freeSurface}
      ${studioBackplate}

      // Distance until the ray meets a side, the floor, or the free surface.
      float liquidPath(vec3 entry, vec3 ray) {
        float a = max(dot(ray.xz, ray.xz), .0001);
        float b = dot(entry.xz, ray.xz);
        float c = dot(entry.xz, entry.xz) - ${radius * radius};
        float distanceToWall = (-b + sqrt(max(b * b - a * c, 0.))) / a;
        float distanceToFloor = ray.y < -.001 ? (${floor} - entry.y) / ray.y : 10.;
        float rise = ray.y - dot(slope, ray.xz);
        float distanceToTop = rise > .001 ? (surfaceHeight(entry.xz) - entry.y) / rise : 10.;
        return clamp(min(distanceToWall, min(distanceToFloor, distanceToTop)), 0., 1.9);
      }

      void main() {
        vec3 incoming = normalize(localPoint - localCamera);
        vec3 normal = normalize(cross(dFdx(localPoint), dFdy(localPoint)));
        if (dot(normal, incoming) > 0.) normal = -normal;
        // The wall is already inside the glass. The open surface bends light more.
        float top = smoothstep(.99, 1., waterline);
        float eta = mix(1.37 / 1.48, 1. / 1.37, top);
        vec3 ray = refract(incoming, normal, eta);
        float path = liquidPath(localPoint, ray);
        vec3 exitPoint = worldPoint + worldBasis * ray * path;
        vec3 worldRay = worldBasis * ray;
        vec2 backplate = exitPoint.xy + worldRay.xy * clamp((-3. - exitPoint.z) / min(worldRay.z, -.15), 0., 5.5);
        vec3 transmission = exp(-absorption * path);
        vec3 color = studioLight(backplate, tint) * transmission;
        color += scattering * (1. - exp(-path * 1.9));

        // Soft studio reflections concentrate at grazing angles and at the lip.
        vec3 reflected = worldBasis * reflect(incoming, normal);
        float cosView = clamp(-dot(incoming, normal), 0., 1.);
        float fresnel = .024 + .58 * pow(1. - cosView, 5.);
        vec2 keyOffset = reflected.xy - vec2(-.47, .32);
        vec2 rimOffset = reflected.xy - vec2(.55, .2);
        float key = exp(-dot(keyOffset * keyOffset, vec2(18., 2.8))) * smoothstep(-.18, .18, reflected.z);
        float rim = exp(-dot(rimOffset * rimOffset, vec2(70., 2.))) * smoothstep(-.2, .15, reflected.z);
        float surfaceEdge = smoothstep(.972, 1., length(localPoint.xz) / ${radius}) * smoothstep(.94, 1., waterline);
        color = color * (1. - fresnel) + fresnel * (vec3(.08) + .85 * key + vec3(.29, .44, .62) * rim);
        color += top * (.008 + .033 * key + .017 * rim);
        color += surfaceEdge * vec3(.102, .111, .122) * (.37 + .36 * key + .32 * rim);
        gl_FragColor = vec4(color, 1.);
      }
    `,
  });
  const mesh = new THREE.Mesh(cavity(), material);
  mesh.onBeforeRender = (renderer) => {
    // The outer glass refracts this pass. Drawing the liquid again in the
    // final pass would cover the shell's reflections with an opaque copy.
    material.colorWrite = material.depthWrite = renderer.getRenderTarget() !== null;
  };

  const crosswise = mode();
  const lengthwise = mode();
  const returnCrosswise = mode();
  const returnLengthwise = mode();
  const spinBowl = mode();
  const inverse = new THREE.Quaternion();
  const up = new THREE.Vector3();
  const targetSlope = new THREE.Vector2();
  const center = new THREE.Vector3();
  const lastCenter = new THREE.Vector3();
  const centerVelocity = new THREE.Vector3();
  const lastVelocity = new THREE.Vector3();
  const acceleration = new THREE.Vector3();
  const impulse = new THREE.Vector3();
  let lastYaw: number | undefined;
  let rotationSpeed = 0;

  return {
    mesh,
    setPerfume(perfume: Perfume) { targetTone = liquidOptics(perfume); },
    update(rotation: THREE.Quaternion, yaw: number, dt: number, still: boolean) {
      inverse.copy(rotation).invert();
      center.set(0, fillHeight + cavityOffset, 0).applyQuaternion(rotation);
      const reseed = still || lastYaw === undefined;
      const step = Math.max(dt, .008);
      if (reseed) {
        acceleration.set(0, 0, 0);
        lastVelocity.set(0, 0, 0);
      } else {
        // The cavity is below the model's pivot. A flick accelerates its
        // center sideways, so the free surface follows effective gravity.
        centerVelocity.subVectors(center, lastCenter).multiplyScalar(1 / step);
        impulse.subVectors(centerVelocity, lastVelocity).multiplyScalar(1 / step).clampLength(0, 90);
        acceleration.lerp(impulse, 1 - Math.exp(-18 * dt));
        lastVelocity.copy(centerVelocity);
      }
      lastCenter.copy(center);
      up.set(0, 1, 0).addScaledVector(acceleration, 1 / 360).applyQuaternion(inverse);
      targetSlope.set(-up.x / up.y, -up.z / up.y).clampLength(0, maximumSlope);
      if (reseed) {
        crosswise.value = targetSlope.x;
        lengthwise.value = targetSlope.y;
        for (const component of [crosswise, lengthwise, returnCrosswise, returnLengthwise, spinBowl]) {
          component.velocity = 0;
        }
        returnCrosswise.value = returnLengthwise.value = spinBowl.value = rotationSpeed = 0;
      } else {
        const speed = THREE.MathUtils.clamp((yaw - (lastYaw ?? yaw)) / step, -10, 10);
        rotationSpeed += (speed - rotationSpeed) * (1 - Math.exp(-13 * dt));
        advance(crosswise, targetSlope.x, dt, 14, .34);
        advance(lengthwise, targetSlope.y, dt, 14, .34);
        advance(returnCrosswise, (crosswise.value - targetSlope.x) * .073, dt, 23, .44);
        advance(returnLengthwise, (lengthwise.value - targetSlope.y) * .073, dt, 23, .44);
        advance(spinBowl, .042 * Math.min(rotationSpeed * rotationSpeed / 72, 1), dt, 19, .57);
      }
      lastYaw = yaw;
      material.uniforms.slope.value.set(crosswise.value, lengthwise.value).clampLength(0, maximumSlope);
      material.uniforms.ripple.value.set(returnCrosswise.value, returnLengthwise.value).clampLength(0, .022);
      material.uniforms.bowl.value = spinBowl.value;
      const blend = still ? 1 : 1 - Math.exp(-10 * dt);
      material.uniforms.absorption.value.lerp(targetTone.absorption, blend);
      material.uniforms.scattering.value.lerp(targetTone.scatter, blend);
    },
    setView(camera: THREE.Camera) {
      mesh.updateWorldMatrix(true, false);
      mesh.worldToLocal(material.uniforms.localCamera.value.copy(camera.position));
      material.uniforms.worldBasis.value.setFromMatrix4(mesh.matrixWorld);
    },
  };
}
