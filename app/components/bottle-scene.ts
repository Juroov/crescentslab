import * as THREE from "three";
import type { Perfume } from "../perfumes";

type Profile = [radius: number, height: number][];
type Spring = { value: number; velocity: number };

// Critically damped response, integrated analytically so frame drops do not add bounce.
function settle(spring: Spring, target: number, dt: number, frequency = 15) {
  const displacement = spring.value - target;
  const coefficient = spring.velocity + frequency * displacement;
  const falloff = Math.exp(-frequency * dt);
  spring.value = target + (displacement + coefficient * dt) * falloff;
  spring.velocity = (spring.velocity - frequency * coefficient * dt) * falloff;
}

function lathe(profile: Profile, material: THREE.Material) {
  return new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 96), material);
}

function labelTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1536;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  function draw(perfume: Perfume) {
    const paper = ctx.createLinearGradient(0, 0, canvas.width, 0);
    paper.addColorStop(0, "#e0d9ca");
    paper.addColorStop(.32, "#f6f0e4");
    paper.addColorStop(.7, "#eee8db");
    paper.addColorStop(1, "#e2dacc");
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#827969";
    ctx.lineWidth = 2;
    for (const y of [11, 142, 627]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }
    ctx.fillStyle = "#26211c";
    ctx.save();
    ctx.translate(340, 24); ctx.scale(2.5, 2.5);
    ctx.fill(new Path2D("M26 6a15 15 0 1 0 0 28a12 12 0 1 1 0-28zM33 7l1.7 4.3 4.3 1.7-4.3 1.7L33 19l-1.7-4.3L27 13l4.3-1.7z"));
    ctx.restore();
    ctx.textAlign = "left";
    ctx.font = "26px 'Courier Prime', monospace";
    ctx.fillText("SCENT NOTES", 468, 68);
    ctx.fillText(perfume.notes.join(" · ").toUpperCase(), 468, 104);
    ctx.textAlign = "center";
    ctx.font = "32px 'Courier Prime', monospace";
    ctx.fillText("E A U  D E  P A R F U M", 768, 277);
    ctx.font = "56px 'Bodoni Moda', Georgia, serif";
    ctx.fillText(perfume.name, 768, 380, 800);
    ctx.font = "104px 'Bodoni Moda', Georgia, serif";
    ctx.fillText("Crescents Lab", 768, 535, 860);
    ctx.font = "27px 'Courier Prime', monospace";
    ctx.fillText(perfume.size, 768, 585);
    texture.needsUpdate = true;
  }
  return { texture, draw };
}

function brushedMetal() {
  const canvas = document.createElement("canvas");
  canvas.width = 96;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#a6a6a6";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < canvas.height; y++) {
    const shade = Math.round(192 + 5 * Math.sin(y * 21.28) + 4 * Math.sin(y * 41.6));
    ctx.fillStyle = `rgb(${shade} ${shade} ${shade})`;
    ctx.fillRect(0, y, canvas.width, 1);
  }
  return new THREE.CanvasTexture(canvas);
}

export function createBottleScene(host: HTMLElement, initial: Perfume) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.transmissionResolutionScale = .7;
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(31, 1, .1, 40);
  camera.position.set(0, .35, 7.65);
  camera.lookAt(0, 0, 0);

  const studio = new THREE.Scene();
  studio.background = new THREE.Color("#373635");
  const softboxes = [
    { x: -3.5, y: 1.4, z: 2.7, w: 1.8, h: 6, color: new THREE.Color(4.8, 4.3, 3.95) },
    { x: 3.2, y: 1.4, z: 1.9, w: .72, h: 5, color: new THREE.Color(2.4, 3.15, 4.75) },
    { x: -.4, y: 5.6, z: 1.5, w: 3.2, h: 2, color: new THREE.Color(1.8, 1.8, 1.8) },
    { x: 1.9, y: -.2, z: -3.2, w: 2, h: 4.8, color: new THREE.Color(1.4, 1.3, 1.1) },
  ];
  const panels = softboxes.map(({ x, y, z, w, h, color }) => {
    const light = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    light.position.set(x, y, z);
    light.lookAt(0, 0, 0);
    studio.add(light);
    return light;
  });
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, .035, .1, 50, { size: 128 });
  panels.forEach((panel) => { panel.geometry.dispose(); panel.material.dispose(); });
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 1;

  // Three clears its refraction buffer to white for an alpha canvas. A studio
  // backplate in that pass gives clear glass a dark surface to refract.
  const backdropTint = new THREE.Color(initial.tone === "amber" ? "#7d523e" : "#55758f");
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: { tint: { value: backdropTint } },
    vertexShader: "varying vec2 point; void main() { point = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 point; uniform vec3 tint;
      void main() {
        float glow = exp(-length(point * vec2(1.25, .37)) * .77);
        float strip = exp(-pow((point.x + 1.4) * 2.2, 2.));
        gl_FragColor = vec4(vec3(.013, .017, .023) + glow * tint * .74 + strip * .08, 1.);
      }`,
  }));
  backdrop.position.z = -3;
  backdrop.renderOrder = -1;
  backdrop.onBeforeRender = (activeRenderer) => { backdrop.material.colorWrite = activeRenderer.getRenderTarget() !== null; };
  scene.add(backdrop);

  const key = new THREE.DirectionalLight("#f6e8d2", 1.0);
  key.position.set(-3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight("#b9d1ed", .85);
  rim.position.set(3, 2, -4);
  scene.add(rim);

  const glass = new THREE.MeshPhysicalMaterial({
    color: "#f2f7f8", transmission: .94, thickness: .34, ior: 1.48,
    roughness: .056, attenuationColor: "#ebf4fa", attenuationDistance: 2.7,
    clearcoat: .55, clearcoatRoughness: .07, envMapIntensity: 1.24,
  });
  // A closed wall and recessed inner floor give the glass foot real depth.
  const shoulder: Profile = Array.from({ length: 16 }, (_, i) => {
    const angle = (i + 1) / 16 * Math.PI / 2;
    return [.32 + .52 * Math.cos(angle), 2.02 + .72 * Math.sin(angle)];
  });
  const bodyProfile: Profile = [
    [0, .04], [.62, .04], [.74, .043], [.784, .051], [.812, .075], [.832, .108], [.84, .163], [.84, 2.02],
    ...shoulder, [.32, 2.82], [.333, 2.84], [.333, 2.89], [.278, 2.89], [.278, 2.75],
    ...[...shoulder].reverse().map(([r, y]): [number, number] => [r - .058, y - .055]),
    [.782, 1.96], [.782, .54], [.763, .48], [.704, .418], [.59, .392], [0, .389],
  ];
  const bottle = new THREE.Group();
  const components = new THREE.Group();
  components.position.y = -1.91;
  bottle.add(components);
  scene.add(bottle);
  components.add(lathe(bodyProfile, glass));

  const liquid = new THREE.MeshPhysicalMaterial({ roughness: .18, clearcoat: .5, ior: 1.34 });
  const liquidColor = (perfume: Perfume) => perfume.tone === "amber"
    ? new THREE.Color(perfume.liquid).multiplyScalar(.4) : new THREE.Color("#8999a0");
  liquid.color.copy(liquidColor(initial));
  const fill = lathe([[0, .41], [.59, .41], [.7, .435], [.759, .51], [.769, .55],
    [.769, 1.7], [.764, 1.718], [.745, 1.724], [0, 1.711]], liquid);
  fill.onBeforeRender = (activeRenderer) => {
    // The tint and meniscus are sampled through the shell's refraction pass.
    liquid.colorWrite = liquid.depthWrite = activeRenderer.getRenderTarget() !== null;
  };
  components.add(fill);
  components.add(lathe([[.764, .265], [.805, .285], [.829, .306], [.831, .326], [.814, .35], [.775, .365]], glass));

  const innerTube = new THREE.MeshStandardMaterial({ color: "#a8b2ae", metalness: .16, roughness: .3 });
  const tubePath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.8, 0), new THREE.Vector3(.012, 2.1, .012),
    new THREE.Vector3(.05, 1.1, .04), new THREE.Vector3(.28, .47, .12),
  ]);
  components.add(new THREE.Mesh(new THREE.TubeGeometry(tubePath, 42, .022, 9, false), innerTube));
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(.068, .052, .255, 32), innerTube);
  valve.position.y = 2.65;
  components.add(valve);

  const brush = brushedMetal();
  const silver = new THREE.MeshPhysicalMaterial({
    color: "#d6d8dc", metalness: .94, roughness: .43, roughnessMap: brush,
    anisotropy: .67, clearcoat: .18, clearcoatRoughness: .28, envMapIntensity: 1.0,
  });
  components.add(lathe([[0, 2.875], [.34, 2.875], [.362, 2.887], [.374, 2.912],
    [.374, 3.718], [.369, 3.75], [.355, 3.767], [.32, 3.777], [.12, 3.781], [0, 3.781]], silver));
  const neck = lathe([[.324, 2.766], [.349, 2.778], [.351, 2.795], [.339, 2.81], [.324, 2.813]], glass);
  components.add(neck);

  const label = labelTexture();
  label.draw(initial);
  const paper = new THREE.MeshBasicMaterial({ map: label.texture, toneMapped: false });
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(.845, .845, 1.12, 80, 1, true, -1.48, 2.96), paper);
  wrap.position.y = 1.44;
  components.add(wrap);

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const tint = liquidColor(initial);
  const tintTarget = backdropTint.clone();
  let displayed = initial;
  const restingYaw = -.22;
  const restingPitch = -.06;
  const yaw: Spring = { value: restingYaw, velocity: 0 };
  const pitch: Spring = { value: restingPitch, velocity: 0 };
  let pointerYaw = 0;
  let pointerPitch = 0;
  let orbit = restingYaw;
  let orbitPitch = restingPitch;
  let dragging = false;
  let drift = 0;
  let active = true;
  let pendingFrame = 0;
  let previous = performance.now();
  let lastRender = 0;

  function draw(now: number) {
    pendingFrame = 0;
    if (!active) return;
    const delta = Math.min((now - previous) / 1000, .05);
    previous = now;
    const easing = motion.matches ? 1 : 1 - Math.exp(-11 * delta);
    if (motion.matches) {
      yaw.value = orbit;
      pitch.value = orbitPitch;
      yaw.velocity = pitch.velocity = 0;
    } else if (!dragging) {
      settle(yaw, orbit + pointerYaw, delta);
      settle(pitch, orbitPitch + pointerPitch, delta);
    }
    liquid.color.lerp(tint, easing);
    backdropTint.lerp(tintTarget, easing);
    drift += delta;
    bottle.rotation.set(pitch.value, yaw.value, -.335 + (motion.matches || dragging ? 0 : Math.sin(drift * .78) * .016));
    bottle.position.y = motion.matches ? 0 : Math.sin(drift * 1.05) * .044;
    const responding = dragging || Math.abs(yaw.velocity) > .035 || Math.abs(pitch.velocity) > .035;
    if (motion.matches || responding || now - lastRender >= 24) {
      renderer.render(scene, camera);
      lastRender = now;
    }
    if (!motion.matches) start();
  }

  function start() {
    if (!pendingFrame && active) pendingFrame = requestAnimationFrame(draw);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = Math.max(7.65, 4.62 / camera.aspect);
    camera.updateProjectionMatrix();
    bottle.rotation.set(pitch.value, yaw.value, -.335);
    renderer.render(scene, camera);
    start();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  const visibility = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    previous = performance.now();
    start();
  });
  visibility.observe(host);
  motion.addEventListener("change", start);
  resize();
  document.fonts.ready.then(() => { if (renderer.domElement.isConnected) { label.draw(displayed); start(); } });

  return {
    hover(x: number, y: number) {
      if (dragging || motion.matches) return;
      pointerYaw = x * .27;
      pointerPitch = y * .11;
    },
    beginDrag() {
      dragging = true;
      pointerYaw = pointerPitch = 0;
      orbit = yaw.value;
      orbitPitch = pitch.value;
      yaw.velocity = pitch.velocity = 0;
    },
    drag(y: number, x: number) {
      if (!dragging) return;
      yaw.value = orbit += y;
      pitch.value = orbitPitch = THREE.MathUtils.clamp(orbitPitch + x, -.45, .45);
      start();
    },
    endDrag(velocity: number) {
      if (!dragging) return;
      dragging = false;
      if (!motion.matches) {
        yaw.velocity = THREE.MathUtils.clamp(velocity, -4.2, 4.2);
        orbit += yaw.velocity * .08;
      }
      start();
    },
    rotate(y: number, x = 0) {
      orbit += y;
      orbitPitch = THREE.MathUtils.clamp(orbitPitch + x, -.45, .45);
      start();
    },
    reset() {
      orbit = restingYaw + Math.round((yaw.value - restingYaw) / (2 * Math.PI)) * 2 * Math.PI;
      orbitPitch = restingPitch;
      start();
    },
    setPerfume(perfume: Perfume) {
      if (displayed.id === perfume.id) return;
      displayed = perfume;
      tint.copy(liquidColor(perfume));
      tintTarget.set(perfume.tone === "amber" ? "#7d523e" : "#55758f");
      label.draw(perfume);
      if (!motion.matches && !dragging) {
        const front = restingYaw + Math.round((yaw.value - restingYaw) / (2 * Math.PI)) * 2 * Math.PI;
        orbit = front;
        orbitPitch = restingPitch;
        yaw.velocity += perfume.tone === "amber" ? 1.7 : -1.7;
      }
      start();
    },
    dispose() {
      active = false;
      cancelAnimationFrame(pendingFrame);
      observer.disconnect();
      visibility.disconnect();
      motion.removeEventListener("change", start);
      const materials = new Set<THREE.Material>();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          if (!Array.isArray(object.material)) materials.add(object.material);
        }
      });
      materials.forEach((material) => material.dispose());
      label.texture.dispose();
      brush.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
