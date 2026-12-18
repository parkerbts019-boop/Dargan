import * as THREE from 'three';
import { createProceduralTexture, drawRoundedRect } from './threeUtils';

export function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

export interface RealisticPhoneOptions {
  renderer: THREE.WebGLRenderer;
  brushedMap: THREE.CanvasTexture;
  scale?: number;
  screenMode?: 'menu' | 'whatsapp-alert' | 'configurator';
  commerceLabel?: string;
}

export function buildRealisticPhone({
  renderer,
  brushedMap,
  scale = 1,
  screenMode = 'menu',
  commerceLabel = 'TON RESTAURANT',
}: RealisticPhoneOptions): { group: THREE.Group; redrawScreen: (label?: string) => void } {
  const group = new THREE.Group();

  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: 0x162926,
    metalness: 0.92,
    roughness: 0.24,
    roughnessMap: brushedMap,
    anisotropy: 0.85,
    clearcoat: 0.25,
  });

  const brassAccentMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4b06a,
    metalness: 0.94,
    roughness: 0.18,
    roughnessMap: brushedMap,
    anisotropy: 0.8,
  });

  const ceramicBackMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1a18,
    metalness: 0.12,
    roughness: 0.28,
    clearcoat: 0.7,
    clearcoatRoughness: 0.18,
  });

  const bezelGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x050d0c,
    metalness: 0.05,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  });

  const opticalOverlayMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 0.11,
    depthWrite: false,
  });

  const lensRingMat = new THREE.MeshStandardMaterial({
    color: 0xc9a35e,
    metalness: 0.95,
    roughness: 0.16,
  });

  const lensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0c2830,
    metalness: 0.3,
    roughness: 0.02,
    clearcoat: 1.0,
    iridescence: 0.8,
    iridescenceIOR: 1.4,
  });

  // 1. Machined Titanium Chassis with deep chamfered bevels
  const chassisShape = createRoundedRectShape(1.9, 3.88, 0.28);
  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.042,
    bevelSize: 0.042,
    bevelSegments: 5,
    curveSegments: 20,
  });
  chassisGeo.center();
  const chassisMesh = new THREE.Mesh(chassisGeo, titaniumMat);
  chassisMesh.castShadow = true;
  chassisMesh.receiveShadow = true;
  group.add(chassisMesh);

  // 2. Matte Ceramic Rear Plate
  const backPlateGeo = new THREE.ShapeGeometry(createRoundedRectShape(1.8, 3.78, 0.24), 18);
  const backPlate = new THREE.Mesh(backPlateGeo, ceramicBackMat);
  backPlate.position.z = -0.118;
  backPlate.rotation.y = Math.PI;
  group.add(backPlate);

  // 3. Precision Rear Camera Bump + 3 Machined Lenses + Flash + LiDAR
  const camIslandGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.76, 0.78, 0.16), {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 3,
  });
  camIslandGeo.center();
  const camIsland = new THREE.Mesh(camIslandGeo, bezelGlassMat);
  camIsland.position.set(-0.44, 1.32, -0.145);
  group.add(camIsland);

  const lensPositions: [number, number][] = [
    [-0.6, 1.48],
    [-0.6, 1.16],
    [-0.28, 1.32],
  ];
  lensPositions.forEach(([lx, ly]) => {
    const outerRing = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.14, 0.036, 28), lensRingMat);
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.set(lx, ly, -0.185);
    const innerGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.038, 24), lensGlassMat);
    innerGlass.rotation.x = Math.PI / 2;
    innerGlass.position.set(lx, ly, -0.188);
    group.add(outerRing, innerGlass);
  });

  const flashDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.02, 16),
    new THREE.MeshStandardMaterial({ color: 0xfff3d1, roughness: 0.25, metalness: 0.1 }),
  );
  flashDot.rotation.x = Math.PI / 2;
  flashDot.position.set(-0.28, 1.54, -0.175);
  group.add(flashDot);

  // 4. Side Tactile Buttons (Volume + Power + Silent Switch)
  const powerBtn = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.42, 0.06), brassAccentMat);
  powerBtn.position.set(0.995, 0.45, 0);
  const volUpBtn = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.3, 0.06), titaniumMat);
  volUpBtn.position.set(-0.995, 0.72, 0);
  const volDownBtn = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.3, 0.06), titaniumMat);
  volDownBtn.position.set(-0.995, 0.34, 0);
  group.add(powerBtn, volUpBtn, volDownBtn);

  // 5. Recessed Front Glass Bezel + Screen + Dynamic Island + Clearcoat Glass Sheet
  const frontBezel = new THREE.Mesh(
    new THREE.ShapeGeometry(createRoundedRectShape(1.86, 3.84, 0.26), 20),
    bezelGlassMat,
  );
  frontBezel.position.z = 0.119;
  group.add(frontBezel);

  let currentLabel = commerceLabel;

  const screenTex = createProceduralTexture(512, 1024, renderer, (ctx, w, h) => {
    // Realistic OLED phone screen layout
    if (screenMode === 'whatsapp-alert') {
      ctx.fillStyle = '#081715';
      ctx.fillRect(0, 0, w, h);

      // Top status bar
      ctx.fillStyle = '#F4EFE6';
      ctx.font = '600 22px "JetBrains Mono", monospace';
      ctx.fillText('20:15', 42, 54);
      ctx.textAlign = 'right';
      ctx.fillText('5G  94%', w - 42, 54);
      ctx.textAlign = 'left';

      // Missed-call avoided pill banner
      ctx.fillStyle = '#FF5226';
      drawRoundedRect(ctx, 28, 96, w - 56, 128, 28);
      ctx.fill();
      ctx.fillStyle = '#091715';
      ctx.font = '800 24px "Bricolage Grotesque", sans-serif';
      ctx.fillText('APPEL MANQUÉ → REDIRIGÉ', 52, 146);
      ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Le client commande en ligne tout seul', 52, 186);

      // Incoming WhatsApp structured order card
      ctx.fillStyle = '#F4EFE6';
      drawRoundedRect(ctx, 28, 256, w - 56, 540, 34);
      ctx.fill();

      ctx.fillStyle = '#0B1F1D';
      ctx.font = '800 32px "Bricolage Grotesque", sans-serif';
      ctx.fillText('Nouvelle commande', 56, 318);
      ctx.fillStyle = '#536965';
      ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('WhatsApp · Livraison Pointe-Noire', 56, 354);

      const items = [
        ['2× Poulet braisé entier', 'Alloco + sauce verte'],
        ['1× Capitaine grillé', 'Sans piment · Citron'],
        ['2× Jus de bissap frais', 'Bien glacé'],
      ];
      items.forEach(([title, sub], idx) => {
        const y = 394 + idx * 102;
        ctx.fillStyle = '#EAE2D3';
        drawRoundedRect(ctx, 52, y, w - 104, 84, 18);
        ctx.fill();
        ctx.fillStyle = '#0B1F1D';
        ctx.font = '700 22px "Bricolage Grotesque", sans-serif';
        ctx.fillText(title, 74, y + 36);
        ctx.fillStyle = '#536965';
        ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(sub, 74, y + 66);
      });

      ctx.fillStyle = '#0B1F1D';
      drawRoundedRect(ctx, 52, 708, w - 104, 64, 32);
      ctx.fill();
      ctx.fillStyle = '#F4EFE6';
      ctx.font = '700 22px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Ticket validé · Zéro erreur', w / 2, 748);
      ctx.textAlign = 'left';

      // Bottom WhatsApp bar
      ctx.fillStyle = '#B9975B';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('+242 05 798 28 71', w / 2, h - 78);
      ctx.textAlign = 'left';
    } else {
      // Premium Restaurant Menu Demo Screen (No DARGAN service price!)
      ctx.fillStyle = '#F4EFE6';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#0B1F1D';
      ctx.fillRect(0, 0, w, 236);

      ctx.fillStyle = '#F4EFE6';
      ctx.font = '600 20px "JetBrains Mono", monospace';
      ctx.fillText('20:14', 36, 48);
      ctx.textAlign = 'right';
      ctx.fillText('OUVERT 24H/24', w - 36, 48);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#B9975B';
      ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('VITRINE WHATSAPP · POINTE-NOIRE', 36, 108);

      ctx.fillStyle = '#F4EFE6';
      ctx.font = '800 40px "Bricolage Grotesque", sans-serif';
      ctx.fillText(currentLabel.slice(0, 20), 36, 162);

      ctx.fillStyle = '#8CA39E';
      ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Commande claire sans appel ni DM', 36, 204);

      const dishes = [
        { name: 'Poulet Braisé Entier', note: 'Alloco · Sauce verte', tag: 'Populaire', color: '#8F3E1B' },
        { name: 'Capitaine Grillé', note: 'Banane plantain · Citron', tag: 'Frais du jour', color: '#1B5E54' },
        { name: 'Burger Double Braise', note: 'Cheddar · Frites maison', tag: 'Express', color: '#7A5423' },
        { name: 'Menu Midi Complet', note: 'Plat + Boisson locale', tag: 'Sur place / Livré', color: '#3E2E21' },
      ];

      dishes.forEach((dish, idx) => {
        const y = 266 + idx * 144;
        ctx.fillStyle = '#EAE2D3';
        drawRoundedRect(ctx, 28, y, w - 56, 124, 24);
        ctx.fill();

        // Dish visual thumbnail badge
        const grad = ctx.createLinearGradient(44, y + 18, 130, y + 104);
        grad.addColorStop(0, dish.color);
        grad.addColorStop(1, '#0B1F1D');
        ctx.fillStyle = grad;
        drawRoundedRect(ctx, 44, y + 18, 88, 88, 18);
        ctx.fill();

        ctx.fillStyle = '#F4EFE6';
        ctx.font = '700 26px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`0${idx + 1}`, 88, y + 72);
        ctx.textAlign = 'left';

        ctx.fillStyle = '#0B1F1D';
        ctx.font = '700 24px "Bricolage Grotesque", sans-serif';
        ctx.fillText(dish.name, 152, y + 50);

        ctx.fillStyle = '#536965';
        ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(dish.note, 152, y + 82);

        ctx.fillStyle = '#FF5226';
        ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(dish.tag.toUpperCase(), 152, y + 108);
      });

      ctx.fillStyle = '#FF5226';
      drawRoundedRect(ctx, 28, h - 134, w - 56, 92, 46);
      ctx.fill();
      ctx.fillStyle = '#091715';
      ctx.font = '800 25px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        screenMode === 'configurator' ? 'Démo sur WhatsApp' : 'Envoyer la commande · WhatsApp',
        w / 2,
        h - 80,
      );
      ctx.textAlign = 'left';
    }
  });

  const screenGeo = new THREE.ShapeGeometry(createRoundedRectShape(1.74, 3.7, 0.21), 18);
  // Normalize UVs on ShapeGeometry so CanvasTexture maps cleanly 0..1
  const posAttr = screenGeo.attributes.position;
  const uvs = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    uvs[i * 2] = (posAttr.getX(i) + 1.74 / 2) / 1.74;
    uvs[i * 2 + 1] = (posAttr.getY(i) + 3.7 / 2) / 3.7;
  }
  screenGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

  const screenMesh = new THREE.Mesh(
    screenGeo,
    new THREE.MeshBasicMaterial({ map: screenTex.texture }),
  );
  screenMesh.position.z = 0.121;
  group.add(screenMesh);

  // Dynamic Island Pill on top of screen
  const islandMesh = new THREE.Mesh(
    new THREE.ShapeGeometry(createRoundedRectShape(0.46, 0.12, 0.06), 12),
    bezelGlassMat,
  );
  islandMesh.position.set(0, 1.66, 0.123);
  group.add(islandMesh);

  // Optical glass specular overlay over entire front face
  const glassOverlay = new THREE.Mesh(
    new THREE.ShapeGeometry(createRoundedRectShape(1.82, 3.78, 0.23), 18),
    opticalOverlayMat,
  );
  glassOverlay.position.z = 0.126;
  group.add(glassOverlay);

  group.scale.setScalar(scale);

  return {
    group,
    redrawScreen: (label?: string) => {
      if (label) currentLabel = label;
      screenTex.redraw();
    },
  };
}

export interface RealisticQrOptions {
  renderer: THREE.WebGLRenderer;
  brushedMap: THREE.CanvasTexture;
  walnutMap: THREE.CanvasTexture;
  walnutBump: THREE.CanvasTexture;
  scale?: number;
  subtitle?: string;
}

export function buildRealisticQrStand({
  renderer,
  brushedMap,
  walnutMap,
  walnutBump,
  scale = 1,
  subtitle = 'Menu · Fidélité · WhatsApp',
}: RealisticQrOptions): {
  group: THREE.Group;
  scanLaser: THREE.Mesh;
  redrawQr: (newSub?: string) => void;
} {
  const group = new THREE.Group();

  const walnutMat = new THREE.MeshPhysicalMaterial({
    map: walnutMap,
    bumpMap: walnutBump,
    bumpScale: 0.015,
    roughness: 0.42,
    metalness: 0.04,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
  });

  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd2ad65,
    metalness: 0.92,
    roughness: 0.2,
    roughnessMap: brushedMap,
    anisotropy: 0.85,
  });

  const emeraldAcrylicMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1f1d,
    metalness: 0.15,
    roughness: 0.16,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
  });

  const glassCoverMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.03,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
  });

  // 1. Weighted Sculpted Walnut Hospitality Base
  const baseGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1.42, 0.58, 0.12), {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 4,
  });
  baseGeo.rotateX(Math.PI / 2);
  baseGeo.center();
  const woodBase = new THREE.Mesh(baseGeo, walnutMat);
  woodBase.position.y = 0.08;
  woodBase.castShadow = true;
  woodBase.receiveShadow = true;
  group.add(woodBase);

  // 2. Milled Brass Slot Channel on top of wood base
  const slotTrim = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.05, 0.16), brassMat);
  slotTrim.position.set(0, 0.17, -0.02);
  group.add(slotTrim);

  // 3. Angled Chamfered Acrylic & Brass Stand Body
  const standAssembly = new THREE.Group();
  standAssembly.position.set(0, 0.96, -0.04);
  standAssembly.rotation.x = -0.15;
  group.add(standAssembly);

  const standBodyGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1.36, 1.72, 0.14), {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 3,
  });
  standBodyGeo.center();
  const standBody = new THREE.Mesh(standBodyGeo, emeraldAcrylicMat);
  standBody.castShadow = true;
  standAssembly.add(standBody);

  // Outer brass frame edge
  const standRimGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1.41, 1.77, 0.16), {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  standRimGeo.center();
  const standRim = new THREE.Mesh(standRimGeo, brassMat);
  standRim.position.z = -0.018;
  standAssembly.add(standRim);

  let currentSub = subtitle;
  const qrTex = createProceduralTexture(540, 720, renderer, (ctx, w, h) => {
    ctx.fillStyle = '#F4EFE6';
    drawRoundedRect(ctx, 0, 0, w, h, 36);
    ctx.fill();

    // Subtle brass border inside card
    ctx.strokeStyle = '#B9975B';
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, 18, 18, w - 36, h - 36, 26);
    ctx.stroke();

    ctx.fillStyle = '#0B1F1D';
    ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCANNEZ LE MENU', w / 2, 78);

    ctx.fillStyle = '#536965';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(currentSub.slice(0, 32), w / 2, 114);
    ctx.textAlign = 'left';

    // Crisp high-density QR code matrix
    const qrSize = 330;
    const qx = (w - qrSize) / 2;
    const qy = 148;
    const n = 23;
    const m = qrSize / n;
    let seed = 91;
    const rn = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    ctx.fillStyle = '#0B1F1D';
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const corner = (i < 7 && j < 7) || (i > 15 && j < 7) || (i < 7 && j > 15);
        const centerBadge = Math.abs(i - 11) < 3 && Math.abs(j - 11) < 3;
        if (!corner && !centerBadge && rn() > 0.48) {
          drawRoundedRect(ctx, qx + i * m + 1, qy + j * m + 1, m - 2, m - 2, 2.5);
          ctx.fill();
        }
      }
    }

    // Finder patterns
    [
      [0, 0],
      [16, 0],
      [0, 16],
    ].forEach(([a, b]) => {
      ctx.fillStyle = '#0B1F1D';
      drawRoundedRect(ctx, qx + a * m, qy + b * m, 7 * m, 7 * m, 12);
      ctx.fill();
      ctx.fillStyle = '#F4EFE6';
      drawRoundedRect(ctx, qx + (a + 1) * m, qy + (b + 1) * m, 5 * m, 5 * m, 8);
      ctx.fill();
      ctx.fillStyle = '#FF5226';
      drawRoundedRect(ctx, qx + (a + 2) * m, qy + (b + 2) * m, 3 * m, 3 * m, 5);
      ctx.fill();
    });

    // Center DARGAN triangle crest
    ctx.fillStyle = '#0B1F1D';
    drawRoundedRect(ctx, w / 2 - 38, qy + qrSize / 2 - 38, 76, 76, 16);
    ctx.fill();
    ctx.strokeStyle = '#D4B06A';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w / 2, qy + qrSize / 2 - 18);
    ctx.lineTo(w / 2 + 20, qy + qrSize / 2 + 16);
    ctx.lineTo(w / 2 - 20, qy + qrSize / 2 + 16);
    ctx.closePath();
    ctx.stroke();

    // Loyalty & Wallet strip at bottom (no price!)
    ctx.fillStyle = '#0B1F1D';
    drawRoundedRect(ctx, 44, h - 186, w - 88, 66, 18);
    ctx.fill();
    ctx.fillStyle = '#F4EFE6';
    ctx.font = '700 20px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Apple Wallet · Google Wallet', w / 2, h - 146);

    ctx.fillStyle = '#FF5226';
    drawRoundedRect(ctx, 44, h - 102, w - 88, 62, 31);
    ctx.fill();
    ctx.fillStyle = '#091715';
    ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
    ctx.fillText('0 DM · 1 SCAN INSTANTANÉ', w / 2, h - 63);
    ctx.textAlign = 'left';
  });

  const faceGeo = new THREE.ShapeGeometry(createRoundedRectShape(1.24, 1.6, 0.1), 14);
  const fPos = faceGeo.attributes.position;
  const fUvs = new Float32Array(fPos.count * 2);
  for (let i = 0; i < fPos.count; i++) {
    fUvs[i * 2] = (fPos.getX(i) + 1.24 / 2) / 1.24;
    fUvs[i * 2 + 1] = (fPos.getY(i) + 1.6 / 2) / 1.6;
  }
  faceGeo.setAttribute('uv', new THREE.BufferAttribute(fUvs, 2));

  const qrFace = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: qrTex.texture }));
  qrFace.position.z = 0.049;
  standAssembly.add(qrFace);

  // Protective glossy acrylic faceplate over QR plaque
  const glassCover = new THREE.Mesh(
    new THREE.ShapeGeometry(createRoundedRectShape(1.32, 1.68, 0.12), 14),
    glassCoverMat,
  );
  glassCover.position.z = 0.054;
  standAssembly.add(glassCover);

  // Fine laser scan beam
  const scanLaser = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.022, 0.015),
    new THREE.MeshBasicMaterial({ color: 0xff5226 }),
  );
  scanLaser.position.z = 0.065;
  standAssembly.add(scanLaser);

  group.scale.setScalar(scale);

  return {
    group,
    scanLaser,
    redrawQr: (newSub?: string) => {
      if (newSub) currentSub = newSub;
      qrTex.redraw();
    },
  };
}

export function buildRealisticKitchenStation(
  renderer: THREE.WebGLRenderer,
  brushedMap: THREE.CanvasTexture,
): { group: THREE.Group; ticketBoard: THREE.Group; redrawTicket: () => void } {
  const group = new THREE.Group();

  const porcelainMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7f3eb,
    roughness: 0.11,
    metalness: 0.02,
    clearcoat: 0.95,
    clearcoatRoughness: 0.05,
  });

  const steelMat = new THREE.MeshPhysicalMaterial({
    color: 0xdce1e0,
    metalness: 0.96,
    roughness: 0.16,
    roughnessMap: brushedMap,
    anisotropy: 0.85,
    clearcoat: 0.2,
  });

  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd2ad65,
    metalness: 0.92,
    roughness: 0.2,
    roughnessMap: brushedMap,
    anisotropy: 0.8,
  });

  // 1. Lathe-turned Gourmet Porcelain Plate with raised lip & foot ring
  const plateProfile = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.42, 0.02),
    new THREE.Vector2(0.44, 0.0),
    new THREE.Vector2(0.48, 0.0),
    new THREE.Vector2(0.68, 0.07),
    new THREE.Vector2(0.84, 0.11),
    new THREE.Vector2(0.86, 0.09),
    new THREE.Vector2(0.66, 0.04),
    new THREE.Vector2(0.44, 0.04),
    new THREE.Vector2(0.0, 0.04),
  ];
  const plateMesh = new THREE.Mesh(new THREE.LatheGeometry(plateProfile, 48), porcelainMat);
  plateMesh.castShadow = true;
  plateMesh.receiveShadow = true;
  group.add(plateMesh);

  // 2. Lathe-turned Brushed Stainless Cloche Bell with rolled rim & flared top
  const clochePts: THREE.Vector2[] = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const angle = (t * Math.PI) / 2;
    const r = Math.cos(angle) * 0.61;
    const y = 0.06 + Math.sin(angle) * 0.54;
    clochePts.push(new THREE.Vector2(r, y));
  }
  const clocheMesh = new THREE.Mesh(new THREE.LatheGeometry(clochePts, 48), steelMat);
  clocheMesh.castShadow = true;
  group.add(clocheMesh);

  const clocheLip = new THREE.Mesh(new THREE.TorusGeometry(0.61, 0.02, 16, 48), brassMat);
  clocheLip.rotation.x = Math.PI / 2;
  clocheLip.position.y = 0.065;
  group.add(clocheLip);

  // Turned brass finial handle
  const knobStem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.052, 0.07, 24), brassMat);
  knobStem.position.y = 0.62;
  const knobHead = new THREE.Mesh(new THREE.SphereGeometry(0.088, 28, 24), brassMat);
  knobHead.scale.set(1, 0.72, 1);
  knobHead.position.y = 0.69;
  group.add(knobStem, knobHead);

  // 3. Weighted Brass Order-Ticket Spike + Printed Thermal Order Ticket
  const spikeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.05, 28), brassMat);
  spikeBase.position.set(0.62, 0.025, -0.26);
  const spikePole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.05, 16), brassMat);
  spikePole.position.set(0.62, 0.54, -0.26);
  const spikeClip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.06), brassMat);
  spikeClip.position.set(0.55, 1.05, -0.22);
  spikeClip.rotation.y = -0.26;
  group.add(spikeBase, spikePole, spikeClip);

  const ticketTex = createProceduralTexture(380, 480, renderer, (ctx, w, h) => {
    ctx.fillStyle = '#F7F3EB';
    drawRoundedRect(ctx, 0, 0, w, h, 18);
    ctx.fill();

    ctx.fillStyle = '#0B1F1D';
    ctx.fillRect(0, 0, w, 96);
    ctx.fillStyle = '#D4B06A';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText('CUISINE · TABLE 04', 28, 38);
    ctx.fillStyle = '#F4EFE6';
    ctx.font = '800 28px "Bricolage Grotesque", sans-serif';
    ctx.fillText('TICKET #48 · CLAIR', 28, 76);

    ctx.fillStyle = '#0B1F1D';
    ctx.font = '700 26px "Bricolage Grotesque", sans-serif';
    ctx.fillText('1× Capitaine grillé', 28, 152);
    ctx.fillText('1× Poulet braisé', 28, 194);

    ctx.fillStyle = '#FF5226';
    drawRoundedRect(ctx, 28, 224, w - 56, 58, 14);
    ctx.fill();
    ctx.fillStyle = '#091715';
    ctx.font = '800 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SANS PIMENT · ALLOCO', 44, 260);

    ctx.strokeStyle = 'rgba(11,31,29,0.2)';
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, 326);
    ctx.lineTo(w - 28, 326);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#536965';
    ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Validé par le client', 28, 370);

    ctx.fillStyle = '#0B1F1D';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillText('0 PLAT REFAIT', 28, 424);
  });

  const ticketBoard = new THREE.Group();
  ticketBoard.position.set(0.46, 0.98, 0.08);
  ticketBoard.rotation.y = -0.26;

  const ticketSlab = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.92, 0.025),
    new THREE.MeshStandardMaterial({ color: 0xf7f3eb, roughness: 0.72, metalness: 0.02 }),
  );
  const ticketFront = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.88),
    new THREE.MeshBasicMaterial({ map: ticketTex.texture }),
  );
  ticketFront.position.z = 0.014;
  ticketBoard.add(ticketSlab, ticketFront);
  group.add(ticketBoard);

  return {
    group,
    ticketBoard,
    redrawTicket: ticketTex.redraw,
  };
}
