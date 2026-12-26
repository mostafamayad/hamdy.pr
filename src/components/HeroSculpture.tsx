import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Generates a high-resolution procedural knurled metal bump/roughness map
 * so the cinema lens focus & aperture barrels catch realistic micro-reflections.
 */
function createKnurlTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#505050';
  ctx.fillRect(0, 0, 512, 128);

  const ribs = 64;
  const w = 512 / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * w;
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#181818');
    grad.addColorStop(0.28, '#dcdcdc');
    grad.addColorStop(0.55, '#ffffff');
    grad.addColorStop(0.85, '#303030');
    grad.addColorStop(1, '#141414');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, w, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Generates a crisp circular front-bezel engraving texture (like a real ARRI/Leica lens):
 * aperture scale, focal length, cinema optics markings, and micro tick marks.
 */
function createFrontBezelTexture(): THREE.CanvasTexture {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#1d1d20';
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric machined turning grooves
  for (let r = 240; r < 500; r += 3.5) {
    ctx.strokeStyle = r % 7 === 0 ? 'rgba(255,255,255,0.085)' : 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Fine radial tick marks around the inner edge
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const isMajor = i % 6 === 0;
    const r0 = isMajor ? 332 : 344;
    const r1 = 362;
    ctx.strokeStyle = isMajor ? 'rgba(236,232,223,0.92)' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = isMajor ? 3.5 : 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  // Crisp engraved circular typography
  const drawArcText = (
    text: string,
    radius: number,
    startAngle: number,
    color: string,
    fontSize: number
  ) => {
    ctx.save();
    ctx.font = `700 ${fontSize}px "IBM Plex Mono", "Space Grotesk", monospace`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const step = (fontSize * 0.72) / radius;
    const total = step * (text.length - 1);
    for (let i = 0; i < text.length; i++) {
      const a = startAngle - total / 2 + i * step;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillText(text[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();
  };

  drawArcText('HAMDY FAYED · CINE PRIME', 408, -Math.PI / 2, '#ffffff', 34);
  drawArcText('35MM  T1.4  Ø77  ASPHERICAL', 408, Math.PI / 2, '#ece8df', 32);

  // Inner aperture scale stops
  const stops = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16'];
  stops.forEach((st, i) => {
    const a = -Math.PI * 0.72 + (i / (stops.length - 1)) * Math.PI * 0.65;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * 454, cy + Math.sin(a) * 454);
    ctx.rotate(a + Math.PI / 2);
    ctx.font = '600 22px "IBM Plex Mono", monospace';
    ctx.fillStyle = i === 0 ? '#ece8df' : 'rgba(255,255,255,0.58)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st, 0, 0);
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates a realistic curved overlapping aperture blade geometry
 * so the 9-blade iris diaphragm closes and breathes just like a cinema lens.
 */
function createApertureBladeGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.36, 0.08, 0.68, 0.34);
  shape.quadraticCurveTo(0.56, 0.54, 0.16, 0.58);
  shape.quadraticCurveTo(-0.08, 0.32, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

/**
 * Photorealistic Precision-Machined 3D Cinema Prime Lens
 * Replaces the second 'o' in "Portfolio" with crisp knurled barrels, engraved bezel,
 * 9-blade breathing iris diaphragm, and anti-reflective multi-coated optical glass.
 */
export function HeroSculpture({ paused = false }: { paused?: boolean }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    // Generous camera distance so the rotating lens is NEVER clipped on any side!
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 5.25);

    const isMobile = window.innerWidth <= 820 || window.matchMedia('(pointer: coarse)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.32;
    container.appendChild(renderer.domElement);

    const setSize = () => {
      const rect = container.getBoundingClientRect();
      const s = Math.max(120, Math.round(Math.max(rect.width, rect.height)));
      renderer.setSize(s, s, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
    };
    setSize();

    // Studio softbox reflection environment map (crisp Leica-style specular strips)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0b0b0b);

    const addSoftbox = (
      w: number,
      h: number,
      color: number,
      pos: [number, number, number]
    ) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
      );
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      envScene.add(m);
    };

    addSoftbox(11, 2.8, 0xffffff, [0, 5.2, 3.2]);
    addSoftbox(6, 4.0, 0xf0f7ff, [-4.8, 2.4, 3.4]);
    addSoftbox(7, 2.4, 0xedeae2, [4.6, -1.6, 3.2]);
    addSoftbox(8, 2.0, 0xd8dee6, [-3.6, -3.2, 3.0]);
    addSoftbox(12, 2.0, 0xffffff, [0, -5.0, 0.8]);
    addSoftbox(10, 4.0, 0xd8d8d0, [0, 0.2, 6.2]);

    const envRT = pmrem.fromScene(envScene, 0.025);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Dramatic 3-point cinema lighting rig for razor-sharp gunmetal separation
    const ambient = new THREE.AmbientLight(0xffffff, 0.48);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 3.6);
    keyLight.position.set(3.2, 4.2, 6.0);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xeef6ff, 1.5);
    fillLight.position.set(-4.0, 1.5, 4.5);
    scene.add(fillLight);

    const amberRim = new THREE.PointLight(0xf0ece4, 26, 16);
    amberRim.position.set(2.8, -2.0, 3.2);
    scene.add(amberRim);

    const tealRim = new THREE.PointLight(0xcdd6e0, 20, 16);
    tealRim.position.set(-3.0, 2.2, 2.8);
    scene.add(tealRim);

    const knurlTex = createKnurlTexture();
    const bezelTex = createFrontBezelTexture();

    // Materials — brighter machined gunmetal titanium so the lens pops off #0b0a09!
    const anodizedMat = new THREE.MeshStandardMaterial({
      color: 0x3b3c40,
      metalness: 0.9,
      roughness: 0.22,
      envMapIntensity: 1.85,
    });

    const knurledMat = new THREE.MeshStandardMaterial({
      color: 0x484a50,
      metalness: 0.88,
      roughness: 0.3,
      bumpMap: knurlTex,
      bumpScale: 0.052,
      envMapIntensity: 1.8,
    });

    const brushedChromeMat = new THREE.MeshStandardMaterial({
      color: 0xf4f4f0,
      metalness: 0.96,
      roughness: 0.12,
      envMapIntensity: 2.0,
    });

    const amberMetalMat = new THREE.MeshStandardMaterial({
      color: 0xedeae2,
      metalness: 0.92,
      roughness: 0.14,
      emissive: 0x45433f,
      emissiveIntensity: 0.35,
    });

    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0x2f3136,
      metalness: 0.78,
      roughness: 0.34,
      envMapIntensity: 1.45,
      side: THREE.DoubleSide,
    });

    const lensGroup = new THREE.Group();
    scene.add(lensGroup);

    // 1. Main Outer Cinema Barrel (Lathe profile for razor-sharp stepped bevels!)
    const profilePts = [
      new THREE.Vector2(0.84, -0.58),
      new THREE.Vector2(1.06, -0.58),
      new THREE.Vector2(1.12, -0.52),
      new THREE.Vector2(1.12, -0.18),
      new THREE.Vector2(1.18, -0.14),
      new THREE.Vector2(1.18, 0.28),
      new THREE.Vector2(1.22, 0.32),
      new THREE.Vector2(1.22, 0.56),
      new THREE.Vector2(1.16, 0.62),
      new THREE.Vector2(0.92, 0.62),
      new THREE.Vector2(0.82, 0.44),
      new THREE.Vector2(0.82, 0.12),
    ];
    // Lathe profile & materials (lighter segments on mobile phones for silky FPS)
    const latheSegs = isMobile ? 48 : 80;
    const torusSegs = isMobile ? 48 : 80;
    const barrelGeo = new THREE.LatheGeometry(profilePts, latheSegs);
    barrelGeo.rotateX(Math.PI / 2);
    const barrel = new THREE.Mesh(barrelGeo, anodizedMat);
    lensGroup.add(barrel);

    // 2. Knurled Tactile Focus Grip Ring
    const gripGeo = new THREE.CylinderGeometry(1.195, 1.195, 0.36, latheSegs, 1, true);
    gripGeo.rotateX(Math.PI / 2);
    const grip = new THREE.Mesh(gripGeo, knurledMat);
    grip.position.z = 0.06;
    lensGroup.add(grip);

    // 3. Machined Brushed-Chrome Rear Mount Collar
    const rearRingGeo = new THREE.TorusGeometry(1.1, 0.026, 14, torusSegs);
    const rearRing = new THREE.Mesh(rearRingGeo, brushedChromeMat);
    rearRing.position.z = -0.32;
    lensGroup.add(rearRing);

    // 4. Engraved Front Cinema Bezel Ring (with HAMDY FAYED · CINE PRIME & T1.4 scale!)
    const bezelGeo = new THREE.RingGeometry(0.68, 1.18, 96);
    const pos = bezelGeo.attributes.position;
    const uv = bezelGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      uv.setXY(i, x / 2.38 + 0.5, y / 2.38 + 0.5);
    }
    const bezelMat = new THREE.MeshStandardMaterial({
      map: bezelTex,
      metalness: 0.55,
      roughness: 0.28,
      envMapIntensity: 1.6,
    });
    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    bezel.position.z = 0.625;
    lensGroup.add(bezel);

    // Outer chamfered bright silver rim ring — defines crisp Leica silhouette!
    const frontRimGeo = new THREE.TorusGeometry(1.19, 0.032, 22, 96);
    const frontRim = new THREE.Mesh(frontRimGeo, brushedChromeMat);
    frontRim.position.z = 0.61;
    lensGroup.add(frontRim);

    // 5. Stepped Inner Filter-Thread Grooves
    [0.54, 0.49, 0.44].forEach((z, idx) => {
      const trGeo = new THREE.TorusGeometry(0.76 + idx * 0.025, 0.011, 14, 96);
      const tr = new THREE.Mesh(trGeo, idx === 1 ? amberMetalMat : brushedChromeMat);
      tr.position.z = z;
      lensGroup.add(tr);
    });

    // 6. Signature Surgical Kodak-Amber Focus Accent Ring + Index Dot
    const accentRingGeo = new THREE.TorusGeometry(1.19, 0.018, 18, 96);
    const accentRing = new THREE.Mesh(accentRingGeo, amberMetalMat);
    accentRing.position.z = 0.32;
    lensGroup.add(accentRing);

    const indexDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 20, 20),
      amberMetalMat
    );
    indexDot.position.set(0, 1.19, 0.34);
    lensGroup.add(indexDot);

    // 7. Tiny Machined Perimeter Screws on the Front Housing
    const screwGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16);
    screwGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const s = new THREE.Mesh(screwGeo, brushedChromeMat);
      s.position.set(Math.cos(a) * 1.135, Math.sin(a) * 1.135, 0.62);
      lensGroup.add(s);
    }

    // 8. Dark Recessed Optical Chamber Behind Iris
    const chamberGeo = new THREE.CircleGeometry(0.76, 64);
    const chamber = new THREE.Mesh(
      chamberGeo,
      new THREE.MeshBasicMaterial({ color: 0x050608 })
    );
    chamber.position.z = 0.02;
    lensGroup.add(chamber);

    // Deep Inner Optical Element Glint (subtle teal/violet coating glow deep inside)
    const deepGlassGeo = new THREE.SphereGeometry(0.46, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.48);
    deepGlassGeo.rotateX(Math.PI / 2);
    const deepGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0e2a36,
      emissive: 0x163844,
      emissiveIntensity: 0.45,
      metalness: 0.25,
      roughness: 0.04,
      iridescence: 1.0,
      iridescenceIOR: 1.65,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
    });
    const deepGlass = new THREE.Mesh(deepGlassGeo, deepGlassMat);
    deepGlass.position.z = -0.14;
    lensGroup.add(deepGlass);

    // 9. Authentic 9-Blade Overlapping Curved Iris Diaphragm (BREATHES open & closed!)
    const bladeGeo = createApertureBladeGeometry();
    const bladePivots: THREE.Group[] = [];
    const bladeCount = 9;
    const irisGroup = new THREE.Group();
    irisGroup.position.z = 0.2;
    lensGroup.add(irisGroup);

    for (let i = 0; i < bladeCount; i++) {
      const a = (i / bladeCount) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.position.set(Math.cos(a) * 0.62, Math.sin(a) * 0.62, i * 0.0025);
      pivot.rotation.z = a;
      const mesh = new THREE.Mesh(bladeGeo, bladeMat);
      mesh.position.set(-0.18, 0.2, 0);
      mesh.rotation.z = 0.42;
      pivot.add(mesh);
      irisGroup.add(pivot);
      bladePivots.push(pivot);
    }

    // 10. Multi-Coated Convex Optical Front Glass Dome
    const frontGlassGeo = new THREE.SphereGeometry(
      1.08,
      64,
      36,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.23
    );
    frontGlassGeo.rotateX(Math.PI / 2);
    const frontGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdff6ff,
      metalness: 0.06,
      roughness: 0.03,
      transparent: true,
      opacity: 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      iridescence: 1.0,
      iridescenceIOR: 1.48,
      iridescenceThicknessRange: [180, 520],
      envMapIntensity: 2.2,
      depthWrite: false,
    });
    const frontGlass = new THREE.Mesh(frontGlassGeo, frontGlassMat);
    frontGlass.position.z = -0.52;
    lensGroup.add(frontGlass);

    // Subtle pointer tracking
    const targetRot = { x: 0.16, y: -0.22 };
    const onPointerMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      targetRot.y = nx * 0.85;
      targetRot.x = ny * 0.62;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', setSize);

    let raf = 0;
    let isVisible = true;
    const clock = new THREE.Clock();

    // On mobile, skip redundant per-frame point-light updates & use smooth low-cost rotation
    let lastRender = 0;
    const minFrameGap = isMobile ? 33 : 0; // ~30fps cap on phones saves battery & stops stutter

    const animate = (now = 0) => {
      if (!isVisible) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(animate);
      if (pausedRef.current) return;
      if (minFrameGap && now - lastRender < minFrameGap) return;
      lastRender = now;
      const t = clock.getElapsedTime();

      // Smooth luxury turntable sway + mouse follow
      lensGroup.rotation.y +=
        (targetRot.y + Math.sin(t * 0.52) * 0.26 - lensGroup.rotation.y) * 0.06;
      lensGroup.rotation.x +=
        (targetRot.x + Math.cos(t * 0.42) * 0.14 - lensGroup.rotation.x) * 0.06;
      lensGroup.rotation.z = Math.sin(t * 0.28) * 0.04;

      // Real iris aperture breathing (f/1.4 <-> f/5.6 smooth cycle)
      const apertureSwing = Math.sin(t * 0.85) * 0.22 + 0.1;
      bladePivots.forEach((pivot, i) => {
        const baseA = (i / bladeCount) * Math.PI * 2;
        pivot.rotation.z = baseA + apertureSwing;
        const blade = pivot.children[0] as THREE.Mesh;
        blade.rotation.z = 0.4 + apertureSwing * 0.9;
      });

      if (!isMobile) {
        amberRim.position.x = Math.cos(t * 0.7) * 3.0;
        amberRim.position.y = Math.sin(t * 0.55) * 2.2;
      }

      renderer.render(scene, camera);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !raf) animate();
      },
      { rootMargin: '120px' }
    );
    observer.observe(container);
    // Render one crisp initial frame immediately
    renderer.render(scene, camera);

    return () => {
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', setSize);
      knurlTex.dispose();
      bezelTex.dispose();
      barrelGeo.dispose();
      gripGeo.dispose();
      rearRingGeo.dispose();
      bezelGeo.dispose();
      frontRimGeo.dispose();
      accentRingGeo.dispose();
      screwGeo.dispose();
      chamberGeo.dispose();
      deepGlassGeo.dispose();
      bladeGeo.dispose();
      frontGlassGeo.dispose();
      envRT.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // GPU-friendly container without costly dynamic drop-shadow filters over WebGL
  return <div ref={mountRef} className="hero-orb-webgl" aria-hidden="true" />;
}
