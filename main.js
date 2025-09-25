// main.js — ES module
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.154.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.154.0/examples/jsm/controls/OrbitControls.js';

const canvas = document.getElementById('glcanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0f14);

// camera
const camera = new THREE.PerspectiveCamera(50, window.innerWidth/window.innerHeight, 0.1, 100);
camera.position.set(2.5, 1.5, 3.5);

// lights
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.7);
hemi.position.set(0, 3, 0);
scene.add(hemi);

const dir = new THREE.DirectionalLight(0xffffff, 0.8);
dir.position.set(5, 10, 7.5);
scene.add(dir);

// create a textured cube using a generated canvas texture
function makeCanvasTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');

  // background
  const g = ctx.createLinearGradient(0,0,size,size);
  g.addColorStop(0, '#1f8fd6');
  g.addColorStop(1, '#7b42f6');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,size,size);

  // grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 4;
  for (let i=0;i<8;i++){
    const p = (i+1) * (size/9);
    ctx.beginPath(); ctx.moveTo(p, 30); ctx.lineTo(p, size-30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(30, p); ctx.lineTo(size-30, p); ctx.stroke();
  }
  // text
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.font = '48px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Three.js WebGL', size/2, size/2 + 16);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

const geometry = new THREE.BoxGeometry(1.4, 1.4, 1.4);
const material = new THREE.MeshStandardMaterial({ map: makeCanvasTexture(), metalness: 0.2, roughness: 0.35 });
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

// ground
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(10,10),
  new THREE.MeshStandardMaterial({ color: 0x081018, roughness: 1, metalness: 0 })
);
ground.rotation.x = -Math.PI/2;
ground.position.y = -0.9;
scene.add(ground);

// controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 1.5;
controls.maxDistance = 12;

// handle resize
function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w,h);
  camera.aspect = w/h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', onResize, { passive: true });

// simple animation loop
let rotate = true;
function animate(t) {
  requestAnimationFrame(animate);
  const time = t * 0.001;
  if (rotate) {
    cube.rotation.x = 0.25 * Math.sin(time * 0.8);
    cube.rotation.y += 0.01;
  }
  controls.update();
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);

// keyboard: toggle rotation with space
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') rotate = !rotate;
});

// helpful: export a screenshot (press 's')
window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 's') {
    try {
      const data = renderer.domElement.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = data;
      a.download = 'screenshot.png';
      a.click();
    } catch(err) { console.warn('Screenshot failed', err); }
  }
});
