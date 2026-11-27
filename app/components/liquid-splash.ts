import * as THREE from "three";

const maxDrops = 32;
const vertical = new THREE.Vector3(0, 1, 0);

export function createLiquidSplash(radius: number, studio: THREE.CubeTexture, surfaceHeight: (x: number, z: number) => number) {
  const material = new THREE.ShaderMaterial({
    uniforms: { studio: { value: studio }, tint: { value: new THREE.Color() } },
    vertexShader: `
      varying vec3 worldPoint;
      varying vec3 worldNormal;
      void main() {
        mat4 transform = modelMatrix * instanceMatrix;
        worldPoint = (transform * vec4(position, 1.)).xyz;
        mat3 basis = mat3(transform);
        vec3 scaleSquared = vec3(dot(basis[0], basis[0]), dot(basis[1], basis[1]), dot(basis[2], basis[2]));
        worldNormal = normalize(basis * (normal / scaleSquared));
        gl_Position = projectionMatrix * viewMatrix * vec4(worldPoint, 1.);
      }`,
    fragmentShader: `
      uniform samplerCube studio;
      uniform vec3 tint;
      varying vec3 worldPoint;
      varying vec3 worldNormal;
      void main() {
        vec3 ray = normalize(worldPoint - cameraPosition);
        vec3 n = normalize(worldNormal);
        vec3 internalRay = refract(ray, n, 1. / 1.36);
        vec3 exitNormal = normalize(n - 2. * dot(n, internalRay) * internalRay);
        vec3 exitRay = refract(internalRay, -exitNormal, 1.36);
        float fresnel = .023 + .977 * pow(1. - clamp(-dot(ray, n), 0., 1.), 5.);
        vec3 through = textureCube(studio, exitRay).rgb * mix(vec3(1.), tint, .28);
        gl_FragColor = vec4(mix(through, textureCube(studio, reflect(ray, n)).rgb, fresnel), .46 + .54 * fresnel);
      }`,
  });
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), material, maxDrops);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.onBeforeRender = (renderer) => {
    material.colorWrite = material.depthWrite = renderer.getRenderTarget() !== null;
  };

  const drops = Array.from({ length: maxDrops }, () => ({
    position: new THREE.Vector3(), velocity: new THREE.Vector3(), size: 0, age: 0,
  }));
  const acceleration = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const transform = new THREE.Object3D();
  let active = 0;
  let phase = 0;

  function merge(index: number) {
    active -= 1;
    const drop = drops[index];
    drops[index] = drops[active];
    drops[active] = drop;
  }

  return {
    mesh,
    clear() { active = mesh.count = 0; },
    launch(wall: THREE.Vector2, strength: number) {
      const bearing = Math.atan2(wall.y, wall.x);
      const count = Math.min(maxDrops - active, Math.round(3 + strength * 8));
      for (let i = 0; i < count; i += 1) {
        const variation = .5 + .5 * Math.sin(phase + i * 9.731);
        const angle = bearing + (i / Math.max(count - 1, 1) - .5) * .98;
        const x = Math.cos(angle);
        const z = Math.sin(angle);
        const drop = drops[active++];
        drop.age = 0;
        drop.size = .020 + .022 * variation;
        const launchRadius = radius - drop.size - .025 - .06 * variation;
        const startX = x * launchRadius;
        const startZ = z * launchRadius;
        drop.position.set(startX, surfaceHeight(startX, startZ) + drop.size + .014, startZ);
        const inward = 1.15 + .68 * variation;
        const sideways = .38 * Math.cos(phase + i * 4.432);
        const headroom = Math.max(.035, 2.68 - drop.position.y - drop.size);
        const lift = Math.sqrt(2 * 39 * headroom) * (.55 + strength * (.36 + .24 * variation));
        drop.velocity.set(-x * inward - z * sideways, lift, -z * inward + x * sideways);
      }
      phase += 2.39996;
    },
    update(up: THREE.Vector3, dt: number, tint: THREE.Color) {
      if (!active) { mesh.count = 0; return; }
      material.uniforms.tint.value.copy(tint);
      acceleration.copy(up).normalize().multiplyScalar(-39);
      const steps = Math.max(1, Math.ceil(dt * 120));
      const step = dt / steps;
      for (let frame = 0; frame < steps; frame += 1) {
        for (let i = active - 1; i >= 0; i -= 1) {
          const drop = drops[i];
          const { position, velocity, size } = drop;
          drop.age += step;
          position.addScaledVector(velocity, step).addScaledVector(acceleration, .5 * step * step);
          velocity.addScaledVector(acceleration, step).multiplyScalar(1 - step * .65);

          // The cavity narrows into the shoulder. Bounce at the inside wall, then rejoin the pool.
          const shoulder = THREE.MathUtils.clamp((position.y + size - 1.965) / .72, 0, 1);
          const wall = .26 + (radius - .26) * Math.sqrt(1 - shoulder * shoulder) - size;
          const distance = Math.hypot(position.x, position.z);
          if (distance > wall) {
            const normalX = position.x / distance;
            const normalZ = position.z / distance;
            const outward = Math.max(0, velocity.x * normalX + velocity.z * normalZ);
            position.x = normalX * wall;
            position.z = normalZ * wall;
            velocity.x -= outward * 1.32 * normalX;
            velocity.z -= outward * 1.32 * normalZ;
            velocity.y *= .86;
          }
          if (position.y + size > 2.68) {
            position.y = 2.68 - size;
            velocity.y = -Math.abs(velocity.y) * .28;
          }
          if (position.y - size * .58 <= surfaceHeight(position.x, position.z) || drop.age > .9) merge(i);
        }
      }

      for (let i = 0; i < active; i += 1) {
        const { position, velocity, size } = drops[i];
        transform.position.copy(position);
        transform.quaternion.setFromUnitVectors(vertical, direction.copy(velocity).normalize());
        transform.scale.set(size, size * (1 + Math.min(velocity.length() * .067, .55)), size);
        transform.updateMatrix();
        mesh.setMatrixAt(i, transform.matrix);
      }
      mesh.count = active;
      mesh.instanceMatrix.needsUpdate = active > 0;
    },
  };
}
