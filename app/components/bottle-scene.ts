import * as THREE from "three";
import type { Perfume } from "../featured-perfumes";
import { createLiquidVolume, studioBackplate } from "./liquid-volume";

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

function labelTexture(anisotropy: number) {
  const width = 1536;
  const height = 640;
  const rasterScale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = width * rasterScale;
  canvas.height = height * rasterScale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(rasterScale, rasterScale);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;

  function draw(perfume: Perfume) {
    const paper = ctx.createLinearGradient(0, 0, width, 0);
    paper.addColorStop(0, "#e0d9ca");
    paper.addColorStop(.32, "#f6f0e4");
    paper.addColorStop(.7, "#eee8db");
    paper.addColorStop(1, "#e2dacc");
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#827969";
    ctx.lineWidth = 2;
    for (const y of [11, 142, 627]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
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
    ctx.font = "500 31px 'Bodoni Moda', Georgia, serif";
    ctx.letterSpacing = "5px";
    ctx.fillText("INSPIRED BY", 768, 245);
    ctx.letterSpacing = "0px";
    ctx.font = "700 85px 'Bodoni Moda', Georgia, serif";
    ctx.fillText(perfume.name.toUpperCase(), 768, 340, 800);
    ctx.font = "500 31px 'Bodoni Moda', Georgia, serif";
    ctx.letterSpacing = "5px";
    ctx.fillText("EAU DE PARFUM", 768, 398);
    ctx.letterSpacing = "0px";
    ctx.font = "104px Baskervville, Georgia, serif";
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
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.transmissionResolutionScale = 1;
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(31, 1, .1, 40);
  camera.position.set(0, .35, 7.65);
  camera.lookAt(0, 0, 0);

  const studio = new THREE.Scene();
  studio.background = new THREE.Color("#373635");
  const softboxes = [
    { x: -3.5, y: 1.4, z: 2.7, w: 1.15, h: 6, color: new THREE.Color(4.65, 4.4, 4.1) },
    { x: 3.2, y: 1.4, z: 1.9, w: .53, h: 5, color: new THREE.Color(3.65, 3.8, 4.15) },
    { x: -.4, y: 5.6, z: 1.5, w: 3.2, h: 2, color: new THREE.Color(1.8, 1.8, 1.8) },
    { x: 1.9, y: -.2, z: -3.2, w: 2, h: 4.8, color: new THREE.Color(1.4, 1.3, 1.1) },
    { x: -.65, y: -3.2, z: 1.5, w: 3.6, h: .85, color: new THREE.Color(2.6, 2.5, 2.4) },
  ];
  const panels = softboxes.map(({ x, y, z, w, h, color }) => {
    const light = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    light.position.set(x, y, z);
    light.lookAt(0, 0, 0);
    studio.add(light);
    return light;
  });
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studioCube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
  new THREE.CubeCamera(.1, 50, studioCube).update(renderer, studio);
  const environment = pmrem.fromCubemap(studioCube.texture);
  panels.forEach((panel) => { panel.geometry.dispose(); panel.material.dispose(); });
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 1;

  // The backplate supplies bending light while leaving the page visible through the glass.
  const backdropColors = { clear: "#aaa79f", amber: "#b7a38e" };
  const backdropTint = new THREE.Color(backdropColors[initial.tone]);
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: { tint: { value: backdropTint } },
    vertexShader: "varying vec2 point; void main() { point = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 point; uniform vec3 tint;
      ${studioBackplate}
      void main() { gl_FragColor = vec4(studioLight(point, tint), .17); }`,
  }));
  backdrop.position.z = -3;
  backdrop.renderOrder = -1;
  backdrop.onBeforeRender = (activeRenderer) => { backdrop.material.colorWrite = activeRenderer.getRenderTarget() !== null; };
  scene.add(backdrop);

  const key = new THREE.DirectionalLight("#f6e8d2", 1.0);
  key.position.set(-3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight("#e2e8ef", .85);
  rim.position.set(3, 2, -4);
  scene.add(rim);

  const glass = new THREE.MeshPhysicalMaterial({
    color: "#ffffff", transmission: 1, thickness: .096, ior: 1.49,
    roughness: 0, clearcoat: .14, clearcoatRoughness: 0,
    envMapIntensity: 1.42, premultipliedAlpha: true,
  });
  glass.onBeforeCompile = (shader) => {
    shader.vertexShader = "varying float glassHeight;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\nglassHeight = position.y;");
    shader.fragmentShader = "varying float glassHeight;\n" + shader.fragmentShader.replace(
      "#include <transmission_fragment>",
      THREE.ShaderChunk.transmission_fragment.replace("material.thickness = thickness;",
        "material.thickness = mix(.36, thickness, smoothstep(.16, .51, glassHeight));"));
    // Preserve specular reflections on the transparent shell when it composites over the page.
    shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
      #include <opaque_fragment>
      float glassEdge = .73 * pow(1. - saturate(dot(normal, geometryViewDir)), 4.);
      float highlight = saturate(.8 * max(totalSpecular.r, max(totalSpecular.g, totalSpecular.b)));
      gl_FragColor.a = 1. - (1. - gl_FragColor.a) * (1. - max(glassEdge, highlight));
    `);
  };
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

  const innerTube = new THREE.MeshStandardMaterial({ color: "#a8b2ae", metalness: .16, roughness: .3 });
  const tubePath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.8, 0), new THREE.Vector3(.012, 2.1, .012),
    new THREE.Vector3(.05, 1.1, .04), new THREE.Vector3(.28, .47, .12),
  ]);
  const liquid = createLiquidVolume(initial, backdropTint, components.position.y, studioCube.texture, tubePath.getPoints(6));
  components.add(liquid.mesh);
  components.add(new THREE.Mesh(new THREE.TubeGeometry(tubePath, 42, .022, 9, false), innerTube));
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(.068, .052, .255, 32), innerTube);
  valve.position.y = 2.65;
  components.add(valve);

  const brush = brushedMetal();
  const silver = new THREE.MeshPhysicalMaterial({
    color: "#d6d8dc", metalness: .94, roughness: .35, roughnessMap: brush,
    anisotropy: .67, clearcoat: .18, clearcoatRoughness: .19, envMapIntensity: 1.0,
  });
  components.add(lathe([[0, 2.875], [.34, 2.875], [.362, 2.887], [.374, 2.912],
    [.374, 3.718], [.369, 3.75], [.355, 3.767], [.32, 3.777], [.12, 3.781], [0, 3.781]], silver));
  const neck = lathe([[.324, 2.766], [.349, 2.778], [.351, 2.795], [.339, 2.81], [.324, 2.813]], glass);
  components.add(neck);

  const label = labelTexture(renderer.capabilities.getMaxAnisotropy());
  label.draw(initial);
  const paper = new THREE.MeshBasicMaterial({ map: label.texture, toneMapped: false });
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(.845, .845, 1.12, 80, 1, true, -1.48, 2.96), paper);
  wrap.position.y = 1.44;
  components.add(wrap);

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const tintTarget = backdropTint.clone();
  let displayed = initial;
  const restingYaw = -.22;
  const restingPitch = -.06;
  const restingRoll = -.335;
  const yaw: Spring = { value: restingYaw, velocity: 0 };
  const pitch: Spring = { value: restingPitch, velocity: 0 };
  let pointerYaw = 0;
  let pointerPitch = 0;
  let orbit = restingYaw;
  let orbitPitch = restingPitch;
  let dragging = false;
  let active = true;
  let pendingFrame = 0;
  let renderUntil = 0;
  let previous = performance.now();
  let lastRender = 0;

  function draw(now: number) {
    pendingFrame = 0;
    if (!active) return;
    const delta = THREE.MathUtils.clamp((now - previous) / 1000, 0, .1);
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
    backdropTint.lerp(tintTarget, easing);
    bottle.rotation.set(pitch.value, yaw.value, restingRoll);
    liquid.update(bottle.quaternion, delta, motion.matches);
    const responding = dragging || Math.abs(yaw.velocity) > .035 || Math.abs(pitch.velocity) > .035;
    const settling = now < renderUntil;
    if (motion.matches || responding || !settling || now - lastRender >= 24) {
      liquid.setView(camera);
      renderer.render(scene, camera);
      lastRender = now;
    }
    if (!motion.matches && (settling || dragging)) pendingFrame = requestAnimationFrame(draw);
  }

  function start() {
    const now = performance.now();
    // Let the liquid settle after the last input, then stop rendering the still bottle.
    renderUntil = now + 2350;
    if (!pendingFrame && active) {
      previous = now;
      pendingFrame = requestAnimationFrame(draw);
    }
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    // Supersample the large desktop bottle while bounding both render passes.
    const preferredScale = Math.max(devicePixelRatio, matchMedia("(pointer: fine)").matches ? 1.5 : 1);
    const pixelBudget = 1_800_000;
    const rasterScale = Math.min(preferredScale, 2, Math.sqrt(pixelBudget / (width * height)));
    renderer.setDrawingBufferSize(width, height, rasterScale);
    camera.aspect = width / height;
    camera.position.z = Math.max(7.65, 4.62 / camera.aspect);
    camera.updateProjectionMatrix();
    bottle.rotation.set(pitch.value, yaw.value, restingRoll);
    liquid.update(bottle.quaternion, 0, true);
    liquid.setView(camera);
    renderer.render(scene, camera);
    start();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  const visibility = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    previous = performance.now();
    if (active) liquid.update(bottle.quaternion, 0, true);
    start();
  });
  visibility.observe(host);
  motion.addEventListener("change", start);
  resize();
  const labelFonts = ["26px 'Courier Prime'", "500 31px 'Bodoni Moda'", "700 85px 'Bodoni Moda'", "104px Baskervville"];
  void Promise.allSettled(labelFonts.map((font) => document.fonts.load(font))).then(() => {
    if (renderer.domElement.isConnected) { label.draw(displayed); start(); }
  });

  return {
    hover(x: number, y: number) {
      if (dragging || motion.matches) return;
      pointerYaw = x * .27;
      pointerPitch = y * .11;
      start();
    },
    beginDrag() {
      dragging = true;
      pointerYaw = pointerPitch = 0;
      orbit = yaw.value;
      orbitPitch = pitch.value;
      yaw.velocity = pitch.velocity = 0;
    },
    drag(yawDelta: number, pitchDelta: number) {
      if (!dragging) return;
      yaw.value = orbit += yawDelta;
      pitch.value = orbitPitch = THREE.MathUtils.clamp(orbitPitch + pitchDelta, -.45, .45);
      start();
    },
    endDrag(yawSpeed: number, pitchSpeed: number) {
      if (!dragging) return;
      dragging = false;
      if (!motion.matches) {
        yaw.velocity = THREE.MathUtils.clamp(yawSpeed, -5.8, 5.8);
        pitch.velocity = THREE.MathUtils.clamp(pitchSpeed, -3.4, 3.4);
        orbit += yaw.velocity * .08;
        orbitPitch = THREE.MathUtils.clamp(orbitPitch + pitch.velocity * .065, -.45, .45);
        liquid.flick(yaw.velocity, pitch.velocity);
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
      liquid.setPerfume(perfume);
      tintTarget.set(backdropColors[perfume.tone]);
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
      studioCube.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
