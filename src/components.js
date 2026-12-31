import * as THREE from 'three';

const M = (color, roughness = 0.45, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const epoxy = M('#20252a', 0.3);
const lead = M('#b7c0c1', 0.25, 0.82);
const pcb = M('#176b50', 0.55);
const ceramic = M('#d8c59b', 0.48);
const silver = M('#aeb8ba', 0.24, 0.88);

function mesh(geometry, material, parent, position = [0, 0, 0], rotation = [0, 0, 0]) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(...position);
  object.rotation.set(...rotation);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}
function box(parent, size, material, position, rotation = [0, 0, 0]) {
  return mesh(new THREE.BoxGeometry(...size), material, parent, position, rotation);
}
function cyl(parent, radius, height, material, position, rotation = [0, 0, 0], radial = 24) {
  return mesh(new THREE.CylinderGeometry(radius, radius, height, radial), material, parent, position, rotation);
}
function pin(parent, x, z, length = 0.24, y = -0.1) {
  cyl(parent, 0.012, length, lead, [x, y, z], [0, 0, 0], 10);
}
function textSprite(text, color = '#e8eee7') {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 96);
  ctx.fillStyle = 'rgba(13,23,26,.88)';
  ctx.beginPath(); ctx.roundRect(5, 5, 246, 86, 12); ctx.fill();
  ctx.fillStyle = color;
  ctx.font = 'bold 30px Arial';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 49, 225);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set(0.74, 0.28, 1);
  sprite.position.y = 0.2;
  return sprite;
}

function resistor(g) {
  // Axial 1/4 W body, metallic leads and four readable tolerance bands.
  cyl(g, 0.085, 0.48, ceramic, [0, 0.02, 0], [Math.PI / 2, 0, 0]);
  for (const z of [-0.36, 0.36]) cyl(g, 0.012, 0.28, lead, [0, 0.02, z], [Math.PI / 2, 0, 0], 10);
  ['#b52d32', '#b52d32', '#70452e', '#c6a34b'].forEach((c, i) =>
    cyl(g, 0.087, 0.035, M(c), [0, 0.02, -0.17 + i * 0.105], [Math.PI / 2, 0, 0]));
}
function electrolytic(g) {
  cyl(g, 0.145, 0.34, M('#263e58', 0.3), [0, 0.08, 0]);
  cyl(g, 0.145, 0.018, silver, [0, 0.26, 0]);
  // Safety vent stamped into the aluminum top.
  for (const a of [0, Math.PI / 3, -Math.PI / 3]) box(g, [0.012, 0.003, 0.19], M('#657176', 0.35, 0.6), [0, 0.271, 0], [0, a, 0]);
  box(g, [0.035, 0.012, 0.22], M('#e5e8e5'), [-0.105, 0.08, 0]);
  pin(g, -0.055, 0, 0.18, -0.18); pin(g, 0.055, 0, 0.18, -0.18);
}
function ceramicCap(g) {
  box(g, [0.22, 0.19, 0.12], M('#c9a65f'), [0, 0.04, 0]);
  for (const x of [-0.055, 0.055]) pin(g, x, 0, 0.22, -0.12);
  box(g, [0.12, 0.012, 0.012], M('#e8d6a7'), [0, 0.145, 0.066]);
}
function led(g, color) {
  const lens = M(color, 0.18, 0,);
  mesh(new THREE.SphereGeometry(0.105, 24, 18), lens, g, [0, 0.12, 0]);
  cyl(g, 0.105, 0.12, M('#c4c7bd', 0.4, 0.4), [0, 0.015, 0]);
  pin(g, -0.045, 0, 0.28, -0.16); pin(g, 0.045, 0, 0.22, -0.13);
}
function diode(g) {
  cyl(g, 0.075, 0.31, M('#252a2d', 0.27), [0, 0.02, 0], [Math.PI / 2, 0, 0]);
  cyl(g, 0.078, 0.045, silver, [0, 0.02, 0.16], [Math.PI / 2, 0, 0]);
  for (const z of [-0.29, 0.29]) cyl(g, 0.011, 0.24, lead, [0, 0.02, z], [Math.PI / 2, 0, 0], 10);
}
function to92(g) {
  const body = mesh(new THREE.SphereGeometry(0.15, 24, 18), epoxy, g, [0, 0.11, 0]);
  body.scale.set(1, 1.12, 0.62);
  box(g, [0.23, 0.13, 0.025], epoxy, [0, 0.03, 0.08]);
  for (const x of [-0.075, 0, 0.075]) pin(g, x, 0, 0.3, -0.16);
}
function to220(g) {
  box(g, [0.32, 0.35, 0.13], M('#202528', 0.3), [0, 0.1, 0]);
  box(g, [0.34, 0.16, 0.025], silver, [0, 0.32, -0.005]);
  cyl(g, 0.055, 0.04, M('#252a2d'), [0, 0.32, 0.02], [Math.PI / 2, 0, 0]);
  for (const x of [-0.105, 0, 0.105]) pin(g, x, 0, 0.34, -0.17);
}
function dip8(g) {
  box(g, [0.62, 0.18, 0.48], epoxy, [0, 0.07, 0]);
  // Pin-one index notch and molded pin-one dimple.
  cyl(g, 0.07, 0.012, M('#080b0d'), [-0.23, 0.166, 0], [0, 0, 0]);
  for (const z of [-0.17, 0.17]) for (let i = 0; i < 4; i++) {
    const x = -0.225 + i * 0.15;
    box(g, [0.045, 0.035, 0.13], lead, [x, -0.015, z * 1.55]);
  }
}
function tactile(g) {
  box(g, [0.28, 0.12, 0.28], M('#252a2c'), [0, 0.03, 0]);
  box(g, [0.15, 0.12, 0.15], M('#b8bec0', 0.3, 0.65), [0, 0.14, 0]);
  for (const x of [-0.1, 0.1]) for (const z of [-0.1, 0.1]) pin(g, x, z, 0.19, -0.1);
}
function potentiometer(g) {
  cyl(g, 0.19, 0.13, M('#20272b'), [0, 0.03, 0]);
  cyl(g, 0.13, 0.055, M('#aeb8bc', 0.28, 0.72), [0, 0.12, 0]);
  cyl(g, 0.045, 0.3, silver, [0, 0.29, 0]);
  for (const x of [-0.1, 0, 0.1]) pin(g, x, 0.1, 0.18, -0.1);
}
function buzzer(g) {
  cyl(g, 0.18, 0.19, M('#252a2c', 0.3), [0, 0.06, 0]);
  cyl(g, 0.14, 0.012, M('#111719'), [0, 0.16, 0]);
  for (const x of [-0.07, 0.07]) cyl(g, 0.018, 0.025, M('#090d0e'), [x, 0.169, 0], [0, 0, 0], 12);
  pin(g, -0.06, 0, 0.19, -0.12); pin(g, 0.06, 0, 0.19, -0.12);
}
function fuse(g) {
  cyl(g, 0.075, 0.38, M('#d9e0dc', 0.18, 0.2), [0, 0.02, 0], [Math.PI / 2, 0, 0]);
  for (const z of [-0.24, 0.24]) cyl(g, 0.08, 0.08, silver, [0, 0.02, z], [Math.PI / 2, 0, 0]);
}
function inductor(g) {
  cyl(g, 0.14, 0.2, M('#3a4b45'), [0, 0.04, 0]);
  for (let i = 0; i < 7; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.012, 8, 24), M('#c58a3a', 0.3, 0.7));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.045 + i * 0.025;
    ring.castShadow = true;
    g.add(ring);
  }
  pin(g, -0.06, 0, 0.2, -0.12); pin(g, 0.06, 0, 0.2, -0.12);
}
function crystal(g) {
  box(g, [0.25, 0.22, 0.12], silver, [0, 0.06, 0]);
  box(g, [0.18, 0.015, 0.02], M('#dce2e1'), [0, 0.18, 0]);
  pin(g, -0.07, 0, 0.2, -0.1); pin(g, 0.07, 0, 0.2, -0.1);
}
function relay(g) {
  box(g, [0.48, 0.27, 0.35], M('#273a4b'), [0, 0.09, 0]);
  box(g, [0.3, 0.012, 0.2], M('#435e71'), [0, 0.23, 0]);
  for (const x of [-0.16, -0.05, 0.05, 0.16]) pin(g, x, 0.12, 0.22, -0.06);
}
function thermistor(g) {
  const bead = mesh(new THREE.SphereGeometry(0.115, 20, 16), M('#26323a', 0.38), g, [0, 0.08, 0]);
  bead.scale.set(1.05, 0.82, 0.72);
  for (const x of [-0.065, 0.065]) cyl(g, 0.012, 0.23, lead, [x, -0.12, 0], [0, 0, 0], 10);
}
function ldr(g) {
  cyl(g, 0.14, 0.07, M('#c7a55e', 0.35, 0.35), [0, 0.08, 0]);
  cyl(g, 0.105, 0.012, M('#c8b18a'), [0, 0.122, 0]);
  for (let i = -2; i <= 2; i++) box(g, [0.012, 0.004, 0.16], M('#806a48'), [i * 0.035, 0.132, 0]);
  pin(g, -0.06, 0, 0.22, -0.1); pin(g, 0.06, 0, 0.22, -0.1);
}
function ultrasonic(g) {
  box(g, [0.78, 0.035, 0.48], pcb, [0, 0.03, 0]);
  for (const x of [-0.23, 0.23]) {
    cyl(g, 0.17, 0.12, M('#aab5b8', 0.24, 0.7), [x, 0.11, -0.04], [0, 0, 0]);
    cyl(g, 0.13, 0.012, M('#26343b'), [x, 0.176, -0.04]);
    cyl(g, 0.105, 0.009, M('#89979a', 0.3, 0.6), [x, 0.184, -0.04]);
  }
  for (let i = 0; i < 4; i++) pin(g, -0.24 + i * 0.16, 0.18, 0.22, -0.08);
}
function esp32(g) {
  box(g, [0.72, 0.035, 1.0], pcb, [0, 0.025, 0]);
  box(g, [0.42, 0.12, 0.5], M('#20272b', 0.28), [0, 0.1, -0.04]);
  box(g, [0.22, 0.08, 0.16], M('#b9c2c2', 0.25, 0.65), [0, 0.085, 0.34]);
  box(g, [0.18, 0.1, 0.13], M('#151a1c'), [0, 0.09, -0.38]);
  for (const x of [-0.29, 0.29]) for (let i = 0; i < 8; i++) {
    box(g, [0.035, 0.025, 0.055], silver, [x, 0.0, -0.42 + i * 0.115]);
  }
}
function dip4(g) {
  box(g, [0.38, 0.16, 0.3], epoxy, [0, 0.06, 0]);
  cyl(g, 0.045, 0.012, M('#080b0d'), [-0.13, 0.145, -0.08]);
  for (const x of [-0.12, 0.12]) for (const z of [-0.12, 0.12]) {
    box(g, [0.045, 0.03, 0.1], lead, [x, -0.02, z * 1.5]);
  }
}
function sevenSegment(g) {
  box(g, [0.48, 0.18, 0.34], M('#252b2d'), [0, 0.07, 0]);
  box(g, [0.34, 0.012, 0.24], M('#161c20'), [0, 0.168, 0]);
  const seg = M('#d94c42', 0.3);
  box(g, [0.16, 0.012, 0.025], seg, [0, 0.18, -0.085]);
  box(g, [0.16, 0.012, 0.025], seg, [0, 0.18, 0]);
  box(g, [0.16, 0.012, 0.025], seg, [0, 0.18, 0.085]);
  for (const x of [-0.13, 0.13]) for (let z = -0.09; z <= 0.1; z += 0.19) pin(g, x, z, 0.18, -0.08);
}
function terminalBlock(g) {
  box(g, [0.5, 0.22, 0.28], M('#26734d'), [0, 0.05, 0]);
  for (const x of [-0.16, 0, 0.16]) {
    cyl(g, 0.065, 0.035, silver, [x, 0.18, 0]);
    box(g, [0.012, 0.008, 0.045], M('#343a3b'), [x, 0.2, 0]);
    cyl(g, 0.012, 0.16, lead, [x, -0.12, 0], [0, 0, 0], 10);
  }
}
function regulator(g) {
  to220(g);
  box(g, [0.23, 0.13, 0.018], M('#c4cacc', 0.28, 0.75), [0, 0.1, 0.073]);
}
function resistorBands(g, bands, bodyColor = '#d8c59b') {
  cyl(g, 0.085, 0.48, M(bodyColor, 0.48), [0, 0.02, 0], [Math.PI / 2, 0, 0]);
  for (const z of [-0.36, 0.36]) cyl(g, 0.012, 0.28, lead, [0, 0.02, z], [Math.PI / 2, 0, 0], 10);
  bands.forEach((color, i) => cyl(g, 0.087, 0.035, M(color), [0, 0.02, -0.17 + i * (0.34 / Math.max(1, bands.length - 1))], [Math.PI / 2, 0, 0]));
}
function electrolyticVariant(g, color = '#263e58', scale = 1) {
  const part = new THREE.Group(); electrolytic(part); part.scale.setScalar(scale);
  part.children.forEach(child => { if (child.material?.color) child.material = child.material.clone(); });
  part.children[0].material = M(color, 0.3);
  g.add(part);
}
function ceramicVariant(g, color = '#c9a65f') {
  box(g, [0.22, 0.19, 0.12], M(color), [0, 0.04, 0]);
  for (const x of [-0.055, 0.055]) pin(g, x, 0, 0.22, -0.12);
  box(g, [0.12, 0.012, 0.012], M('#e8d6a7'), [0, 0.145, 0.066]);
}
function dipPackage(g, pins = 14) {
  const rows = Math.ceil(pins / 2);
  box(g, [0.62, 0.18, rows * 0.09 + 0.12], epoxy, [0, 0.07, 0]);
  cyl(g, 0.06, 0.012, M('#080b0d'), [-0.23, 0.166, -rows * 0.045 + 0.045]);
  for (let i = 0; i < rows; i++) for (const x of [-0.225, 0.225]) {
    box(g, [0.045, 0.035, 0.13], lead, [x, -0.015, -rows * 0.045 + i * 0.09]);
  }
}
function relay12(g) { relay(g); box(g, [0.18, 0.035, 0.035], M('#d6d8d4'), [0, 0.245, 0.18]); }
function reedSwitch(g) {
  cyl(g, 0.055, 0.46, M('#d9e2df', 0.16, 0.1), [0, 0.05, 0], [Math.PI / 2, 0, 0]);
  for (const z of [-0.28, 0.28]) cyl(g, 0.012, 0.24, lead, [0, 0.05, z], [Math.PI / 2, 0, 0], 10);
  box(g, [0.018, 0.012, 0.16], silver, [0, 0.05, 0]);
}
function irReceiver(g) {
  const body = mesh(new THREE.SphereGeometry(0.13, 20, 16), M('#182126', 0.2), g, [0, 0.12, 0]);
  body.scale.set(1, 1.1, 0.65);
  box(g, [0.2, 0.12, 0.08], M('#20272b'), [0, 0.04, 0.04]);
  for (const x of [-0.07, 0, 0.07]) pin(g, x, 0, 0.24, -0.12);
}
function switchSlide(g) {
  box(g, [0.34, 0.15, 0.24], M('#22282b'), [0, 0.04, 0]);
  box(g, [0.13, 0.12, 0.13], M('#c0c8c6', 0.3, 0.6), [0, 0.16, 0]);
  for (const x of [-0.1, 0, 0.1]) pin(g, x, 0.08, 0.2, -0.1);
}
function dipSwitch(g) {
  box(g, [0.42, 0.14, 0.22], M('#242a2d'), [0, 0.04, 0]);
  for (let i=0;i<4;i++) {
    box(g, [0.065,0.08,0.1], M('#d4d9d5'), [-0.15+i*0.1,0.15,0]);
    box(g, [0.04,0.04,0.07], M('#c6e36a'), [-0.15+i*0.1,0.21,0]);
  }
  for (let x of [-0.15,-0.05,0.05,0.15]) pin(g,x,0.1,0.16,-0.08);
}
function imuModule(g) {
  box(g,[0.52,0.035,0.52],pcb,[0,0.03,0]);
  box(g,[0.2,0.1,0.2],M('#252c30'),[0,0.1,0]);
  for(let i=0;i<4;i++) pin(g,-0.18+i*0.12,0.18,0.2,-0.08);
}
function dhtSensor(g) {
  box(g, [0.34, 0.45, 0.22], M('#e5e8e2'), [0, 0.08, 0]);
  for (let i = -2; i <= 2; i++) box(g, [0.025, 0.22, 0.015], M('#a6b1ad'), [i * 0.055, 0.08, 0.116]);
  for (let x of [-0.1, 0, 0.1]) pin(g, x, 0, 0.2, -0.2);
}
function pirSensor(g) {
  box(g, [0.48, 0.14, 0.36], pcb, [0, 0.03, 0]);
  const dome = mesh(new THREE.SphereGeometry(0.18, 24, 16), M('#dce4e2', 0.18, 0), g, [0, 0.17, 0]);
  dome.scale.set(1.25, 0.8, 1.0);
  for (let x of [-0.13, 0, 0.13]) pin(g, x, 0.14, 0.2, -0.1);
}
function hallSensor(g) {
  box(g, [0.3, 0.27, 0.18], M('#20272b'), [0, 0.08, 0]);
  for (const x of [-0.08, 0, 0.08]) pin(g, x, 0, 0.25, -0.12);
}
function pushLed(g, color) { led(g, color); }
const builders = {
  resistor, electrolytic, ceramicCap, ledRed: g => led(g, '#d93436'), diode, to92, to220, dip8, tactile,
  potentiometer, buzzer, fuse, inductor, crystal, relay, thermistor, ldr, ultrasonic, esp32, dip4,
  sevenSegment, terminalBlock, regulator,
  resistor2k2: g => resistorBands(g, ['#b52d32','#b52d32','#b52d32','#c6a34b']),
  resistor4k7: g => resistorBands(g, ['#e4c342','#7955a5','#b52d32','#c6a34b']),
  resistor22k: g => resistorBands(g, ['#b52d32','#b52d32','#e58a32','#c6a34b']),
  resistor47k: g => resistorBands(g, ['#e4c342','#7955a5','#e58a32','#c6a34b']),
  resistor220k: g => resistorBands(g, ['#b52d32','#b52d32','#e4c342','#c6a34b']),
  resistor470k: g => resistorBands(g, ['#e4c342','#7955a5','#e4c342','#c6a34b']),
  resistor2m2: g => resistorBands(g, ['#b52d32','#b52d32','#4a9b58','#c6a34b']),
  resistor0r22: g => resistorBands(g, ['#b52d32','#b52d32','#bfc5c6','#c6a34b']),
  resistor1k: g => resistorBands(g, ['#8b5b35','#202020','#b52d32','#c6a34b']),
  resistor10k: g => resistorBands(g, ['#8b5b35','#202020','#e58a32','#c6a34b']),
  resistor100k: g => resistorBands(g, ['#8b5b35','#202020','#e4c342','#c6a34b']),
  resistor1m: g => resistorBands(g, ['#8b5b35','#202020','#4a9b58','#c6a34b']),
  resistor470: g => resistorBands(g, ['#e4c342','#7955a5','#8b5b35','#c6a34b']),
  resistor330: g => resistorBands(g, ['#d87935','#d87935','#8b5b35','#c6a34b']),
  resistor100: g => resistorBands(g, ['#8b5b35','#202020','#8b5b35','#c6a34b']),
  resistor1r: g => resistorBands(g, ['#8b5b35','#202020','#c6a34b','#c6a34b']),
  cap10u: g => electrolyticVariant(g, '#273d62', 0.78),
  cap47u: g => electrolyticVariant(g, '#254a39', 0.86),
  cap220u: g => electrolyticVariant(g, '#3b344f', 1.08),
  cap470u: g => electrolyticVariant(g, '#283b4a', 1.18),
  cap1000u: g => electrolyticVariant(g, '#263e58', 1.32),
  ceramic1n: g => ceramicVariant(g, '#c9a65f'),
  ceramic10n: g => ceramicVariant(g, '#b7a36b'),
  ceramic1u: g => ceramicVariant(g, '#d2b46e'),
  ledBlue: g => pushLed(g, '#3285e6'),
  ledGreen: g => pushLed(g, '#42b96a'),
  ledYellow: g => pushLed(g, '#e7c744'),
  ledWhite: g => pushLed(g, '#e5e8dc'),
  ledRgb: g => { mesh(new THREE.SphereGeometry(0.11,24,18), M('#e4e8e1',0.15), g,[0,0.12,0]); cyl(g,0.105,0.12,M('#c4c7bd',0.4,0.4),[0,0.015,0]); for(const x of [-0.06,-0.02,0.02,0.06]) pin(g,x,0,0.25,-0.14); for(const [x,c] of [[-0.045,'#d93436'],[0,'#42b96a'],[0.045,'#3285e6']]) mesh(new THREE.SphereGeometry(0.025,10,8),M(c),g,[x,0.1,0]); },
  diode4148: g => diode(g),
  schottky: g => diode(g),
  zener: g => diode(g),
  transistorPnp: g => to92(g),
  transistorDarlington: g => to92(g),
  mosfetLogic: g => to220(g),
  mosfetN: g => to220(g),
  dip14: g => dipPackage(g, 14),
  dip16: g => dipPackage(g, 16),
  tactileRed: g => tactile(g),
  tactileBlue: g => tactile(g),
  tactileGreen: g => tactile(g),
  pot100k: g => potentiometer(g),
  pot1k: g => potentiometer(g),
  trimpot: g => { box(g, [0.28,0.22,0.24], M('#176b50'), [0,0.05,0]); cyl(g,0.06,0.06,silver,[0,0.19,0]); for (const x of [-0.09,0,0.09]) pin(g,x,0,0.18,-0.1); },
  buzzerPassive: g => buzzer(g),
  fuse1a: g => fuse(g),
  fuse2a: g => fuse(g),
  crystal8m: g => crystal(g),
  crystal12m: g => crystal(g),
  crystal20m: g => crystal(g),
  relay12, dhtSensor, pirSensor, hallSensor, reedSwitch, irReceiver, switchSlide, dipSwitch, imuModule
};

export const COMPONENTS = [
  { id:'R-220', name:'Resistor axial 220 Ω', family:'Passivo · THT', value:'220 Ω', specs:[['RESISTÊNCIA','220 Ω'],['TOLERÂNCIA','±5%'],['POTÊNCIA','¼ W']], package:'Axial DIN0207', note:'Limita corrente e divide tensão. Modelo de 4 faixas.', price:'R$ 0,08', qty:12, builder:'resistor' },
  { id:'C-100U', name:'Capacitor eletrolítico 100 µF', family:'Passivo · Radial', value:'100 µF / 25 V', specs:[['CAPACITÂNCIA','100 µF'],['TENSÃO','25 V'],['POLARIDADE','Polarizado']], package:'Radial Ø6,3 mm', note:'Armazena carga. Respeite a polaridade e a tensão nominal.', price:'R$ 0,35', qty:6, builder:'electrolytic' },
  { id:'C-104', name:'Capacitor cerâmico 100 nF', family:'Passivo · Cerâmico', value:'100 nF', specs:[['CAPACITÂNCIA','100 nF'],['DIELÉTRICO','Cerâmico'],['POLARIDADE','Não polarizado']], package:'Disco THT', note:'Muito usado para desacoplamento de alimentação.', price:'R$ 0,12', qty:10, builder:'ceramicCap' },
  { id:'D-LED-R', name:'LED vermelho 5 mm', family:'Optoeletrônico · THT', value:'Vf ≈ 2 V', specs:[['COR','Vermelho'],['CORRENTE','20 mA máx. típico'],['POLARIDADE','Ânodo / cátodo']], package:'THT Ø5 mm', note:'Em circuito real precisa de limitação de corrente.', price:'R$ 0,12', qty:8, builder:'ledRed' },
  { id:'D-1N4007', name:'Diodo retificador 1N4007', family:'Semicondutor · DO-41', value:'1 A · 1000 V', specs:[['CORRENTE','1 A'],['TENSÃO REVERSA','1000 V'],['ENCAPSULAMENTO','DO-41']], package:'Axial DO-41', note:'Retificador de uso geral. A faixa marca o cátodo.', price:'R$ 0,18', qty:5, builder:'diode' },
  { id:'Q-BC547', name:'Transistor NPN BC547', family:'Semicondutor · TO-92', value:'NPN · 45 V', specs:[['TIPO','NPN'],['VCEO','45 V'],['ENCAPSULAMENTO','TO-92']], package:'TO-92', note:'Pode atuar como chave ou amplificador dentro dos limites.', price:'R$ 0,22', qty:4, builder:'to92' },
  { id:'Q-2N2222', name:'Transistor NPN 2N2222', family:'Semicondutor · TO-92', value:'NPN · 40 V', specs:[['TIPO','NPN'],['VCEO','40 V'],['ENCAPSULAMENTO','TO-92']], package:'TO-92', note:'Transistor de uso geral; pinagem depende da versão/fabricante.', price:'R$ 0,35', qty:2, builder:'to92' },
  { id:'Q-IRFZ44', name:'MOSFET IRFZ44N', family:'Semicondutor · TO-220', value:'N-MOSFET', specs:[['TIPO','Canal N'],['VDS','55 V'],['ENCAPSULAMENTO','TO-220']], package:'TO-220', note:'MOSFET de potência com aba metálica para dissipação.', price:'R$ 2,40', qty:1, builder:'to220' },
  { id:'IC-NE555', name:'CI temporizador NE555', family:'Circuito integrado · DIP-8', value:'Timer 555', specs:[['ALIMENTAÇÃO','4,5–16 V'],['PINOS','8'],['ENCAPSULAMENTO','DIP-8']], package:'DIP-8', note:'Temporizador versátil para osciladores e temporizações.', price:'R$ 0,85', qty:2, builder:'dip8' },
  { id:'SW-TACT', name:'Push button tátil 6×6 mm', family:'Eletromecânico · THT', value:'Momentâneo NA', specs:[['TIPO','Momentâneo'],['CONTATOS','4 terminais'],['CORPO','6 × 6 mm']], package:'THT 6×6 mm', note:'Os terminais de cada lado normalmente são ligados em pares.', price:'R$ 0,15', qty:5, builder:'tactile' },
  { id:'RV-10K', name:'Potenciômetro 10 kΩ', family:'Passivo · Ajustável', value:'10 kΩ linear', specs:[['RESISTÊNCIA','10 kΩ'],['CURVA','Linear B'],['TERMINAIS','3']], package:'Rotativo THT', note:'O terminal central é o cursor (wiper).', price:'R$ 1,20', qty:1, builder:'potentiometer' },
  { id:'BZ-ACT', name:'Buzzer ativo 5 V', family:'Eletromecânico · Sonoro', value:'5 V DC', specs:[['ALIMENTAÇÃO','5 V DC'],['TIPO','Ativo'],['SINAL','Tom fixo']], package:'Radial Ø12 mm', note:'Gera som ao receber alimentação adequada.', price:'R$ 2,90', qty:1, builder:'buzzer' },
  { id:'F-5X20', name:'Fusível de vidro 5×20 mm', family:'Proteção · Fusível', value:'500 mA (exemplo)', specs:[['FORMATO','5 × 20 mm'],['CORRENTE','500 mA'],['AÇÃO','Rápida (exemplo)']], package:'Cartucho 5×20 mm', note:'A corrente e a curva precisam corresponder à aplicação.', price:'R$ 0,45', qty:2, builder:'fuse' },
  { id:'L-100U', name:'Indutor radial', family:'Passivo · Magnético', value:'Valor a definir', specs:[['TIPO','Indutor'],['NÚCLEO','Magnético'],['VALOR','Não especificado']], package:'Radial', note:'O valor em henrys depende da peça real; não foi presumido.', price:'R$ 0,70', qty:2, builder:'inductor' },
  { id:'X-16M', name:'Cristal de quartzo', family:'Frequência · THT', value:'16 MHz (exemplo)', specs:[['FREQUÊNCIA','16 MHz'],['RESSONADOR','Quartzo'],['TERMINAIS','2']], package:'HC-49S', note:'Fornece referência de frequência em circuitos osciladores.', price:'R$ 0,65', qty:1, builder:'crystal' },
  { id:'NTC-100K', name:'Termistor NTC 100 kΩ', family:'Sensor resistivo · THT', value:'100 kΩ a 25 °C', specs:[['RESISTÊNCIA','100 kΩ a 25 °C'],['COEFICIENTE','NTC'],['TOLERÂNCIA','Depende do modelo']], package:'Gotinha / radial', note:'A resistência diminui quando a temperatura aumenta.', price:'R$ 1,10', qty:1, builder:'thermistor' },
  { id:'LDR-05', name:'Fotoresistor LDR', family:'Sensor de luz · THT', value:'Resistência variável', specs:[['PRINCÍPIO','Fotocondutivo'],['RESPOSTA','Luz incidente'],['POLARIDADE','Não polarizado']], package:'Disco Ø5 mm', note:'A resistência normalmente diminui com o aumento da iluminação.', price:'R$ 0,65', qty:2, builder:'ldr' },
  { id:'HC-SR04', name:'Sensor ultrassônico HC-SR04', family:'Sensor de distância · Módulo', value:'40 kHz', specs:[['ALIMENTAÇÃO','5 V'],['INTERFACE','TRIG / ECHO'],['FAIXA TÍPICA','2–400 cm']], package:'Módulo 45 × 20 mm', note:'Mede distância pelo tempo de ida e volta do ultrassom.', price:'R$ 7,90', qty:1, builder:'ultrasonic' },
  { id:'ESP32-DEV', name:'Placa ESP32 DevKit', family:'Microcontrolador · Módulo', value:'Wi-Fi + Bluetooth', specs:[['LÓGICA','3,3 V'],['RÁDIO','Wi-Fi / Bluetooth'],['NÚCLEO','Xtensa (varia por versão)']], package:'DevKit com USB', note:'Placa de desenvolvimento; pinagem e recursos variam conforme a revisão.', price:'R$ 28,00', qty:1, builder:'esp32' },
  { id:'PC817', name:'Optoacoplador PC817', family:'Isolação · DIP-4', value:'LED + fototransistor', specs:[['CANAIS','1'],['ISOLAÇÃO','Óptica'],['ENCAPSULAMENTO','DIP-4']], package:'DIP-4', note:'Transfere sinal por luz entre entrada e saída isoladas.', price:'R$ 0,45', qty:2, builder:'dip4' },
  { id:'DISP-7SEG', name:'Display de 7 segmentos', family:'Optoeletrônico · THT', value:'1 dígito', specs:[['SEGMENTOS','7 + ponto'],['COR','Vermelho (ilustrativo)'],['LIGAÇÃO','Ânodo/cátodo comum']], package:'THT 10 pinos (varia)', note:'A pinagem e o tipo comum precisam ser conferidos na folha de dados.', price:'R$ 1,80', qty:2, builder:'sevenSegment' },
  { id:'TERM-3', name:'Borne de parafuso 3 vias', family:'Conector · PCB', value:'3 posições', specs:[['VIAS','3'],['FIXAÇÃO','Parafuso'],['MONTAGEM','PCB']], package:'Terminal block 5 mm', note:'Conector removível para prender fios por parafuso.', price:'R$ 1,20', qty:2, builder:'terminalBlock' },
  { id:'REG-7805', name:'Regulador linear 7805', family:'Gerenciamento de energia · TO-220', value:'5 V fixos', specs:[['SAÍDA','5 V'],['TIPO','Linear positivo'],['ENCAPSULAMENTO','TO-220']], package:'TO-220', note:'Regulador linear; dissipação depende da diferença entre entrada e saída e da corrente.', price:'R$ 1,10', qty:1, builder:'regulator' },
  { id:'K-5V', name:'Relé eletromecânico 5 V', family:'Eletromecânico · Relé', value:'Bobina 5 V', specs:[['BOBINA','5 V DC'],['CONTATOS','SPDT (modelo ilustrativo)'],['ISOLAÇÃO','Galvânica']], package:'PCB compacto', note:'A bobina aciona contatos separados eletricamente.', price:'R$ 3,50', qty:1, builder:'relay' }
];


// Variant catalog: real part families are represented as separate purchasable SKUs.
const VARIANTS = [
  ['R-100','Resistor axial 100 Ω','100 Ω','±5%','¼ W','resistor100'],
  ['R-330','Resistor axial 330 Ω','330 Ω','±5%','¼ W','resistor330'],
  ['R-470','Resistor axial 470 Ω','470 Ω','±5%','¼ W','resistor470'],
  ['R-1K','Resistor axial 1 kΩ','1 kΩ','±5%','¼ W','resistor1k'],
  ['R-10K','Resistor axial 10 kΩ','10 kΩ','±5%','¼ W','resistor10k'],
  ['R-100K','Resistor axial 100 kΩ','100 kΩ','±5%','¼ W','resistor100k'],
  ['R-1M','Resistor axial 1 MΩ','1 MΩ','±5%','¼ W','resistor1m'],
  ['R-1R','Resistor axial 1 Ω','1 Ω','±5%','¼ W','resistor1r'],
  ['C-10U','Capacitor eletrolítico 10 µF','10 µF / 25 V','±20%','25 V','cap10u'],
  ['C-47U','Capacitor eletrolítico 47 µF','47 µF / 25 V','±20%','25 V','cap47u'],
  ['C-220U','Capacitor eletrolítico 220 µF','220 µF / 25 V','±20%','25 V','cap220u'],
  ['C-470U','Capacitor eletrolítico 470 µF','470 µF / 25 V','±20%','25 V','cap470u'],
  ['C-1000U','Capacitor eletrolítico 1000 µF','1000 µF / 25 V','±20%','25 V','cap1000u'],
  ['C-1N','Capacitor cerâmico 1 nF','1 nF','valor nominal','50 V típico','ceramic1n'],
  ['C-10N','Capacitor cerâmico 10 nF','10 nF','valor nominal','50 V típico','ceramic10n'],
  ['C-1U','Capacitor cerâmico 1 µF','1 µF','depende do dielétrico','tensão varia','ceramic1u'],
  ['LED-B','LED azul 5 mm','Vf ≈ 3 V','20 mA típico','THT 5 mm','ledBlue'],
  ['LED-G','LED verde 5 mm','Vf varia por cor','20 mA típico','THT 5 mm','ledGreen'],
  ['LED-Y','LED amarelo 5 mm','Vf ≈ 2 V','20 mA típico','THT 5 mm','ledYellow'],
  ['LED-W','LED branco 5 mm','Vf ≈ 3 V','20 mA típico','THT 5 mm','ledWhite'],
  ['D-4148','Diodo de sinal 1N4148','Sinal rápido','Pequena corrente','DO-35','diode4148'],
  ['D-5819','Diodo Schottky 1N5819','40 V / 1 A','Schottky','DO-41','schottky'],
  ['D-Z5V1','Diodo Zener 5,1 V','5,1 V nominal','Potência depende da versão','DO-35 ilustrativo','zener'],
  ['Q-BC337','Transistor NPN BC337','NPN','45 V típico','TO-92','to92'],
  ['Q-BC557','Transistor PNP BC557','PNP','45 V típico','TO-92','transistorPnp'],
  ['Q-2N3904','Transistor NPN 2N3904','NPN','40 V típico','TO-92','to92'],
  ['Q-TIP122','Transistor Darlington TIP122','NPN Darlington','80 V típico','TO-220','transistorDarlington'],
  ['Q-IRLZ44','MOSFET logic-level IRLZ44N','N-canal','55 V típico','TO-220','mosfetLogic'],
  ['Q-IRF520','MOSFET IRF520','N-canal','100 V típico','TO-220','mosfetN'],
  ['IC-LM358','CI amplificador operacional LM358','Duplo op-amp','Alimentação simples','DIP-8','dip8'],
  ['IC-LM386','CI amplificador de áudio LM386','Amplificador de áudio','Baixa tensão','DIP-8','dip8'],
  ['IC-74HC595','CI registrador 74HC595','8 saídas seriais-paralelas','Lógica CMOS','DIP-16','dip16'],
  ['IC-CD4017','CI contador CD4017','10 saídas decodificadas','Lógica CMOS','DIP-16','dip16'],
  ['IC-ULN2003','Driver Darlington ULN2003','7 canais','Driver de cargas','DIP-16','dip16'],
  ['IC-PC817-DIP','Optoacoplador PC817 DIP-4','1 canal','Isolação óptica','DIP-4','dip4'],
  ['SW-RED','Push button tátil vermelho','Momentâneo NA','4 terminais','6 × 6 mm','tactileRed'],
  ['SW-BLUE','Push button tátil azul','Momentâneo NA','4 terminais','6 × 6 mm','tactileBlue'],
  ['SW-GREEN','Push button tátil verde','Momentâneo NA','4 terminais','6 × 6 mm','tactileGreen'],
  ['RV-1K','Potenciômetro 1 kΩ','1 kΩ linear','3 terminais','Rotativo THT','pot1k'],
  ['RV-100K','Potenciômetro 100 kΩ','100 kΩ linear','3 terminais','Rotativo THT','pot100k'],
  ['TR-10K','Trimpot 10 kΩ','10 kΩ ajustável','3 terminais','PCB','trimpot'],
  ['BZ-PASS','Buzzer passivo','Transdutor piezoelétrico','Frequência externa','Radial','buzzerPassive'],
  ['F-1A','Fusível 5×20 mm 1 A','1 A nominal','Curva depende do modelo','5 × 20 mm','fuse1a'],
  ['F-2A','Fusível 5×20 mm 2 A','2 A nominal','Curva depende do modelo','5 × 20 mm','fuse2a'],
  ['X-8M','Cristal de quartzo 8 MHz','8 MHz','Tolerância depende do modelo','HC-49S','crystal8m'],
  ['X-12M','Cristal de quartzo 12 MHz','12 MHz','Tolerância depende do modelo','HC-49S','crystal12m'],
  ['X-20M','Cristal de quartzo 20 MHz','20 MHz','Tolerância depende do modelo','HC-49S','crystal20m'],
  ['K-12V','Relé eletromecânico 12 V','Bobina 12 V DC','Contatos dependem do modelo','PCB compacto','relay12'],
  ['S-DHT22','Sensor temperatura/umidade DHT22','Temperatura + umidade','Digital','Módulo 4 pinos','dhtSensor'],
  ['S-PIR','Sensor de movimento PIR','Infravermelho passivo','Digital','Módulo com lente','pirSensor'],
  ['S-HALL','Sensor Hall digital','Campo magnético','Saída digital','TO-92','hallSensor'],
  ['S-NTC10K','Termistor NTC 10 kΩ','10 kΩ a 25 °C','NTC','Gotinha radial','thermistor'],
  ['S-LDR10','Fotoresistor LDR 10 mm','Resistência variável','Luz incidente','Disco 10 mm','ldr']
];
const MORE_VARIANTS = [
  ['R-5K6','Resistor axial 5,6 kΩ','5,6 kΩ','±5%','¼ W','resistor4k7'],
  ['R-6K8','Resistor axial 6,8 kΩ','6,8 kΩ','±5%','¼ W','resistor4k7'],
  ['R-15K','Resistor axial 15 kΩ','15 kΩ','±5%','¼ W','resistor10k'],
  ['R-33K','Resistor axial 33 kΩ','33 kΩ','±5%','¼ W','resistor22k'],
  ['R-68K','Resistor axial 68 kΩ','68 kΩ','±5%','¼ W','resistor47k'],
  ['R-150K','Resistor axial 150 kΩ','150 kΩ','±5%','¼ W','resistor100k'],
  ['R-330K','Resistor axial 330 kΩ','330 kΩ','±5%','¼ W','resistor220k'],
  ['R-680R','Resistor axial 680 Ω','680 Ω','±5%','¼ W','resistor470'],
  ['C-2U2','Capacitor eletrolítico 2,2 µF','2,2 µF / 25 V','±20%','25 V','cap10u'],
  ['C-4U7','Capacitor eletrolítico 4,7 µF','4,7 µF / 25 V','±20%','25 V','cap10u'],
  ['C-15U','Capacitor eletrolítico 15 µF','15 µF / 25 V','±20%','25 V','cap10u'],
  ['C-100U','Capacitor eletrolítico 100 µF','100 µF / 25 V','±20%','25 V','cap47u'],
  ['C-150U','Capacitor eletrolítico 150 µF','150 µF / 25 V','±20%','25 V','cap220u'],
  ['C-3300U','Capacitor eletrolítico 3300 µF','3300 µF / 25 V','±20%','25 V','cap1000u'],
  ['C-2N2','Capacitor cerâmico 2,2 nF','2,2 nF','dielétrico depende da peça','50 V típico','ceramic1n'],
  ['C-4N7','Capacitor cerâmico 4,7 nF','4,7 nF','dielétrico depende da peça','50 V típico','ceramic10n'],
  ['C-100N','Capacitor cerâmico 100 nF','100 nF','dielétrico depende da peça','50 V típico','ceramic10n'],
  ['C-220N','Capacitor cerâmico 220 nF','220 nF','dielétrico depende da peça','50 V típico','ceramic10n'],
  ['LED-O','LED laranja 5 mm','Vf varia por fabricante','20 mA típico','THT Ø5 mm','ledYellow'],
  ['LED-W3','LED branco 3 mm','Vf ≈ 3 V','20 mA típico','THT Ø3 mm','ledWhite'],
  ['D-Z3V3','Diodo Zener 3,3 V','3,3 V nominal','Potência depende da versão','DO-35 ilustrativo','zener'],
  ['D-Z12','Diodo Zener 12 V','12 V nominal','Potência depende da versão','DO-35 ilustrativo','zener'],
  ['D-1N4148B','Diodo de sinal 1N4148 (variante)','Sinal rápido','Pequena corrente','DO-35','diode4148'],
  ['Q-BC556','Transistor PNP BC556','PNP','65 V típico','TO-92','transistorPnp'],
  ['Q-BC560','Transistor PNP BC560','PNP baixo ruído','45 V típico','TO-92','transistorPnp'],
  ['Q-2N4401','Transistor NPN 2N4401','NPN','40 V típico','TO-92','to92'],
  ['Q-2N4403','Transistor PNP 2N4403','PNP','40 V típico','TO-92','transistorPnp'],
  ['RV-5K','Potenciômetro 5 kΩ','5 kΩ linear','3 terminais','Rotativo THT','pot1k'],
  ['RV-20K','Potenciômetro 20 kΩ','20 kΩ linear','3 terminais','Rotativo THT','pot100k'],
  ['RV-250K','Potenciômetro 250 kΩ','250 kΩ linear','3 terminais','Rotativo THT','pot100k'],
  ['R-2K2','Resistor axial 2,2 kΩ','2,2 kΩ','±5%','¼ W','resistor2k2'],
  ['R-4K7','Resistor axial 4,7 kΩ','4,7 kΩ','±5%','¼ W','resistor4k7'],
  ['R-22K','Resistor axial 22 kΩ','22 kΩ','±5%','¼ W','resistor22k'],
  ['R-47K','Resistor axial 47 kΩ','47 kΩ','±5%','¼ W','resistor47k'],
  ['R-220K','Resistor axial 220 kΩ','220 kΩ','±5%','¼ W','resistor220k'],
  ['R-470K','Resistor axial 470 kΩ','470 kΩ','±5%','¼ W','resistor470k'],
  ['R-2M2','Resistor axial 2,2 MΩ','2,2 MΩ','±5%','¼ W','resistor2m2'],
  ['R-0R22','Resistor axial 0,22 Ω','0,22 Ω','±5%','¼ W','resistor0r22'],
  ['C-22U','Capacitor eletrolítico 22 µF','22 µF / 25 V','±20%','25 V','cap10u'],
  ['C-33U','Capacitor eletrolítico 33 µF','33 µF / 25 V','±20%','25 V','cap47u'],
  ['C-68U','Capacitor eletrolítico 68 µF','68 µF / 25 V','±20%','25 V','cap47u'],
  ['C-330U','Capacitor eletrolítico 330 µF','330 µF / 25 V','±20%','25 V','cap470u'],
  ['C-680U','Capacitor eletrolítico 680 µF','680 µF / 25 V','±20%','25 V','cap470u'],
  ['C-2200U','Capacitor eletrolítico 2200 µF','2200 µF / 25 V','±20%','25 V','cap1000u'],
  ['C-4700U','Capacitor eletrolítico 4700 µF','4700 µF / 25 V','±20%','25 V','cap1000u'],
  ['C-22P','Capacitor cerâmico 22 pF','22 pF','C0G/NP0 quando especificado','50 V típico','ceramic1n'],
  ['C-100P','Capacitor cerâmico 100 pF','100 pF','dielétrico depende da peça','50 V típico','ceramic1n'],
  ['C-470P','Capacitor cerâmico 470 pF','470 pF','dielétrico depende da peça','50 V típico','ceramic10n'],
  ['LED-R3','LED vermelho 3 mm','Vf ≈ 2 V','20 mA típico','THT Ø3 mm','ledRed'],
  ['LED-G3','LED verde 3 mm','Vf varia por cor','20 mA típico','THT Ø3 mm','ledGreen'],
  ['LED-B3','LED azul 3 mm','Vf ≈ 3 V','20 mA típico','THT Ø3 mm','ledBlue'],
  ['LED-RGB','LED RGB 5 mm','3 canais de cor','Comum ânodo/cátodo varia','THT Ø5 mm','ledRgb'],
  ['D-1N4001','Diodo retificador 1N4001','50 V reversos','1 A médio','DO-41','diode'],
  ['D-1N4004','Diodo retificador 1N4004','400 V reversos','1 A médio','DO-41','diode'],
  ['D-1N4007B','Diodo retificador 1N4007','1000 V reversos','1 A médio','DO-41','diode'],
  ['D-1N5817','Diodo Schottky 1N5817','20 V reversos','1 A médio','DO-41','schottky'],
  ['Q-BC548','Transistor NPN BC548','NPN','30 V típico','TO-92','to92'],
  ['Q-BC549','Transistor NPN BC549','NPN baixo ruído','30 V típico','TO-92','to92'],
  ['Q-BC327','Transistor PNP BC327','PNP','45 V típico','TO-92','transistorPnp'],
  ['Q-S8050','Transistor NPN S8050','NPN','25 V típico','TO-92','to92'],
  ['Q-S8550','Transistor PNP S8550','PNP','25 V típico','TO-92','transistorPnp'],
  ['Q-2N7000','MOSFET N 2N7000','N-canal','60 V típico','TO-92','to92'],
  ['Q-IRF9540','MOSFET P IRF9540N','P-canal','100 V típico','TO-220','mosfetN'],
  ['IC-LM393','CI comparador LM393','Comparador duplo','Saída coletor aberto','DIP-8','dip8'],
  ['IC-74HC14','CI inversor Schmitt 74HC14','6 inversores','Lógica CMOS','DIP-14','dip14'],
  ['IC-CD4093','CI NAND Schmitt CD4093','4 portas NAND','Lógica CMOS','DIP-14','dip14'],
  ['IC-ATMEGA328','Microcontrolador ATmega328P','8 bits AVR','28 pinos','DIP-28 ilustrativo','dip16'],
  ['IC-STM32','Microcontrolador STM32F103','ARM Cortex-M3','Lógica 3,3 V','Módulo ilustrativo','esp32'],
  ['S-LM35','Sensor de temperatura LM35','10 mV/°C','Analógico','TO-92','to92'],
  ['S-DS18B20','Sensor digital DS18B20','Temperatura digital','1-Wire','TO-92','to92'],
  ['S-REED','Chave magnética Reed','Contato magnético','Normalmente aberto (modelo comum)','Ampola de vidro','reedSwitch'],
  ['S-IR-RX','Receptor infravermelho 38 kHz','Demodulado','Saída digital','3 pinos','irReceiver'],
  ['S-MPU6050','Módulo MPU-6050','Acelerômetro + giroscópio','I²C','Módulo PCB','imuModule'],
  ['K-5V-SPDT','Relé SPDT 5 V','Bobina 5 V DC','1 reversível','PCB compacto','relay'],
  ['K-12V-SPDT','Relé SPDT 12 V','Bobina 12 V DC','1 reversível','PCB compacto','relay12'],
  ['SW-SLIDE','Chave deslizante SPDT','Liga/desliga comutador','3 terminais','THT','switchSlide'],
  ['SW-DIP4','Chave DIP de 4 posições','4 interruptores','Configuração manual','DIP switch','dipSwitch'],
  ['RV-50K','Potenciômetro 50 kΩ','50 kΩ linear','3 terminais','Rotativo THT','pot100k'],
  ['TR-100K','Trimpot 100 kΩ','100 kΩ ajustável','3 terminais','PCB','trimpot']
];
for (const [id,name,value,tolerance,power,builder] of MORE_VARIANTS) {
  const family = id.startsWith('R-') ? 'Resistor · Passivo' :
    id.startsWith('C-') ? 'Capacitor · Passivo' :
    id.startsWith('LED-') ? 'LED · Optoeletrônico' :
    id.startsWith('D-') ? 'Diodo · Semicondutor' :
    id.startsWith('Q-') ? 'Transistor · Semicondutor' :
    id.startsWith('IC-') ? 'Circuito integrado / MCU' :
    id.startsWith('S-') ? 'Sensor eletrônico' :
    id.startsWith('K-') ? 'Relé · Eletromecânico' :
    id.startsWith('SW-') ? 'Chave · Eletromecânico' : 'Resistivo ajustável';
  const packageName = id.startsWith('R-') ? 'Axial DIN0207' :
    id.startsWith('C-') ? (id.includes('U') ? 'Radial' : 'Disco THT') :
    id.startsWith('LED-') ? (id.endsWith('3') ? 'THT Ø3 mm' : 'THT Ø5 mm') :
    id.startsWith('D-') ? 'Axial DO-41' :
    id.startsWith('Q-') ? (id.includes('IRF') || id.includes('IRL') ? 'TO-220' : 'TO-92') :
    id.startsWith('IC-') ? (id.includes('HC14') || id.includes('4093') ? 'DIP-14' : 'DIP / módulo') :
    id.startsWith('S-') ? 'THT / módulo' :
    id.startsWith('K-') ? 'PCB compacto' :
    id.startsWith('SW-') ? 'THT / DIP' : 'Ajustável THT';
  COMPONENTS.push({ id,name,family,value,
    specs:[['VALOR / TIPO',value],['TOLERÂNCIA / CLASSE',tolerance],['POTÊNCIA / FORMATO',power]],
    package:packageName,
    note:'Variante individual do catálogo. Confira a folha de dados do fabricante para pinagem, limites e tolerâncias da versão exata.',
    price:'Sob consulta',qty:0,builder
  });
}
for (const [id,name,value,tolerance,power,builder] of VARIANTS) {
  const family = id.startsWith('R-') ? 'Resistor · Passivo' :
    id.startsWith('C-') ? 'Capacitor · Passivo' :
    id.startsWith('LED-') ? 'LED · Optoeletrônico' :
    id.startsWith('D-') ? 'Diodo · Semicondutor' :
    id.startsWith('Q-') ? 'Transistor · Semicondutor' :
    id.startsWith('IC-') ? 'Circuito integrado' :
    id.startsWith('SW-') ? 'Chave · Eletromecânico' :
    id.startsWith('RV-') || id.startsWith('TR-') ? 'Resistivo ajustável' :
    id.startsWith('BZ-') ? 'Sonoro · Eletromecânico' :
    id.startsWith('F-') ? 'Proteção · Fusível' :
    id.startsWith('X-') ? 'Frequência · Quartzo' :
    id.startsWith('K-') ? 'Relé · Eletromecânico' : 'Sensor eletrônico';
  const packageName = id.startsWith('R-') ? 'Axial DIN0207' :
    id.startsWith('C-') ? (id.includes('U') ? 'Radial' : 'Disco THT') :
    id.startsWith('LED-') ? 'THT Ø5 mm' :
    id.startsWith('D-') ? (id === 'D-4148' ? 'DO-35' : 'Axial DO-41') :
    id.startsWith('Q-') ? (id.includes('TIP') || id.includes('IR') ? 'TO-220' : 'TO-92') :
    id.startsWith('IC-') ? (id.includes('595') || id.includes('4017') || id.includes('ULN') ? 'DIP-16' : 'DIP-8') :
    id.startsWith('SW-') ? 'THT 6×6 mm' :
    id.startsWith('RV-') || id.startsWith('TR-') ? 'Ajustável THT' :
    id.startsWith('BZ-') ? 'Radial' :
    id.startsWith('F-') ? 'Cartucho 5×20 mm' :
    id.startsWith('X-') ? 'HC-49S' :
    id.startsWith('K-') ? 'PCB compacto' : 'THT / módulo';
  COMPONENTS.push({
    id, name, family, value,
    specs: [['VALOR / TIPO', value], ['TOLERÂNCIA / CLASSE', tolerance], ['POTÊNCIA / FORMATO', power]],
    package: packageName,
    note: 'Variante individual do catálogo. Consulte a folha de dados do fabricante para limites, tolerâncias e pinagem exatos.',
    price: 'Sob consulta', qty: 0, builder
  });
}

export function createComponentModel(definition) {
  const group = new THREE.Group();
  builders[definition.builder](group);
  group.add(textSprite(definition.id, '#d9e8ad'));
  group.userData.componentId = definition.id;
  group.userData.componentDefinition = definition;
  return group;
}
