(function(){
try {

const canvas = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
renderer.outputEncoding = THREE.SRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = .92;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x020817, 0.027);

const camera = new THREE.PerspectiveCamera(35, canvas.clientWidth/canvas.clientHeight, .1, 100);
camera.position.set(5.2, 2.8, 7.3);

const controls = new THREE.OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = .055;
controls.enablePan = false;
controls.minDistance = 3.6;
controls.maxDistance = 11;
controls.maxPolarAngle = Math.PI * .72;
const layoutBand=()=>innerWidth<=620?'mobile':innerWidth<=900?'compact':'desktop';
const defaultTargetY=()=>innerWidth<=620?-.9:innerWidth<=900?-.65:-.35;
let currentLayoutBand=layoutBand();
controls.target.set(0,defaultTargetY(),0);

// Iluminação neutra para preservar as cores reais do produto.
scene.add(new THREE.HemisphereLight(0xd9efff, 0x071018, 1.25));
const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.set(5, 7, 5);
key.castShadow = true;
key.shadow.mapSize.set(1024,1024);
key.shadow.camera.left = -5;
key.shadow.camera.right = 5;
key.shadow.camera.top = 6;
key.shadow.camera.bottom = -5;
scene.add(key);
const fill = new THREE.PointLight(0x9ecfff, 2.5, 13, 2);
fill.position.set(-4, 2.5, 4);
scene.add(fill);
const rim = new THREE.PointLight(0x2d7ff9, 8, 16, 1.8);
rim.position.set(4, 2, -4);
scene.add(rim);

// Materiais canônicos definidos pelo documento do projeto.
const frameMat = new THREE.MeshStandardMaterial({color:0x262b2f, metalness:.82, roughness:.27});
const graphiteMat = new THREE.MeshPhysicalMaterial({color:0x4a4f55, metalness:.68, roughness:.3, clearcoat:.2, clearcoatRoughness:.35});
const graphiteDarkMat = new THREE.MeshStandardMaterial({color:0x30353a, metalness:.7, roughness:.34});
const greenMat = new THREE.MeshPhysicalMaterial({color:0x5f7d3a, metalness:.48, roughness:.3, clearcoat:.45, clearcoatRoughness:.23});
const greenEdgeMat = new THREE.MeshStandardMaterial({color:0x85ab57, emissive:0x263b18, emissiveIntensity:.55, metalness:.46, roughness:.28});
const blackMat = new THREE.MeshStandardMaterial({color:0x111519, metalness:.28, roughness:.52});
const plasticMat = new THREE.MeshStandardMaterial({color:0x171b1f, metalness:.05, roughness:.72});
const rubberMat = new THREE.MeshStandardMaterial({color:0x080a0c, metalness:.02, roughness:.9});
const steelMat = new THREE.MeshStandardMaterial({color:0xaab1b5, metalness:.92, roughness:.2});
const ledMat = new THREE.MeshStandardMaterial({color:0x1f63ff, emissive:0x0b4bd3, emissiveIntensity:2.3, roughness:.18});
const glassMat = new THREE.MeshPhysicalMaterial({
  color:0x6f949a,
  transparent:true,
  opacity:.14,
  transmission:.5,
  roughness:.08,
  metalness:.02,
  side:THREE.DoubleSide,
  depthWrite:false
});
const wireRedMat = new THREE.MeshStandardMaterial({color:0xb94b43, roughness:.45});
const wireBlueMat = new THREE.MeshStandardMaterial({color:0x315e94, roughness:.45});

const root = new THREE.Group();
root.name = 'LIXEIRA_INTELIGENTE';
root.rotation.y = .15;
scene.add(root);

const parts = {};
function mesh(name, geometry, material, position=[0,0,0], parent=root, castShadow=true){
  const object = new THREE.Mesh(geometry, material);
  object.name = name;
  object.position.set(...position);
  object.castShadow = castShadow;
  object.receiveShadow = castShadow;
  parent.add(object);
  return object;
}

function group(name, parent=root){
  const object = new THREE.Group();
  object.name = name;
  parent.add(object);
  return object;
}

function box(name, size, position, material, parent=root, castShadow=true){
  return mesh(name, new THREE.BoxGeometry(size[0],size[1],size[2]), material, position, parent, castShadow);
}

function cylinderBetween(name, start, end, radius, material, parent=root){
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);
  const direction = new THREE.Vector3().subVectors(b,a);
  const object = mesh(name, new THREE.CylinderGeometry(radius,radius,direction.length(),16), material, [0,0,0], parent);
  object.position.copy(a).add(b).multiplyScalar(.5);
  object.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), direction.clone().normalize());
  return object;
}

function cable(name, points, material, parent){
  const curve = new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  return mesh(name, new THREE.TubeGeometry(curve,24,.012,6,false), material, [0,0,0], parent, false);
}

function canvasPlane(name, width, height, position, draw, parent=root){
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 1024;
  labelCanvas.height = 512;
  const ctx = labelCanvas.getContext('2d');
  ctx.clearRect(0,0,labelCanvas.width,labelCanvas.height);
  draw(ctx,labelCanvas);
  const texture = new THREE.CanvasTexture(labelCanvas);
  texture.encoding = THREE.SRGBEncoding;
  texture.anisotropy = Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const material = new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  return mesh(name,new THREE.PlaneGeometry(width,height),material,position,parent,false);
}

// Escala proporcional: 1,05 m (A) × 0,50 m (L) × 0,45 m (P).
const W = 1.70;
const D = 1.53;
const floorY = -2.03;
const bodyBottom = -1.67;
const bodyTop = 1.42;
const profile = .085;
const frontZ = D/2 + .038;

// FRAME_MAIN — estrutura real em metalon 20 × 20 mm.
const frameGroup = group('FRAME_MAIN');
const frameHeight = bodyTop-bodyBottom;
const frameCenterY = (bodyTop+bodyBottom)/2;
for(const x of [-W/2+profile/2,W/2-profile/2]){
  for(const z of [-D/2+profile/2,D/2-profile/2]){
    box('FRAME_VERTICAL',[profile,frameHeight,profile],[x,frameCenterY,z],frameMat,frameGroup);
  }
}
for(const y of [bodyBottom+profile/2,bodyTop-profile/2]){
  for(const z of [-D/2+profile/2,D/2-profile/2]) box('FRAME_X',[W,profile,profile],[0,y,z],frameMat,frameGroup);
  for(const x of [-W/2+profile/2,W/2-profile/2]) box('FRAME_Z',[profile,profile,D],[x,y,0],frameMat,frameGroup);
}
box('BASE_REINFORCEMENT_X',[W-.14,.07,.09],[0,bodyBottom+.12,0],frameMat,frameGroup);
box('BASE_REINFORCEMENT_Z',[.09,.07,D-.14],[0,bodyBottom+.12,0],frameMat,frameGroup);
parts.frame = frameGroup;

// Painel traseiro e lateral esquerdo.
const rearShell = group('PANEL_BACK');
box('PANEL_BACK_MAIN',[W-.16,2.74,.055],[0,-.10,-D/2-.002],graphiteMat,rearShell);
const leftShell = group('PANEL_LEFT');
box('PANEL_LEFT_MAIN',[.055,2.74,D-.16],[-W/2-.002,-.10,0],graphiteMat,leftShell);

// Porta frontal principal, puxador, dobradiças e identidade gráfica.
const frontDoorGroup = group('DOOR_MAINTENANCE');
const door = box('PANEL_FRONT_MAIN',[W-.18,2.12,.065],[0,-.38,frontZ],graphiteMat,frontDoorGroup);
parts.body = door;
box('DOOR_TRIM_LEFT',[.022,2.10,.018],[-(W-.18)/2,-.38,frontZ+.043],blackMat,frontDoorGroup,false);
box('DOOR_TRIM_RIGHT',[.022,2.10,.018],[(W-.18)/2,-.38,frontZ+.043],blackMat,frontDoorGroup,false);
box('DOOR_TRIM_TOP',[W-.18,.022,.018],[0,.68,frontZ+.043],blackMat,frontDoorGroup,false);
box('DOOR_TOP_GAP',[W-.15,.025,.018],[0,.69,frontZ+.043],blackMat,frontDoorGroup,false);
box('DOOR_BOTTOM_TRIM',[W-.14,.115,.09],[0,-1.48,frontZ+.012],graphiteDarkMat,frontDoorGroup);
for(const y of [-1.08,.32]) box('DOOR_HINGE',[.07,.23,.095],[-W/2+.04,y,frontZ+.035],steelMat,frontDoorGroup);
box('HANDLE_HOUSING',[.15,.42,.095],[.61,-.34,frontZ+.065],blackMat,frontDoorGroup);
box('HANDLE_GRIP',[.055,.25,.065],[.61,-.34,frontZ+.13],steelMat,frontDoorGroup);
canvasPlane('FRONT_IDENTITY',1.02,1.12,[0,-.50,frontZ+.074],(ctx,c)=>{
  ctx.textAlign='center';
  ctx.fillStyle='#f1f3f2';
  ctx.font='190px Arial, sans-serif';
  ctx.fillText('♻',c.width/2,190);
  ctx.font='700 76px Arial, sans-serif';
  ctx.fillText('LIXEIRA',c.width/2,310);
  ctx.fillStyle='#86aa55';
  ctx.font='700 66px Arial, sans-serif';
  ctx.fillText('INTELIGENTE',c.width/2,392);
},frontDoorGroup);

// Faixa verde de interação com sensor infravermelho e LED.
const headerGroup = group('PANEL_FRONT_TOP_GREEN');
box('PANEL_FRONT_TOP_GREEN',[W-.16,.48,.075],[0,1.03,frontZ],greenMat,headerGroup);
const sensorAssembly = group('FRONT_SENSOR',headerGroup);
sensorAssembly.position.set(-.17,1.12,frontZ+.075);
const sensorHousing = box('SENSOR_HOUSING',[.48,.14,.065],[0,0,0],blackMat,sensorAssembly);
for(const x of [-.13,.13]){
  const lens = mesh('SENSOR_LENS',new THREE.CircleGeometry(.042,24),glassMat,[x,0,.036],sensorAssembly,false);
  lens.renderOrder = 3;
}
parts.sensor = sensorHousing;
const led = mesh('LED_STATUS',new THREE.SphereGeometry(.047,20,16),ledMat,[.34,1.12,frontZ+.12],headerGroup);
parts.led = led;
canvasPlane('SENSOR_INSTRUCTION',1.16,.12,[0,.89,frontZ+.079],(ctx,c)=>{
  ctx.textAlign='center';
  ctx.fillStyle='#ffffff';
  ctx.font='700 80px Arial, sans-serif';
  ctx.fillText('APROXIME A MÃO PARA ABRIR',c.width/2,285);
},headerGroup);

// Lateral direita montada ao redor de uma janela real de inspeção.
const rightShell = group('PANEL_RIGHT');
const rightX = W/2+.002;
box('PANEL_RIGHT_FRONT_BAR',[.06,2.74,.18],[rightX,-.10,D/2-.10],graphiteMat,rightShell);
box('PANEL_RIGHT_BACK_BAR',[.06,2.74,.18],[rightX,-.10,-D/2+.10],graphiteMat,rightShell);
box('PANEL_RIGHT_TOP_BAR',[.06,.42,D-.36],[rightX,1.06,0],graphiteMat,rightShell);
box('PANEL_RIGHT_BOTTOM_BAR',[.06,.43,D-.36],[rightX,-1.31,0],graphiteMat,rightShell);
box('WINDOW_FRAME_TOP',[.085,.075,D-.40],[rightX+.02,.83,0],blackMat,rightShell);
box('WINDOW_FRAME_BOTTOM',[.085,.075,D-.40],[rightX+.02,-1.08,0],blackMat,rightShell);
box('WINDOW_FRAME_FRONT',[.085,1.98,.065],[rightX+.02,-.125,D/2-.23],blackMat,rightShell);
box('WINDOW_FRAME_BACK',[.085,1.98,.065],[rightX+.02,-.125,-D/2+.23],blackMat,rightShell);
const sideWindow = box('WINDOW_RIGHT_TRANSPARENT',[.026,1.82,D-.49],[rightX+.055,-.12,0],glassMat,rightShell,false);
sideWindow.renderOrder = 5;
parts.window = sideWindow;

// BIN_REMOVABLE — recipiente interno aberto e independente.
const binGroup = group('BIN_REMOVABLE');
const binW = 1.28, binD = 1.12, binH = 1.47, binY = -.54;
box('BIN_BOTTOM',[binW,.07,binD],[0,binY-binH/2,0],plasticMat,binGroup);
box('BIN_FRONT',[binW,binH,.055],[0,binY,binD/2],plasticMat,binGroup);
box('BIN_BACK',[binW,binH,.055],[0,binY,-binD/2],plasticMat,binGroup);
box('BIN_LEFT',[.055,binH,binD-.10],[-binW/2,binY,0],plasticMat,binGroup);
box('BIN_RIGHT',[.055,binH,binD-.10],[binW/2,binY,0],plasticMat,binGroup);
box('BIN_RIM_FRONT',[binW+.08,.075,.08],[0,binY+binH/2,binD/2],blackMat,binGroup);
box('BIN_RIM_BACK',[binW+.08,.075,.08],[0,binY+binH/2,-binD/2],blackMat,binGroup);
box('BIN_RIM_LEFT',[.08,.075,binD],[-binW/2,binY+binH/2,0],blackMat,binGroup);
box('BIN_RIM_RIGHT',[.08,.075,binD],[binW/2,binY+binH/2,0],blackMat,binGroup);
parts.bin = binGroup;

// ACTUATION_SYSTEM e ELECTRICAL_SYSTEM visíveis através da janela.
const mechanismGroup = group('ACTUATION_SYSTEM');
box('SERVO_BRACKET',[.055,.72,.34],[.68,.48,-.18],steelMat,mechanismGroup);
const servoBody = box('SERVO_MOTOR',[.28,.30,.34],[.66,.54,-.16],blackMat,mechanismGroup);
box('SERVO_LABEL',[.025,.15,.19],[.808,.54,-.16],greenEdgeMat,mechanismGroup);
const servoAxis = mesh('SERVO_AXIS',new THREE.CylinderGeometry(.055,.055,.10,20),steelMat,[.84,.54,-.16],mechanismGroup);
servoAxis.rotation.z = Math.PI/2;
const servoArm = box('SERVO_ARM',[.055,.38,.07],[.86,.68,-.25],steelMat,mechanismGroup);
servoArm.rotation.x = -.45;
cylinderBetween('LINKAGE_ROD',[.86,.80,-.34],[.86,1.33,-.59],.025,steelMat,mechanismGroup);
for(const point of [[.86,.80,-.34],[.86,1.33,-.59]]){
  const pivot = mesh('LINKAGE_PIVOT',new THREE.SphereGeometry(.055,16,12),steelMat,point,mechanismGroup);
  pivot.scale.x=.65;
}
const controller = box('CONTROLLER_BOX',[.30,.42,.42],[.64,.02,-.25],blackMat,mechanismGroup);
box('CONTROLLER_LED',[.025,.05,.05],[.795,.08,-.15],ledMat,mechanismGroup);
const battery = box('BATTERY_PACK',[.34,.44,.46],[.62,-.58,-.18],graphiteDarkMat,mechanismGroup);
box('BATTERY_CAP',[.05,.08,.10],[.80,-.43,-.18],blackMat,mechanismGroup);
cable('WIRING_RED',[[.80,-.43,-.15],[.80,-.18,-.05],[.80,.18,-.10],[.78,.39,-.12]],wireRedMat,mechanismGroup);
cable('WIRING_BLUE',[[.78,-.43,-.23],[.77,-.12,-.35],[.79,.22,-.31],[.80,.44,-.24]],wireBlueMat,mechanismGroup);
parts.mechanism = servoBody;
parts.controller = controller;
parts.battery = battery;

// Sistema da tampa com acabamento verde, chapa interna e dobradiças traseiras.
const hinge = mesh('HINGE_SET',new THREE.CylinderGeometry(.06,.06,W-.20,24),steelMat,[0,bodyTop+.015,-D/2+.075]);
hinge.rotation.z = Math.PI/2;
const lidPivot = group('LID_SYSTEM');
lidPivot.position.set(0,bodyTop+.035,-D/2+.075);
const lidCenterZ = D/2-.015;
const lidTop = box('LID_MAIN',[W+.09,.14,D+.09],[0,.09,lidCenterZ],greenMat,lidPivot);
box('LID_UNDERSIDE',[W-.03,.05,D-.04],[0,.008,lidCenterZ],blackMat,lidPivot);
box('LID_FRONT_EDGE',[W+.04,.10,.09],[0,.055,D+.015],greenEdgeMat,lidPivot);
box('LID_ARM_BRACKET',[.08,.22,.17],[.64,-.08,.40],steelMat,lidPivot);
parts.lid = lidTop;
parts.hinge = hinge;

// BASE_SYSTEM — quatro rodízios industriais com garfo e placa de fixação.
const baseGroup = group('BASE_SYSTEM');
box('BASE_PLATE',[W+.08,.13,D+.08],[0,bodyBottom-.045,0],graphiteDarkMat,baseGroup);
function createCaster(name,x,z,steer){
  const caster = group(name,baseGroup);
  caster.position.set(x,floorY+.16,z);
  caster.rotation.y = steer;
  box('CASTER_PLATE',[.31,.055,.27],[0,.205,0],steelMat,caster);
  mesh('CASTER_SWIVEL',new THREE.CylinderGeometry(.095,.095,.09,20),steelMat,[0,.14,0],caster);
  box('CASTER_FORK_LEFT',[.045,.25,.07],[-.105,.045,0],steelMat,caster);
  box('CASTER_FORK_RIGHT',[.045,.25,.07],[.105,.045,0],steelMat,caster);
  const wheel = mesh('CASTER_WHEEL',new THREE.CylinderGeometry(.16,.16,.13,28),rubberMat,[0,0,0],caster);
  wheel.rotation.z = Math.PI/2;
  const axle = mesh('CASTER_AXLE',new THREE.CylinderGeometry(.033,.033,.26,16),steelMat,[0,0,0],caster);
  axle.rotation.z = Math.PI/2;
  return caster;
}
const casterX = W/2-.20, casterZ = D/2-.20;
parts.casters = [
  createCaster('CASTER_FL',-casterX,casterZ,.16),
  createCaster('CASTER_FR',casterX,casterZ,-.22),
  createCaster('CASTER_RL',-casterX,-casterZ,-.10),
  createCaster('CASTER_RR',casterX,-casterZ,.22)
];

// Piso técnico e ambiente.
const floor = new THREE.Mesh(
  new THREE.CircleGeometry(4.45,96),
  new THREE.MeshStandardMaterial({color:0x06121d,metalness:.22,roughness:.74,transparent:true,opacity:.94})
);
floor.rotation.x=-Math.PI/2;
floor.position.y=floorY-.01;
floor.receiveShadow=true;
scene.add(floor);
const floorRing1 = new THREE.Mesh(new THREE.RingGeometry(2.42,2.44,96),new THREE.MeshBasicMaterial({color:0x668e45,transparent:true,opacity:.34,side:THREE.DoubleSide}));
floorRing1.rotation.x=-Math.PI/2;
floorRing1.position.y=floorY+.005;
scene.add(floorRing1);
const floorRing2 = new THREE.Mesh(new THREE.RingGeometry(3.25,3.26,96),new THREE.MeshBasicMaterial({color:0x247ab3,transparent:true,opacity:.18,side:THREE.DoubleSide}));
floorRing2.rotation.x=-Math.PI/2;
floorRing2.position.y=floorY+.006;
scene.add(floorRing2);
const grid = new THREE.GridHelper(18,36,0x164c69,0x0a2638);
grid.position.y=floorY;
grid.material.transparent=true;
grid.material.opacity=.18;
scene.add(grid);

const count=190, positions=new Float32Array(count*3);
for(let i=0;i<count;i++){
  positions[i*3]=(Math.random()-.5)*18;
  positions[i*3+1]=Math.random()*8-2;
  positions[i*3+2]=(Math.random()-.5)*18;
}
const particleGeometry=new THREE.BufferGeometry();
particleGeometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
scene.add(new THREE.Points(particleGeometry,new THREE.PointsMaterial({color:0x4d8cae,size:.014,transparent:true,opacity:.34})));

// Interatividade principal.
const raycaster=new THREE.Raycaster();
const mouse=new THREE.Vector2(99,99);
let manualOpen=false, exploded=false;
let lidTarget=0;
const proxEl=document.querySelector('#proxValue');
const lidStatus=document.querySelector('#lidStatus');

function pointerToNDC(e){
  const rect=canvas.getBoundingClientRect();
  mouse.x=((e.clientX-rect.left)/rect.width)*2-1;
  mouse.y=-((e.clientY-rect.top)/rect.height)*2+1;
}
function belongsTo(object,parent){
  let current=object;
  while(current){
    if(current===parent)return true;
    current=current.parent;
  }
  return false;
}
canvas.addEventListener('pointermove',e=>{
  pointerToNDC(e);
  raycaster.setFromCamera(mouse,camera);
  const hits=raycaster.intersectObjects(root.children,true);
  const overSensor=hits.some(hit=>belongsTo(hit.object,sensorAssembly));
  if(overSensor && !manualOpen) lidTarget=-.95;
  else if(!manualOpen) lidTarget=0;
  proxEl.textContent=overSensor?'18 cm':'--- cm';
});
canvas.addEventListener('pointerleave',()=>{
  mouse.set(99,99);
  proxEl.textContent='--- cm';
  if(!manualOpen)lidTarget=0;
});

document.querySelector('#toggleLid').addEventListener('click',()=>{
  manualOpen=!manualOpen;
  lidTarget=manualOpen?-.95:0;
  document.querySelector('#toggleLid').textContent=manualOpen?'02  FECHAR TAMPA AUTOMÁTICA':'02  ABRIR TAMPA AUTOMÁTICA';
});
document.querySelector('#resetView').addEventListener('click',()=>{
  camera.position.set(5.2,2.8,7.3);
  controls.target.set(0,defaultTargetY(),0);
  controls.update();
});
document.querySelector('#explodeView').addEventListener('click',()=>{
  exploded=!exploded;
  const button=document.querySelector('#explodeView');
  button.classList.toggle('active',exploded);
  button.textContent=exploded?'03  REMONTAR LIXEIRA':'03  VER PEÇAS SEPARADAS';
});

// Prévia técnica da separação de peças. A sequência completa pertence à Etapa 3.
const technicalLayout=[
  {object:frontDoorGroup,target:new THREE.Vector3(0,0,.52)},
  {object:headerGroup,target:new THREE.Vector3(0,.12,.38)},
  {object:rightShell,target:new THREE.Vector3(.48,0,0)},
  {object:leftShell,target:new THREE.Vector3(-.48,0,0)},
  {object:rearShell,target:new THREE.Vector3(0,0,-.40)},
  {object:binGroup,target:new THREE.Vector3(-.30,0,.08)},
  {object:mechanismGroup,target:new THREE.Vector3(.24,0,0)}
];

// Hotspots HTML projetados sobre as peças reais do modelo.
const hotspotDefs={
  sensor:{obj:parts.sensor,offset:new THREE.Vector3(0,0,0)},
  mechanism:{obj:parts.mechanism,offset:new THREE.Vector3(.08,.05,0)},
  lid:{obj:parts.lid,offset:new THREE.Vector3(0,.06,0)},
  body:{obj:parts.body,offset:new THREE.Vector3(-.45,-.18,.03)},
  bin:{obj:parts.bin,offset:new THREE.Vector3(.34,-.28,.24)}
};
function updateHotspots(){
  const canvasRect=canvas.getBoundingClientRect();
  const appRect=document.querySelector('#app').getBoundingClientRect();
  for(const [hotspotKey,definition] of Object.entries(hotspotDefs)){
    const element=document.querySelector(`.hotspot[data-part="${hotspotKey}"]`);
    if(!element)continue;
    const point=new THREE.Vector3();
    definition.obj.getWorldPosition(point);
    point.add(definition.offset);
    point.project(camera);
    const x=canvasRect.left-appRect.left+(point.x*.5+.5)*canvasRect.width;
    const y=canvasRect.top-appRect.top+(-point.y*.5+.5)*canvasRect.height;
    const visible=point.z<1 && x>=canvasRect.left-appRect.left && x<=canvasRect.right-appRect.left && y>=canvasRect.top-appRect.top && y<=canvasRect.bottom-appRect.top;
    element.style.left=`${x}px`;
    element.style.top=`${y}px`;
    element.classList.toggle('visible',visible);
  }
}

const data={
  sensor:{
    index:'COMPONENTE // 01',title:'Sensor de aproximação',
    text:'Instalado na faixa verde frontal, detecta a mão sem contato físico e envia o comando de abertura ao controlador eletrônico.',
    specs:[['FUNÇÃO','Detecção'],['TIPO','Infravermelho'],['INTERAÇÃO','Sem contato'],['POSIÇÃO','Faixa frontal']]
  },
  mechanism:{
    index:'COMPONENTE // 02',title:'Servo Motor e Haste de acionamento',
    text:'Conjunto mecânico visível pela janela lateral. O servo transforma o comando elétrico em rotação, e a haste transmite esse movimento até a tampa.',
    specs:[['ATUADOR','Servo 6 V'],['HASTE','Aço carbono'],['SUPORTE','Chapa dobrada'],['SISTEMA','Automação']]
  },
  lid:{
    index:'COMPONENTE // 03',title:'Tampa automática articulada',
    text:'Tampa metálica com acabamento verde, articulada sobre dobradiças traseiras para abrir sem contato manual.',
    specs:[['MOVIMENTO','Angular'],['ACIONAMENTO','Automático'],['ACABAMENTO','Verde técnico'],['OBJETIVO','Higiene']]
  },
  body:{
    index:'COMPONENTE // 04',title:'Estrutura e carenagem',
    text:'Chassi em metalon 20 × 20 mm revestido por chapas galvanizadas. A estrutura sustenta a tampa, o mecanismo, o recipiente e os rodízios.',
    specs:[['ALTURA','1,05 m'],['LARGURA','0,50 m'],['PROFUNDIDADE','0,45 m'],['ESTRUTURA','Metalon']]
  },
  bin:{
    index:'COMPONENTE // 05',title:'Recipiente interno removível',
    text:'Recipiente plástico independente, apoiado dentro do chassi e removível pela porta frontal para esvaziamento e limpeza.',
    specs:[['CAPACIDADE','50–70 L'],['MATERIAL','Plástico rígido'],['ACESSO','Porta frontal'],['FUNÇÃO','Armazenamento']]
  }
};

const panel=document.querySelector('#infoPanel');
function openPanel(componentKey){
  const component=data[componentKey];
  if(!component)return;
  document.querySelector('#panelIndex').textContent=component.index;
  document.querySelector('#panelTitle').textContent=component.title;
  document.querySelector('#panelText').textContent=component.text;
  document.querySelector('#panelSpecs').innerHTML=component.specs.map(([label,value])=>`<div class="spec"><span>${label}</span><b>${value}</b></div>`).join('');
  panel.classList.add('open');
  panel.setAttribute('aria-hidden','false');
}
document.querySelectorAll('.hotspot').forEach(element=>element.addEventListener('click',event=>{
  event.stopPropagation();
  openPanel(element.dataset.part);
}));
document.querySelector('#closePanel').addEventListener('click',()=>{
  panel.classList.remove('open');
  panel.setAttribute('aria-hidden','true');
});
window.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden','true');
  }
});

const directTargets={sensor:sensorAssembly,mechanism:mechanismGroup,lid:lidPivot,body:frontDoorGroup,bin:binGroup};
canvas.addEventListener('click',()=>{
  raycaster.setFromCamera(mouse,camera);
  const hit=raycaster.intersectObjects(Object.values(directTargets),true)[0];
  if(!hit)return;
  const found=Object.entries(directTargets).find(([,target])=>belongsTo(hit.object,target));
  if(found)openPanel(found[0]);
});

const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const time=clock.getElapsedTime();

  lidPivot.rotation.x+=(lidTarget-lidPivot.rotation.x)*.085;
  const openAmount=Math.abs(lidPivot.rotation.x);
  lidStatus.textContent=openAmount>.35?'ABERTA':'FECHADA';

  for(const item of technicalLayout){
    const destination=exploded?item.target:new THREE.Vector3(0,0,0);
    item.object.position.lerp(destination,.065);
  }

  ledMat.emissiveIntensity=2.1+Math.sin(time*3.2)*.45;
  led.scale.setScalar(1+Math.sin(time*3.2)*.045);
  floorRing1.material.opacity=.28+Math.sin(time*1.5)*.07;
  root.position.y=Math.sin(time*.75)*.012;

  controls.update();
  updateHotspots();
  renderer.render(scene,camera);
}
animate();

window.addEventListener('resize',()=>{
  const width=canvas.clientWidth;
  const height=canvas.clientHeight;
  const nextLayoutBand=layoutBand();
  if(nextLayoutBand!==currentLayoutBand){
    controls.target.y=defaultTargetY();
    currentLayoutBand=nextLayoutBand;
  }
  camera.aspect=width/height;
  camera.updateProjectionMatrix();
  renderer.setSize(width,height,false);
});

// Mantém a introdução institucional por pelo menos 5 segundos e só a encerra
// depois que a experiência 3D estiver realmente pronta.
(function prepareIntroduction(){
  const loading=document.querySelector('#loading');
  if(!loading)return;
  const skipButton=document.querySelector('#skipIntro');
  const introStatus=document.querySelector('#introStatus');
  const introStartedAt=window.__introStartedAt || Date.now();
  const minimumDuration=5000;
  let closed=false;

  loading.classList.add('intro-ready');
  loading.dataset.sceneReady='true';
  if(introStatus)introStatus.innerHTML='<i class="loader-ring"></i> EXPERIÊNCIA 3D PRONTA';

  function closeIntroduction(){
    if(closed)return;
    closed=true;
    loading.classList.add('hidden');
    loading.setAttribute('aria-hidden','true');
  }
  if(skipButton){
    skipButton.disabled=false;
    skipButton.addEventListener('click',closeIntroduction);
  }
  const elapsed=Date.now()-introStartedAt;
  setTimeout(closeIntroduction,Math.max(0,minimumDuration-elapsed));
})();

} catch (error) {
  console.error('Erro ao inicializar experiência 3D:',error);
  const loading=document.getElementById('loading');
  if(loading){
    loading.classList.add('has-error');
    const status=document.getElementById('introStatus');
    if(status)status.textContent='ERRO NA INICIALIZAÇÃO 3D — '+String(error.message || error);
  }
}
})();
