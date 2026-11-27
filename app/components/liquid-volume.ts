import * as THREE from "three";
import type { Perfume } from "../perfumes";
import { createLiquidSplash } from "./liquid-splash";

const radius = .771;
const floor = .407;
const wallFloor = .548;
const fillHeight = 2.07;
const wallTravel = .32;
const effectiveGravity = 238;

// The opaque refraction pass and the liquid volume share the same light field.
export const studioBackplate = `
  vec3 studioLight(vec2 point, vec3 tint) {
    float glow = exp(-length(point * vec2(1.25, .37)) * .77);
    float stripOffset = (point.x + 1.4) * 2.2;
    float strip = exp(-stripOffset * stripOffset);
    float bounceOffset = (point.y + 1.65 + .12 * point.x) * 2.4;
    float bounce = exp(-bounceOffset * bounceOffset);
    return vec3(.011) + glow * tint * .82 + strip * .088 + bounce * vec3(.18, .17, .15);
  }
`;

const freeSurface = `
  uniform vec2 slope;
  uniform vec2 ripple;
  uniform float bowl;
  uniform float rebound;
  uniform vec2 crestDirection;
  uniform float crest;
  float surfaceHeight(vec2 point) {
    vec2 unitPoint = point / ${radius};
    float r2 = dot(unitPoint, unitPoint);
    // Each dynamic term averages to zero across the circular cross section.
    float wave = dot(ripple, unitPoint) * (1.65 * r2 - .65);
    float ring = rebound * (6. * r2 * (r2 - 1.) + 1.);
    float meniscus = .016 * (exp(-23. * max(1. - r2, 0.)) - 1. / 23.);
    float wall = max(dot(unitPoint, crestDirection), 0.);
    float breakingWave = crest * (wall * wall * wall * wall - .0625);
    return ${fillHeight} + dot(slope, point) + wave + bowl * (r2 - .5) + ring + meniscus + breakingWave;
  }
  vec2 surfaceGradient(vec2 point) {
    vec2 unitPoint = point / ${radius};
    float r2 = dot(unitPoint, unitPoint);
    float radial = 3.3 * dot(ripple, unitPoint) + 2. * bowl + rebound * (24. * r2 - 12.);
    radial += .736 * exp(-23. * max(1. - r2, 0.));
    float wall = max(dot(unitPoint, crestDirection), 0.);
    vec2 breakingWave = 4. * crest * wall * wall * wall * crestDirection;
    return slope + (ripple * (1.65 * r2 - .65) + radial * unitPoint + breakingWave) / ${radius};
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
  const points = [[0, floor], [.59, floor], [.7, .437], [.756, .51], [radius, wallFloor]];
  for (let i = 1; i <= 16; i++) points.push([radius, wallFloor + (fillHeight - wallFloor) * i / 16]);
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
      absorption: new THREE.Vector3(-Math.log(color.r) * .41, -Math.log(color.g) * .52, -Math.log(color.b) * .62),
      scatter: new THREE.Color("#d99947").multiplyScalar(.105),
      opacity: .69,
      droplet: new THREE.Color("#aa7240"),
    };
  }
  return {
    absorption: new THREE.Vector3(.04, .053, .074),
    scatter: new THREE.Color("#eee6b8").multiplyScalar(.016),
    opacity: .36,
    droplet: new THREE.Color("#a1aeaa"),
  };
}

export function createLiquidVolume(initial: Perfume, studioTint: THREE.Color, cavityOffset: number,
  studio: THREE.CubeTexture, tubePoints: THREE.Vector3[]) {
  const tone = liquidOptics(initial);
  let targetTone = tone;
  const material = new THREE.ShaderMaterial({
    uniforms: {
      slope: { value: new THREE.Vector2() },
      ripple: { value: new THREE.Vector2() },
      bowl: { value: 0 },
      rebound: { value: 0 },
      crestDirection: { value: new THREE.Vector2(1, 0) },
      crest: { value: 0 },
      localCamera: { value: new THREE.Vector3() },
      worldBasis: { value: new THREE.Matrix3() },
      absorption: { value: tone.absorption.clone() },
      scattering: { value: tone.scatter.clone() },
      opacity: { value: tone.opacity },
      tint: { value: studioTint },
      studio: { value: studio },
      tubePoints: { value: tubePoints },
    },
    vertexShader: `
      attribute float surface;
      varying vec3 localPoint;
      varying vec3 worldPoint;
      varying float waterline;
      ${freeSurface}
      void main() {
        localPoint = position;
        float heightFraction = clamp((position.y - ${wallFloor}) / ${fillHeight - wallFloor}, 0., 1.);
        // Fit each ring to the inside of the rounded shoulder as the contact line moves.
        for (int i = 0; i < 3; i++) {
          localPoint.y = position.y + heightFraction * (surfaceHeight(localPoint.xz) - ${fillHeight});
          float shoulder = clamp((localPoint.y - 1.965) / .72, 0., 1.);
          localPoint.xz = position.xz * (.26 + (${radius} - .26) * sqrt(1. - shoulder * shoulder)) / ${radius};
        }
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
      uniform float opacity;
      uniform vec3 tint;
      uniform samplerCube studio;
      uniform vec3 tubePoints[7];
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
        float distance = clamp(min(distanceToWall, distanceToFloor), 0., 1.9);
        vec3 exitPoint = entry + ray * distance;
        // Find the exit through the curved free surface when it comes before the wall.
        if (exitPoint.y > surfaceHeight(exitPoint.xz) + .0005) {
          float low = 0.;
          float high = distance;
          for (int i = 0; i < 5; i++) {
            float middle = .5 * (low + high);
            vec3 point = entry + ray * middle;
            if (point.y > surfaceHeight(point.xz)) high = middle;
            else low = middle;
          }
          distance = .5 * (low + high);
        }
        return distance;
      }

      // Trace the submerged dip tube along the refracted viewing ray.
      float tubeCoverage(vec3 entry, vec3 ray, float path) {
        float nearest = 1.;
        for (int i = 0; i < 6; i++) {
          vec3 segment = tubePoints[i+1] - tubePoints[i];
          vec3 offset = entry - tubePoints[i];
          float projection = dot(segment, ray);
          float t = clamp((dot(segment, offset) - projection * dot(ray, offset)) /
            max(.00001, dot(segment, segment) - projection * projection), 0., 1.);
          vec3 toTube = segment * t - offset;
          nearest = min(nearest, length(toTube - ray * clamp(dot(ray, toTube), 0., path)));
        }
        return 1. - smoothstep(.015, .024, nearest);
      }

      void main() {
        vec3 incoming = normalize(localPoint - localCamera);
        vec3 normal = normalize(cross(dFdx(localPoint), dFdy(localPoint)));
        float top = smoothstep(.99, 1., waterline);
        float shoulder = clamp((localPoint.y - 1.965) / .72, 0., .997);
        vec2 outward = localPoint.xz / max(length(localPoint.xz), .0001);
        float wallTilt = (.771 - .26) * shoulder / (.72 * sqrt(1. - shoulder * shoulder));
        vec3 wallNormal = normalize(vec3(outward.x, wallTilt, outward.y) + vec3(0., .00001, 0.));
        normal = mix(normal, wallNormal, smoothstep(.43, .55, localPoint.y));
        vec2 gradient = surfaceGradient(localPoint.xz);
        normal = normalize(mix(normal, normalize(vec3(-gradient.x, 1., -gradient.y)), top));
        if (dot(normal, incoming) > 0.) normal = -normal;
        float eta = 1. / 1.36;
        vec3 ray = refract(incoming, normal, eta);
        float path = liquidPath(localPoint, ray);
        vec3 exitPoint = worldPoint + worldBasis * ray * path;
        vec3 worldRay = worldBasis * ray;
        vec2 backplate = exitPoint.xy + worldRay.xy * clamp((-3. - exitPoint.z) / min(worldRay.z, -.15), 0., 5.5);
        vec3 transmission = exp(-absorption * path);
        float tube = tubeCoverage(localPoint, ray, path);
        vec3 color = mix(studioLight(backplate, tint), vec3(.26, .29, .28), tube * .55) * transmission;
        color += scattering * (1. - exp(-path * 1.9));

        // Soft studio reflections concentrate at grazing angles and at the lip.
        vec3 reflected = worldBasis * reflect(incoming, normal);
        float cosView = clamp(-dot(incoming, normal), 0., 1.);
        float fresnel = mix(.001, .035, top) + mix(.25, .81, top) * pow(1. - cosView, 5.);
        vec3 reflection = textureCube(studio, reflected).rgb;
        float contactRadius = .26 + (${radius} - .26) * sqrt(1. - shoulder * shoulder);
        float surfaceEdge = smoothstep(.97, 1., length(localPoint.xz) / contactRadius) * smoothstep(.94, 1., waterline);
        color = mix(color, reflection, fresnel);
        color += surfaceEdge * (.055 + .14 * reflection);
        float coverage = mix(.24, opacity, smoothstep(0., .85, path));
        gl_FragColor = vec4(color, clamp(coverage + .17 * top + .23 * fresnel + .13 * surfaceEdge + .45 * tube, 0., 1.));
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
  const ringWave = mode();
  const breakingWave = mode();
  const modes = [crosswise, lengthwise, returnCrosswise, returnLengthwise, spinBowl, ringWave, breakingWave];
  const inverse = new THREE.Quaternion();
  const previousRotation = new THREE.Quaternion();
  const frameRotation = new THREE.Quaternion();
  const up = new THREE.Vector3();
  const targetSlope = new THREE.Vector2();
  const visibleSlope = material.uniforms.slope.value;
  const visibleRipple = material.uniforms.ripple.value;
  const crestDirection = material.uniforms.crestDirection.value;
  const surfaceVelocity = new THREE.Vector2();
  const flickDirection = new THREE.Vector2();
  const center = new THREE.Vector3();
  const angularVelocity = new THREE.Vector3();
  const lastAngularVelocity = new THREE.Vector3();
  const angularAcceleration = new THREE.Vector3();
  const naturalAcceleration = new THREE.Vector3();
  const tangentialAcceleration = new THREE.Vector3();
  const centripetalAcceleration = new THREE.Vector3();
  const localSpin = new THREE.Vector3();
  const dropletTint = tone.droplet.clone();
  let bowl = 0;
  let rebound = 0;
  let crest = 0;
  let launchCooldown = 0;
  let flickStrength = 0;
  let seeded = false;
  const spray = createLiquidSplash(radius, studio, (x, z) => {
    const unitX = x / radius;
    const unitZ = z / radius;
    const r2 = unitX ** 2 + unitZ ** 2;
    const wall = Math.max(0, unitX * crestDirection.x + unitZ * crestDirection.y);
    const wave = (visibleRipple.x * unitX + visibleRipple.y * unitZ) * (1.65 * r2 - .65);
    const meniscus = .016 * (Math.exp(-23 * Math.max(1 - r2, 0)) - 1 / 23);
    return fillHeight + visibleSlope.x * x + visibleSlope.y * z + wave + bowl * (r2 - .5)
      + rebound * (6 * r2 * (r2 - 1) + 1) + meniscus + crest * (wall ** 4 - 1 / 16);
  });

  return {
    mesh,
    droplets: spray.mesh,
    setPerfume(perfume: Perfume) { targetTone = liquidOptics(perfume); },
    flick(yawSpeed: number, pitchSpeed: number) {
      flickDirection.set(-yawSpeed * .65, pitchSpeed);
      flickStrength = THREE.MathUtils.clamp((flickDirection.length() - 1.75) / 2.7, 0, 1);
    },
    update(rotation: THREE.Quaternion, dt: number, still: boolean) {
      inverse.copy(rotation).invert();
      const reseed = still || !seeded;
      if (reseed) {
        angularVelocity.set(0, 0, 0);
        naturalAcceleration.set(0, 0, 0);
      } else {
        const step = Math.max(dt, .004);
        frameRotation.copy(previousRotation).invert().premultiply(rotation);
        angularVelocity.set(frameRotation.x, frameRotation.y, frameRotation.z);
        const halfSine = angularVelocity.length();
        // Quaternion deltas track both drag axes and remain continuous across full turns.
        const angularScale = 2 * Math.atan2(halfSine, Math.abs(frameRotation.w)) / (Math.max(halfSine, 1e-7) * step);
        angularVelocity.multiplyScalar(frameRotation.w < 0 ? -angularScale : angularScale).clampLength(0, 16);
        angularVelocity.lerp(lastAngularVelocity, Math.exp(-29 * dt));
        angularAcceleration.subVectors(angularVelocity, lastAngularVelocity).multiplyScalar(1 / step).clampLength(0, 155);

        center.set(0, (fillHeight + floor) * .5 + cavityOffset, 0).applyQuaternion(rotation);
        tangentialAcceleration.crossVectors(angularAcceleration, center);
        centripetalAcceleration.crossVectors(angularVelocity, center).crossVectors(angularVelocity, centripetalAcceleration);
        tangentialAcceleration.add(centripetalAcceleration).clampLength(0, 110);
        naturalAcceleration.lerp(tangentialAcceleration, 1 - Math.exp(-22 * dt));
      }
      previousRotation.copy(rotation);
      lastAngularVelocity.copy(angularVelocity);
      seeded = true;
      up.set(0, effectiveGravity, 0).add(naturalAcceleration).applyQuaternion(inverse);
      const vertical = Math.max(up.y, effectiveGravity * .35);
      targetSlope.set(-up.x / vertical, -up.z / vertical).clampLength(0, wallTravel / radius);
      let burst = 0;
      if (reseed) {
        for (const component of modes) component.value = component.velocity = 0;
        crosswise.value = targetSlope.x;
        lengthwise.value = targetSlope.y;
        launchCooldown = flickStrength = 0;
        spray.clear();
      } else {
        advance(crosswise, targetSlope.x, dt, 12.8, .235);
        advance(lengthwise, targetSlope.y, dt, 12.8, .235);
        advance(returnCrosswise, -.15 * (targetSlope.x - crosswise.value) - .016 * crosswise.velocity, dt, 22, .32);
        advance(returnLengthwise, -.15 * (targetSlope.y - lengthwise.value) - .016 * lengthwise.velocity, dt, 22, .32);
        localSpin.copy(angularVelocity).applyQuaternion(inverse);
        advance(spinBowl, .079 * Math.min(localSpin.y ** 2 / 74, 1), dt, 15, .4);
        surfaceVelocity.set(crosswise.velocity, lengthwise.velocity);
        const wallSpeed = surfaceVelocity.length();
        const radialKick = .052 * Math.min(wallSpeed / 4.4, 1) - spinBowl.velocity * .018;
        advance(ringWave, radialKick, dt, 29, .28);

        launchCooldown = Math.max(0, launchCooldown - dt);
        const collision = Math.max((wallSpeed - .72) / 2.5,
          (angularAcceleration.length() - 52) / 100 * Math.min(angularVelocity.length() / 5, 1));
        burst = Math.min(1, Math.max(flickStrength, collision));
        if (burst > .32 && launchCooldown === 0) {
          crestDirection.copy(flickStrength >= collision ? flickDirection : surfaceVelocity).normalize();
          breakingWave.velocity += 10.6 * burst;
          launchCooldown = .15;
          flickStrength = 0;
        } else {
          burst = 0;
          flickStrength *= Math.exp(-9 * dt);
        }
        advance(breakingWave, 0, dt, 18, .27);
      }

      visibleSlope.set(crosswise.value, lengthwise.value);
      visibleRipple.set(returnCrosswise.value, returnLengthwise.value).clampLength(0, .085);
      bowl = THREE.MathUtils.clamp(spinBowl.value, -.02, .09);
      rebound = THREE.MathUtils.clamp(ringWave.value, -.023, .062);
      crest = THREE.MathUtils.clamp(breakingWave.value, 0, .25);
      // The localized crest rises high while its shallow offset preserves the mean fill level.
      const travel = visibleSlope.length() * radius + visibleRipple.length() + Math.abs(bowl) / 2 + Math.abs(rebound);
      const scale = Math.min(1, (wallTravel - crest / 16) / Math.max(travel, 1e-7));
      visibleSlope.multiplyScalar(scale);
      visibleRipple.multiplyScalar(scale);
      bowl *= scale;
      rebound *= scale;
      material.uniforms.bowl.value = bowl;
      material.uniforms.rebound.value = rebound;
      material.uniforms.crest.value = crest;
      const blend = still ? 1 : 1 - Math.exp(-10 * dt);
      material.uniforms.absorption.value.lerp(targetTone.absorption, blend);
      material.uniforms.scattering.value.lerp(targetTone.scatter, blend);
      material.uniforms.opacity.value = THREE.MathUtils.lerp(material.uniforms.opacity.value, targetTone.opacity, blend);
      dropletTint.lerp(targetTone.droplet, blend);
      if (burst) spray.launch(crestDirection, burst);
      spray.update(up, dt, dropletTint);
    },
    setView(camera: THREE.Camera) {
      mesh.updateWorldMatrix(true, false);
      mesh.worldToLocal(material.uniforms.localCamera.value.copy(camera.position));
      material.uniforms.worldBasis.value.setFromMatrix4(mesh.matrixWorld);
    },
  };
}
