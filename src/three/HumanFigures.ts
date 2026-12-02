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
}

interface PersonStyle {
  skin: number;
  shirt: number;
  pants: number;
  shoes: number;
  hair: number;
}

/**
 * Creates a clean, architectural-grade articulated 3D human figure (~1.72m tall)
 * with realistic joint pivots for walking, sitting, eating, and typing.
 */
function createPersonRig(style: PersonStyle): ArticulatedPerson {
  const root = new THREE.Group();

  const matSkin = new THREE.MeshStandardMaterial({ color: style.skin, roughness: 0.65, metalness: 0.05 });
  const matShirt = new THREE.MeshStandardMaterial({ color: style.shirt, roughness: 0.75, metalness: 0.05 });
  const matPants = new THREE.MeshStandardMaterial({ color: style.pants, roughness: 0.8, metalness: 0.05 });
  const matShoes = new THREE.MeshStandardMaterial({ color: style.shoes, roughness: 0.5, metalness: 0.1 });
  const matHair = new THREE.MeshStandardMaterial({ color: style.hair, roughness: 0.85, metalness: 0.05 });

  const makeMesh = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  // Pelvis (hip center at Y = 0.88m when standing)
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.88, 0);
  root.add(pelvis);

  const pelvisMesh = makeMesh(new THREE.CapsuleGeometry(0.11, 0.08, 6, 12), matPants);
  pelvisMesh.rotation.z = Math.PI / 2;
  pelvisMesh.scale.set(0.85, 1, 0.75);
  pelvis.add(pelvisMesh);

  // Torso
  const torso = new THREE.Group();
  torso.position.set(0, 0.06, 0);
  pelvis.add(torso);

  const chestMesh = makeMesh(new THREE.CapsuleGeometry(0.135, 0.24, 8, 14), matShirt);
  chestMesh.position.set(0, 0.22, 0);
  chestMesh.scale.set(1.05, 1, 0.72);
  torso.add(chestMesh);

  // Neck & Head
  const head = new THREE.Group();
  head.position.set(0, 0.44, 0);
  torso.add(head);

  const neckMesh = makeMesh(new THREE.CylinderGeometry(0.045, 0.052, 0.08, 12), matSkin);
  neckMesh.position.set(0, 0.03, 0);
  head.add(neckMesh);

  const skullMesh = makeMesh(new THREE.SphereGeometry(0.102, 16, 16), matSkin);
  skullMesh.position.set(0, 0.145, 0.01);
  skullMesh.scale.set(0.92, 1.08, 0.98);
  head.add(skullMesh);

  const hairMesh = makeMesh(new THREE.SphereGeometry(0.106, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), matHair);
  hairMesh.position.set(0, 0.155, -0.005);
  hairMesh.rotation.x = -0.22;
  head.add(hairMesh);

  // Helper for articulated arms
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.175, 0.36, 0);
    torso.add(shoulder);

    const upperArm = makeMesh(new THREE.CapsuleGeometry(0.042, 0.20, 6, 10), matShirt);
    upperArm.position.set(0, -0.12, 0);
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.25, 0);
    shoulder.add(elbow);

    const forearm = makeMesh(new THREE.CapsuleGeometry(0.035, 0.18, 6, 10), matSkin);
    forearm.position.set(0, -0.11, 0);
    elbow.add(forearm);

    const hand = makeMesh(new THREE.SphereGeometry(0.036, 10, 10), matSkin);
    hand.position.set(0, -0.23, 0);
    hand.scale.set(0.85, 1.15, 0.65);
    elbow.add(hand);

    return { shoulder, elbow };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Helper for articulated legs
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.095, -0.02, 0);
    pelvis.add(hip);

    const thigh = makeMesh(new THREE.CapsuleGeometry(0.062, 0.30, 6, 12), matPants);
    thigh.position.set(0, -0.20, 0);
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.42, 0);
    hip.add(knee);

    const shin = makeMesh(new THREE.CapsuleGeometry(0.048, 0.31, 6, 12), matPants);
    shin.position.set(0, -0.20, 0);
    knee.add(shin);

    const foot = makeMesh(new THREE.BoxGeometry(0.085, 0.055, 0.19), matShoes);
    foot.position.set(0, -0.415, 0.045);
    knee.add(foot);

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
  };
}

/**
 * Creates a detailed 3D meal tray / plate with food items & beverage cup
 */
function createFoodProps(): THREE.Group {
  const group = new THREE.Group();

  // Wooden serving tray
  const tray = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.014, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.6 })
  );
  tray.position.set(0, 0.007, 0);
  tray.castShadow = true;
  tray.receiveShadow = true;
  group.add(tray);

  // Ceramic dinner plate
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.075, 0.014, 24),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.05 })
  );
  plate.position.set(-0.04, 0.021, 0.01);
  plate.castShadow = true;
  group.add(plate);

  // Food items on plate (warm meal)
  const mainDish = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xc26d38, roughness: 0.7 })
  );
  mainDish.scale.set(1.2, 0.55, 0.9);
  mainDish.position.set(-0.05, 0.036, 0.015);
  mainDish.castShadow = true;
  group.add(mainDish);

  const greens = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.8 })
  );
  greens.scale.set(1.1, 0.6, 1.1);
  greens.position.set(0.005, 0.034, -0.015);
  group.add(greens);

  // Side bowl
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.03, 0.035, 18),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25 })
  );
  bowl.position.set(0.105, 0.031, -0.045);
  bowl.castShadow = true;
  group.add(bowl);

  // Beverage glass / cup
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.024, 0.085, 16),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, transparent: true, opacity: 0.85 })
  );
  cup.position.set(0.11, 0.056, 0.055);
  cup.castShadow = true;
  group.add(cup);

  return group;
}

/**
 * Creates a detailed 3D open laptop & ceramic coffee mug
 */
function createLaptopProps(): THREE.Group {
  const group = new THREE.Group();

  const aluMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.75 });
  const darkKeyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.2 });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.35,
    roughness: 0.15,
  });

  // Laptop Base
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.012, 0.22), aluMat);
  base.position.set(0, 0.006, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Keyboard recess
  const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.003, 0.11), darkKeyMat);
  keyboard.position.set(0, 0.013, -0.025);
  group.add(keyboard);

  // Trackpad
  const trackpad = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.002, 0.065), aluMat);
  trackpad.position.set(0, 0.013, 0.068);
  group.add(trackpad);

  // Hinged Display Lid (tilted toward user at +Z)
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.012, -0.108);
  lidGroup.rotation.x = -0.32; // Open ~108 degrees
  group.add(lidGroup);

  const lidBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.21, 0.008), aluMat);
  lidBack.position.set(0, 0.105, 0);
  lidBack.castShadow = true;
  lidGroup.add(lidBack);

  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.185, 0.003), screenMat);
  screen.position.set(0, 0.108, 0.004);
  lidGroup.add(screen);

  // Coffee mug beside laptop
  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.034, 0.082, 16),
    new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 })
  );
  mug.position.set(0.23, 0.041, 0.02);
  mug.castShadow = true;
  group.add(mug);

  return group;
}

/**
 * Manages interactive human scenarios (Sit, Eating, Laptop & Work, 2 People Opposite)
 * synchronized with the bench's exact DWG coordinate space.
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
      pants: 0x1e293b,
      shoes: 0x0f172a,
      hair: 0x1c1917,
    });
    this.person1.root.visible = false;
    this.root.add(this.person1.root);

    // Person 2: Slate teal / cream architectural attire
    this.person2 = createPersonRig({
      skin: 0xe6b89c,
      shirt: 0x0f766e,
      pants: 0x334155,
      shoes: 0x1e293b,
      hair: 0x451a03,
    });
    this.person2.root.visible = false;
    this.root.add(this.person2.root);

    // Props placed on the unfolded tabletop (Y = 0.773m, Z = -0.05m)
    this.foodGroup = createFoodProps();
    this.foodGroup.position.set(0, 0.773, -0.04);
    this.foodGroup.visible = false;
    this.root.add(this.foodGroup);

    this.laptopGroup = createLaptopProps();
    this.laptopGroup.position.set(0, 0.773, -0.04);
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
    this.person2.root.visible = scenario === 'two_people';
    this.foodGroup.visible = scenario === 'eating';
    this.laptopGroup.visible = scenario === 'laptop';
  }

  private resetLimbs(p: ArticulatedPerson) {
    p.pelvis.position.set(0, 0.88, 0);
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
    p.pelvis.position.y = 0.88 + Math.abs(Math.cos(t * 7.5)) * 0.025;
    p.leftHip.rotation.x = stride * 0.45;
    p.rightHip.rotation.x = -stride * 0.45;
    p.leftKnee.rotation.x = Math.max(0, -stride * 0.5);
    p.rightKnee.rotation.x = Math.max(0, stride * 0.5);
    p.leftShoulder.rotation.x = -stride * 0.35;
    p.rightShoulder.rotation.x = stride * 0.35;
    p.leftElbow.rotation.x = -0.25;
    p.rightElbow.rotation.x = -0.25;
  }

  private applySeatedPose(p: ArticulatedPerson, sitBlend: number, leanBackAngle: number) {
    // Pelvis drops smoothly from standing (0.88) to seated height
    p.leftHip.rotation.x = THREE.MathUtils.lerp(0, -Math.PI / 2 + 0.08, sitBlend);
    p.rightHip.rotation.x = THREE.MathUtils.lerp(0, -Math.PI / 2 + 0.08, sitBlend);
    p.leftKnee.rotation.x = THREE.MathUtils.lerp(0, Math.PI / 2 - 0.05, sitBlend);
    p.rightKnee.rotation.x = THREE.MathUtils.lerp(0, Math.PI / 2 - 0.05, sitBlend);
    p.torso.rotation.x = THREE.MathUtils.lerp(0, leanBackAngle, sitBlend);

    // Relaxed arms resting on thighs
    p.leftShoulder.rotation.x = THREE.MathUtils.lerp(0, -0.35, sitBlend);
    p.leftShoulder.rotation.z = THREE.MathUtils.lerp(0, 0.08, sitBlend);
    p.leftElbow.rotation.x = THREE.MathUtils.lerp(0, -0.75, sitBlend);

    p.rightShoulder.rotation.x = THREE.MathUtils.lerp(0, -0.35, sitBlend);
    p.rightShoulder.rotation.z = THREE.MathUtils.lerp(0, -0.08, sitBlend);
    p.rightElbow.rotation.x = THREE.MathUtils.lerp(0, -0.75, sitBlend);
  }

  public update(dt: number) {
    if (this.scenario === 'none') return;

    this.animTime += dt;
    const t = this.animTime;

    // Timing phases:
    // 0.0 -> 1.3s: Walk in from outside frame
    // 1.3 -> 2.0s: Turn & sit down onto bench
    // 2.0s+     : Perform idle / eating / typing loop
    const walkDuration = 1.3;
    const sitDuration = 0.7;

    if (this.scenario === 'sit') {
      this.animateSinglePerson(
        this.person1,
        t,
        walkDuration,
        sitDuration,
        new THREE.Vector3(-0.75, 0, 1.05),
        new THREE.Vector3(0.0, 0, 0.22),
        0, // facing +Z
        0.46, // seated pelvis Y for 450mm seat
        this.benchMode === 'bench' ? -0.18 : -0.04,
        'idle'
      );
    } else if (this.scenario === 'eating') {
      this.animateSinglePerson(
        this.person1,
        t,
        walkDuration,
        sitDuration,
        new THREE.Vector3(-0.75, 0, 1.05),
        new THREE.Vector3(0.0, 0, 0.20),
        Math.PI, // facing -Z toward unfolded workbench
        0.46,
        0.10, // leaning slightly forward toward food
        'eating'
      );
      // Reveal food tray smoothly as person sits
      const propScale = THREE.MathUtils.clamp((t - 1.2) / 0.5, 0, 1);
      this.foodGroup.scale.setScalar(propScale);
    } else if (this.scenario === 'laptop') {
      this.animateSinglePerson(
        this.person1,
        t,
        walkDuration,
        sitDuration,
        new THREE.Vector3(0.75, 0, 1.05),
        new THREE.Vector3(0.0, 0, 0.20),
        Math.PI, // facing -Z toward unfolded workbench
        0.46,
        0.12, // leaning slightly forward toward laptop
        'laptop'
      );
      const propScale = THREE.MathUtils.clamp((t - 1.2) / 0.5, 0, 1);
      this.laptopGroup.scale.setScalar(propScale);
    } else if (this.scenario === 'two_people') {
      // Person 1 sits on lower bench (Z = +0.22m, Y = 0.45m) facing +Z
      this.animateSinglePerson(
        this.person1,
        t,
        walkDuration,
        sitDuration,
        new THREE.Vector3(-0.75, 0, 1.05),
        new THREE.Vector3(-0.24, 0, 0.22),
        0, // facing +Z
        0.46,
        -0.05,
        'idle'
      );

      // Person 2 sits on unfolded upper bench (Z = -0.06m, Y = 0.773m) facing -Z (opposite direction!)
      this.animateSinglePerson(
        this.person2,
        t,
        walkDuration,
        sitDuration,
        new THREE.Vector3(0.75, 0, -1.05),
        new THREE.Vector3(0.24, 0, -0.06),
        Math.PI, // facing -Z (opposite direction)
        0.785, // seated pelvis Y for 750mm unfolded bench
        -0.05,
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
      // Phase 1: Walking in
      const walkProgress = t / walkDur;
      const eased = 1 - Math.pow(1 - walkProgress, 2);
      p.root.position.lerpVectors(startPos, seatPos, eased);

      // Face direction of travel while walking
      const dx = seatPos.x - startPos.x;
      const dz = seatPos.z - startPos.z;
      p.root.rotation.y = Math.atan2(dx, dz);

      this.applyWalkPose(p, t);
    } else if (t < walkDur + sitDur) {
      // Phase 2: Turning & sitting down
      const sitProgress = (t - walkDur) / sitDur;
      const easedSit = sitProgress * sitProgress * (3 - 2 * sitProgress);

      p.root.position.copy(seatPos);

      const walkYaw = Math.atan2(seatPos.x - startPos.x, seatPos.z - startPos.z);
      // Shortest angular interpolation
      let diff = targetYaw - walkYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      p.root.rotation.y = walkYaw + diff * easedSit;

      p.pelvis.position.y = THREE.MathUtils.lerp(0.88, seatedPelvisY, easedSit);
      this.applySeatedPose(p, easedSit, leanAngle);
    } else {
      // Phase 3: Seated activity
      p.root.position.copy(seatPos);
      p.root.rotation.y = targetYaw;
      p.pelvis.position.y = seatedPelvisY;
      this.applySeatedPose(p, 1.0, leanAngle);

      const actT = t - (walkDur + sitDur);
      const breath = Math.sin(actT * 2.0) * 0.015;
      p.torso.rotation.x += breath;

      if (activity === 'idle') {
        p.head.rotation.y = Math.sin(actT * 0.7) * 0.14;
        p.head.rotation.x = Math.sin(actT * 1.1) * 0.05;
      } else if (activity === 'eating') {
        // Right hand brings food from plate up toward mouth smoothly
        const eatCycle = (Math.sin(actT * 2.4) + 1) * 0.5; // 0..1
        p.rightShoulder.rotation.x = THREE.MathUtils.lerp(-0.85, -1.15, eatCycle);
        p.rightShoulder.rotation.z = -0.15;
        p.rightElbow.rotation.x = THREE.MathUtils.lerp(-0.65, -1.75, eatCycle);

        // Left hand rests near plate/cup on table
        p.leftShoulder.rotation.x = -0.78;
        p.leftShoulder.rotation.z = 0.12;
        p.leftElbow.rotation.x = -0.75;

        p.head.rotation.x = THREE.MathUtils.lerp(0.28, 0.12, eatCycle);
      } else if (activity === 'laptop') {
        // Both hands typing on laptop keyboard
        const typeL = Math.sin(actT * 12.0) * 0.08;
        const typeR = Math.cos(actT * 13.5) * 0.08;

        p.leftShoulder.rotation.x = -0.78;
        p.leftShoulder.rotation.z = 0.10;
        p.leftElbow.rotation.x = -0.82 + typeL;

        p.rightShoulder.rotation.x = -0.78;
        p.rightShoulder.rotation.z = -0.10;
        p.rightElbow.rotation.x = -0.82 + typeR;

        // Head focused on screen with subtle scan
        p.head.rotation.x = 0.25 + Math.sin(actT * 1.2) * 0.03;
        p.head.rotation.y = Math.sin(actT * 0.9) * 0.06;
      }
    }
  }
}
