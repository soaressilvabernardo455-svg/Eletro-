import * as THREE from 'three';
import { COMPONENTS, createComponentModel } from './components.js';
import './style.css';

const canvas = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#101820');
scene.fog = new THREE.Fog('#101820', 10, 25);

const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.1, 100);
camera.position.set(7.2, 6.3, 9.5);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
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
// Keep the floor clean: no oversized editor-style grid overlay.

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
board.position.set(-0.45, 1.73, -0.48);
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

// Component display tray: 16 individually modeled, selectable electronic parts.
box(5.9, 0.07, 1.08, mat('#4a5553', 0.55), 0, 1.69, 1.0);
box(5.82, 0.025, 1.0, mat('#202b2b'), 0, 1.735, 1.0);
for (let i = 0; i < 7; i++) {
  const x = -2.9 + i * (5.8 / 6);
  box(0.018, 0.055, 0.98, mat('#65716b'), x, 1.77, 1.0);
}
for (let i = 0; i < 5; i++) {
  const z = 0.5 + i * 0.25;
  box(5.78, 0.055, 0.014, mat('#65716b'), 0, 1.77, z);
}
const componentModels = [];
box(0.82, 0.08, 0.82, mat('#68756e', 0.35, 0.35), 2.55, 1.76, 0.02);
box(0.76, 0.025, 0.76, mat('#263638', 0.3, 0.25), 2.55, 1.815, 0.02);
COMPONENTS.slice(0, 24).forEach((definition, index) => {
  const model = createComponentModel(definition);
  const col = index % 6;
  const row = Math.floor(index / 6);
  model.position.set(-2.375 + col * 0.95, 1.98, 0.62 + row * 0.25);
  model.scale.setScalar(definition.builder === 'resistor' || definition.builder === 'diode' || definition.builder === 'fuse' ? 0.78 : 0.82);
  scene.add(model);
  componentModels.push(model);
});

// Compress the workshop's vertical scale so the bench is a realistic ~0.9 m high.
// The player camera remains at 1.68 m eye height.
scene.scale.y = 0.55;

// Component selection is shared by the 3D tray, the inventory and the specification card.
let selectedComponent = COMPONENTS[0];
let missionStep = 0;
const missionSteps = [
  { title: 'Rádio portátil sem áudio', copy: 'Etapa 1/3 · Arraste um resistor para a protoboard.', test: item => /resistor/i.test(item.name + ' ' + item.family) },
  { title: 'Filtro de alimentação', copy: 'Etapa 2/3 · Instale um capacitor na protoboard.', test: item => /capacitor/i.test(item.name + ' ' + item.family) },
  { title: 'Proteção do circuito', copy: 'Etapa 3/3 · Instale um diodo ou transistor.', test: item => /diodo|semicondutor|transistor/i.test(item.family) }
];
function updateMission(item) {
  const step = missionSteps[missionStep];
  if (!step || !step.test(item)) return;
  missionStep++;
  const panel = document.querySelector('#mission-panel');
  const title = document.querySelector('#mission-title');
  const copy = document.querySelector('#mission-copy');
  const progress = document.querySelector('#mission-progress');
  const stepLabel = document.querySelector('#mission-step');
  if (missionStep >= missionSteps.length) {
    title.textContent = 'Reparo concluído';
    copy.textContent = 'Componentes instalados. O teste elétrico será uma próxima etapa da oficina.';
    stepLabel.textContent = '3 DE 3 · CONCLUÍDO';
    progress.style.width = '100%';
    panel.classList.add('mission-complete');
    showToast('Treinamento concluído!');
    return;
  }
  title.textContent = missionSteps[missionStep].title;
  copy.textContent = missionSteps[missionStep].copy;
  stepLabel.textContent = 'ETAPA ' + (missionStep + 1) + ' DE 3';
  progress.style.width = (missionStep / 3 * 100) + '%';
  showToast('Etapa concluída!');
}
let previewModel = null;
function updatePreviewModel(definition) {
  if (previewModel) {
    scene.remove(previewModel);
    previewModel.traverse(child => {
      if (child.geometry) child.geometry.dispose();
      if (child.material?.map) child.material.map.dispose();
    });
  }
  previewModel = createComponentModel(definition);
  previewModel.position.set(2.55, 1.92, 0.02);
  previewModel.scale.setScalar(1.05);
  scene.add(previewModel);
}
function selectComponent(definition, countForMission = true) {
  updatePreviewModel(definition);
  if (countForMission) { /* Selection alone does not advance a repair. */ }
  selectedComponent = definition;
  document.querySelector('#component-name').textContent = definition.name;
  document.querySelector('#component-subtitle').textContent = definition.family + ' · ' + definition.package;
  document.querySelector('#component-code').textContent = definition.id;
  document.querySelector('#component-specs').innerHTML = definition.specs.map(([label, value]) =>
    '<div><small>' + label + '</small><b>' + value + '</b></div>').join('');
  document.querySelector('#component-visual').innerHTML =
    '<div class="component-visual-copy"><strong>' + definition.id + '</strong><span>' +
    definition.package + '</span><small>' + definition.note + '</small></div>';
}
selectComponent(selectedComponent, false);

// First-person workshop controls: the player stands on the floor at eye height.
camera.position.set(0, 1.68, 5.65);
let yaw = 0;
let pitch = -0.12;
camera.rotation.order = 'YXZ';
const keys = new Set();
const player = { speed: 3.2, radius: 0.28 };
const worldBounds = { minX: -7.3, maxX: 7.3, minZ: -5.3, maxZ: 9.5 };
function applyLook(dx, dy) {
  yaw -= dx * 0.0025;
  pitch = THREE.MathUtils.clamp(pitch - dy * 0.002, -1.05, 0.75);
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
}
let lookPointer = null;
canvas.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && !document.pointerLockElement) {
    lookPointer = { id:e.pointerId, x:e.clientX, y:e.clientY };
    canvas.setPointerCapture(e.pointerId);
  }
});
canvas.addEventListener('pointermove', e => {
  if (document.pointerLockElement) return;
  if (!lookPointer || lookPointer.id !== e.pointerId) return;
  applyLook(e.clientX-lookPointer.x, e.clientY-lookPointer.y);
  lookPointer.x=e.clientX; lookPointer.y=e.clientY;
});
canvas.addEventListener('pointerup', e => { if (lookPointer?.id===e.pointerId) lookPointer=null; });
canvas.addEventListener('pointercancel', () => lookPointer=null);
canvas.addEventListener('click', () => {
  if (innerWidth > 760 && !document.pointerLockElement) canvas.requestPointerLock?.();
});
document.addEventListener('mousemove', e => {
  if (document.pointerLockElement === canvas) applyLook(e.movementX,e.movementY);
});
document.addEventListener('pointerlockchange', () => {
  document.querySelector('#crosshair').classList.toggle('active', document.pointerLockElement===canvas);
});
window.addEventListener('keydown', e => {
  if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase())) { keys.add(e.key.toLowerCase()); if (e.key.startsWith('Arrow')) e.preventDefault(); }
});
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());
const touchPad=document.querySelector('#touch-pad');
const touchKnob=document.querySelector('#touch-knob');
let touchVector={x:0,y:0}, touchId=null;
touchPad.addEventListener('pointerdown',e=>{touchId=e.pointerId;touchPad.setPointerCapture(e.pointerId);moveTouch(e);});
function moveTouch(e){
  const r=touchPad.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy;const max=r.width*.32,len=Math.hypot(dx,dy)||1;
  if(len>max){dx=dx/len*max;dy=dy/len*max;}
  touchVector={x:dx/max,y:dy/max};touchKnob.style.transform=`translate(${dx}px,${dy}px)`;
}
touchPad.addEventListener('pointermove',e=>{if(e.pointerId===touchId)moveTouch(e);});
function resetTouch(){touchId=null;touchVector={x:0,y:0};touchKnob.style.transform='translate(0,0)';}
touchPad.addEventListener('pointerup',resetTouch);touchPad.addEventListener('pointercancel',resetTouch);
function updatePlayer(delta){
  const forward=(keys.has('w')||keys.has('arrowup')?-1:0)+(keys.has('s')||keys.has('arrowdown')?1:0)-touchVector.y;
  const side=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+touchVector.x;
  const length=Math.hypot(forward,side);if(length<0.12)return;
  const f=forward/Math.max(1,length),s=side/Math.max(1,length),speed=player.speed*delta;
  const dx=(Math.sin(yaw)*f+Math.cos(yaw)*s)*speed;
  const dz=(Math.cos(yaw)*f-Math.sin(yaw)*s)*speed;
  const nx=THREE.MathUtils.clamp(camera.position.x+dx,worldBounds.minX,worldBounds.maxX);
  const nz=THREE.MathUtils.clamp(camera.position.z+dz,worldBounds.minZ,worldBounds.maxZ);
  // Keep the player out of the workbench body and fixed wall.
  const insideBench=Math.abs(nx)<3.35 && nz>-1.72 && nz<1.72;
  if(!insideBench){camera.position.x=nx;camera.position.z=nz;}
}
const placedComponents=[];
let dragDefinition=null,draggingInventory=false,dragStart={x:0,y:0};
const dragGhost=document.querySelector('#drag-ghost');
function startInventoryDrag(definition,e){
  dragDefinition=definition;draggingInventory=false;dragStart={x:e.clientX,y:e.clientY};
  dragGhost.textContent=definition.name;dragGhost.classList.add('visible');
  dragGhost.style.left=e.clientX+'px';dragGhost.style.top=e.clientY+'px';
}
document.addEventListener('pointermove',e=>{
  if(!dragDefinition)return;
  if(Math.hypot(e.clientX-dragStart.x,e.clientY-dragStart.y)>9)draggingInventory=true;
  dragGhost.style.left=e.clientX+'px';dragGhost.style.top=e.clientY+'px';
});
document.addEventListener('pointerup',e=>{
  if(!dragDefinition)return;
  const def=dragDefinition,wasDrag=draggingInventory;
  dragDefinition=null;dragGhost.classList.remove('visible');
  if(!wasDrag)return;
  const r=canvas.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
  const pointer=new THREE.Vector2((e.clientX/r.width)*2-1,-(e.clientY/r.height)*2+1);
  const ray=new THREE.Raycaster();ray.setFromCamera(pointer,camera);
  const plane=new THREE.Plane(new THREE.Vector3(0,1,0),-0.995);
  const point=new THREE.Vector3();if(!ray.ray.intersectPlane(plane,point))return;
  if(point.x < -1.8 || point.x > 1.0 || point.z < -1.45 || point.z > 0.48){
    showToast('Solte a peça sobre a área da protoboard');return;
  }
  const model=createComponentModel(def);model.position.set(point.x,point.y/0.55+0.10,point.z);model.scale.setScalar(.7);scene.add(model);
  placedComponents.push(model);selectComponent(def,false);updateMission(def);showToast(def.name+' colocado na bancada');
});
const inventory = COMPONENTS;
const list = document.querySelector('#inventory-list');
const searchInput = document.querySelector('#inventory-search');
const familyFilter = document.querySelector('#inventory-family');
const countLabel = document.querySelector('#inventory-count');
const familyOptions = [...new Set(inventory.map(item => item.family.split(' · ')[0]))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
familyFilter.innerHTML = '<option value="">Todas as categorias</option>' +
  familyOptions.map(family => '<option value="' + family + '">' + family + '</option>').join('');
function renderInventory() {
  const query = searchInput.value.trim().toLocaleLowerCase('pt-BR');
  const family = familyFilter.value;
  const filtered = inventory.filter(item =>
    (!family || item.family.startsWith(family)) &&
    (!query || [item.name,item.id,item.family,item.value,item.package].join(' ').toLocaleLowerCase('pt-BR').includes(query))
  );
  countLabel.textContent = filtered.length + ' de ' + inventory.length + ' componentes';
  list.innerHTML = filtered.map((item, index) => `
    <button class="inventory-item" data-component-id="${item.id}" type="button">
      <span class="item-icon icon-${index % 5}" data-drag-handle>${item.id.split('-')[0]}</span>
      <span class="item-copy"><strong>${item.name}</strong><small>${item.family} · ${item.id}</small></span>
      <span class="item-qty"><b>${item.qty > 0 ? item.qty + '×' : 'CATÁLOGO'}</b><small>${item.price}</small></span>
    </button>`).join('');
  list.querySelectorAll('[data-component-id]').forEach(button => {
    button.addEventListener('pointerdown', e => { const def=inventory.find(item=>item.id===button.dataset.componentId); if(def && (e.pointerType==='mouse' || e.target.closest('[data-drag-handle]'))) startInventoryDrag(def,e); });
    button.addEventListener('click', () => {
      if(draggingInventory)return;
      const definition = inventory.find(item => item.id === button.dataset.componentId);
      if (definition) {
        selectComponent(definition);
        closeDrawer();
        showToast('Selecionado: ' + definition.name);
      }
    });
  });
}
searchInput.addEventListener('input', renderInventory);
familyFilter.addEventListener('change', renderInventory);
renderInventory();

const drawer = document.querySelector('#inventory-drawer');
function openDrawer() { drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); }
function closeDrawer() { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); }
document.querySelector('#open-inventory').addEventListener('click', openDrawer);
document.querySelector('#close-inventory').addEventListener('click', closeDrawer);
document.querySelector('#focus-bench').addEventListener('click', () => { document.querySelector('#app').classList.add('game-active'); document.querySelector('.welcome-panel').classList.add('welcome-dismissed'); document.querySelector('#mission-panel').classList.add('mission-visible'); document.querySelector('#touch-pad').classList.add('active'); showToast('Serviço iniciado'); });
document.querySelector('#close-card').addEventListener('click', () => document.querySelector('#component-card').classList.toggle('minimized'));
document.querySelector('#inspect-component').addEventListener('click', () => showToast(selectedComponent.note));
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

let previousFrame=performance.now();
function animate(now=performance.now()) {
  requestAnimationFrame(animate);
  const delta=Math.min((now-previousFrame)/1000,.05);previousFrame=now;
  updatePlayer(delta);
  resistor.rotation.y += 0.0015;
  if (previewModel) previewModel.rotation.y += 0.002;
  componentModels.forEach(model => { if (model.userData.componentId === selectedComponent.id) model.rotation.y += 0.0008; });
  renderer.render(scene, camera);
}
animate();

async function enableLandscape() {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
    await screen.orientation?.lock?.('landscape');
  } catch (error) {
    showToast('Gire o celular para a posição horizontal');
  }
  document.querySelector('#orientation-guard').classList.toggle('orientation-ready', innerWidth > innerHeight);
}
document.querySelector('#enable-landscape').addEventListener('click', enableLandscape);
function updateOrientationGuard() {
  document.querySelector('#orientation-guard').classList.toggle('orientation-ready', innerWidth > innerHeight);
}
updateOrientationGuard();
addEventListener('orientationchange', updateOrientationGuard);
addEventListener('resize', () => {
  updateOrientationGuard();
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
});
