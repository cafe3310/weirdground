import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.158.0/examples/jsm/controls/OrbitControls.js";

THREE.ColorManagement.enabled = true;

const canvas = document.getElementById("volcano-canvas");

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x05070f, 1);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070f);
scene.fog = new THREE.Fog(0x0d0b1c, 40, 220);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);
camera.position.set(-32, 18, 42);
scene.add(camera);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI / 2.15;
controls.minDistance = 18;
controls.maxDistance = 140;

const hemisphereLight = new THREE.HemisphereLight(0xff9c6d, 0x13121f, 1.25);
scene.add(hemisphereLight);

const sunLight = new THREE.DirectionalLight(0xfff1de, 1.6);
sunLight.position.set(-24, 42, 22);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 120;
sunLight.shadow.camera.left = -50;
sunLight.shadow.camera.right = 50;
sunLight.shadow.camera.top = 50;
sunLight.shadow.camera.bottom = -30;
scene.add(sunLight);

const moonLight = new THREE.DirectionalLight(0x6f8bff, 0.35);
moonLight.position.set(28, 28, -32);
scene.add(moonLight);

const volcanoGroup = new THREE.Group();
scene.add(volcanoGroup);

const volcanoHeight = 18;
const craterHeight = 3.4;
const craterRadius = 2.7;
const craterMouthY = volcanoHeight - craterHeight * 0.55;

const volcanoBodyGeometry = new THREE.CylinderGeometry(3.4, 17.5, volcanoHeight, 80, 1, true);
const volcanoBodyMaterial = new THREE.MeshStandardMaterial({
  color: 0x442922,
  roughness: 0.95,
  metalness: 0.04,
});
const volcanoBody = new THREE.Mesh(volcanoBodyGeometry, volcanoBodyMaterial);
volcanoBody.position.y = volcanoHeight / 2;
volcanoBody.castShadow = true;
volcanoBody.receiveShadow = true;
volcanoGroup.add(volcanoBody);

const volcanoBaseGeometry = new THREE.CylinderGeometry(17.5, 20, 2.4, 32);
const volcanoBaseMaterial = new THREE.MeshStandardMaterial({
  color: 0x2a1a16,
  roughness: 0.92,
  metalness: 0.05,
});
const volcanoBase = new THREE.Mesh(volcanoBaseGeometry, volcanoBaseMaterial);
volcanoBase.position.y = 1.2;
volcanoBase.castShadow = true;
volcanoBase.receiveShadow = true;
volcanoGroup.add(volcanoBase);

const craterWallGeometry = new THREE.CylinderGeometry(craterRadius + 0.6, craterRadius + 2.2, craterHeight, 48, 1, true);
const craterWallMaterial = new THREE.MeshStandardMaterial({
  color: 0x3d231d,
  roughness: 0.9,
  metalness: 0.03,
  side: THREE.DoubleSide,
});
const craterWall = new THREE.Mesh(craterWallGeometry, craterWallMaterial);
craterWall.position.y = volcanoHeight - craterHeight / 2;
craterWall.castShadow = true;
craterWall.receiveShadow = true;
volcanoGroup.add(craterWall);

const craterLipGeometry = new THREE.TorusGeometry(craterRadius + 0.6, 0.6, 16, 64);
const craterLipMaterial = new THREE.MeshStandardMaterial({
  color: 0x4b2e27,
  roughness: 0.85,
  metalness: 0.05,
});
const craterLip = new THREE.Mesh(craterLipGeometry, craterLipMaterial);
craterLip.rotation.x = Math.PI / 2;
craterLip.position.y = craterWall.position.y + craterHeight / 2 - 0.25;
craterLip.castShadow = true;
volcanoGroup.add(craterLip);

const lavaPoolMaterial = new THREE.MeshStandardMaterial({
  color: 0xff4f1d,
  emissive: 0xff2d00,
  emissiveIntensity: 1.75,
  roughness: 0.45,
  metalness: 0.1,
  transparent: true,
  opacity: 0.85,
});
const lavaPoolGeometry = new THREE.CircleGeometry(craterRadius - 0.4, 48);
const lavaPool = new THREE.Mesh(lavaPoolGeometry, lavaPoolMaterial);
lavaPool.rotation.x = -Math.PI / 2;
lavaPool.position.y = craterWall.position.y - craterHeight / 2 + 0.6;
volcanoGroup.add(lavaPool);

const lavaLight = new THREE.PointLight(0xff5a26, 1.85, 90, 2.2);
lavaLight.position.set(0, lavaPool.position.y + 0.8, 0);
lavaLight.castShadow = false;
volcanoGroup.add(lavaLight);

const groundGeometry = new THREE.CircleGeometry(160, 90);
const groundMaterial = new THREE.MeshStandardMaterial({
  color: 0x16121a,
  roughness: 0.95,
  metalness: 0.02,
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = 0;
ground.receiveShadow = true;
scene.add(ground);

function scatterRocks(count) {
  const rockGeometry = new THREE.ConeGeometry(1.2, 1.8, 6);
  const rockMaterial = new THREE.MeshStandardMaterial({
    color: 0x2c201c,
    roughness: 0.95,
    metalness: 0.05,
  });

  for (let i = 0; i < count; i += 1) {
    const rock = new THREE.Mesh(rockGeometry, rockMaterial);
    const radius = 18 + Math.random() * 35;
    const angle = Math.random() * Math.PI * 2;
    rock.position.set(Math.cos(angle) * radius, 0.9 + Math.random() * 0.6, Math.sin(angle) * radius);
    rock.rotation.y = Math.random() * Math.PI * 2;
    const scale = 0.6 + Math.random() * 1.2;
    rock.scale.set(scale, 0.7 + Math.random() * 1.4, scale);
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
  }
}

scatterRocks(28);

function createCircleTexture(innerColor, outerColor) {
  const size = 128;
  const canvasTexture = document.createElement("canvas");
  canvasTexture.width = size;
  canvasTexture.height = size;
  const context = canvasTexture.getContext("2d");
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, innerColor);
  gradient.addColorStop(1, outerColor);
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvasTexture);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

const eruptionTexture = createCircleTexture("rgba(255, 186, 60, 1)", "rgba(255, 70, 16, 0)");
const ashTexture = createCircleTexture("rgba(204, 204, 204, 0.65)", "rgba(40, 40, 40, 0)");
const lavaTexture = createCircleTexture("rgba(255, 125, 35, 1)", "rgba(255, 30, 0, 0)");

class ParticleSystem {
  constructor(options) {
    const {
      count,
      size,
      color,
      opacity = 1,
      blending = THREE.AdditiveBlending,
      depthWrite = false,
      transparent = true,
      sizeAttenuation = true,
      map = null,
      alphaTest = 0.03,
      acceleration = new THREE.Vector3(0, 0, 0),
      drag = 1,
      resetFn,
      afterUpdate = null,
    } = options;

    this.count = count;
    this.acceleration = acceleration.clone();
    this.drag = drag;
    this.resetFn = resetFn;
    this.afterUpdate = afterUpdate;

    this.geometry = new THREE.BufferGeometry();
    this.positions = new Float32Array(count * 3);
    this.geometry.setAttribute("position", new THREE.BufferAttribute(this.positions, 3));

    this.material = new THREE.PointsMaterial({
      color,
      size,
      opacity,
      transparent,
      depthWrite,
      blending,
      sizeAttenuation,
      map,
      alphaTest,
    });

    if (map) {
      this.material.map = map;
      this.material.map.needsUpdate = true;
    }

    this.points = new THREE.Points(this.geometry, this.material);
    this.velocities = Array.from({ length: count }, () => new THREE.Vector3());
    this.lifetimes = new Float32Array(count);
    this.maxLifetimes = new Float32Array(count);
    this.tmpPosition = new THREE.Vector3();
    this.tmpVelocity = new THREE.Vector3();

    for (let i = 0; i < count; i += 1) {
      this.resetParticle(i, true);
    }
  }

  resetParticle(index, initial = false) {
    const config = this.resetFn(index, initial, this.tmpPosition, this.tmpVelocity) || {};
    const idx = index * 3;
    const position = config.position || this.tmpPosition;
    const velocity = config.velocity || this.tmpVelocity;

    this.positions[idx] = position.x;
    this.positions[idx + 1] = position.y;
    this.positions[idx + 2] = position.z;
    this.velocities[index].copy(velocity);

    this.lifetimes[index] = 0;
    this.maxLifetimes[index] = config.maxLife ?? 3;
  }

  update(delta) {
    const dragFactor = this.drag < 1 ? Math.pow(this.drag, delta * 60) : 1;

    for (let i = 0; i < this.count; i += 1) {
      const idx = i * 3;
      const velocity = this.velocities[i];

      velocity.addScaledVector(this.acceleration, delta);
      if (dragFactor !== 1) {
        velocity.multiplyScalar(dragFactor);
      }

      this.positions[idx] += velocity.x * delta;
      this.positions[idx + 1] += velocity.y * delta;
      this.positions[idx + 2] += velocity.z * delta;

      if (this.afterUpdate) {
        this.afterUpdate(i, delta, this);
      }

      this.lifetimes[i] += delta;
      if (this.lifetimes[i] > this.maxLifetimes[i]) {
        this.resetParticle(i);
      }
    }

    this.geometry.attributes.position.needsUpdate = true;
  }
}

const eruptionParticles = new ParticleSystem({
  count: 650,
  size: 1.2,
  color: 0xff8a3c,
  opacity: 0.92,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  map: eruptionTexture,
  acceleration: new THREE.Vector3(0, -12, 0),
  drag: 0.94,
  resetFn: (index, initial, position, velocity) => {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.random() * craterRadius * 0.45;
    const yOffset = Math.random() * 0.5;

    position.set(
      Math.cos(angle) * radius,
      craterMouthY + 0.4 + yOffset,
      Math.sin(angle) * radius,
    );

    const speed = 16 + Math.random() * 9;
    velocity.set(
      Math.cos(angle) * (1.2 + Math.random() * 0.8) + (Math.random() - 0.5) * 1.0,
      speed,
      Math.sin(angle) * (1.2 + Math.random() * 0.8) + (Math.random() - 0.5) * 1.0,
    );

    return {
      maxLife: 2.2 + Math.random() * 0.7,
      position,
      velocity,
    };
  },
  afterUpdate: (index, delta, system) => {
    const idx = index * 3;
    const y = system.positions[idx + 1];
    if (y < lavaPool.position.y) {
      system.resetParticle(index);
    }
  },
});
volcanoGroup.add(eruptionParticles.points);

const ashParticles = new ParticleSystem({
  count: 420,
  size: 6,
  color: 0xe0e0e0,
  opacity: 0.65,
  blending: THREE.NormalBlending,
  depthWrite: false,
  map: ashTexture,
  alphaTest: 0.02,
  acceleration: new THREE.Vector3(0, 0.35, 0),
  drag: 0.985,
  resetFn: (index, initial, position, velocity) => {
    const angle = Math.random() * Math.PI * 2;
    const radius = craterRadius * 0.6 + Math.random() * craterRadius * 0.4;
    position.set(
      Math.cos(angle) * radius * 0.8,
      craterMouthY + Math.random() * 0.6,
      Math.sin(angle) * radius * 0.8,
    );

    velocity.set(
      (Math.random() - 0.5) * 1.6,
      1.4 + Math.random() * 1.4,
      (Math.random() - 0.5) * 1.6,
    );

    return {
      maxLife: 10 + Math.random() * 6,
      position,
      velocity,
    };
  },
  afterUpdate: (index, delta, system) => {
    const idx = index * 3;
    const x = system.positions[idx];
    const z = system.positions[idx + 2];
    const y = system.positions[idx + 1];
    const velocity = system.velocities[index];

    const swirlStrength = 0.35;
    velocity.x += (-z * swirlStrength) * delta * 0.18;
    velocity.z += (x * swirlStrength) * delta * 0.18;

    if (y > craterMouthY + 55) {
      system.resetParticle(index);
    }
  },
});
scene.add(ashParticles.points);

const lavaFlowParticles = new ParticleSystem({
  count: 380,
  size: 0.9,
  color: 0xff6a2d,
  opacity: 0.85,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  map: lavaTexture,
  acceleration: new THREE.Vector3(0, -7.5, 0),
  drag: 0.9,
  resetFn: (index, initial, position, velocity) => {
    const angle = Math.random() * Math.PI * 2;
    const radius = craterRadius + 0.2 + Math.random() * 0.6;

    position.set(
      Math.cos(angle) * radius,
      craterMouthY - 0.2,
      Math.sin(angle) * radius,
    );

    const speed = 4 + Math.random() * 2.2;
    const downVector = new THREE.Vector3(
      Math.cos(angle) * 0.9 + (Math.random() - 0.5) * 0.5,
      -1,
      Math.sin(angle) * 0.9 + (Math.random() - 0.5) * 0.5,
    ).normalize();

    velocity.copy(downVector.multiplyScalar(speed));
    velocity.y -= 1.4 + Math.random() * 1.2;

    return {
      maxLife: 5 + Math.random() * 3,
      position,
      velocity,
    };
  },
  afterUpdate: (index, delta, system) => {
    const idx = index * 3;
    const y = system.positions[idx + 1];
    if (y <= 0.2) {
      system.resetParticle(index);
    }
  },
});
scene.add(lavaFlowParticles.points);

const clock = new THREE.Clock();

function animate() {
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  eruptionParticles.update(delta);
  ashParticles.update(delta);
  lavaFlowParticles.update(delta);

  lavaPoolMaterial.emissiveIntensity = 1.5 + Math.sin(elapsed * 4.0) * 0.35;
  lavaPoolMaterial.opacity = 0.75 + Math.sin(elapsed * 3.1) * 0.08;
  lavaLight.intensity = 1.6 + Math.sin(elapsed * 3.5) * 0.3;

  controls.update();
  renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);

function onWindowResize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

window.addEventListener("resize", onWindowResize);
