/* SÉLÈNE signature flacon — shared by live site + offline renders */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';

export function makeEnv(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  // photo-studio environment: dark room + tall softboxes for crisp glass highlights
  const st = new THREE.Scene(); st.background = new THREE.Color(0x2a2724);
  const room = new RoomEnvironment(); room.children.forEach(c => { if (c.material && c.material.color) c.material.color.multiplyScalar(.35); });
  st.add(room);
  const soft = (w, h, x, y, z, ry, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; st.add(m); };
  soft(3, 10, -6, 2, 2, Math.PI / 2.4, 10); soft(2, 10, 6.5, 2, 1, -Math.PI / 2.2, 7); soft(10, 2.5, 0, 8, 2, 0, 5); soft(4, 10, 0, 2, -7, 0, 3); soft(1.2, 10, -3, 2, 7, 0, 6);
  const env = pm.fromScene(st, 0.02).texture;
  pm.dispose();
  return env;
}

export function labelTexture(name, ml = 50, engrave = '') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 10; x.shadowOffsetY = 3; x.textAlign = 'center'; x.textBaseline = 'middle';
  // crescent mark
  x.beginPath(); x.arc(512, 150, 58, 0, Math.PI * 2); x.fill();
  x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(540, 135, 52, 0, Math.PI * 2); x.fill();
  x.globalCompositeOperation = 'source-over';
  x.font = '500 150px "Cormorant Garamond", Georgia, serif'; x.fillText('S É L È N E', 512, 340);
  x.fillRect(312, 445, 400, 3);
  x.font = 'italic 400 96px "Cormorant Garamond", Georgia, serif'; x.fillText(name, 512, 560, 940);
  x.font = '600 38px "Manrope", Arial, sans-serif';
  const sp = s => s.split('').join(String.fromCharCode(8202));
  x.fillText(sp('EAU DE PARFUM'), 512, 700);
  x.font = '500 34px "Manrope", Arial, sans-serif'; x.fillText(sp('GRASSE · ' + ml + ' ML'), 512, 770);
  if (engrave) { x.font = 'italic 500 70px "Cormorant Garamond", Georgia, serif'; x.fillText(engrave, 512, 900, 900); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export class FlaconCrescent {
  constructor({ color = '#d4922e', name = 'Ambre Lunaire', ml = 50, engrave = '' } = {}) {
    this.group = new THREE.Group();
    const W = 1.5, H = 1.9, D = 0.92;
    // glass body
    this.glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.0, transmission: 1, thickness: 1.4, ior: 1.5,
      clearcoat: 1, clearcoatRoughness: 0.0, specularIntensity: 1, envMapIntensity: 1.6, attenuationColor: new THREE.Color('#e9f3ef'), attenuationDistance: 4 });
    const body = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 8, 0.14), this.glassMat);
    body.position.y = H / 2; this.group.add(body);
    // liquid (opaque so glass can refract it)
    this.liqMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color), vertexColors: true, emissive: new THREE.Color(color), emissiveIntensity: .32,
      roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: .8 });
    const LH = 1.42;
    const lg = new RoundedBoxGeometry(W - 0.2, LH, D - 0.2, 6, 0.09), pos = lg.attributes.position, cols = [];
    for (let i = 0; i < pos.count; i++) { const t = (pos.getY(i) + LH / 2) / LH, v = .42 + .58 * Math.pow(t, .8); cols.push(v, v, v); }
    lg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    this.liquid = new THREE.Mesh(lg, this.liqMat);
    this.liquid.position.y = 0.24 + LH / 2; this.group.add(this.liquid);
    // gold
    this.gold = new THREE.MeshPhysicalMaterial({ color: 0xf6d595, metalness: 1, roughness: 0.15, clearcoat: .5, clearcoatRoughness: .12, envMapIntensity: 3 });
    const goldBrushed = new THREE.MeshPhysicalMaterial({ color: 0xe6c27e, metalness: 1, roughness: 0.38, envMapIntensity: 2.6 });
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.16, 48), goldBrushed); neck.position.y = H + 0.08; this.group.add(neck);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.03, 16, 64), this.gold); ring.rotation.x = Math.PI / 2; ring.position.y = H + 0.17; this.group.add(ring);
    // sculptural stopper: faceted black onyx plinth + gold crescent moon + diamond
    const onyx = new THREE.MeshPhysicalMaterial({ color: 0x0b0a0a, roughness: 0.06, metalness: 0.1, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 2.2, flatShading: true });
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.39, 0.36, 8, 1), onyx); plinth.position.y = H + 0.2 + 0.18; plinth.rotation.y = Math.PI / 8; this.group.add(plinth);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.022, 12, 8), this.gold); band.rotation.x = Math.PI / 2; band.rotation.z = Math.PI / 8; band.position.y = H + 0.56; this.group.add(band);
    const R = .6, r = .5, d = .28, ix = (d * d + R * R - r * r) / (2 * d), iy = Math.sqrt(R * R - ix * ix);
    const sh = new THREE.Shape(); const a1 = Math.atan2(iy, ix), a2 = Math.atan2(iy, ix - d);
    sh.absarc(0, 0, R, a1, Math.PI * 2 - a1, false); sh.absarc(d, 0, r, Math.PI * 2 - a2, a2, true);
    const cg = new THREE.ExtrudeGeometry(sh, { depth: .13, bevelEnabled: true, bevelThickness: .035, bevelSize: .03, bevelSegments: 6, curveSegments: 72 }); cg.center();
    this.cap = new THREE.Group();
    const moon = new THREE.Mesh(cg, this.gold); moon.rotation.z = .38; this.cap.add(moon); this.cap.scale.setScalar(.86);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.12, 0), new THREE.MeshPhysicalMaterial({ color: 0xfff6e6, metalness: 1, roughness: 0.04, envMapIntensity: 4, flatShading: true, emissive: 0xfff0cc, emissiveIntensity: .75 }));
    gem.position.set(.22, .06, 0); gem.scale.y = 1.35; this.cap.add(gem); this.gem = gem;
    this.cap.position.y = H + 0.56 + 0.45; this.group.add(this.cap);
    // label (gold foil on glass front)
    this.labelMat = new THREE.MeshPhysicalMaterial({ map: labelTexture(name, ml, engrave), transparent: true, color: 0xf7e6bd, metalness: .55, roughness: .3, envMapIntensity: 2, alphaTest: .02 });
    this.label = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.04), this.labelMat);
    this.label.position.set(0, H * 0.5, D / 2 + 0.003); this.group.add(this.label);
    // engraved back mark
    this.group.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
    this.H = H + 1.7;
  }
  setColor(hex) { this.liqMat.color.set(hex); this.liqMat.emissive.set(hex); }
  setLabel(name, ml, engrave) { this.labelMat.map.dispose(); this.labelMat.map = labelTexture(name, ml, engrave); this.labelMat.needsUpdate = true; }
}

function liquidGrad() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 256; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#ffffff'); g.addColorStop(.06, '#f4f4f4'); g.addColorStop(.5, '#c9c9c9'); g.addColorStop(1, '#6e6e6e');
  x.fillStyle = g; x.fillRect(0, 0, 8, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function shadowBlob(opacity = .45) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, `rgba(0,0,0,${opacity})`); g.addColorStop(.6, `rgba(0,0,0,${opacity * .3})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.002; return m;
}

/* backdrop: radial gradient plane (studio sweep) */
export function backdrop(col, dark = true) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  const k = new THREE.Color(col), base = dark ? k.clone().multiplyScalar(.012) : k.clone().lerp(new THREE.Color('#ffffff'), .85);
  const mid = dark ? k.clone().multiplyScalar(.2) : k.clone().lerp(new THREE.Color('#ffffff'), .45);
  const g = x.createRadialGradient(256, 230, 10, 256, 256, 300); g.addColorStop(0, '#' + mid.getHexString()); g.addColorStop(1, '#' + base.getHexString());
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ===== v4: "Noir" faceted flacon (smoked glass, gold V-plate, gold gem cap) ===== */
export function plateLabel(name, ml = 50, engrave = '') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const x = c.getContext('2d'); x.fillStyle = '#1a130b'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.beginPath(); x.arc(512, 130, 46, 0, Math.PI * 2); x.fill();
  x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(534, 118, 41, 0, Math.PI * 2); x.fill(); x.globalCompositeOperation = 'source-over';
  x.font = '600 112px "Cormorant Garamond", Georgia, serif'; x.fillText('S É L È N E', 512, 268, 760);
  x.fillRect(372, 345, 280, 3);
  x.font = 'italic 500 74px "Cormorant Garamond", Georgia, serif'; x.fillText(name, 512, 430, 560);
  const sp = s => s.split('').join(String.fromCharCode(8202));
  x.font = '700 30px "Manrope", Arial, sans-serif'; x.fillText(sp(ml < 20 ? 'PURE PERFUME OIL' : 'EAU DE PARFUM'), 512, 515, 380);
  x.font = '600 27px "Manrope", Arial, sans-serif'; x.fillText(sp(ml + ' ML'), 512, 565);
  if (engrave) { x.font = 'italic 600 56px "Cormorant Garamond", Georgia, serif'; x.fillText(engrave, 512, 650, 300); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function goldMat(r = .16) { return new THREE.MeshPhysicalMaterial({ color: 0xf2cf8c, metalness: 1, roughness: r, clearcoat: .5, clearcoatRoughness: .1, envMapIntensity: 3, flatShading: true }); }
export class FlaconNoir {
  constructor({ color = '#d4922e', name = 'Ambre Lunaire', ml = 50, engrave = '' } = {}) {
    this.group = new THREE.Group();
    const W = 1.5, H = 1.95, D = .8, ch = .3, B = .09;
    const sh = new THREE.Shape(), w = W / 2 - B, h = H - 2 * B;
    sh.moveTo(-w + ch, 0); sh.lineTo(w - ch, 0); sh.lineTo(w, ch); sh.lineTo(w, h - ch); sh.lineTo(w - ch, h); sh.lineTo(-w + ch, h); sh.lineTo(-w, h - ch); sh.lineTo(-w, ch); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: D - 2 * B, bevelEnabled: true, bevelThickness: B, bevelSize: B, bevelSegments: 4 }); g.computeVertexNormals();
    g.translate(0, B, -(D - 2 * B) / 2);
    this.glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .03, transmission: 1, thickness: .9, ior: 1.52,
      attenuationColor: new THREE.Color(color), attenuationDistance: 1.1, clearcoat: 1, clearcoatRoughness: .02, specularIntensity: 1, envMapIntensity: 1.8 });
    const body = new THREE.Mesh(g, this.glassMat); this.group.add(body);
    this.liquid = new THREE.Object3D(); this.liqMat = this.glassMat;
    this.gold = goldMat();
    // gold V plate on the front
    const vs = new THREE.Shape(); vs.moveTo(-.6, 0); vs.lineTo(.6, 0); vs.lineTo(0, -1.02); vs.closePath();
    const vg = new THREE.ExtrudeGeometry(vs, { depth: .012, bevelEnabled: true, bevelThickness: .008, bevelSize: .012, bevelSegments: 1 });
    const plate = new THREE.Mesh(vg, goldMat(.24)); plate.position.set(0, H - .2, D / 2 + .004); this.group.add(plate);
    this.labelMat = new THREE.MeshStandardMaterial({ map: plateLabel(name, ml, engrave), transparent: true, roughness: .5, metalness: .2, alphaTest: .02 });
    this.label = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.08), this.labelMat); this.label.position.set(0, H - .2 - .46, D / 2 + .032); this.group.add(this.label);
    // collar + faceted gold gem cap
    const col = new THREE.Mesh(new THREE.CylinderGeometry(.2, .22, .16, 6), goldMat(.3)); col.position.y = H + .08; this.group.add(col);
    const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(.3, .02), new THREE.Vector2(.46, .2), new THREE.Vector2(.4, .42), new THREE.Vector2(.24, .54), new THREE.Vector2(0, .56)];
    this.cap = new THREE.Mesh(new THREE.LatheGeometry(pts, 6), this.gold); this.cap.rotation.y = Math.PI / 6; this.cap.position.y = H + .15; this.group.add(this.cap);
    this.ml = ml; this.H = H + .7;
  }
  setColor(hex) { this.glassMat.attenuationColor.set(hex); }
  setLabel(name, ml, engrave) { this.labelMat.map.dispose(); this.labelMat.map = plateLabel(name, ml || this.ml, engrave); this.labelMat.needsUpdate = true; }
}

/* ===== Attar flacon: faceted crystal globe, gold filigree collar, tall crystal stopper ===== */
export class AttarOld {
  constructor({ color = '#c8862a', name = 'Oud Al Qamar', ml = 12, engrave = '' } = {}) {
    this.group = new THREE.Group();
    this.glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .02, transmission: 1, thickness: 1.4, ior: 1.6, flatShading: true,
      attenuationColor: new THREE.Color(color), attenuationDistance: 1.8, clearcoat: 1, specularIntensity: 1, envMapIntensity: 2.2 });
    const bodyG = new THREE.IcosahedronGeometry(.74, 1); bodyG.scale(1, 1.06, .92);
    const body = new THREE.Mesh(bodyG, this.glassMat); body.position.y = .2 + .78; this.group.add(body);
    this.liquid = new THREE.Object3D(); this.liqMat = this.glassMat;
    this.gold = goldMat(.14); const g2 = goldMat(.22); g2.envMapIntensity = 1.6; g2.color.set(0xd9b06a);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.42, .52, .2, 12), g2); base.position.y = .1; this.group.add(base);
    const neckY = .2 + .78 * 2 + .02;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(.16, .24, .26, 12), g2); neck.position.y = neckY + .1; this.group.add(neck);
    [0, .09, .18].forEach(d => { const r = new THREE.Mesh(new THREE.TorusGeometry(.18 + d * .1, .022, 8, 32), this.gold); r.rotation.x = Math.PI / 2; r.position.y = neckY + .02 + d; this.group.add(r); });
    const sp = [new THREE.Vector2(0, 0), new THREE.Vector2(.2, .04), new THREE.Vector2(.3, .3), new THREE.Vector2(.22, .62), new THREE.Vector2(.08, .98), new THREE.Vector2(0, 1.08)];
    this.cap = new THREE.Group();
    const stop = new THREE.Mesh(new THREE.LatheGeometry(sp, 8), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, transmission: 1, thickness: .8, ior: 1.6, flatShading: true, attenuationColor: new THREE.Color(color), attenuationDistance: 4, envMapIntensity: 2.4 }));
    this.cap.add(stop);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(.06, 16, 12), this.gold); tip.position.y = 1.1; this.cap.add(tip);
    this.cap.position.y = neckY + .24; this.group.add(this.cap);
    // gold medallion with crescent
    const med = new THREE.Mesh(new THREE.CircleGeometry(.24, 32), new THREE.MeshStandardMaterial({ map: plateLabel(name, ml, engrave), transparent: true, alphaTest: .02 }));
    this.labelMat = med.material; this.ml = ml; this.H = neckY + 1.4;
  }
  setColor(hex) { this.glassMat.attenuationColor.set(hex); }
  setLabel() {}
}

/* ===== v5 Attar — modelled on real photos: cut-crystal octagon flacon with visible oil + faceted crystal-ball stopper on gold ===== */
function oilGeo(geo, h) { const pos = geo.attributes.position, cols = []; for (let i = 0; i < pos.count; i++) { const t = (pos.getY(i) + h / 2) / h, v = .45 + .55 * Math.pow(t, .7); cols.push(v, v, v); } geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); return geo; }
export class Attar {
  constructor({ color = '#c8862a', name = 'Oud Al Qamar', ml = 12, gem = '#f3d27a' } = {}) {
    this.group = new THREE.Group();
    const R = .58, BH = 1.05, base = .2;
    this.glassMat = new THREE.MeshPhysicalMaterial({ color: 0xf4fbf8, roughness: 0, transparent: true, opacity: .16, depthWrite: false, clearcoat: 1, specularIntensity: 1, envMapIntensity: 3, side: THREE.DoubleSide, flatShading: true });
    const bg = new THREE.CylinderGeometry(R, R * 1.02, BH, 8, 1); bg.rotateY(Math.PI / 8);
    const body = new THREE.Mesh(bg, this.glassMat); body.position.y = BH / 2; this.group.add(body);
    // cut "sunburst" facets: thin bevel ring at shoulder
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(R * .55, R, .22, 8, 1), this.glassMat); sh.geometry.rotateY(Math.PI / 8); sh.position.y = BH + .11; this.group.add(sh);
    // the oil inside
    const OH = .78; this.liqMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color), vertexColors: true, emissive: new THREE.Color(color), emissiveIntensity: .45, roughness: .12, clearcoat: 1, envMapIntensity: .9 });
    const og = oilGeo(new RoundedBoxGeometry(R * 1.82, OH, R * 1.82, 4, .14), OH);
    this.liquid = new THREE.Mesh(og, this.liqMat); this.liquid.position.y = .07 + OH / 2; this.group.add(this.liquid);
    const gold = goldMat(.16); gold.flatShading = false;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(.17, .2, .2, 32), gold); col.position.y = BH + .3; this.group.add(col);
    [0, .1].forEach(d => { const r = new THREE.Mesh(new THREE.TorusGeometry(.19, .018, 10, 40), gold); r.rotation.x = Math.PI / 2; r.position.y = BH + .22 + d; this.group.add(r); });
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(.3, .12, .16, 24, 1, true), gold); cup.position.y = BH + .48; this.group.add(cup);
    // faceted crystal ball stopper (like the real gold-and-crystal attar stoppers)
    this.cap = new THREE.Group();
    this.gemMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, transmission: 1, thickness: .7, ior: 2.1, flatShading: true, attenuationColor: new THREE.Color(gem), attenuationDistance: .45, specularIntensity: 1, envMapIntensity: 3 });
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(.36, 1), this.gemMat); ball.position.y = .36; this.cap.add(ball);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.07, .16, 6), gold); tip.position.y = .78; this.cap.add(tip);
    this.cap.position.y = BH + .5; this.group.add(this.cap);
    this.ml = ml; this.H = BH + 1.4;
  }
  setColor(hex) { this.liqMat.color.set(hex); this.liqMat.emissive.set(hex); }
  setLabel() {}
}

/* ===== v5 Homme "Stone" flacon — chiselled rock-shaped glossy glass, chrome atomizer, silver medallion ===== */
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
export function medalTex(name) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 6; x.strokeStyle = '#fff'; x.beginPath(); x.arc(256, 150, 40, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.moveTo(256, 118); x.lineTo(282, 168); x.lineTo(230, 168); x.closePath(); x.fill();
  const sp = s => s.split('').join(String.fromCharCode(8202));
  x.font = '600 58px "Cormorant Garamond", Georgia, serif'; x.fillText('S É L È N E', 256, 255, 470);
  x.font = '700 26px "Manrope", Arial, sans-serif'; x.fillText(sp('HOMME'), 256, 312);
  x.font = 'italic 500 40px "Cormorant Garamond", Georgia, serif'; x.fillText(name, 256, 370, 440);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export class Stone {
  constructor({ color = '#1d3a8a', name = 'Lapis Homme', seed = 7 } = {}) {
    this.group = new THREE.Group();
    const r = rng(seed * 7919 + 13), pts = [];
    for (let i = 0; i < 46; i++) { const u = r() * Math.PI * 2, v = Math.acos(2 * r() - 1), k = .88 + r() * .14; pts.push(new THREE.Vector3(Math.sin(v) * Math.cos(u) * .95 * k, Math.cos(v) * 1.0 * k, Math.sin(v) * Math.sin(u) * .7 * k)); }
    pts.push(new THREE.Vector3(0, -1.02, 0), new THREE.Vector3(.5, -1, .3), new THREE.Vector3(-.5, -1, -.3), new THREE.Vector3(.5, -1, -.3), new THREE.Vector3(-.5, -1, .3));
    const g = new ConvexGeometry(pts); g.computeVertexNormals();
    this.glassMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color), roughness: .07, metalness: .15, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.6, flatShading: true, sheen: .2 });
    const body = new THREE.Mesh(g, this.glassMat); body.position.y = 1.02; this.group.add(body);
    this.liqMat = this.glassMat; this.liquid = new THREE.Object3D();
    const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe9edf2, metalness: 1, roughness: .1, envMapIntensity: 2.6 });
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(.24, .28, .24, 40), chrome); collar.position.y = 2.06; this.group.add(collar);
    const pump = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .26, 40), chrome); pump.position.y = 2.3; this.group.add(pump);
    const act = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .14, 32), new THREE.MeshPhysicalMaterial({ color: 0x0d0d0f, roughness: .3, clearcoat: 1 })); act.position.y = 2.49; this.group.add(act);
    this.cap = act;
    const medal = new THREE.Mesh(new THREE.CircleGeometry(.3, 48), new THREE.MeshPhysicalMaterial({ map: medalTex(name), transparent: true, alphaTest: .05, color: 0xdfe5ec, metalness: .9, roughness: .25, envMapIntensity: 2 }));
    // place medallion on the front-most surface
    body.updateMatrixWorld(true); const ray = new THREE.Raycaster(new THREE.Vector3(0, 1.1, 3), new THREE.Vector3(0, 0, -1)); const hit = ray.intersectObject(body)[0];
    body.updateMatrixWorld(); const hz = hit ? hit.point.z : .6; medal.position.set(0, 1.1, hz + .06); this.group.add(medal);
    this.labelMat = medal.material; this.H = 2.6;
  }
  setColor(hex) { this.glassMat.color.set(hex); }
  setLabel(name) { this.labelMat.map.dispose(); this.labelMat.map = medalTex(name); this.labelMat.needsUpdate = true; }
}

/* the site's signature flacon is now the chiselled Stone bottle */
const seedOf = n => [...(n || 'x')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) + 1;
export class Flacon extends Stone { constructor(o = {}) { super({ ...o, seed: o.seed || seedOf(o.name) }); } }
