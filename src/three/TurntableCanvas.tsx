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
import {
  buildRealisticKitchenStation,
  buildRealisticPhone,
  buildRealisticQrStand,
} from './realisticModels';

interface TurntableCanvasProps {
  activeIndex: number;
}

export function TurntableCanvas({ activeIndex }: TurntableCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeIndexRef = useRef(activeIndex);
  const pointerRef = useRef({ x: 0, y: 0 });
  const visibleRef = useRef(true);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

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

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        pointerRef.current.x = (e.clientX - rect.left) / rect.width - 0.5;
        pointerRef.current.y = (e.clientY - rect.top) / rect.height - 0.5;
      }
    };
    container.addEventListener('pointermove', onPointerMove, { passive: true });

    const scene = new THREE.Scene();
    const envTex = attachStudioEnvironment(renderer, scene);
    attachStudioSoftboxes(scene, isSoftwareGl);

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    camera.position.set(0, 2.3, 7.0);
    camera.lookAt(0, 0.42, 0);

    const hemi = new THREE.HemisphereLight(0xf6efe4, 0x2b3e3a, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4df, 2.0);
    keyLight.position.set(4, 6, 5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4b06a, 1.1);
    rimLight.position.set(-5, 3, -3);
    scene.add(rimLight);

    const shadowTex = createContactShadowTexture(renderer);
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(6.2, 6.2),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      }),
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -0.46;
    scene.add(contactShadow);

    const brushedMap = createBrushedMetalRoughnessMap(renderer);
    const { map: walnutMap, bumpMap: walnutBump } = createWalnutWoodMaps(renderer);

    // --- Realistic Lathe-Turned Walnut & Brass Hospitality Serving Tray ---
    const turntable = new THREE.Group();
    scene.add(turntable);

    const walnutMat = new THREE.MeshPhysicalMaterial({
      map: walnutMap,
      bumpMap: walnutBump,
      bumpScale: 0.018,
      roughness: 0.4,
      metalness: 0.04,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2,
    });

    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd2ad65,
      metalness: 0.92,
      roughness: 0.2,
      roughnessMap: brushedMap,
      anisotropy: 0.85,
    });

    const trayProfile = [
      new THREE.Vector2(0.0, -0.18),
      new THREE.Vector2(2.15, -0.18),
      new THREE.Vector2(2.42, -0.12),
      new THREE.Vector2(2.48, 0.02),
      new THREE.Vector2(2.4, 0.04),
      new THREE.Vector2(2.3, -0.05),
      new THREE.Vector2(0.0, -0.05),
    ];
    const trayMesh = new THREE.Mesh(new THREE.LatheGeometry(trayProfile, 64), walnutMat);
    trayMesh.receiveShadow = true;
    trayMesh.castShadow = true;
    turntable.add(trayMesh);

    const trayRim = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.025, 16, 80), brassMat);
    trayRim.rotation.x = Math.PI / 2;
    trayRim.position.y = 0.03;
    turntable.add(trayRim);

    const footProfile = [
      new THREE.Vector2(0.0, -0.45),
      new THREE.Vector2(1.36, -0.45),
      new THREE.Vector2(1.22, -0.34),
      new THREE.Vector2(1.06, -0.18),
      new THREE.Vector2(0.0, -0.18),
    ];
    const trayFoot = new THREE.Mesh(new THREE.LatheGeometry(footProfile, 48), brassMat);
    turntable.add(trayFoot);

    const radius = 1.38;

    // --- Station 0: Appel manqué -> Realistic Titanium Smartphone on Milled Brass Dock ---
    const station0 = new THREE.Group();
    station0.position.set(0, -0.04, radius);
    turntable.add(station0);

    const dockStand = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.08, 40), brassMat);
    dockStand.position.y = 0.03;
    station0.add(dockStand);

    const { group: alertPhone, redrawScreen: redrawCallPhone } = buildRealisticPhone({
      renderer,
      brushedMap,
      scale: 0.45,
      screenMode: 'whatsapp-alert',
    });
    alertPhone.position.set(0, 0.92, 0);
    alertPhone.rotation.x = -0.12;
    station0.add(alertPhone);

    const signalRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.025, 14, 36),
      new THREE.MeshStandardMaterial({ color: 0xff5226, roughness: 0.3, metalness: 0.2 }),
    );
    signalRing.position.set(0.48, 1.56, 0.12);
    station0.add(signalRing);

    // --- Station 1: Plat refait -> Lathe-Turned Porcelain Plate + Brushed Steel Cloche + Ticket ---
    const station1 = new THREE.Group();
    const angle1 = (Math.PI * 2) / 3;
    station1.position.set(Math.sin(angle1) * radius, -0.04, Math.cos(angle1) * radius);
    station1.rotation.y = angle1;
    turntable.add(station1);

    const { group: kitchenGroup, ticketBoard, redrawTicket } = buildRealisticKitchenStation(
      renderer,
      brushedMap,
    );
    station1.add(kitchenGroup);

    // --- Station 2: Menu en DM -> Realistic Walnut & Brass QR Code Stand ---
    const station2 = new THREE.Group();
    const angle2 = (Math.PI * 4) / 3;
    station2.position.set(Math.sin(angle2) * radius, -0.04, Math.cos(angle2) * radius);
    station2.rotation.y = angle2;
    turntable.add(station2);

    const { group: qrGroup, scanLaser, redrawQr } = buildRealisticQrStand({
      renderer,
      brushedMap,
      walnutMap,
      walnutBump,
      scale: 0.88,
      subtitle: 'Menu · Fidélité · WhatsApp',
    });
    station2.add(qrGroup);

    const resize = () => {
      const w = container.clientWidth || 500;
      const h = container.clientHeight || 420;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 520 ? 8.1 : 6.9;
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
      redrawCallPhone();
      redrawTicket();
      redrawQr();
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let frameId = 0;
    let currentRotY = 0;
    let disposed = false;

    const updateScene = (elapsed: number, delta: number) => {
      const targetRotY = -activeIndexRef.current * ((Math.PI * 2) / 3);
      currentRotY = THREE.MathUtils.damp(currentRotY, targetRotY, 4.8, delta);

      turntable.rotation.y = currentRotY + pointerRef.current.x * 0.16;
      turntable.rotation.x = pointerRef.current.y * 0.08;

      if (!reducedMotion) {
        signalRing.scale.setScalar(1 + Math.sin(elapsed * 4) * 0.08);
        ticketBoard.position.y = 0.98 + Math.sin(elapsed * 2.1) * 0.035;
        scanLaser.position.y = Math.sin(elapsed * 2.8) * 0.38;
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
      container.removeEventListener('pointermove', onPointerMove);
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
      <div className="w-full h-full flex items-center justify-center rounded-3xl bg-[#EAE2D3] border border-[#0B1F1D]/15 p-8 text-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0B1F1D]/60">Plateau DARGAN</p>
          <p className="mt-2 font-display text-2xl font-bold text-[#0B1F1D]">
            3 Solutions : Vitrine 24/7 · Ticket Clair · QR Table
          </p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" aria-hidden="true" />;
}
