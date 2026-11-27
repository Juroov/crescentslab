import * as THREE from "three";

const maxDrops = 32;
const vertical = new THREE.Vector3(0, 1, 0);

export function createLiquidSplash(radius: number, surfaceHeight: (x: number, z: number) => number) {
  const material = new THREE.MeshPhysicalMaterial({ color: "#a1aeaa", metalness: .25, roughness: .14, clearcoat: .65 });
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 9, 7), material, maxDrops);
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
        drop.velocity.set(-x * inward - z * sideways, 4.7 + strength * (4.15 + 1.9 * variation), -z * inward + x * sideways);
      }
      phase += 2.39996;
    },
    update(up: THREE.Vector3, dt: number, tint: THREE.Color) {
      if (!active) { mesh.count = 0; return; }
      material.color.copy(tint);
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
