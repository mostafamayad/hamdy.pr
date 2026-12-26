import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Real Three.js 3D Dotted Rolling Terrain + Glowing Acid-Lime Winding Road
 * Flies forward smoothly as the user scrolls through the 6 About Journey stops.
 */
export function TerrainScene({
  progressRef,
}: {
  progressRef: React.MutableRefObject<number>;
}) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const isMobile = window.innerWidth <= 820 || window.matchMedia('(pointer: coarse)').matches;
    scene.fog = new THREE.FogExp2(0x060707, 0.048);

    const camera = new THREE.PerspectiveCamera(
      52,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      140
    );
    camera.position.set(0, 3.6, 12);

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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // Optimized dotted rolling terrain (crisp look at ~3× fewer vertex updates)
    const cols = isMobile ? 32 : 54;
    const rows = isMobile ? 26 : 42;
    const count = cols * rows;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cBase = new THREE.Color(0x889088);
    const cRoad = new THREE.Color(0xece8df);
    const cDim = new THREE.Color(0x282c28);

    const roadX = (z: number) => Math.sin(z * 0.14) * 3.8 + Math.cos(z * 0.07) * 1.4;

    const geo = new THREE.BufferGeometry();
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c - cols / 2) * 0.62;
        const z = -r * 0.72 + 10;
        positions[idx * 3] = x;
        positions[idx * 3 + 1] = 0;
        positions[idx * 3 + 2] = z;
        colors[idx * 3] = cBase.r;
        colors[idx * 3 + 1] = cBase.g;
        colors[idx * 3 + 2] = cBase.b;
        idx++;
      }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Soft circular dot texture so points look crisp & luminous
    const dotCanvas = document.createElement('canvas');
    dotCanvas.width = 32;
    dotCanvas.height = 32;
    const dctx = dotCanvas.getContext('2d')!;
    const grad = dctx.createRadialGradient(16, 16, 0, 16, 16, 15);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.45, 'rgba(255,255,255,0.85)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    dctx.fillStyle = grad;
    dctx.fillRect(0, 0, 32, 32);
    const dotTex = new THREE.CanvasTexture(dotCanvas);

    const mat = new THREE.PointsMaterial({
      size: 0.28,
      map: dotTex,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    // Concentric glowing target rings at the end of the journey (Exhibitions)
    const ringGroup = new THREE.Group();
    [1.6, 2.9, 4.3].forEach((radius, i) => {
      const rGeo = new THREE.TorusGeometry(radius, 0.035, 10, 96);
      const rMat = new THREE.MeshBasicMaterial({
        color: i === 0 ? 0xece8df : 0xffffff,
        transparent: true,
        opacity: i === 0 ? 0.55 : 0.16,
      });
      const ring = new THREE.Mesh(rGeo, rMat);
      ring.rotation.x = Math.PI / 2;
      ringGroup.add(ring);
    });
    ringGroup.position.set(0, 0.35, -34);
    scene.add(ringGroup);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    let isVisible = false;
    let smoothProg = 0;
    const clock = new THREE.Clock();
    const posArr = geo.attributes.position.array as Float32Array;
    const colArr = geo.attributes.color.array as Float32Array;

    const render = () => {
      if (!isVisible) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(render);
      const t = clock.getElapsedTime();
      smoothProg += (progressRef.current - smoothProg) * 0.08;

      const travel = smoothProg * 26 + t * 0.85;
      let i = 0;
      const xStep = isMobile ? 1.05 : 0.72;
      const zStep = isMobile ? 1.15 : 0.88;
      for (let r = 0; r < rows; r++) {
        const zLocal = -r * zStep + 10;
        const zWorld = zLocal - travel;
        const rCenter = roadX(zWorld);
        for (let c = 0; c < cols; c++) {
          const x = (c - cols / 2) * xStep;
          posArr[i * 3] = x;
          posArr[i * 3 + 2] = zLocal;
          const dist = Math.abs(x - rCenter);
          const roadMask = Math.exp(-(dist * dist) / 2.2);
          const hill =
            (Math.sin(x * 0.24 + t * 0.15) * Math.cos(zWorld * 0.18) * 1.9 +
              Math.sin(x * 0.55 - zWorld * 0.28) * 0.55) *
            (1 - roadMask * 0.92);

          posArr[i * 3 + 1] = hill - 0.8 + roadMask * 0.25;

          const isEdge = dist < 0.75 || Math.abs(dist - 1.35) < 0.16;
          if (isEdge) {
            const glow = dist < 0.22 ? 1.0 : 0.72;
            colArr[i * 3] = cRoad.r * glow;
            colArr[i * 3 + 1] = cRoad.g * glow;
            colArr[i * 3 + 2] = cRoad.b * glow;
          } else {
            const hNorm = Math.min(1, Math.max(0, (hill + 1.8) / 3.8));
            colArr[i * 3] = cDim.r + (cBase.r - cDim.r) * hNorm;
            colArr[i * 3 + 1] = cDim.g + (cBase.g - cDim.g) * hNorm;
            colArr[i * 3 + 2] = cDim.b + (cBase.b - cDim.b) * hNorm;
          }
          i++;
        }
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;

      // Smooth camera glide along the road
      const lookRoad = roadX(-travel - 10);
      camera.position.x = roadX(-travel + 8) * 0.32;
      camera.position.y = 3.55 - smoothProg * 0.55 + Math.sin(t * 0.5) * 0.12;
      camera.lookAt(lookRoad * 0.35, -0.35, -14);

      // Reveal concentric rings near the end of journey
      const ringReveal = Math.max(0, (smoothProg - 0.65) / 0.35);
      ringGroup.position.x = roadX(-travel - 22) * 0.4;
      ringGroup.position.z = -38 + ringReveal * 22;
      ringGroup.rotation.z = t * 0.18;
      ringGroup.visible = ringReveal > 0.02;

      renderer.render(scene, camera);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !raf) render();
      },
      { rootMargin: '150px' }
    );
    observer.observe(container);

    return () => {
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      geo.dispose();
      mat.dispose();
      dotTex.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  return <div ref={mountRef} className="terrain-webgl" aria-hidden="true" />;
}
