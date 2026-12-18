import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  attachStudioEnvironment,
  attachStudioSoftboxes,
  createBrushedMetalRoughnessMap,
  createConfiguredRenderer,
  createProceduralTexture,
  createWalnutWoodMaps,
  detectSoftwareGl,
  disposeObject3D,
  drawRoundedRect,
} from './threeUtils';
import { buildRealisticPhone, buildRealisticQrStand } from './realisticModels';

interface HeroShowcaseCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

export function HeroShowcaseCanvas({ scrollProgressRef }: HeroShowcaseCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const visibleRef = useRef(true);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX / window.innerWidth - 0.5;
      pointerRef.current.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    let renderer: THREE.WebGLRenderer;
    const isSoftwareGl = detectSoftwareGl();

    try {
      renderer = createConfiguredRenderer(canvas, isSoftwareGl);
    } catch {
      setWebglFailed(true);
      container.removeChild(canvas);
      return;
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const envTex = attachStudioEnvironment(renderer, scene);
    attachStudioSoftboxes(scene, isSoftwareGl);

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
    camera.position.set(0, 0.15, 7.6);

    const hemi = new THREE.HemisphereLight(0xd9f0eb, 0x091917, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.9);
    keyLight.position.set(3.5, 5, 5.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff6b45, 1.35);
    rimLight.position.set(-4.5, -1.5, 3);
    scene.add(rimLight);

    const brushedMap = createBrushedMetalRoughnessMap(renderer);
    const { map: walnutMap, bumpMap: walnutBump } = createWalnutWoodMaps(renderer);

    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    // 1. Ultra-Realistic Smartphone Centerpiece
    const { group: phoneGroup, redrawScreen } = buildRealisticPhone({
      renderer,
      brushedMap,
      scale: 0.96,
      screenMode: 'menu',
      commerceLabel: 'Le Grill du Port',
    });
    heroGroup.add(phoneGroup);

    // 2. Realistic Floating Walnut + Brass QR Stand
    const { group: qrStand, scanLaser, redrawQr } = buildRealisticQrStand({
      renderer,
      brushedMap,
      walnutMap,
      walnutBump,
      scale: 0.62,
      subtitle: 'Menu · Fidélité · WhatsApp',
    });
    qrStand.position.set(-1.55, 0.72, 0.3);
    qrStand.rotation.set(0.12, 0.35, -0.06);
    heroGroup.add(qrStand);

    // 3. Realistic Floating WhatsApp Order Confirmation Glass Card (no service price!)
    const ticketTex = createProceduralTexture(520, 220, renderer, (ctx, w, h) => {
      ctx.fillStyle = '#F4EFE6';
      drawRoundedRect(ctx, 8, 8, w - 16, h - 16, 30);
      ctx.fill();
      ctx.strokeStyle = '#B9975B';
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.fillStyle = '#0B1F1D';
      ctx.font = '800 28px "Bricolage Grotesque", sans-serif';
      ctx.fillText('Commande WhatsApp reçue', 36, 68);

      ctx.fillStyle = '#4B635E';
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('2× Poulet Braisé · Sans piment · Alloco', 36, 114);

      ctx.fillStyle = '#FF5226';
      drawRoundedRect(ctx, 36, 140, w - 72, 50, 25);
      ctx.fill();
      ctx.fillStyle = '#091715';
      ctx.font = '800 21px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Zéro appel manqué · Ticket validé', w / 2, 173);
      ctx.textAlign = 'left';
    });

    const ticketGroup = new THREE.Group();
    const ticketFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.94, 0.86, 0.05),
      new THREE.MeshPhysicalMaterial({
        color: 0xd2ad65,
        metalness: 0.9,
        roughness: 0.22,
        roughnessMap: brushedMap,
      }),
    );
    const ticketFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.88, 0.8),
      new THREE.MeshBasicMaterial({ map: ticketTex.texture }),
    );
    ticketFace.position.z = 0.027;
    const ticketGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 0.82),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        clearcoat: 1.0,
        roughness: 0.04,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      }),
    );
    ticketGlass.position.z = 0.029;
    ticketGroup.add(ticketFrame, ticketFace, ticketGlass);
    ticketGroup.position.set(1.32, -0.95, 0.48);
    ticketGroup.rotation.set(-0.08, -0.28, 0.04);
    heroGroup.add(ticketGroup);

    // 4. Precision Brushed Brass Ring
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd2ad65,
      metalness: 0.92,
      roughness: 0.2,
      roughnessMap: brushedMap,
      anisotropy: 0.8,
    });
    const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.015, 16, 110), brassMat);
    orbitRing.rotation.set(1.22, 0.25, 0);
    heroGroup.add(orbitRing);

    const resize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 768 ? 9.5 : 7.6;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const observer = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    observer.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    document.fonts?.ready.then(() => {
      redrawScreen();
      redrawQr();
      ticketTex.redraw();
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let frameId = 0;
    let smoothedScroll = 0;
    let disposed = false;

    const updateScene = (elapsed: number, delta: number) => {
      const targetScroll = scrollProgressRef.current;
      smoothedScroll = THREE.MathUtils.damp(smoothedScroll, targetScroll, 5.5, delta);

      const desktopOffset = camera.aspect > 1.0 ? 1.55 : 0;
      const mobileYOffset = camera.aspect <= 1.0 ? -0.35 : 0;

      const hoverY = reducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.07;
      heroGroup.position.x = THREE.MathUtils.lerp(desktopOffset, 0, smoothedScroll);
      heroGroup.position.y = mobileYOffset + hoverY + smoothedScroll * 1.55;
      heroGroup.rotation.x = THREE.MathUtils.lerp(
        -0.06 + pointerRef.current.y * 0.14,
        -0.95,
        smoothedScroll,
      );
      heroGroup.rotation.y = THREE.MathUtils.lerp(
        -0.36 + pointerRef.current.x * 0.28 + (reducedMotion ? 0 : Math.sin(elapsed * 0.55) * 0.12),
        0.24,
        smoothedScroll,
      );
      heroGroup.rotation.z = THREE.MathUtils.lerp(0.03, -0.18, smoothedScroll);

      const scaleTarget = 1 - smoothedScroll * 0.22;
      heroGroup.scale.setScalar(scaleTarget);

      ticketGroup.position.y = -0.95 + (reducedMotion ? 0 : Math.sin(elapsed * 1.8 + 1) * 0.05);
      qrStand.position.y = 0.72 + (reducedMotion ? 0 : Math.cos(elapsed * 1.6) * 0.05);
      scanLaser.position.y = reducedMotion ? 0 : Math.sin(elapsed * 2.6) * 0.42;
      orbitRing.rotation.z = reducedMotion ? 0 : elapsed * 0.16;
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      if (visibleRef.current) {
        updateScene(elapsed, delta);
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      disposeObject3D(scene);
      brushedMap.dispose();
      walnutMap.dispose();
      walnutBump.dispose();
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [scrollProgressRef]);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex items-center justify-center p-8">
        <div className="w-64 rounded-3xl border border-[#B9975B]/40 bg-[#122E2B] p-6 text-center">
          <p className="text-xs uppercase tracking-widest text-[#B9975B] mb-2">Vitrine WhatsApp</p>
          <p className="text-lg font-bold text-[#F4EFE6]">Menu &amp; Commandes 24h/24</p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full pointer-events-none" aria-hidden="true" />;
}
