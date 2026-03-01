import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// ---- Koi fish shape builder ----
function createKoiMesh(color, accentColor, size) {
  const group = new THREE.Group();

  // Body — elongated ellipse
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(0, 0);
  bodyShape.bezierCurveTo(size * 0.3, size * 0.18, size * 0.7, size * 0.18, size, 0);
  bodyShape.bezierCurveTo(size * 0.7, -size * 0.18, size * 0.3, -size * 0.18, 0, 0);

  const bodyGeo = new THREE.ShapeGeometry(bodyShape, 24);
  const bodyMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.set(-size * 0.5, 0, 0);
  group.add(body);

  // Head spot / marking
  const spotGeo = new THREE.CircleGeometry(size * 0.09, 16);
  const spotMat = new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.85 });
  const spot = new THREE.Mesh(spotGeo, spotMat);
  spot.position.set(size * 0.25, size * 0.02, 0.01);
  group.add(spot);

  // Second marking on back
  const spot2Geo = new THREE.CircleGeometry(size * 0.07, 16);
  const spot2 = new THREE.Mesh(spot2Geo, spotMat.clone());
  spot2.position.set(-size * 0.05, -size * 0.03, 0.01);
  group.add(spot2);

  // Eye
  const eyeGeo = new THREE.CircleGeometry(size * 0.03, 12);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });
  const eye = new THREE.Mesh(eyeGeo, eyeMat);
  eye.position.set(size * 0.38, size * 0.05, 0.02);
  group.add(eye);

  // Tail fin
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0);
  tailShape.bezierCurveTo(-size * 0.2, size * 0.2, -size * 0.35, size * 0.15, -size * 0.3, size * 0.25);
  tailShape.lineTo(-size * 0.15, 0);
  tailShape.lineTo(-size * 0.3, -size * 0.25);
  tailShape.bezierCurveTo(-size * 0.35, -size * 0.15, -size * 0.2, -size * 0.2, 0, 0);

  const tailGeo = new THREE.ShapeGeometry(tailShape, 16);
  const tailMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7 });
  const tail = new THREE.Mesh(tailGeo, tailMat);
  tail.position.set(-size * 0.5, 0, -0.01);
  tail.name = 'tail';
  group.add(tail);

  // Dorsal fin
  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(0, 0);
  dorsalShape.bezierCurveTo(size * 0.05, size * 0.12, size * 0.15, size * 0.14, size * 0.2, 0);

  const dorsalGeo = new THREE.ShapeGeometry(dorsalShape, 12);
  const dorsalMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6 });
  const dorsal = new THREE.Mesh(dorsalGeo, dorsalMat);
  dorsal.position.set(-size * 0.1, size * 0.12, -0.005);
  group.add(dorsal);

  // Pectoral fins (left and right)
  const pectoralShape = new THREE.Shape();
  pectoralShape.moveTo(0, 0);
  pectoralShape.bezierCurveTo(size * 0.04, size * 0.08, size * 0.12, size * 0.06, size * 0.1, 0);

  const pectGeo = new THREE.ShapeGeometry(pectoralShape, 8);
  const pectMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 });

  const finTop = new THREE.Mesh(pectGeo, pectMat);
  finTop.position.set(size * 0.15, size * 0.1, -0.005);
  finTop.rotation.z = 0.3;
  group.add(finTop);

  const finBot = new THREE.Mesh(pectGeo.clone(), pectMat.clone());
  finBot.position.set(size * 0.15, -size * 0.1, -0.005);
  finBot.rotation.z = -0.3;
  finBot.scale.y = -1;
  group.add(finBot);

  return group;
}

// ---- Ripple ring ----
function createRipple(x, y) {
  const geo = new THREE.RingGeometry(0.01, 0.03, 32);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(geo, mat);
  ring.position.set(x, y, -0.1);
  ring.userData = { age: 0, maxAge: 2.5 };
  return ring;
}

// ---- Koi color presets ----
const KOI_PRESETS = [
  { color: 0xe8412e, accent: 0xffffff, name: 'kohaku' },      // red + white
  { color: 0xf5f0e0, accent: 0xd4400a, name: 'platinum' },    // white + red spots
  { color: 0xd4870e, accent: 0xf5f0e0, name: 'ogon' },        // gold
  { color: 0xc0392b, accent: 0xf5d89a, name: 'hi-utsuri' },   // red + gold
  { color: 0xf0c060, accent: 0xe8412e, name: 'hariwake' },     // yellow-gold + red
  { color: 0xf5ebe0, accent: 0xc0392b, name: 'tancho' },       // white + red head
];

export default function KoiBackground() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // ---- Scene setup ----
    const scene = new THREE.Scene();

    const width = window.innerWidth;
    const height = window.innerHeight;
    const aspect = width / height;
    const viewSize = 8;

    const camera = new THREE.OrthographicCamera(
      -viewSize * aspect, viewSize * aspect,
      viewSize, -viewSize,
      0.1, 100
    );
    camera.position.z = 10;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // ---- Water surface (subtle gradient quad) ----
    const waterGeo = new THREE.PlaneGeometry(viewSize * aspect * 2.5, viewSize * 2.5);
    const waterMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          // Subtle animated caustic pattern
          float cx = sin(vUv.x * 12.0 + uTime * 0.4) * cos(vUv.y * 10.0 + uTime * 0.3);
          float cy = cos(vUv.x * 8.0 - uTime * 0.5) * sin(vUv.y * 14.0 + uTime * 0.2);
          float caustic = (cx + cy) * 0.5 + 0.5;
          caustic = smoothstep(0.35, 0.65, caustic);

          // Warm pond color with subtle variation
          vec3 base = vec3(0.89, 0.87, 0.82);
          vec3 highlight = vec3(0.95, 0.92, 0.86);
          vec3 color = mix(base, highlight, caustic * 0.4);

          gl_FragColor = vec4(color, 0.25);
        }
      `,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.z = -1;
    scene.add(water);

    // ---- Lily pad decorations ----
    const lilyPads = [];
    for (let i = 0; i < 5; i++) {
      const padSize = 0.3 + Math.random() * 0.4;
      // Lily pad: circle with a wedge cut out
      const padShape = new THREE.Shape();
      padShape.absarc(0, 0, padSize, 0.15, Math.PI * 2 - 0.15, false);
      padShape.lineTo(0, 0);

      const padGeo = new THREE.ShapeGeometry(padShape, 24);
      const green = new THREE.Color().setHSL(0.28 + Math.random() * 0.06, 0.35, 0.42 + Math.random() * 0.1);
      const padMat = new THREE.MeshBasicMaterial({ color: green, transparent: true, opacity: 0.35 });
      const pad = new THREE.Mesh(padGeo, padMat);

      pad.position.set(
        (Math.random() - 0.5) * viewSize * aspect * 1.6,
        (Math.random() - 0.5) * viewSize * 1.6,
        -0.5
      );
      pad.rotation.z = Math.random() * Math.PI * 2;
      scene.add(pad);
      lilyPads.push({ mesh: pad, bobSpeed: 0.3 + Math.random() * 0.3, bobAmount: 0.02 + Math.random() * 0.02 });
    }

    // ---- Create koi fish ----
    const fishCount = 6;
    const fishes = [];
    const bounds = { x: viewSize * aspect + 2, y: viewSize + 2 };

    for (let i = 0; i < fishCount; i++) {
      const preset = KOI_PRESETS[i % KOI_PRESETS.length];
      const size = 0.8 + Math.random() * 0.8;
      const mesh = createKoiMesh(preset.color, preset.accent, size);

      mesh.position.set(
        (Math.random() - 0.5) * bounds.x * 1.5,
        (Math.random() - 0.5) * bounds.y * 1.5,
        Math.random() * 0.5
      );
      mesh.scale.set(1, 1, 1);

      // Random initial direction
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.4 + Math.random() * 0.5;

      fishes.push({
        mesh,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        speed,
        size,
        turnTimer: Math.random() * 5,
        wiggleOffset: Math.random() * Math.PI * 2,
        wiggleSpeed: 3 + Math.random() * 2,
      });

      scene.add(mesh);
    }

    // ---- Ripples ----
    const ripples = [];

    // ---- Animation loop ----
    const clock = new THREE.Clock();
    let rippleTimer = 0;
    let animId;

    function animate() {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Update water shader
      waterMat.uniforms.uTime.value = elapsed;

      // Bob lily pads
      for (const lp of lilyPads) {
        lp.mesh.position.y += Math.sin(elapsed * lp.bobSpeed) * lp.bobAmount * dt;
      }

      // Update fish
      for (const fish of fishes) {
        // Wandering: occasionally change direction
        fish.turnTimer -= dt;
        if (fish.turnTimer <= 0) {
          fish.turnTimer = 2 + Math.random() * 4;
          const turnAngle = (Math.random() - 0.5) * Math.PI * 0.8;
          const cos = Math.cos(turnAngle);
          const sin = Math.sin(turnAngle);
          const nvx = fish.vx * cos - fish.vy * sin;
          const nvy = fish.vx * sin + fish.vy * cos;
          fish.vx = nvx;
          fish.vy = nvy;
        }

        // Soft boundary steering
        const px = fish.mesh.position.x;
        const py = fish.mesh.position.y;
        const margin = 1.5;
        const steer = 1.5;

        if (px > bounds.x - margin) fish.vx -= steer * dt;
        if (px < -bounds.x + margin) fish.vx += steer * dt;
        if (py > bounds.y - margin) fish.vy -= steer * dt;
        if (py < -bounds.y + margin) fish.vy += steer * dt;

        // Normalize speed
        const len = Math.sqrt(fish.vx * fish.vx + fish.vy * fish.vy);
        if (len > 0) {
          fish.vx = (fish.vx / len) * fish.speed;
          fish.vy = (fish.vy / len) * fish.speed;
        }

        // Move
        fish.mesh.position.x += fish.vx * dt;
        fish.mesh.position.y += fish.vy * dt;

        // Face direction of movement
        const targetAngle = Math.atan2(fish.vy, fish.vx);
        // Smooth rotation
        let angleDiff = targetAngle - fish.mesh.rotation.z;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        fish.mesh.rotation.z += angleDiff * 2.5 * dt;

        // Tail wiggle
        const tail = fish.mesh.getObjectByName('tail');
        if (tail) {
          tail.rotation.z = Math.sin(elapsed * fish.wiggleSpeed + fish.wiggleOffset) * 0.35;
        }

        // Slight body oscillation (scale breathing)
        const breathe = 1 + Math.sin(elapsed * 1.2 + fish.wiggleOffset) * 0.015;
        fish.mesh.scale.y = breathe;
      }

      // Spawn ripples occasionally
      rippleTimer -= dt;
      if (rippleTimer <= 0) {
        rippleTimer = 0.8 + Math.random() * 1.5;
        // Ripple near a random fish
        const f = fishes[Math.floor(Math.random() * fishes.length)];
        const r = createRipple(
          f.mesh.position.x + (Math.random() - 0.5) * 0.5,
          f.mesh.position.y + (Math.random() - 0.5) * 0.5
        );
        scene.add(r);
        ripples.push(r);
      }

      // Update ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.userData.age += dt;
        const t = r.userData.age / r.userData.maxAge;

        if (t >= 1) {
          scene.remove(r);
          r.geometry.dispose();
          r.material.dispose();
          ripples.splice(i, 1);
          continue;
        }

        const scale = 1 + t * 12;
        r.scale.set(scale, scale, 1);
        r.material.opacity = 0.2 * (1 - t);
      }

      renderer.render(scene, camera);
    }

    animate();

    // ---- Resize handler ----
    function onResize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const a = w / h;

      camera.left = -viewSize * a;
      camera.right = viewSize * a;
      camera.top = viewSize;
      camera.bottom = -viewSize;
      camera.updateProjectionMatrix();

      renderer.setSize(w, h);

      bounds.x = viewSize * a + 2;
      bounds.y = viewSize + 2;
    }

    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(animId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
