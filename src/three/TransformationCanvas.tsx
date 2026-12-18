import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  attachStudioEnvironment,
  attachStudioSoftboxes,
  createBrushedMetalRoughnessMap,
  createConfiguredRenderer,
  createContactShadowTexture,
  createProceduralTexture,
  detectSoftwareGl,
  disposeObject3D,
  drawRoundedRect,
} from './threeUtils';

interface TransformationCanvasProps {
  isDarganActive: boolean;
  onToggleMode: () => void;
}

interface FloatingCardData {
  group: THREE.Group;
  chaosPos: THREE.Vector3;
  chaosRot: THREE.Euler;
  orderAngle: number;
  orderRadius: number;
  orderY: number;
  phase: number;
}

export function TransformationCanvas({
  isDarganActive,
  onToggleMode,
}: TransformationCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(isDarganActive);
  const toggleRef = useRef(onToggleMode);
  const pointerRef = useRef({ x: 0, y: 0 });
  const visibleRef = useRef(true);
  const burstTriggerRef = useRef(0);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (isDarganActive && !activeRef.current) {
      burstTriggerRef.current = 1;
    }
    activeRef.current = isDarganActive;
  }, [isDarganActive]);

  useEffect(() => {
    toggleRef.current = onToggleMode;
  }, [onToggleMode]);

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

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
    camera.position.set(0, 1.85, 7.2);
    camera.lookAt(0, 0.25, 0);

    const hemi = new THREE.HemisphereLight(0xd9f0eb, 0x091917, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.0);
    keyLight.position.set(3.5, 6, 5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const accentPoint = new THREE.PointLight(0xff5226, 2.4, 12);
    accentPoint.position.set(0, 0.4, 0.4);
    scene.add(accentPoint);

    const shadowTex = createContactShadowTexture(renderer);
    const floorShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 6.8),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      }),
    );
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.y = -0.58;
    scene.add(floorShadow);

    const brushedMap = createBrushedMetalRoughnessMap(renderer);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4b06a,
      metalness: 0.94,
      roughness: 0.18,
      roughnessMap: brushedMap,
      anisotropy: 0.85,
    });

    const steelMat = new THREE.MeshPhysicalMaterial({
      color: 0xdce1e0,
      metalness: 0.96,
      roughness: 0.15,
      roughnessMap: brushedMap,
      anisotropy: 0.85,
      clearcoat: 0.25,
    });

    const porcelainMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4efe6,
      roughness: 0.12,
      metalness: 0.02,
      clearcoat: 0.95,
      clearcoatRoughness: 0.05,
    });

    // --- 1. Central Gourmet Plate + Levitating Brushed-Steel Cloche ---
    const plateProfile = [
      new THREE.Vector2(0.0, -0.45),
      new THREE.Vector2(0.72, -0.45),
      new THREE.Vector2(0.78, -0.48),
      new THREE.Vector2(0.84, -0.48),
      new THREE.Vector2(1.22, -0.35),
      new THREE.Vector2(1.42, -0.28),
      new THREE.Vector2(1.44, -0.31),
      new THREE.Vector2(1.18, -0.39),
      new THREE.Vector2(0.0, -0.39),
    ];
    const plateMesh = new THREE.Mesh(new THREE.LatheGeometry(plateProfile, 56), porcelainMat);
    plateMesh.receiveShadow = true;
    stageGroup.add(plateMesh);

    // Golden-lit DARGAN Crest Disc inside the plate (revealed when cloche lifts!)
    const crestTex = createProceduralTexture(512, 512, renderer, (ctx, w, h) => {
      ctx.fillStyle = '#0B1F1D';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w / 2 - 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#D4B06A';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w / 2 - 28, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#FF5226';
      ctx.font = '800 42px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DARGAN', w / 2, h / 2 - 18);

      ctx.fillStyle = '#F4EFE6';
      ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('SERVICE FLUIDE', w / 2, h / 2 + 30);
      ctx.fillStyle = '#D4B06A';
      ctx.font = '700 24px "JetBrains Mono", monospace';
      ctx.fillText('0 ERREUR · 24/7', w / 2, h / 2 + 76);
      ctx.textAlign = 'left';
    });

    const revealEmblem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.86, 0.86, 0.04, 48),
      [
        brassMat,
        new THREE.MeshBasicMaterial({ map: crestTex.texture }),
        brassMat,
      ],
    );
    revealEmblem.position.y = -0.35;
    stageGroup.add(revealEmblem);

    // Levitating Cloche Group
    const clocheGroup = new THREE.Group();
    stageGroup.add(clocheGroup);

    const clochePts: THREE.Vector2[] = [];
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      const a = (t * Math.PI) / 2;
      clochePts.push(new THREE.Vector2(Math.cos(a) * 1.08, Math.sin(a) * 0.96));
    }
    const clocheDome = new THREE.Mesh(new THREE.LatheGeometry(clochePts, 56), steelMat);
    clocheDome.castShadow = true;
    const clocheRim = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.032, 16, 64), brassMat);
    clocheRim.rotation.x = Math.PI / 2;
    const knobStem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.12, 24), brassMat);
    knobStem.position.y = 0.98;
    const knobBall = new THREE.Mesh(new THREE.SphereGeometry(0.14, 28, 24), brassMat);
    knobBall.scale.set(1, 0.72, 1);
    knobBall.position.y = 1.1;
    clocheGroup.add(clocheDome, clocheRim, knobStem, knobBall);
    clocheGroup.position.y = -0.34;

    // --- 2. Double-Sided Chaos vs Order Cards (Flip 180deg cleanly on activation!) ---
    const cardSpecs = [
      {
        chaosTitle: 'APPEL MANQUÉ',
        chaosSub: '4 sonneries · Client perdu',
        orderTitle: 'SITE 24H/24',
        orderSub: 'Commande reçue · WhatsApp',
        chaosPos: new THREE.Vector3(-1.85, 0.85, 0.45),
        chaosRot: new THREE.Euler(0.12, 0.25, -0.22),
        orderAngle: 0,
      },
      {
        chaosTitle: 'PLAT REFAIT',
        chaosSub: 'Erreur sauce · Coût doublé',
        orderTitle: 'TICKET CLAIR',
        orderSub: 'Options validées · 0 erreur',
        chaosPos: new THREE.Vector3(1.9, 0.95, 0.25),
        chaosRot: new THREE.Euler(-0.14, -0.3, 0.24),
        orderAngle: (Math.PI * 2) / 3,
      },
      {
        chaosTitle: 'MENU EN DM',
        chaosSub: '« C’est combien ? » ×30',
        orderTitle: 'QR CODE TABLE',
        orderSub: '1 scan · Menu + Fidélité',
        chaosPos: new THREE.Vector3(0.15, 1.55, -0.45),
        chaosRot: new THREE.Euler(0.2, 0.08, 0.14),
        orderAngle: (Math.PI * 4) / 3,
      },
    ];

    const redrawCardFns: Array<() => void> = [];
    const cards: FloatingCardData[] = cardSpecs.map((spec, idx) => {
      const cardGroup = new THREE.Group();
      stageGroup.add(cardGroup);

      const frontTex = createProceduralTexture(420, 220, renderer, (ctx, w, h) => {
        ctx.fillStyle = '#1E1412';
        drawRoundedRect(ctx, 0, 0, w, h, 26);
        ctx.fill();
        ctx.strokeStyle = '#FF5226';
        ctx.lineWidth = 6;
        drawRoundedRect(ctx, 6, 6, w - 12, h - 12, 22);
        ctx.stroke();

        ctx.fillStyle = '#FF5226';
        ctx.font = '800 22px "JetBrains Mono", monospace';
        ctx.fillText('ALERTE SERVICE', 30, 56);

        ctx.fillStyle = '#F4EFE6';
        ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
        ctx.fillText(spec.chaosTitle, 30, 114);

        ctx.fillStyle = '#F4EFE6';
        ctx.globalAlpha = 0.78;
        ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(spec.chaosSub, 30, 162);
        ctx.globalAlpha = 1;
      });

      const backTex = createProceduralTexture(420, 220, renderer, (ctx, w, h) => {
        ctx.fillStyle = '#F4EFE6';
        drawRoundedRect(ctx, 0, 0, w, h, 26);
        ctx.fill();
        ctx.strokeStyle = '#D4B06A';
        ctx.lineWidth = 6;
        drawRoundedRect(ctx, 6, 6, w - 12, h - 12, 22);
        ctx.stroke();

        ctx.fillStyle = '#0B1F1D';
        ctx.font = '800 20px "JetBrains Mono", monospace';
        ctx.fillText('MODE DARGAN ACTIF', 30, 54);

        ctx.fillStyle = '#0B1F1D';
        ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
        ctx.fillText(spec.orderTitle, 30, 112);

        ctx.fillStyle = '#FF5226';
        drawRoundedRect(ctx, 28, 138, w - 56, 52, 26);
        ctx.fill();
        ctx.fillStyle = '#091715';
        ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(spec.orderSub, w / 2, 171);
        ctx.textAlign = 'left';
      });

      redrawCardFns.push(frontTex.redraw, backTex.redraw);

      const frameMesh = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.78, 0.045), brassMat);
      const frontFace = new THREE.Mesh(
        new THREE.PlaneGeometry(1.42, 0.72),
        new THREE.MeshBasicMaterial({ map: frontTex.texture }),
      );
      frontFace.position.z = 0.025;

      const backFace = new THREE.Mesh(
        new THREE.PlaneGeometry(1.42, 0.72),
        new THREE.MeshBasicMaterial({ map: backTex.texture }),
      );
      backFace.position.z = -0.025;
      backFace.rotation.y = Math.PI;

      cardGroup.add(frameMesh, frontFace, backFace);

      return {
        group: cardGroup,
        chaosPos: spec.chaosPos,
        chaosRot: spec.chaosRot,
        orderAngle: spec.orderAngle,
        orderRadius: 1.95,
        orderY: 0.35 + (idx % 2) * 0.14,
        phase: idx * 2.1,
      };
    });

    // --- 3. Golden Brass Orbital Ring & Celebratory Instanced Sparks ---
    const orbitalHalo = new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.014, 16, 96), brassMat);
    orbitalHalo.rotation.x = Math.PI / 2;
    orbitalHalo.position.y = 0.25;
    stageGroup.add(orbitalHalo);

    const sparkCount = 42;
    const sparkGeo = new THREE.OctahedronGeometry(0.055, 0);
    const sparkInstanced = new THREE.InstancedMesh(sparkGeo, brassMat, sparkCount);
    sparkInstanced.frustumCulled = false;
    stageGroup.add(sparkInstanced);

    const sparkSeeds = Array.from({ length: sparkCount }, (_, i) => ({
      angle: (i / sparkCount) * Math.PI * 2,
      speed: 0.6 + (i % 5) * 0.25,
      rad: 1.1 + (i % 6) * 0.35,
      yBase: -0.1 + ((i % 7) - 3) * 0.25,
    }));

    const _dummy = new THREE.Object3D();
    const _targetPos = new THREE.Vector3();

    const resize = () => {
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 420;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 560 ? 8.8 : 7.0;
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
      crestTex.redraw();
      redrawCardFns.forEach((fn) => fn());
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let frameId = 0;
    let morph = activeRef.current ? 1 : 0;
    let burstEnergy = 0;
    let disposed = false;

    const updateScene = (elapsed: number, delta: number) => {
      const targetMorph = activeRef.current ? 1 : 0;
      morph = THREE.MathUtils.damp(morph, targetMorph, 4.2, delta);

      if (burstTriggerRef.current > 0) {
        burstEnergy = 1;
        burstTriggerRef.current = 0;
      }
      burstEnergy = THREE.MathUtils.damp(burstEnergy, 0, 2.2, delta);

      // Levitate & tilt the cloche upward when DARGAN mode activates
      clocheGroup.position.y = THREE.MathUtils.lerp(
        -0.34 + (reducedMotion ? 0 : (1 - morph) * Math.abs(Math.sin(elapsed * 9)) * 0.025),
        1.15,
        morph,
      );
      clocheGroup.rotation.z = THREE.MathUtils.lerp(
        reducedMotion ? 0 : (1 - morph) * Math.sin(elapsed * 16) * 0.03,
        -0.22,
        morph,
      );
      clocheGroup.rotation.y = elapsed * (0.2 + morph * 0.35);

      // Central crest glow & gentle spin
      revealEmblem.rotation.y = elapsed * 0.5;
      accentPoint.intensity = 1.2 + morph * 2.2 + burstEnergy * 3.0;
      accentPoint.color.setHex(morph > 0.5 ? 0xd4b06a : 0xff5226);

      // Orbital halo expands into view when ordered
      orbitalHalo.scale.setScalar(0.35 + morph * 0.65);
      orbitalHalo.rotation.z = elapsed * 0.4;

      // Cards morph smoothly from chaotic jittering to serene aligned orbit (flipping 180deg on Y)
      cards.forEach((c) => {
        const orbitAngle = c.orderAngle + elapsed * 0.38;
        _targetPos.set(
          Math.cos(orbitAngle) * c.orderRadius,
          c.orderY + (reducedMotion ? 0 : Math.sin(elapsed * 1.6 + c.phase) * 0.07),
          Math.sin(orbitAngle) * c.orderRadius * 0.72,
        );

        const chaosJitterX = reducedMotion ? 0 : Math.sin(elapsed * 4.5 + c.phase) * 0.09;
        const chaosJitterY = reducedMotion ? 0 : Math.cos(elapsed * 3.8 + c.phase) * 0.08;

        c.group.position.set(
          THREE.MathUtils.lerp(c.chaosPos.x + chaosJitterX, _targetPos.x, morph),
          THREE.MathUtils.lerp(c.chaosPos.y + chaosJitterY, _targetPos.y, morph),
          THREE.MathUtils.lerp(c.chaosPos.z, _targetPos.z, morph),
        );

        c.group.rotation.x = THREE.MathUtils.lerp(c.chaosRot.x, 0.08, morph);
        c.group.rotation.y = THREE.MathUtils.lerp(
          c.chaosRot.y,
          Math.PI - orbitAngle + Math.PI / 2,
          morph,
        );
        c.group.rotation.z = THREE.MathUtils.lerp(
          c.chaosRot.z + (reducedMotion ? 0 : Math.sin(elapsed * 6 + c.phase) * 0.05),
          0,
          morph,
        );
      });

      // Celebratory brass sparks burst outward on toggle
      for (let i = 0; i < sparkCount; i++) {
        const sp = sparkSeeds[i];
        const a = sp.angle + elapsed * sp.speed;
        const rad = sp.rad * (0.4 + morph * 0.75 + burstEnergy * 0.85);
        _dummy.position.set(
          Math.cos(a) * rad,
          sp.yBase + morph * 0.4 + Math.sin(elapsed * 2 + i) * 0.14 + burstEnergy * 0.3,
          Math.sin(a) * rad * 0.7,
        );
        _dummy.rotation.set(elapsed * 1.4 + i, elapsed * 1.1, 0);
        const s = Math.max(0.001, (morph * 0.8 + burstEnergy * 0.9) * (0.7 + (i % 3) * 0.25));
        _dummy.scale.setScalar(s);
        _dummy.updateMatrix();
        sparkInstanced.setMatrixAt(i, _dummy.matrix);
      }
      sparkInstanced.instanceMatrix.needsUpdate = true;

      stageGroup.rotation.y = pointerRef.current.x * 0.22;
      stageGroup.rotation.x = pointerRef.current.y * 0.1;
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
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex items-center justify-center rounded-3xl bg-[#122E2B] border border-[#B9975B]/30 p-8 text-center">
        <p className="font-display text-2xl font-bold text-[#F4EFE6]">
          {isDarganActive ? 'Service fluide DARGAN activé' : 'Mode Chaos en plein service'}
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      onClick={() => toggleRef.current()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleRef.current();
        }
      }}
      aria-label="Basculer entre le mode Chaos et le mode DARGAN sur la scène 3D"
      className="w-full h-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF5226] rounded-3xl"
    />
  );
}
