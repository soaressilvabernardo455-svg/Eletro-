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
  ['#654331', '#8a4b2e', '#c49a39', '#b68b43'].forEach((c, i) =>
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
const builders = { resistor, electrolytic, ceramicCap, ledRed: g => led(g, '#d93436'), diode, to92, to220, dip8, tactile, potentiometer, buzzer, fuse, inductor, crystal, relay, thermistor, ldr, ultrasonic, esp32, dip4, sevenSegment, terminalBlock, regulator };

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

export function createComponentModel(definition) {
  const group = new THREE.Group();
  builders[definition.builder](group);
  group.add(textSprite(definition.id, '#d9e8ad'));
  group.userData.componentId = definition.id;
  group.userData.componentDefinition = definition;
  return group;
}
