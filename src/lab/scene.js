import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const material = (color, roughness = 0.62, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });

export class BiologyLabScene {
  constructor(container, experiment, onSelect, onError) {
    this.container = container;
    this.experiment = experiment;
    this.onSelect = onSelect;
    this.onError = onError;
    this.interactive = [];
    this.draggable = [];
    this.clock = new THREE.Clock();
    this.pointer = new THREE.Vector2();
    this.raycaster = new THREE.Raycaster();
    this.dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.dragPoint = new THREE.Vector3();
    this.dragOffset = new THREE.Vector3();
    this.dragTarget = null;
    this.params = {};

    try {
      this.createRenderer();
      this.createRoom();
      this.createEquipment();
      this.createSpecimen();
      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.target.set(0, 1.15, 0);
      this.controls.enableDamping = true;
      this.controls.minDistance = 5.2;
      this.controls.maxDistance = 13;
      this.controls.maxPolarAngle = Math.PI * 0.48;
      this.bindEvents();
      this.animate();
    } catch (error) {
      this.onError?.(error);
    }
  }

  createRenderer() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#edf5f2');
    this.scene.fog = new THREE.Fog('#edf5f2', 17, 34);
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
    this.camera.position.set(7.5, 6.6, 9.5);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.domElement.setAttribute('aria-label', 'Interactive 3D biology laboratory. Drag to orbit and use the mouse wheel to zoom.');
    this.renderer.domElement.tabIndex = 0;
    this.container.appendChild(this.renderer.domElement);

    this.scene.add(new THREE.HemisphereLight('#f7fffd', '#98b3aa', 2.2));
    const key = new THREE.DirectionalLight('#fff8e9', 3.1);
    key.position.set(4, 9, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    this.scene.add(key);
    this.scene.add(new THREE.AmbientLight('#bdd8d1', 0.7));
    this.resize();
  }

  addMesh(parent, geometry, color, position, scale = [1, 1, 1], options = {}) {
    const mesh = new THREE.Mesh(geometry, material(color, options.roughness, options.material));
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    if (options.name) {
      mesh.userData.info = options.name;
      this.interactive.push(mesh);
      if (options.draggable) this.draggable.push(mesh);
    }
    return mesh;
  }

  createRoom() {
    const floor = this.addMesh(this.scene, new THREE.PlaneGeometry(40, 40), '#dbe9e4', [0, -0.02, 0]);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    const backWall = this.addMesh(this.scene, new THREE.PlaneGeometry(40, 14), '#eaf2ee', [0, 7, -7]);
    backWall.receiveShadow = true;
    const sideWall = this.addMesh(this.scene, new THREE.PlaneGeometry(24, 14), '#e3efea', [-10, 7, 0]);
    sideWall.rotation.y = Math.PI / 2;

    this.addMesh(this.scene, new THREE.BoxGeometry(0.1, 0.1, 18), '#bfd7ce', [0, 2.8, -6.94]);
    this.addMesh(this.scene, new THREE.BoxGeometry(0.08, 12, 0.08), '#d3e2dc', [-5.7, 2.7, -6.9]);
    this.addMesh(this.scene, new THREE.BoxGeometry(0.08, 12, 0.08), '#d3e2dc', [5.7, 2.7, -6.9]);
    const windowFrame = this.addMesh(this.scene, new THREE.BoxGeometry(2.4, 2.8, 0.16), '#b8d5cc', [-4.3, 4.65, -6.8]);
    windowFrame.castShadow = false;
    this.addMesh(this.scene, new THREE.BoxGeometry(2.14, 2.54, 0.06), '#c9e8ed', [-4.3, 4.65, -6.69], [1, 1, 1], { material: { metalness: 0.05, roughness: 0.2, transparent: true, opacity: 0.75 } });
    this.addMesh(this.scene, new THREE.BoxGeometry(2.3, 0.12, 0.25), '#b0c9c1', [-4.3, 3.18, -6.66]);
    this.addMesh(this.scene, new THREE.BoxGeometry(0.12, 2.6, 0.2), '#b0c9c1', [-4.3, 4.65, -6.64]);
    this.addMesh(this.scene, new THREE.BoxGeometry(2.15, 0.1, 0.2), '#b0c9c1', [-4.3, 4.65, -6.64]);
    this.addMesh(this.scene, new THREE.BoxGeometry(3.2, 0.18, 1.4), '#d1e4dc', [4, 3, -6.8]);
    for (let i = 0; i < 4; i += 1) {
      this.addMesh(this.scene, new THREE.BoxGeometry(3.1, 0.1, 0.1), '#c5d9d1', [4, 3.55 + i * 0.48, -6.4]);
    }

    const tabletop = this.addMesh(this.scene, new THREE.BoxGeometry(7.2, 0.34, 4.4), '#f5f2e7', [0, 1.35, 0], [1, 1, 1], { name: 'Laboratory workbench', draggable: false });
    tabletop.material.color.set('#e5dfcd');
    this.addMesh(this.scene, new THREE.BoxGeometry(6.7, 0.12, 4.0), '#c9d9cf', [0, 1.56, 0]);
    for (const x of [-3.1, 3.1]) {
      for (const z of [-1.7, 1.7]) {
        this.addMesh(this.scene, new THREE.BoxGeometry(0.22, 1.35, 0.22), '#9aaca3', [x, 0.68, z]);
      }
    }
    this.addMesh(this.scene, new THREE.BoxGeometry(1.25, 0.7, 0.95), '#f3f5ef', [-2.5, 2.03, -1.12], [1, 1, 1], { name: 'Storage box', draggable: true });
  }

  createMicroscope(position = [-2.4, 1.66, 0.25]) {
    const group = new THREE.Group();
    group.position.set(...position);
    this.scene.add(group);
    this.addMesh(group, new THREE.CylinderGeometry(0.48, 0.55, 0.13, 24), '#485d5c', [0, 0, 0], [1, 1, 0.9], { name: 'Microscope base', draggable: true });
    this.addMesh(group, new THREE.BoxGeometry(0.16, 1.1, 0.16), '#81918b', [0.18, 0.55, -0.1]);
    const arm = this.addMesh(group, new THREE.TorusGeometry(0.42, 0.075, 10, 24, Math.PI), '#6f827a', [-0.05, 0.9, -0.12]);
    arm.rotation.z = Math.PI / 2;
    this.addMesh(group, new THREE.CylinderGeometry(0.14, 0.18, 0.85, 16), '#8b9b93', [-0.08, 1.19, 0.04], [1, 1, 1], { name: 'Microscope eyepiece', draggable: true });
    this.addMesh(group, new THREE.CylinderGeometry(0.11, 0.12, 0.26, 16), '#384b4d', [-0.08, 0.71, 0.04], [1, 1, 1], { name: 'Objective lens' });
    this.addMesh(group, new THREE.BoxGeometry(0.88, 0.09, 0.62), '#b3c2b9', [0.02, 0.47, 0.25], [1, 1, 1], { name: 'Microscope stage', draggable: true });
    const slide = this.addMesh(group, new THREE.BoxGeometry(0.62, 0.03, 0.3), '#f8faf6', [0.02, 0.53, 0.25], [1, 1, 1], { name: 'Glass slide', draggable: true });
    slide.userData.role = 'microscope-slide';
    this.addMesh(group, new THREE.SphereGeometry(0.1, 16, 12), '#e7be68', [0.02, 0.18, 0.2]);
    return group;
  }

  createBeaker(position, color = '#b7dfe0', label = 'Beaker') {
    const group = new THREE.Group();
    group.position.set(...position);
    this.scene.add(group);
    const glass = new THREE.MeshStandardMaterial({ color: '#edfafa', transparent: true, opacity: 0.46, roughness: 0.13, metalness: 0.08 });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.31, 0.95, 24, 1, true), glass);
    wall.position.y = 0.48;
    group.add(wall);
    const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.055, 24), glass);
    bottom.position.y = 0.035;
    group.add(bottom);
    const liquid = this.addMesh(group, new THREE.CylinderGeometry(0.29, 0.29, 0.42, 20), color, [0, 0.25, 0], [1, 1, 1], { name: `${label} contents`, material: { transparent: true, opacity: 0.67, roughness: 0.2 } });
    liquid.userData.role = 'liquid';
    const rim = this.addMesh(group, new THREE.TorusGeometry(0.32, 0.025, 8, 28), '#d7eeee', [0, 0.95, 0], [1, 1, 1], { name: label });
    rim.rotation.x = Math.PI / 2;
    return group;
  }

  createEquipment() {
    this.createMicroscope();
    this.createBeaker([2.25, 1.66, -1.15], '#c4e7de', 'Plant-water beaker');
    this.createBeaker([3, 1.66, 0.35], '#d9e6d3', 'Specimen jar');
    const dish = this.addMesh(this.scene, new THREE.CylinderGeometry(0.58, 0.58, 0.09, 28), '#e5eee9', [-0.6, 1.68, -1.28], [1, 1, 1], { name: 'Petri dish', draggable: true });
    dish.material.transparent = true;
    dish.material.opacity = 0.78;
    for (let i = 0; i < 3; i += 1) {
      this.addMesh(this.scene, new THREE.CylinderGeometry(0.12, 0.11, 0.8, 12), '#8e7970', [-0.1 + i * 0.34, 1.99, -0.65], [1, 1, 1], { name: `Test tube ${i + 1}`, draggable: true });
    }
    this.addMesh(this.scene, new THREE.CylinderGeometry(0.045, 0.09, 0.55, 12), '#f3f6ef', [1.25, 1.86, -1.45], [1, 1, 1], { name: 'Dropper', draggable: true });
    this.addMesh(this.scene, new THREE.BoxGeometry(1.1, 0.06, 0.42), '#e7d8b8', [1.2, 1.68, 0.95], [1, 1, 1], { name: 'Glass slide', draggable: true });
    const leaf = this.addMesh(this.scene, new THREE.SphereGeometry(0.55, 18, 14), '#579971', [1.6, 1.85, 1.1], [1.3, 0.08, 0.38], { name: 'Plant sample', draggable: true });
    leaf.rotation.y = -0.35;
  }

  makeSpecimenMesh(geometry, color, position, scale, name) {
    const mesh = this.addMesh(this.specimen, geometry, color, position, scale, { name, draggable: false, material: { roughness: 0.48 } });
    mesh.userData.originX = position[0];
    return mesh;
  }

  createSpecimen() {
    this.specimen = new THREE.Group();
    this.specimen.position.set(0, 1.68, 0);
    this.scene.add(this.specimen);
    const kind = this.experiment.kind;
    const sphere = new THREE.SphereGeometry(0.5, 24, 18);
    const cylinder = new THREE.CylinderGeometry(0.2, 0.22, 0.9, 16);
    const part = (name, color, p, s = [0.42, 0.42, 0.42]) => this.makeSpecimenMesh(sphere, color, p, s, name);

    if (kind === 'cell' || kind === 'cheek' || kind === 'onion' || kind === 'tissues') {
      part(kind === 'cell' ? 'Cell wall' : 'Cell outline', '#70a97e', [0, 0.9, 0], [1.34, 0.78, 0.85]);
      part('Cell membrane', '#a8d59b', [0, 0.9, 0.06], [1.22, 0.67, 0.74]);
      part('Cytoplasm', '#d2e8a9', [0, 0.9, 0.11], [1.08, 0.55, 0.64]);
      part('Nucleus', '#8e76ae', [-0.36, 1.03, 0.29], [0.31, 0.31, 0.31]);
      if (kind === 'cell') {
        part('Central vacuole', '#92cbe0', [0.45, 0.82, -0.1], [0.57, 0.38, 0.4]);
        for (const [x, z] of [[-0.65, -0.2], [0.5, 0.25], [0.12, -0.4]]) part('Chloroplast', '#469a63', [x, 1.08, z], [0.2, 0.11, 0.16]);
      }
      if (kind === 'onion' || kind === 'cheek' || kind === 'tissues') {
        for (let i = -1; i <= 1; i += 1) {
          for (let j = -1; j <= 1; j += 1) {
            part(`${kind === 'onion' ? 'Onion cell' : kind === 'cheek' ? 'Cheek cell' : 'Plant tissue cell'}`, kind === 'cheek' ? '#e6b3bd' : '#bad99b', [i * 0.75, 0.82 + j * 0.4, 0.67], [0.33, 0.16, 0.04]);
          }
        }
      }
    } else if (kind === 'stomata') {
      part('Leaf surface', '#5a9c70', [0, 0.75, 0], [1.6, 0.12, 0.85]);
      part('Left guard cell', '#a6cf70', [-0.23, 1, 0], [0.22, 0.18, 0.52]);
      part('Right guard cell', '#a6cf70', [0.23, 1, 0], [0.22, 0.18, 0.52]);
      part('Stomatal pore', '#344e39', [0, 1.02, 0], [0.1, 0.05, 0.26]);
    } else if (kind === 'germination') {
      this.makeSpecimenMesh(new THREE.BoxGeometry(2.2, 0.42, 1.4), '#79543f', [0, 0.38, 0], [1, 1, 1], 'Soil');
      part('Seed', '#b98753', [0, 0.73, 0], [0.37, 0.24, 0.28]);
      this.root = this.makeSpecimenMesh(new THREE.CylinderGeometry(0.025, 0.06, 0.68, 10), '#e6dbb2', [0, 0.6, 0], [1, 1, 1], 'Root');
      this.shoot = this.makeSpecimenMesh(cylinder, '#5e9f58', [0, 1.15, 0], [0.12, 0.4, 0.12], 'Shoot');
      this.leafBud = part('First leaves', '#78b96e', [0, 1.55, 0], [0.27, 0.08, 0.17]);
    } else if (kind === 'photosynthesis' || kind === 'light-test' || kind === 'carbon') {
      const stem = this.makeSpecimenMesh(cylinder, '#55905a', [0, 0.95, 0], [0.12, 1, 0.12], 'Plant stem');
      stem.rotation.z = -0.1;
      for (const [x, y, z] of [[-0.38, 0.8, 0], [0.42, 1.05, 0], [-0.28, 1.42, 0]]) {
        const leaf = part('Leaf', '#4b9b63', [x, y, z], [0.46, 0.11, 0.22]);
        leaf.rotation.z = x < 0 ? 0.35 : -0.3;
      }
      part('Sunlight', '#f4c968', [1.13, 1.75, -0.2], [0.27, 0.27, 0.27]);
      this.bubbles = [];
      for (let i = 0; i < 7; i += 1) this.bubbles.push(part('Oxygen bubble', '#d0eff0', [0.95 + (i % 3) * 0.16, 0.5 + i * 0.23, 0.2], [0.08, 0.08, 0.08]));
      this.bubbles.forEach((bubble) => { bubble.material.transparent = true; bubble.material.opacity = 0.68; });
      if (kind !== 'photosynthesis') {
        this.makeSpecimenMesh(new THREE.BoxGeometry(0.3, 0.6, 0.8), '#e8e3d3', [-0.6, 1.35, -0.12], [1, 1, 1], 'Light-blocking cover');
        this.makeSpecimenMesh(new THREE.BoxGeometry(1.1, 0.05, 0.8), '#e5eedc', [0, 0.28, 0], [1, 1, 1], 'Leaf sample');
      }
    } else if (kind === 'osmosis') {
      this.createBeakerAtOrigin();
      this.potato = part('Potato strip', '#d8b983', [0.25, 0.75, 0], [0.23, 0.52, 0.17]);
    } else if (kind === 'respiration' || kind === 'reproduction') {
      this.makeSpecimenMesh(cylinder, '#d58c78', [0, 1.55, 0], [0.12, 0.75, 0.12], kind === 'respiration' ? 'Trachea' : 'Anatomical model');
      if (kind === 'respiration') {
        this.leftLung = part('Left lung', '#df918d', [-0.45, 0.93, 0], [0.4, 0.58, 0.33]);
        this.rightLung = part('Right lung', '#e3a09a', [0.45, 0.93, 0], [0.4, 0.58, 0.33]);
        this.diaphragm = this.makeSpecimenMesh(new THREE.TorusGeometry(0.58, 0.08, 10, 24), '#b87566', [0, 0.31, 0], [1, 0.35, 0.75], 'Diaphragm');
      } else {
        for (const [index, color] of [[0, '#ca8099'], [1, '#859dc7'], [2, '#c78f8b'], [3, '#d0a76e']]) part(`Organ ${index + 1}`, color, [-0.46 + index * 0.3, 0.88 + index * 0.12, 0], [0.24, 0.52, 0.2]);
      }
    } else if (kind === 'heart') {
      part('Heart muscle', '#bb6570', [0, 1, 0], [0.79, 0.86, 0.4]);
      const colors = ['#659ed0', '#6fa6d5', '#c95b5d', '#d66c63'];
      const names = ['Right atrium', 'Right ventricle', 'Left atrium', 'Left ventricle'];
      names.forEach((name, i) => part(name, colors[i], [i % 2 ? -0.28 : 0.28, i < 2 ? 1.35 : 0.72, 0.3], [0.3, 0.3, 0.19]));
      this.pulse = part('Blood flow', '#ef6975', [0, 1.7, 0.35], [0.12, 0.12, 0.12]);
    } else if (kind === 'flower') {
      this.makeSpecimenMesh(cylinder, '#477d47', [0, 0.75, 0], [0.1, 1.2, 0.1], 'Stem');
      for (let i = 0; i < 6; i += 1) {
        const angle = (i / 6) * Math.PI * 2;
        const petal = part('Petal', '#e789a9', [Math.cos(angle) * 0.43, 1.5, Math.sin(angle) * 0.43], [0.29, 0.13, 0.19]);
        petal.rotation.y = angle;
      }
      for (let i = 0; i < 5; i += 1) {
        const angle = (i / 5) * Math.PI * 2;
        part('Sepal', '#6ca15d', [Math.cos(angle) * 0.34, 1.31, Math.sin(angle) * 0.34], [0.23, 0.08, 0.13]);
        this.makeSpecimenMesh(cylinder, '#ddc04c', [Math.cos(angle) * 0.14, 1.68, Math.sin(angle) * 0.14], [0.035, 0.23, 0.035], 'Stamen');
      }
      part('Pistil', '#a76793', [0, 1.76, 0], [0.1, 0.3, 0.1]);
    } else if (kind === 'genetics') {
      this.makeSpecimenMesh(cylinder, '#598751', [-0.62, 0.8, 0], [0.08, 0.85, 0.08], 'Parent plant A');
      this.makeSpecimenMesh(cylinder, '#598751', [0.62, 0.8, 0], [0.08, 0.85, 0.08], 'Parent plant B');
      for (const x of [-0.8, 0.48]) {
        for (let i = 0; i < 3; i += 1) part('Pea pod', '#78a85d', [x + i * 0.16, 1.12 + (i % 2) * 0.16, 0], [0.13, 0.09, 0.09]);
      }
      part('Offspring pea', '#a8c86d', [0, 0.75, 0], [0.42, 0.32, 0.25]);
    } else if (kind === 'food-chain') {
      const entities = [['Producer · grass', '#68a866', -1.2], ['Primary consumer', '#d1ae73', 0], ['Secondary consumer', '#ca8067', 1.2]];
      entities.forEach(([name, color, x], index) => {
        if (index === 0) {
          for (let i = 0; i < 5; i += 1) {
            const blade = this.makeSpecimenMesh(new THREE.ConeGeometry(0.11, 0.65, 8), color, [x + (i - 2) * 0.13, 0.56, 0], [1, 1, 1], name);
            blade.rotation.z = (i - 2) * 0.18;
          }
        } else {
          part(name, color, [x, 0.8, 0], index === 1 ? [0.35, 0.3, 0.27] : [0.4, 0.35, 0.32]);
          part(`${name} head`, color, [x + 0.28, 1, 0], [0.19, 0.2, 0.2]);
        }
      });
      this.energyLinks = [];
      for (const x of [-0.62, 0.62]) {
        const link = this.makeSpecimenMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.58, 8), '#e2c36f', [x, 0.92, 0], [1, 1, 1], 'Energy flow');
        link.rotation.z = Math.PI / 2;
        link.visible = false;
        this.energyLinks.push(link);
      }
    } else if (kind === 'teeth') {
      this.makeSpecimenMesh(new THREE.TorusGeometry(0.6, 0.13, 10, 24, Math.PI), '#bc8c75', [0, 0.85, 0], [1.1, 0.75, 0.75], 'Jaw model');
      for (let i = 0; i < 7; i += 1) this.makeSpecimenMesh(new THREE.BoxGeometry(0.19, 0.35, 0.2), '#fff4dc', [-0.58 + i * 0.19, 0.94, 0.1], [1, 1, 1], i < 2 ? 'Incisor' : i < 4 ? 'Canine' : 'Molar');
    } else if (kind === 'starch' || kind === 'yeast') {
      this.createBeakerAtOrigin();
      if (kind === 'starch') {
        ['Potato', 'Bread', 'Rice'].forEach((name, i) => part(`${name} sample`, ['#cfb37e', '#d7a984', '#efe4c5'][i], [-0.6 + i * 0.6, 0.72, 0.28], [0.2, 0.16, 0.16]));
        part('Iodine drop', '#bd684a', [0.65, 1.56, 0.1], [0.09, 0.16, 0.09]);
      } else {
        this.makeSpecimenMesh(new THREE.CylinderGeometry(0.35, 0.4, 0.8, 20), '#bba58b', [0, 0.62, 0], [1, 1, 1], 'Yeast flask');
        this.balloon = part('Gas balloon', '#dfa5ac', [0, 1.48, 0], [0.32, 0.48, 0.3]);
      }
    } else if (kind === 'skeleton') {
      part('Skull', '#e6d5b3', [0, 1.65, 0], [0.32, 0.38, 0.27]);
      this.makeSpecimenMesh(cylinder, '#dfcfad', [0, 1.02, 0], [0.1, 0.8, 0.1], 'Spine');
      for (let i = 0; i < 4; i += 1) {
        const rib = this.makeSpecimenMesh(new THREE.TorusGeometry(0.4 + i * 0.05, 0.045, 8, 18, Math.PI), '#e4d6bb', [0, 1.35 - i * 0.17, 0], [1, 0.75, 0.6], 'Rib cage');
        rib.rotation.x = Math.PI / 2;
      }
      this.makeSpecimenMesh(cylinder, '#e3d4b8', [-0.57, 0.72, 0], [0.1, 0.7, 0.1], 'Femur');
      this.makeSpecimenMesh(cylinder, '#e3d4b8', [0.57, 0.72, 0], [0.1, 0.7, 0.1], 'Femur');
    } else if (kind === 'classification') {
      [['Plant', '#62a269', -0.8], ['Fungus', '#d7af80', 0], ['Microbe', '#86a4ca', 0.8]].forEach(([name, color, x]) => {
        part(name, color, [x, 0.84, 0], [0.32, 0.36, 0.29]);
        if (name === 'Plant') part('Leaf', '#74b879', [x + 0.25, 1.08, 0], [0.25, 0.09, 0.12]);
        if (name === 'Fungus') this.makeSpecimenMesh(new THREE.CylinderGeometry(0.35, 0.09, 0.2, 16), color, [x, 1.13, 0], [1, 1, 1], 'Fungus cap');
      });
    } else {
      for (let i = 0; i < 5; i += 1) part('Model structure', ['#77ae88', '#85b3c8', '#d2ae72'][i % 3], [-0.8 + i * 0.4, 0.85 + (i % 2) * 0.24, 0], [0.22, 0.31, 0.2]);
    }
  }

  createBeakerAtOrigin() {
    const glass = new THREE.MeshStandardMaterial({ color: '#ebfafa', transparent: true, opacity: 0.35, roughness: 0.16, side: THREE.DoubleSide });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.52, 1.12, 28, 1, true), glass);
    wall.position.set(0, 0.8, 0);
    wall.userData.info = 'Beaker';
    this.specimen.add(wall);
    this.interactive.push(wall);
    this.liquid = this.addMesh(this.specimen, new THREE.CylinderGeometry(0.5, 0.5, 0.52, 24), '#a5d8d0', [0, 0.55, 0], [1, 1, 1], { name: 'Water level', material: { transparent: true, opacity: 0.72 } });
    this.liquid.userData.role = 'liquid';
  }

  bindEvents() {
    this.onPointerDown = (event) => {
      this.updatePointer(event);
      const hit = this.raycast();
      if (hit && this.draggable.includes(hit.object)) {
        this.dragTarget = hit.object;
        this.controls.enabled = false;
        const worldPosition = hit.object.getWorldPosition(new THREE.Vector3());
        this.dragPlane.constant = -worldPosition.y;
        this.raycaster.ray.intersectPlane(this.dragPlane, this.dragPoint);
        this.dragOffset.copy(worldPosition).sub(this.dragPoint);
        this.renderer.domElement.setPointerCapture?.(event.pointerId);
      }
    };
    this.onPointerMove = (event) => {
      if (this.dragTarget) {
        this.updatePointer(event);
        if (this.raycaster.ray.intersectPlane(this.dragPlane, this.dragPoint)) {
          const worldPosition = this.dragPoint.clone().add(this.dragOffset);
          this.dragTarget.parent?.worldToLocal(worldPosition);
          this.dragTarget.position.x = worldPosition.x;
          this.dragTarget.position.z = worldPosition.z;
        }
        return;
      }
      this.updatePointer(event);
      const hit = this.raycast();
      this.renderer.domElement.style.cursor = hit ? (this.draggable.includes(hit.object) ? 'grab' : 'pointer') : 'grab';
    };
    this.onPointerUp = (event) => {
      if (this.dragTarget) this.onSelect?.(this.dragTarget.userData.info || 'Equipment moved');
      this.dragTarget = null;
      if (this.controls) this.controls.enabled = true;
      this.renderer.domElement.releasePointerCapture?.(event.pointerId);
    };
    this.onClick = (event) => {
      if (event.detail > 1 || this.dragTarget) return;
      this.updatePointer(event);
      const hit = this.raycast();
      if (hit) this.onSelect?.(hit.object.userData.info || 'Laboratory equipment');
    };
    this.onResize = () => this.resize();
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.addEventListener('pointermove', this.onPointerMove);
    this.renderer.domElement.addEventListener('pointerup', this.onPointerUp);
    this.renderer.domElement.addEventListener('click', this.onClick);
    window.addEventListener('resize', this.onResize);
  }

  updatePointer(event) {
    const bounds = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    this.pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
  }

  raycast() {
    const hits = this.raycaster.intersectObjects(this.interactive, false);
    return hits.find((hit) => hit.object.visible);
  }

  resize() {
    if (!this.renderer || !this.container) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  update(params) {
    this.params = params || {};
    const p = this.params;
    if (p.zoom !== undefined) {
      this.camera.zoom = 1 + (p.zoom - 1) * 0.45;
      this.camera.updateProjectionMatrix();
    }
    if (['onion', 'cheek', 'tissues'].includes(this.experiment.kind)) {
      this.interactive.forEach((mesh) => {
        if (mesh.userData.role === 'microscope-slide') mesh.visible = Boolean(p.slide);
      });
    }
    if (this.experiment.kind === 'stomata') {
      const open = Boolean(p.open);
      const left = this.interactive.find((mesh) => mesh.userData.info === 'Left guard cell');
      const right = this.interactive.find((mesh) => mesh.userData.info === 'Right guard cell');
      const pore = this.interactive.find((mesh) => mesh.userData.info === 'Stomatal pore');
      if (left) left.position.x = open ? -0.34 : -0.2;
      if (right) right.position.x = open ? 0.34 : 0.2;
      if (pore) pore.scale.x = open ? 1.9 : 0.7;
    }
    if (this.experiment.kind === 'germination') {
      const stage = Math.min(3, p.stage || 0);
      if (this.root) this.root.scale.y = Math.max(0.08, 0.24 + stage * 0.3);
      if (this.shoot) this.shoot.scale.y = Math.max(0.12, stage * 0.3);
      if (this.leafBud) this.leafBud.visible = stage >= 3;
    }
    if (['photosynthesis', 'light-test', 'carbon'].includes(this.experiment.kind)) {
      (this.bubbles || []).forEach((bubble, index) => {
        const active = (p.light ?? 65) > 10 && (p.water ?? 1) > 0 && (p.co2 ?? 1) > 0;
        bubble.visible = active && index < Math.round((p.light ?? 65) / 15);
        bubble.position.y = 0.5 + index * 0.23 + Math.sin(this.clock.elapsedTime * 1.4 + index) * 0.06;
      });
    }
    if (this.experiment.kind === 'osmosis') {
      const salt = p.salt ?? 0;
      if (this.liquid) this.liquid.scale.y = 0.5 + salt * 0.18;
      if (this.potato) this.potato.scale.x = 0.23 - salt * 0.07;
    }
    if (this.experiment.kind === 'respiration') {
      const breath = p.breathing ?? 50;
      const factor = p.inhale ? 1 + breath / 160 : 1 - breath / 230;
      if (this.leftLung) this.leftLung.scale.set(0.4 * factor, 0.58 * factor, 0.33 * factor);
      if (this.rightLung) this.rightLung.scale.set(0.4 * factor, 0.58 * factor, 0.33 * factor);
      if (this.diaphragm) this.diaphragm.position.y = p.inhale ? 0.22 : 0.42;
    }
    if (this.experiment.kind === 'heart' && this.pulse) {
      this.pulse.position.y = p.pulse ? 1.28 : 1.7;
    }
    if (this.experiment.kind === 'yeast' && this.balloon) {
      const growth = ((p.sugar || 0) * (p.warmth || 0)) / 10000;
      this.balloon.scale.set(0.32 + growth * 0.35, 0.48 + growth * 0.46, 0.3 + growth * 0.35);
    }
    if (this.experiment.kind === 'flower') {
      this.interactive.forEach((mesh) => {
        if (['Petal', 'Sepal', 'Stamen', 'Pistil'].includes(mesh.userData.info)) {
          const selected = p.selectedPart && mesh.userData.info.toLowerCase().includes(p.selectedPart);
          mesh.material.emissive.set(selected ? '#60452c' : '#000000');
          mesh.position.x = mesh.userData.originX + (selected ? 0.52 : 0);
        }
      });
    }
    if (this.experiment.kind === 'food-chain' && this.energyLinks) {
      this.energyLinks.forEach((link, index) => { link.visible = (p.chain?.length || 0) > index + 1; });
    }
    if (this.experiment.kind === 'starch' && p.iodine) {
      const drop = this.interactive.find((mesh) => mesh.userData.info === 'Iodine drop');
      if (drop) drop.material.color.set(p.sample === 'Apple' ? '#b9794b' : '#222d68');
    }
    if (this.experiment.kind === 'light-test' && p.tested) {
      const leaves = this.interactive.filter((mesh) => mesh.userData.info === 'Leaf');
      leaves.forEach((leaf) => leaf.material.color.set(p.light ? '#496b3d' : '#62804d'));
    }
  }

  animate = () => {
    this.frame = requestAnimationFrame(this.animate);
    if (this.experiment.kind === 'heart' && this.pulse) {
      const beat = 1 + Math.max(0, Math.sin(this.clock.elapsedTime * 4)) * 0.28;
      this.pulse.scale.setScalar((this.params.pulse ? 0.16 : 0.12) * beat);
    }
    this.controls?.update();
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    cancelAnimationFrame(this.frame);
    window.removeEventListener('resize', this.onResize);
    if (this.renderer?.domElement) {
      this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown);
      this.renderer.domElement.removeEventListener('pointermove', this.onPointerMove);
      this.renderer.domElement.removeEventListener('pointerup', this.onPointerUp);
      this.renderer.domElement.removeEventListener('click', this.onClick);
    }
    this.controls?.dispose();
    this.scene?.traverse((object) => {
      object.geometry?.dispose();
      if (Array.isArray(object.material)) object.material.forEach((item) => item.dispose());
      else object.material?.dispose();
    });
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }
}
