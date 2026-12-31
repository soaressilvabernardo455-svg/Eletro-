import * as THREE from 'three';
import './style.css';

const canvas = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#101820');
scene.fog = new THREE.Fog('#101820', 10, 25);

const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 100);
camera.position.set(7.2, 6.3, 9.5);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

scene.add(new THREE.HemisphereLight('#c5dcf0', '#20252b', 2.0));
const keyLight = new THREE.DirectionalLight('#fff0d6', 3.4);
keyLight.position.set(4, 9, 5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
scene.add(keyLight);
const fillLight = new THREE.PointLight('#4c9bc2', 34, 18);
fillLight.position.set(-5, 4, -3);
scene.add(fillLight);

const mat = (color, roughness = 0.7, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const wood = mat('#76543b');
const darkWood = mat('#382d27');
const metal = mat('#87939a', 0.28, 0.82);
const black = mat('#1b2228', 0.42, 0.25);
const green = mat('#176b54');
const cream = mat('#d8d0b9');
const white = mat('#e9e6dc');
const floorMat = mat('#202a31');
const wallMat = mat('#29343a');

function box(w, h, d, material, x, y, z, parent = scene) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function cylinder(rt, rb, h, material, x, y, z, parent = scene, radial = 24) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, radial), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Room shell and workshop floor.
box(22, 0.25, 22, floorMat, 0, -0.15, 0);
box(22, 8, 0.25, wallMat, 0, 3.8, -6.2);
box(0.25, 8, 22, wallMat, -8.2, 3.8, 0);
const grid = new THREE.GridHelper(22, 44, '#3a4a50', '#2a383e');
grid.position.y = -0.015;
scene.add(grid);

// Workbench, legs, drawers and trim.
box(6.6, 0.24, 3.1, darkWood, 0, 1.45, 0);
box(6.45, 0.12, 3.0, wood, 0, 1.61, 0);
for (const x of [-2.85, 2.85]) for (const z of [-1.15, 1.15]) box(0.16, 1.42, 0.16, black, x, 0.72, z);
box(5.9, 0.62, 0.12, darkWood, 0, 0.95, -1.35);
for (const x of [-1.9, 0, 1.9]) {
  box(1.72, 0.48, 0.08, wood, x, 0.97, -1.27);
  box(0.38, 0.055, 0.07, metal, x, 0.98, -1.205);
}

// Pegboard and shelves.
box(5.8, 3.1, 0.14, mat('#35464a'), 0, 3.25, -5.95);
for (let x = -2.65; x <= 2.66; x += 0.38) {
  for (let y = 2.0; y <= 4.55; y += 0.38) {
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), black);
    hole.position.set(x, y, -5.86);
    scene.add(hole);
  }
}
box(5.6, 0.12, 0.48, wood, 0, 4.7, -5.55);
box(5.6, 0.12, 0.48, wood, 0, 3.9, -5.55);

// Breadboard with connected terminal strips and visible holes.
const board = new THREE.Group();
board.position.set(-0.45, 1.73, 0.05);
board.rotation.x = -0.025;
box(2.65, 0.14, 1.75, cream, 0, 0, 0, board);
box(2.45, 0.018, 1.55, white, 0, 0.08, 0, board);
for (const z of [-0.63, 0.63]) {
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 25; col++) {
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.012, 12), black);
      hole.rotation.x = Math.PI / 2;
      hole.position.set(-1.12 + col * 0.093, 0.096, z + (row - 2) * 0.105);
      board.add(hole);
    }
  }
}
for (const z of [-0.73, 0.73]) {
  box(2.35, 0.012, 0.025, mat('#c84c49'), 0, 0.095, z, board);
  box(2.35, 0.012, 0.025, mat('#4385b8'), 0, 0.095, z + (z < 0 ? -0.045 : 0.045), board);
}
scene.add(board);

// Resistor: ceramic body, axial leads and restrained color bands.
const resistor = new THREE.Group();
resistor.position.set(0.95, 1.86, -0.35);
resistor.rotation.z = Math.PI / 2;
const body = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.55, 24), mat('#d8c49a', 0.45));
body.rotation.z = Math.PI / 2;
body.castShadow = true;
resistor.add(body);
for (const x of [-0.34, 0.34]) {
  const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 12), metal);
  lead.rotation.z = Math.PI / 2;
  lead.position.x = x;
  resistor.add(lead);
}
for (const x of [-0.16, -0.055, 0.05, 0.17]) {
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.045, 24), mat(x === 0.17 ? '#b48a4c' : '#65453b'));
  band.rotation.z = Math.PI / 2;
  band.position.x = x;
  resistor.add(band);
}
resistor.userData.component = 'resistor';
scene.add(resistor);

// Electrolytic capacitor with vent and printed stripe.
const capacitor = new THREE.Group();
capacitor.position.set(-1.25, 1.91, -0.32);
cylinder(0.19, 0.19, 0.42, mat('#263c52', 0.35), 0, 0, 0, capacitor);
cylinder(0.19, 0.19, 0.025, metal, 0, 0.22, 0, capacitor);
box(0.055, 0.018, 0.27, white, -0.12, 0.015, 0, capacitor);
for (const x of [-0.07, 0.07]) cylinder(0.012, 0.012, 0.17, metal, x, -0.28, 0, capacitor, 10);
scene.add(capacitor);

// TO-92 transistor.
const transistor = new THREE.Group();
transistor.position.set(1.7, 1.86, 0.42);
const transistorBody = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 18), mat('#15191d', 0.32));
transistorBody.scale.set(1, 1.15, 0.55);
transistorBody.position.y = 0.09;
transistor.add(transistorBody);
for (const x of [-0.09, 0, 0.09]) {
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 10), metal);
  leg.position.set(x, -0.16, 0);
  transistor.add(leg);
}
scene.add(transistor);

// Soldering station prop, kept as a visual tool in the simulated workshop.
box(0.78, 0.32, 0.62, black, 2.25, 1.82, -0.78);
box(0.62, 0.055, 0.42, mat('#34464d'), 2.25, 2.01, -0.78);
cylinder(0.035, 0.035, 0.9, metal, 2.35, 2.25, -0.15);
const toolHandle = cylinder(0.075, 0.075, 0.58, mat('#d46b3d'), 2.35, 2.48, 0.05);
toolHandle.rotation.z = Math.PI / 3;
cylinder(0.018, 0.018, 0.3, metal, 2.18, 2.72, 0.2);

// Desk lamp.
cylinder(0.28, 0.28, 0.09, black, -2.55, 1.78, -0.85);
const lampArm = cylinder(0.045, 0.045, 1.05, metal, -2.55, 2.28, -0.85);
lampArm.rotation.z = -0.35;
cylinder(0.24, 0.12, 0.28, black, -2.36, 2.76, -0.85);
const lampLight = new THREE.PointLight('#ffe1a1', 24, 5);
lampLight.position.set(-2.36, 2.58, -0.8);
scene.add(lampLight);

// Storage bins on the shelf.
for (let i = 0; i < 6; i++) {
  const x = -2.25 + i * 0.9;
  box(0.68, 0.38, 0.38, mat(i % 2 ? '#536b70' : '#697b78'), x, 4.42, -5.25);
  box(0.34, 0.08, 0.018, cream, x, 4.42, -5.05);
}

// Camera orbit controls without an extra dependency.
let dragging = false, lastX = 0, lastY = 0;
let theta = Math.atan2(camera.position.x, camera.position.z);
let phi = Math.acos(camera.position.y / camera.position.length());
let radius = camera.position.length();
const target = new THREE.Vector3(0, 1.4, -0.5);
function updateCamera() {
  phi = THREE.MathUtils.clamp(phi, 0.22, 1.35);
  radius = THREE.MathUtils.clamp(radius, 5.5, 16);
  camera.position.set(
    target.x + radius * Math.sin(phi) * Math.sin(theta),
    target.y + radius * Math.cos(phi),
    target.z + radius * Math.sin(phi) * Math.cos(theta)
  );
  camera.lookAt(target);
}
canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => {
  if (!dragging) return;
  theta -= (e.clientX - lastX) * 0.006;
  phi -= (e.clientY - lastY) * 0.004;
  lastX = e.clientX; lastY = e.clientY; updateCamera();
});
canvas.addEventListener('pointerup', () => dragging = false);
canvas.addEventListener('pointercancel', () => dragging = false);
canvas.addEventListener('wheel', e => { radius += e.deltaY * 0.008; updateCamera(); }, { passive: true });
updateCamera();

const inventory = [
  { name: 'Resistor axial 220 Ω', type: 'Passivo · THT', qty: 12, value: 'R$ 0,08', code: 'R-220' },
  { name: 'Capacitor eletrolítico 100 µF', type: 'Passivo · Radial', qty: 6, value: 'R$ 0,35', code: 'C-100U' },
  { name: 'Transistor NPN BC547', type: 'Semicondutor · TO-92', qty: 4, value: 'R$ 0,22', code: 'Q-BC547' },
  { name: 'LED vermelho 5 mm', type: 'Optoeletrônico · THT', qty: 8, value: 'R$ 0,12', code: 'D-LED-R' },
  { name: 'Protoboard 400 pontos', type: 'Plataforma de montagem', qty: 1, value: 'R$ 8,90', code: 'BRD-400' }
];
const list = document.querySelector('#inventory-list');
list.innerHTML = inventory.map((item, index) => `
  <article class="inventory-item">
    <div class="item-icon icon-${index}">${['R','C','Q','D','▦'][index]}</div>
    <div class="item-copy"><strong>${item.name}</strong><small>${item.type} · ${item.code}</small></div>
    <div class="item-qty"><b>${item.qty}×</b><small>${item.value}</small></div>
  </article>`).join('');

const drawer = document.querySelector('#inventory-drawer');
function openDrawer() { drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); }
function closeDrawer() { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); }
document.querySelector('#open-inventory').addEventListener('click', openDrawer);
document.querySelector('#close-inventory').addEventListener('click', closeDrawer);
document.querySelector('#focus-bench').addEventListener('click', () => { target.set(0, 1.4, 0); radius = 8.5; theta = 0.55; phi = 0.9; updateCamera(); showToast('Bancada em foco'); });
document.querySelector('#close-card').addEventListener('click', () => document.querySelector('#component-card').classList.toggle('minimized'));
document.querySelector('#inspect-component').addEventListener('click', () => showToast('Ficha técnica completa: resistor de 220 Ω, tolerância de ±5%, potência nominal de 0,25 W.'));
function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('visible'), 3000);
}
document.querySelector('#component-card').addEventListener('click', e => {
  if (e.target.closest('button')) return;
});
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeDrawer();
  if (e.key.toLowerCase() === 'i') openDrawer();
});

function animate() {
  requestAnimationFrame(animate);
  resistor.rotation.y += 0.0015;
  renderer.render(scene, camera);
}
animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
});
