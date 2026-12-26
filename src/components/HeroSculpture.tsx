import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Real Three.js PBR Chrome + Acid-Lime Liquid Sculpture
 * Replaces the second 'o' in "Portfolio" with a studio-lit 3D cinema torus lens.
 */
export function HeroSculpture() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 4.15);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const setSize = () => {
      const rect = container.getBoundingClientRect();
      const s = Math.max(80, Math.round(Math.max(rect.width, rect.height)));
      renderer.setSize(s, s, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
    };
    setSize();

    // Procedural high-contrast studio reflection map via PMREMGenerator
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0c0d0c);

    // Bright softbox strips for razor-sharp chrome reflections
    const stripGeo = new THREE.PlaneGeometry(8, 2.2);
    const strip1 = new THREE.Mesh(
      stripGeo,
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    strip1.position.set(0, 5, 2);
    strip1.lookAt(0, 0, 0);
    envScene.add(strip1);

    const strip2 = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 1.4),
      new THREE.MeshBasicMaterial({ color: 0xe8a848, side: THREE.DoubleSide })
    );
    strip2.position.set(4.5, -1.5, 2.5);
    strip2.lookAt(0, 0, 0);
    envScene.add(strip2);

    const strip3 = new THREE.Mesh(
      new THREE.PlaneGeometry(5, 3),
      new THREE.MeshBasicMaterial({ color: 0xd9e8ff, side: THREE.DoubleSide })
    );
    strip3.position.set(-4.5, 2, -2);
    strip3.lookAt(0, 0, 0);
    envScene.add(strip3);

    const strip4 = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 1.2),
      new THREE.MeshBasicMaterial({ color: 0x7a5424, side: THREE.DoubleSide })
    );
    strip4.position.set(0, -4.8, -1.5);
    strip4.lookAt(0, 0, 0);
    envScene.add(strip4);

    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Lighting rig
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
    keyLight.position.set(3, 4, 5);
    scene.add(keyLight);

    const limeRim = new THREE.PointLight(0xe8a848, 18, 12);
    limeRim.position.set(2.4, -1.6, 2.2);
    scene.add(limeRim);

    const coolRim = new THREE.PointLight(0xe6f0ff, 10, 12);
    coolRim.position.set(-2.6, 2.2, 2.0);
    scene.add(coolRim);

    // Master sculpture group
    const group = new THREE.Group();
    scene.add(group);

    // Outer organic liquid-chrome torus (cinema lens barrel inspiration)
    const torusGeo = new THREE.TorusGeometry(0.92, 0.36, 48, 120);
    const posAttr = torusGeo.attributes.position;
    const basePositions = new Float32Array(posAttr.array.length);
    basePositions.set(posAttr.array);

    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f5f0,
      metalness: 0.96,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.65,
      iridescence: 0.45,
      iridescenceIOR: 1.5,
    });
    const torus = new THREE.Mesh(torusGeo, chromeMat);
    group.add(torus);

    // Inner precision acid-lime anodized aperture ring
    const innerRingGeo = new THREE.TorusGeometry(0.58, 0.032, 20, 96);
    const limeMat = new THREE.MeshStandardMaterial({
      color: 0xe8a848,
      emissive: 0xa86c16,
      emissiveIntensity: 0.85,
      metalness: 0.4,
      roughness: 0.25,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, limeMat);
    innerRing.position.z = 0.22;
    group.add(innerRing);

    const backRing = innerRing.clone();
    backRing.position.z = -0.22;
    group.add(backRing);

    // Floating aperture blades inside the glass hole
    const bladesGroup = new THREE.Group();
    const bladeGeo = new THREE.BoxGeometry(0.42, 0.04, 0.025);
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0x1a1c19,
      metalness: 0.88,
      roughness: 0.22,
    });
    const bladeCount = 7;
    for (let i = 0; i < bladeCount; i++) {
      const a = (i / bladeCount) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      blade.position.set(Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0);
      blade.rotation.z = a + 0.9;
      bladesGroup.add(blade);
    }
    group.add(bladesGroup);

    // Center crystal focus sphere
    const coreGeo = new THREE.SphereGeometry(0.14, 32, 32);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xe8a848,
      emissive: 0xffbe55,
      emissiveIntensity: 0.5,
      metalness: 0.2,
      roughness: 0.05,
      clearcoat: 1,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    // Subtle pointer tracking
    const targetRot = { x: 0.16, y: -0.22 };
    const onPointerMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      targetRot.y = nx * 0.95;
      targetRot.x = ny * 0.72;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', setSize);

    let raf = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Subtle organic liquid chrome wave on the torus vertices
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = basePositions[i];
        const by = basePositions[i + 1];
        const bz = basePositions[i + 2];
        const len = Math.hypot(bx, by, bz) || 1;
        const ripple =
          Math.sin(bx * 3.4 + t * 1.45) * 0.028 +
          Math.cos(by * 3.8 - t * 1.15) * 0.026 +
          Math.sin(bz * 4.5 + t * 1.8) * 0.016;
        arr[i] = bx + (bx / len) * ripple;
        arr[i + 1] = by + (by / len) * ripple;
        arr[i + 2] = bz + (bz / len) * ripple;
      }
      posAttr.needsUpdate = true;
      torusGeo.computeVertexNormals();

      // Smooth breathing rotation + cursor tracking
      group.rotation.y += (targetRot.y + Math.sin(t * 0.6) * 0.24 - group.rotation.y) * 0.06;
      group.rotation.x += (targetRot.x + Math.cos(t * 0.45) * 0.14 - group.rotation.x) * 0.06;
      group.rotation.z = Math.sin(t * 0.35) * 0.08;

      bladesGroup.rotation.z = t * 0.55;
      const corePulse = 1 + Math.sin(t * 2.4) * 0.14;
      core.scale.setScalar(corePulse);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', setSize);
      torusGeo.dispose();
      chromeMat.dispose();
      innerRingGeo.dispose();
      limeMat.dispose();
      bladeGeo.dispose();
      bladeMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      envRT.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="hero-orb-webgl" aria-hidden="true" />;
}
