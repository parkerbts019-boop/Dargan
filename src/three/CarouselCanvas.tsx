import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  attachStudioEnvironment,
  attachStudioSoftboxes,
  createBrushedMetalRoughnessMap,
  createConfiguredRenderer,
  createContactShadowTexture,
  createWalnutWoodMaps,
  detectSoftwareGl,
  disposeObject3D,
} from './threeUtils';
import { buildRealisticPhone, buildRealisticQrStand } from './realisticModels';

interface CarouselCanvasProps {
  activeOfferIndex: number;
  selectedCommerce: string;
}

export function CarouselCanvas({ activeOfferIndex, selectedCommerce }: CarouselCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeOfferRef = useRef(activeOfferIndex);
  const commerceRef = useRef(selectedCommerce);
  const redrawFnsRef = useRef<Array<(label?: string) => void>>([]);
  const visibleRef = useRef(true);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    activeOfferRef.current = activeOfferIndex;
  }, [activeOfferIndex]);

  useEffect(() => {
    commerceRef.current = selectedCommerce;
    redrawFnsRef.current.forEach((fn) => fn(selectedCommerce));
  }, [selectedCommerce]);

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

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    camera.position.set(0, 0.65, 6.2);
    camera.lookAt(0, 0.05, 0);

    const hemi = new THREE.HemisphereLight(0xf6efe4, 0x1a302c, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.9);
    keyLight.position.set(3, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4b06a, 1.05);
    rimLight.position.set(-4, 2, -2);
    scene.add(rimLight);

    const shadowTex = createContactShadowTexture(renderer);
    const floorShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(10.5, 3.4),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.45 }),
    );
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.y = -1.28;
    scene.add(floorShadow);

    const brushedMap = createBrushedMetalRoughnessMap(renderer);
    const { map: walnutMap, bumpMap: walnutBump } = createWalnutWoodMaps(renderer);

    const carouselGroup = new THREE.Group();
    scene.add(carouselGroup);

    const spacing = 3.5;

    // --- Item 0: Vitrine Web & Panier WhatsApp (Realistic Titanium Phone) ---
    const item0 = new THREE.Group();
    item0.position.x = 0;
    const phone0 = buildRealisticPhone({
      renderer,
      brushedMap,
      scale: 0.6,
      screenMode: 'configurator',
      commerceLabel: commerceRef.current,
    });
    item0.add(phone0.group);

    // --- Item 1: QR Code Table & Fidélité Wallet (Realistic Walnut & Brass QR Stand) ---
    const item1 = new THREE.Group();
    item1.position.x = spacing;
    const qr1 = buildRealisticQrStand({
      renderer,
      brushedMap,
      walnutMap,
      walnutBump,
      scale: 1.08,
      subtitle: commerceRef.current,
    });
    qr1.group.position.y = -0.98;
    item1.add(qr1.group);

    // --- Item 2: Pack Complet (Realistic Phone + Realistic QR Stand Side by Side) ---
    const item2 = new THREE.Group();
    item2.position.x = spacing * 2;
    const comboPhone = buildRealisticPhone({
      renderer,
      brushedMap,
      scale: 0.56,
      screenMode: 'configurator',
      commerceLabel: commerceRef.current,
    });
    comboPhone.group.position.set(-0.52, 0.04, 0.14);
    comboPhone.group.rotation.y = 0.22;

    const comboQr = buildRealisticQrStand({
      renderer,
      brushedMap,
      walnutMap,
      walnutBump,
      scale: 0.86,
      subtitle: commerceRef.current,
    });
    comboQr.group.position.set(0.66, -0.94, -0.08);
    comboQr.group.rotation.y = -0.24;

    item2.add(comboPhone.group, comboQr.group);

    const items = [item0, item1, item2];
    items.forEach((it) => carouselGroup.add(it));
    redrawFnsRef.current = [
      phone0.redrawScreen,
      qr1.redrawQr,
      comboPhone.redrawScreen,
      comboQr.redrawQr,
    ];

    const resize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 360;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 560 ? 6.9 : 5.7;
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
      redrawFnsRef.current.forEach((fn) => fn(commerceRef.current));
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let frameId = 0;
    let currentX = 0;
    let disposed = false;

    const updateScene = (elapsed: number, delta: number) => {
      const targetX = -activeOfferRef.current * spacing;
      currentX = THREE.MathUtils.damp(currentX, targetX, 5.5, delta);
      carouselGroup.position.x = currentX;

      items.forEach((item, idx) => {
        const dist = Math.abs(currentX + idx * spacing);
        const focus = THREE.MathUtils.clamp(1 - dist / spacing, 0, 1);
        const scale = 0.78 + focus * 0.25;
        item.scale.setScalar(scale);
        item.position.y = (reducedMotion ? 0 : Math.sin(elapsed * 1.5 + idx * 1.2) * 0.045) + focus * 0.06;
        item.rotation.y = reducedMotion ? 0 : Math.sin(elapsed * 0.65 + idx) * 0.14 * focus;
      });

      if (!reducedMotion) {
        qr1.scanLaser.position.y = Math.sin(elapsed * 2.5) * 0.36;
        comboQr.scanLaser.position.y = Math.sin(elapsed * 2.5 + 1) * 0.36;
      }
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
  }, []);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex items-center justify-center rounded-3xl bg-[#0B1F1D] text-[#F4EFE6] p-8 text-center">
        <p className="font-display text-xl font-bold">Aperçu Solution DARGAN #{activeOfferIndex + 1}</p>
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full pointer-events-none" aria-hidden="true" />;
}
