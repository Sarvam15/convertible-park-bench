import * as THREE from 'three';

export type PersonScenario = 'none' | 'sit' | 'eating' | 'laptop' | 'two_people';

interface ArticulatedPerson {
  root: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  utensil: THREE.Group;
}

interface PersonStyle {
  skin: number;
  shirt: number;
  collar: number;
  pants: number;
  shoes: number;
  sole: number;
  hair: number;
  hairStyle: 'short' | 'bob';
}

/**
 * Generates a subtle procedural UI/code screen texture for the 3D laptop display
 */
function createLaptopScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 160);

    // Top window bar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 256, 18);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(10, 9, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.arc(20, 9, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#10b981';
    ctx.beginPath(); ctx.arc(30, 9, 3, 0, Math.PI * 2); ctx.fill();

    // Sidebar
    ctx.fillStyle = '#162032';
    ctx.fillRect(0, 18, 52, 142);

    // Code / content lines
    const colors = ['#38bdf8', '#a78bfa', '#34d399', '#94a3b8', '#f472b6'];
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = colors[i % colors.length];
      const w = 45 + ((i * 37) % 120);
      const indent = (i % 3) * 12;
      ctx.fillRect(66 + indent, 30 + i * 13, w, 5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a polished, realistically proportioned articulated 3D human figure (~1.72m tall)
 * with sculpted head/hair, layered apparel, hands, and soled footwear.
 */
function createPersonRig(style: PersonStyle): ArticulatedPerson {
  const root = new THREE.Group();

  const matSkin = new THREE.MeshStandardMaterial({ color: style.skin, roughness: 0.62, metalness: 0.04 });
  const matShirt = new THREE.MeshStandardMaterial({ color: style.shirt, roughness: 0.78, metalness: 0.04 });
  const matCollar = new THREE.MeshStandardMaterial({ color: style.collar, roughness: 0.75, metalness: 0.04 });
  const matPants = new THREE.MeshStandardMaterial({ color: style.pants, roughness: 0.82, metalness: 0.04 });
  const matShoes = new THREE.MeshStandardMaterial({ color: style.shoes, roughness: 0.55, metalness: 0.08 });
  const matSole = new THREE.MeshStandardMaterial({ color: style.sole, roughness: 0.7, metalness: 0.02 });
  const matHair = new THREE.MeshStandardMaterial({ color: style.hair, roughness: 0.88, metalness: 0.03 });
  const matMetal = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.85 });

  const makeMesh = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  // Pelvis (hip pivot at Y = 0.905m when standing -> shoes flush at Y = 0.00m)
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.905, 0);
  root.add(pelvis);

  const pelvisMesh = makeMesh(new THREE.CapsuleGeometry(0.098, 0.09, 8, 16), matPants);
  pelvisMesh.rotation.z = Math.PI / 2;
  pelvisMesh.scale.set(0.85, 1, 0.72);
  pelvis.add(pelvisMesh);

  // Torso (tapered waist to broad shoulders)
  const torso = new THREE.Group();
  torso.position.set(0, 0.055, 0);
  pelvis.add(torso);

  const waistMesh = makeMesh(new THREE.CylinderGeometry(0.125, 0.105, 0.18, 18), matShirt);
  waistMesh.position.set(0, 0.10, 0);
  waistMesh.scale.set(1.06, 1, 0.70);
  torso.add(waistMesh);

  const chestMesh = makeMesh(new THREE.CapsuleGeometry(0.132, 0.15, 10, 18), matShirt);
  chestMesh.position.set(0, 0.255, 0);
  chestMesh.scale.set(1.08, 1, 0.70);
  torso.add(chestMesh);

  // Shirt collar / crew-neck detail
  const collarMesh = makeMesh(new THREE.TorusGeometry(0.068, 0.014, 10, 20), matCollar);
  collarMesh.rotation.x = Math.PI / 2;
  collarMesh.position.set(0, 0.405, 0.005);
  torso.add(collarMesh);

  // Neck & Head
  const head = new THREE.Group();
  head.position.set(0, 0.42, 0);
  torso.add(head);

  const neckMesh = makeMesh(new THREE.CylinderGeometry(0.040, 0.048, 0.085, 14), matSkin);
  neckMesh.position.set(0, 0.035, 0);
  head.add(neckMesh);

  // Sculpted head & jawline
  const skullMesh = makeMesh(new THREE.SphereGeometry(0.096, 20, 20), matSkin);
  skullMesh.position.set(0, 0.145, 0.006);
  skullMesh.scale.set(0.88, 1.08, 0.96);
  head.add(skullMesh);

  // Subtle nose bridge for clear facing direction
  const noseMesh = makeMesh(new THREE.ConeGeometry(0.015, 0.032, 8), matSkin);
  noseMesh.rotation.x = Math.PI / 2.3;
  noseMesh.position.set(0, 0.138, 0.098);
  head.add(noseMesh);

  // Ears
  [-1, 1].forEach((side) => {
    const ear = makeMesh(new THREE.SphereGeometry(0.018, 8, 8), matSkin);
    ear.scale.set(0.45, 1.1, 0.75);
    ear.position.set(side * 0.085, 0.142, 0.0);
    head.add(ear);
  });

  // Full, natural hair styles
  if (style.hairStyle === 'short') {
    // Sleek, head-hugging base cap covering top, sides & upper forehead naturally
    const hairBase = makeMesh(new THREE.SphereGeometry(0.097, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.52), matHair);
    hairBase.position.set(0, 0.151, 0.004);
    hairBase.rotation.x = 0.06;
    hairBase.scale.set(0.90, 1.07, 0.99);
    head.add(hairBase);

    // Tapered back & nape coverage (hugging skull smoothly down to neck)
    const hairBack = makeMesh(new THREE.SphereGeometry(0.095, 20, 16, 0, Math.PI * 2, Math.PI * 0.25, Math.PI * 0.52), matHair);
    hairBack.position.set(0, 0.145, -0.010);
    hairBack.rotation.x = -0.38;
    hairBack.scale.set(0.89, 1.04, 0.96);
    head.add(hairBack);

    // Subtle textured top volume (side-parted, tapered forward-right)
    const topVolume = makeMesh(new THREE.SphereGeometry(0.078, 18, 14), matHair);
    topVolume.position.set(0.012, 0.214, 0.014);
    topVolume.rotation.set(0.18, 0.15, -0.14);
    topVolume.scale.set(1.02, 0.52, 1.15);
    head.add(topVolume);

    // Tapered side-swept front hairline tuft (no bulky horizontal bar)
    const frontSweep = makeMesh(new THREE.SphereGeometry(0.056, 16, 12), matHair);
    frontSweep.position.set(0.016, 0.206, 0.048);
    frontSweep.rotation.set(0.35, 0.22, -0.18);
    frontSweep.scale.set(1.18, 0.42, 0.82);
    head.add(frontSweep);

    // Clean temple / sideburn tapers in front of ears
    [-1, 1].forEach((side) => {
      const temple = makeMesh(new THREE.BoxGeometry(0.014, 0.058, 0.036), matHair);
      temple.position.set(side * 0.079, 0.158, 0.014);
      temple.rotation.z = side * -0.08;
      head.add(temple);
    });
  } else {
    // Full bob hairstyle with forward-framing crown, bangs & shoulder-length back
    const hairCrown = makeMesh(new THREE.SphereGeometry(0.104, 20, 18, 0, Math.PI * 2, 0, Math.PI * 0.56), matHair);
    hairCrown.position.set(0, 0.156, 0.006);
    hairCrown.rotation.x = 0.10;
    hairCrown.scale.set(0.94, 1.08, 1.04);
    head.add(hairCrown);

    // Side-swept bangs framing forehead
    const bangs = makeMesh(new THREE.CapsuleGeometry(0.030, 0.105, 6, 12), matHair);
    bangs.rotation.z = Math.PI / 2 - 0.12;
    bangs.position.set(0, 0.210, 0.068);
    bangs.scale.set(0.82, 1.0, 0.72);
    head.add(bangs);

    // Fuller back & side drapes
    const hairBack = makeMesh(new THREE.CapsuleGeometry(0.078, 0.10, 8, 14), matHair);
    hairBack.position.set(0, 0.102, -0.042);
    hairBack.scale.set(1.18, 1.0, 0.82);
    head.add(hairBack);

    [-1, 1].forEach((side) => {
      const sideLock = makeMesh(new THREE.CapsuleGeometry(0.028, 0.11, 6, 10), matHair);
      sideLock.position.set(side * 0.082, 0.115, 0.004);
      head.add(sideLock);
    });
  }

  // Articulated arms with sleeves, wrists, and sculpted hands
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.172, 0.355, 0);
    torso.add(shoulder);

    // Shoulder joint cap
    const shoulderCap = makeMesh(new THREE.SphereGeometry(0.045, 12, 12), matShirt);
    shoulder.add(shoulderCap);

    const upperArm = makeMesh(new THREE.CapsuleGeometry(0.040, 0.18, 8, 12), matShirt);
    upperArm.position.set(0, -0.115, 0);
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.24, 0);
    shoulder.add(elbow);

    const forearm = makeMesh(new THREE.CapsuleGeometry(0.032, 0.17, 8, 12), matSkin);
    forearm.position.set(0, -0.105, 0);
    elbow.add(forearm);

    // Sculpted palm + thumb
    const handGroup = new THREE.Group();
    handGroup.position.set(0, -0.22, 0);
    elbow.add(handGroup);

    const palm = makeMesh(new THREE.BoxGeometry(0.032, 0.068, 0.048), matSkin);
    palm.position.set(0, -0.015, 0.005);
    handGroup.add(palm);

    const thumb = makeMesh(new THREE.CapsuleGeometry(0.009, 0.025, 4, 8), matSkin);
    thumb.position.set(-side * 0.016, -0.005, 0.025);
    thumb.rotation.x = 0.5;
    handGroup.add(thumb);

    return { shoulder, elbow, handGroup };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Utensil (fork/spoon) attached to right hand, hidden unless eating
  const utensil = new THREE.Group();
  utensil.position.set(0, -0.03, 0.03);
  utensil.rotation.x = Math.PI / 2.2;
  const utensilHandle = makeMesh(new THREE.CylinderGeometry(0.004, 0.003, 0.14, 8), matMetal);
  utensilHandle.position.set(0, 0.04, 0);
  utensil.add(utensilHandle);
  const utensilHead = makeMesh(new THREE.SphereGeometry(0.012, 8, 8), matMetal);
  utensilHead.scale.set(0.8, 1.3, 0.35);
  utensilHead.position.set(0, 0.11, 0);
  utensil.add(utensilHead);
  utensil.visible = false;
  rightArm.handGroup.add(utensil);

  // Articulated legs with contoured trousers and soled shoes
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.092, -0.02, 0);
    pelvis.add(hip);

    const thigh = makeMesh(new THREE.CapsuleGeometry(0.056, 0.27, 8, 14), matPants);
    thigh.position.set(0, -0.18, 0);
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.37, 0);
    hip.add(knee);

    const shin = makeMesh(new THREE.CapsuleGeometry(0.045, 0.34, 8, 14), matPants);
    shin.position.set(0, -0.22, 0);
    knee.add(shin);

    // Sneaker / architectural shoe with rubber sole
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.455, 0.035);
    knee.add(shoeGroup);

    const sole = makeMesh(new THREE.BoxGeometry(0.088, 0.018, 0.20), matSole);
    sole.position.set(0, -0.021, 0.01);
    shoeGroup.add(sole);

    const upperShoe = makeMesh(new THREE.CapsuleGeometry(0.042, 0.10, 6, 12), matShoes);
    upperShoe.rotation.x = Math.PI / 2;
    upperShoe.scale.set(0.95, 1.0, 0.72);
    upperShoe.position.set(0, 0.002, 0.01);
    shoeGroup.add(upperShoe);

    return { hip, knee };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  return {
    root,
    pelvis,
    torso,
    head,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
    utensil,
  };
}

/**
 * Creates a detailed 3D meal tray / plate with food items & iced beverage
 */
function createFoodProps(): THREE.Group {
  const group = new THREE.Group();

  // Walnut serving tray with raised rim
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.55 });
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.012, 0.25), trayMat);
  tray.position.set(0, 0.006, 0);
  tray.castShadow = true;
  tray.receiveShadow = true;
  group.add(tray);

  // Ceramic dinner plate
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.072, 0.014, 28),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.18, metalness: 0.05 })
  );
  plate.position.set(-0.045, 0.019, 0.01);
  plate.castShadow = true;
  group.add(plate);

  // Main entrée & fresh greens on plate
  const mainDish = new THREE.Mesh(
    new THREE.SphereGeometry(0.040, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xc26d38, roughness: 0.65 })
  );
  mainDish.scale.set(1.25, 0.52, 0.92);
  mainDish.position.set(-0.055, 0.034, 0.015);
  mainDish.castShadow = true;
  group.add(mainDish);

  const greens = new THREE.Mesh(
    new THREE.SphereGeometry(0.026, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.78 })
  );
  greens.scale.set(1.1, 0.58, 1.1);
  greens.position.set(0.005, 0.032, -0.015);
  group.add(greens);

  // Side porcelain bowl
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.028, 0.036, 20),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22 })
  );
  bowl.position.set(0.11, 0.030, -0.048);
  bowl.castShadow = true;
  group.add(bowl);

  // Beverage glass with straw
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.029, 0.023, 0.088, 18),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, transparent: true, opacity: 0.85 })
  );
  cup.position.set(0.115, 0.056, 0.055);
  cup.castShadow = true;
  group.add(cup);

  const straw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.003, 0.003, 0.12, 8),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 })
  );
  straw.position.set(0.12, 0.078, 0.055);
  straw.rotation.z = -0.18;
  group.add(straw);

  return group;
}

/**
 * Creates a detailed 3D open aluminum laptop with UI screen texture & coffee mug
 */
function createLaptopProps(): THREE.Group {
  const group = new THREE.Group();

  const aluMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.78 });
  const darkKeyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.2 });
  const screenTex = createLaptopScreenTexture();
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissive: 0xffffff,
    emissiveMap: screenTex,
    emissiveIntensity: 0.65,
    roughness: 0.15,
  });

  // Laptop Base
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.012, 0.22), aluMat);
  base.position.set(0, 0.006, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Keyboard recess
  const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.003, 0.105), darkKeyMat);
  keyboard.position.set(0, 0.013, -0.025);
  group.add(keyboard);

  // Trackpad
  const trackpad = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.002, 0.062), aluMat);
  trackpad.position.set(0, 0.013, 0.068);
  group.add(trackpad);

  // Hinged Display Lid (facing user at +Z)
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.012, -0.108);
  lidGroup.rotation.x = -0.32;
  group.add(lidGroup);

  const lidBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.21, 0.008), aluMat);
  lidBack.position.set(0, 0.105, 0);
  lidBack.castShadow = true;
  lidGroup.add(lidBack);

  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.185, 0.003), screenMat);
  screen.position.set(0, 0.108, 0.004);
  lidGroup.add(screen);

  // Ceramic coffee mug with handle beside laptop
  const mugMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.32 });
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.032, 0.082, 18), mugMat);
  mug.position.set(0.23, 0.041, 0.02);
  mug.castShadow = true;
  group.add(mug);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.020, 0.005, 8, 14, Math.PI), mugMat);
  handle.position.set(0.262, 0.042, 0.02);
  handle.rotation.z = -Math.PI / 2;
  group.add(handle);

  return group;
}

/**
 * Manages interactive human scenarios (Sit, Eating, Laptop & Work, 2 People Opposite)
 * synchronized with the bench's exact DWG coordinate space with zero limb/bench clipping.
 */
export class HumanScenarioManager {
  public root: THREE.Group;

  private person1: ArticulatedPerson;
  private person2: ArticulatedPerson;
  private foodGroup: THREE.Group;
  private laptopGroup: THREE.Group;

  private scenario: PersonScenario = 'none';
  private benchMode: 'bench' | 'table' | 'extra_seating' = 'bench';
  private animTime = 0;

  constructor() {
    this.root = new THREE.Group();
    this.root.name = 'Human_Scenario_Group';

    // Person 1: Warm terracotta / charcoal architectural attire
    this.person1 = createPersonRig({
      skin: 0xd9a07e,
      shirt: 0xc2410c,
      collar: 0x9a3412,
      pants: 0x1e293b,
      shoes: 0x111827,
      sole: 0xf1f5f9,
      hair: 0x1c1917,
      hairStyle: 'short',
    });
    this.person1.root.visible = false;
    this.root.add(this.person1.root);

    // Person 2: Slate teal / charcoal architectural attire
    this.person2 = createPersonRig({
      skin: 0xe6b89c,
      shirt: 0x0f766e,
      collar: 0x115e59,
      pants: 0x334155,
      shoes: 0x1e293b,
      sole: 0xf1f5f9,
      hair: 0x451a03,
      hairStyle: 'bob',
    });
    this.person2.root.visible = false;
    this.root.add(this.person2.root);

    // Props placed cleanly on top of unfolded tabletop (Y = 0.773m, Z = -0.06m)
    this.foodGroup = createFoodProps();
    this.foodGroup.position.set(0, 0.773, -0.06);
    this.foodGroup.visible = false;
    this.root.add(this.foodGroup);

    this.laptopGroup = createLaptopProps();
    this.laptopGroup.position.set(0, 0.773, -0.06);
    this.laptopGroup.visible = false;
    this.root.add(this.laptopGroup);
  }

  public setScenario(scenario: PersonScenario, benchMode: 'bench' | 'table' | 'extra_seating') {
    const scenarioChanged = this.scenario !== scenario;
    this.scenario = scenario;
    this.benchMode = benchMode;

    if (scenarioChanged) {
      this.animTime = 0;
    }

    this.person1.root.visible = scenario !== 'none';
    this.person1.utensil.visible = scenario === 'eating';
    this.person2.root.visible = scenario === 'two_people';
    this.foodGroup.visible = scenario === 'eating';
    this.laptopGroup.visible = scenario === 'laptop';
  }

  private resetLimbs(p: ArticulatedPerson) {
    p.pelvis.position.set(0, 0.905, 0);
    p.pelvis.rotation.set(0, 0, 0);
    p.torso.rotation.set(0, 0, 0);
    p.head.rotation.set(0, 0, 0);
    p.leftShoulder.rotation.set(0, 0, 0);
    p.leftElbow.rotation.set(0, 0, 0);
    p.rightShoulder.rotation.set(0, 0, 0);
    p.rightElbow.rotation.set(0, 0, 0);
    p.leftHip.rotation.set(0, 0, 0);
    p.leftKnee.rotation.set(0, 0, 0);
    p.rightHip.rotation.set(0, 0, 0);
    p.rightKnee.rotation.set(0, 0, 0);
  }

  private applyWalkPose(p: ArticulatedPerson, t: number) {
    const stride = Math.sin(t * 7.5);
    p.pelvis.position.y = 0.905 + Math.abs(Math.cos(t * 7.5)) * 0.022;
    p.leftHip.rotation.x = stride * 0.42;
    p.rightHip.rotation.x = -stride * 0.42;
    p.leftKnee.rotation.x = Math.max(0, -stride * 0.48);
    p.rightKnee.rotation.x = Math.max(0, stride * 0.48);
    p.leftShoulder.rotation.x = -stride * 0.32;
    p.rightShoulder.rotation.x = stride * 0.32;
    p.leftElbow.rotation.x = -0.22;
    p.rightElbow.rotation.x = -0.22;
  }

  private applySeatedPose(p: ArticulatedPerson, sitBlend: number, leanBackAngle: number) {
    p.leftHip.rotation.x = THREE.MathUtils.lerp(0, -Math.PI / 2 + 0.04, sitBlend);
    p.rightHip.rotation.x = THREE.MathUtils.lerp(0, -Math.PI / 2 + 0.04, sitBlend);
    p.leftKnee.rotation.x = THREE.MathUtils.lerp(0, Math.PI / 2 - 0.04, sitBlend);
    p.rightKnee.rotation.x = THREE.MathUtils.lerp(0, Math.PI / 2 - 0.04, sitBlend);
    p.torso.rotation.x = THREE.MathUtils.lerp(0, leanBackAngle, sitBlend);

    // Relaxed arms resting cleanly above thighs
    p.leftShoulder.rotation.x = THREE.MathUtils.lerp(0, -0.32, sitBlend);
    p.leftShoulder.rotation.z = THREE.MathUtils.lerp(0, 0.08, sitBlend);
    p.leftElbow.rotation.x = THREE.MathUtils.lerp(0, -0.78, sitBlend);

    p.rightShoulder.rotation.x = THREE.MathUtils.lerp(0, -0.32, sitBlend);
    p.rightShoulder.rotation.z = THREE.MathUtils.lerp(0, -0.08, sitBlend);
    p.rightElbow.rotation.x = THREE.MathUtils.lerp(0, -0.78, sitBlend);
  }

  public update(dt: number) {
    if (this.scenario === 'none') return;

    this.animTime += dt;
    const t = this.animTime;

    const walkDuration = 1.25;
    const sitDuration = 0.70;

    if (this.scenario === 'sit') {
      // Lower seat top = 0.450m, thigh radius = 0.056m -> pelvis Y = 0.506m (zero seat clipping, feet on floor)
      this.animateSinglePerson(
        this.person1,
        t,
        walkDuration,
        sitDuration,
        new THREE.Vector3(-0.75, 0, 1.05),
        new THREE.Vector3(0.0, 0, 0.21),
        0, // facing +Z
        0.506,
        this.benchMode === 'bench' ? -0.14 : -0.04,
        'idle'
      );
    } else if (this.scenario === 'eating') {
      // Seated at Z = +0.25m facing -Z; knees sit in open corridor (Z ≈ -0.11m), hands reach above 750mm tabletop!
      this.animateSinglePerson(
        this.person1,
        t,
        walkDuration,
        sitDuration,
        new THREE.Vector3(-0.75, 0, 1.05),
        new THREE.Vector3(0.0, 0, 0.25),
        Math.PI, // facing -Z toward unfolded workbench
        0.506,
        0.04,
        'eating'
      );
      const propScale = THREE.MathUtils.clamp((t - 1.2) / 0.5, 0, 1);
      this.foodGroup.scale.setScalar(propScale);
    } else if (this.scenario === 'laptop') {
      this.animateSinglePerson(
        this.person1,
        t,
        walkDuration,
        sitDuration,
        new THREE.Vector3(0.75, 0, 1.05),
        new THREE.Vector3(0.0, 0, 0.25),
        Math.PI, // facing -Z toward unfolded workbench
        0.506,
        0.05,
        'laptop'
      );
      const propScale = THREE.MathUtils.clamp((t - 1.2) / 0.5, 0, 1);
      this.laptopGroup.scale.setScalar(propScale);
    } else if (this.scenario === 'two_people') {
      // Person 1 on lower bench (Y_top = 0.450m -> pelvis = 0.506m) facing +Z
      this.animateSinglePerson(
        this.person1,
        t,
        walkDuration,
        sitDuration,
        new THREE.Vector3(-0.75, 0, 1.05),
        new THREE.Vector3(-0.28, 0, 0.23),
        0, // facing +Z
        0.506,
        -0.04,
        'idle'
      );

      // Person 2 on unfolded upper bench (Y_top = 0.773m -> pelvis = 0.829m) facing -Z (opposite direction!)
      this.animateSinglePerson(
        this.person2,
        t,
        walkDuration,
        sitDuration,
        new THREE.Vector3(0.75, 0, -1.05),
        new THREE.Vector3(0.28, 0, 0.01),
        Math.PI, // facing -Z (opposite direction)
        0.829,
        -0.04,
        'idle'
      );
    }
  }

  private animateSinglePerson(
    p: ArticulatedPerson,
    t: number,
    walkDur: number,
    sitDur: number,
    startPos: THREE.Vector3,
    seatPos: THREE.Vector3,
    targetYaw: number,
    seatedPelvisY: number,
    leanAngle: number,
    activity: 'idle' | 'eating' | 'laptop'
  ) {
    this.resetLimbs(p);

    if (t < walkDur) {
      const walkProgress = t / walkDur;
      const eased = 1 - Math.pow(1 - walkProgress, 2);
      p.root.position.lerpVectors(startPos, seatPos, eased);

      const dx = seatPos.x - startPos.x;
      const dz = seatPos.z - startPos.z;
      p.root.rotation.y = Math.atan2(dx, dz);

      this.applyWalkPose(p, t);
    } else if (t < walkDur + sitDur) {
      const sitProgress = (t - walkDur) / sitDur;
      const easedSit = sitProgress * sitProgress * (3 - 2 * sitProgress);

      p.root.position.copy(seatPos);

      const walkYaw = Math.atan2(seatPos.x - startPos.x, seatPos.z - startPos.z);
      let diff = targetYaw - walkYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      p.root.rotation.y = walkYaw + diff * easedSit;

      p.pelvis.position.y = THREE.MathUtils.lerp(0.905, seatedPelvisY, easedSit);
      this.applySeatedPose(p, easedSit, leanAngle);
    } else {
      p.root.position.copy(seatPos);
      p.root.rotation.y = targetYaw;
      p.pelvis.position.y = seatedPelvisY;
      this.applySeatedPose(p, 1.0, leanAngle);

      const actT = t - (walkDur + sitDur);
      const breath = Math.sin(actT * 2.0) * 0.012;
      p.torso.rotation.x += breath;

      if (activity === 'idle') {
        p.head.rotation.y = Math.sin(actT * 0.7) * 0.14;
        p.head.rotation.x = Math.sin(actT * 1.1) * 0.05;
      } else if (activity === 'eating') {
        // Arms raised cleanly ABOVE the 750mm tabletop (elbow Y ≈ 0.80m, hands Y ≈ 0.85m - 0.98m)
        const eatCycle = (Math.sin(actT * 2.4) + 1) * 0.5;
        p.rightShoulder.rotation.x = THREE.MathUtils.lerp(-0.92, -1.08, eatCycle);
        p.rightShoulder.rotation.z = -0.14;
        p.rightElbow.rotation.x = THREE.MathUtils.lerp(-1.05, -1.85, eatCycle);

        // Left hand rests cleanly ABOVE the tabletop beside the tray
        p.leftShoulder.rotation.x = -0.88;
        p.leftShoulder.rotation.z = 0.14;
        p.leftElbow.rotation.x = -1.05;

        p.head.rotation.x = THREE.MathUtils.lerp(0.24, 0.10, eatCycle);
      } else if (activity === 'laptop') {
        // Both forearms & hands angled ABOVE the 750mm tabletop (hands hovering at Y ≈ 0.83m over keyboard)
        const typeL = Math.sin(actT * 12.0) * 0.07;
        const typeR = Math.cos(actT * 13.5) * 0.07;

        p.leftShoulder.rotation.x = -0.86;
        p.leftShoulder.rotation.z = 0.12;
        p.leftElbow.rotation.x = -1.06 + typeL;

        p.rightShoulder.rotation.x = -0.86;
        p.rightShoulder.rotation.z = -0.12;
        p.rightElbow.rotation.x = -1.06 + typeR;

        p.head.rotation.x = 0.22 + Math.sin(actT * 1.2) * 0.03;
        p.head.rotation.y = Math.sin(actT * 0.9) * 0.06;
      }
    }
  }
}
