// scene.js: what the seal stage adds to the fathom engine. The engine moves the camera, the seals and the lights
// from media/seal/stage.json; this file lays the mat under them, keeps each seal's shadow and label with it, and
// rewrites entry 3 when the timeline says so. Everything here reads p through the manifest's mood, so it reverses.
const T = 0.3; // seal thickness, as in scripts/seal/build-seal.mjs
let mat, room, catcher, contact, three3 = null, steel3 = [], amber, ground;
const pivots = [];
const labels = [...document.querySelectorAll('[data-seal-label]')];
const beats = document.querySelector('[data-stage="seal"]');

export function loaded({ THREE, scene }, slot, o) {
  for (const g of [...o.children]) {
    if (/^seal-\d$/.test(g.name)) {
      const pivot = new THREE.Object3D();
      pivot.name = `${g.name}-pivot`;
      g.position.set(0, -T / 2, 0);
      pivot.add(g);
      scene.add(pivot);
      g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
      pivots[+g.name.slice(5) - 1] = pivot;
      if (g.name === 'seal-3') {
        // Entry 3 gets its own materials, so heating it to the accent leaves the others steel.
        g.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); steel3.push([m.material, m.material.color.clone()]); } });
        three3 = { face: g.getObjectByName('seal-3-face'), rewritten: g.getObjectByName('seal-3-face-rewritten') };
        three3.rewritten.visible = false;
      }
    } else if (g.name === 'contact') {
      contact = g;
      contact.renderOrder = 2;
    }
  }
}

export async function setup({ THREE, scene, renderer, manifest }) {
  const tl = new THREE.TextureLoader();
  const [a, b] = await Promise.all([tl.loadAsync(manifest.photo.mat), tl.loadAsync(manifest.photo.room)]);
  for (const t of [a, b]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); }
  const geo = new THREE.PlaneGeometry(...manifest.photo.size).rotateX(-Math.PI / 2);
  room = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: b, toneMapped: false }));
  room.position.set(4.4, -0.004, -1.2); // the room's warm pool sits behind the seal once it lifts
  room.scale.set(1.7, 1, 1.7);
  mat = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: a, toneMapped: false, transparent: true, depthWrite: false }));
  mat.position.y = -0.002;
  mat.renderOrder = 1;
  catcher = new THREE.Mesh(geo, new THREE.ShadowMaterial({ color: 0x1a0e04, opacity: 0.5, depthWrite: false }));
  catcher.receiveShadow = true;
  catcher.renderOrder = 2;
  scene.add(room, mat, catcher);
  amber = new THREE.Color('#f9ad26');
  ground = scene.background?.clone();
}

const up = [0, 0, 0];
export function frame({ THREE, scene, camera, mood }) {
  if (!mat) return;
  mat.material.opacity = mood.mat;
  mat.visible = mood.mat > 0.001;
  room.material.color.setScalar(mood.room);
  // The room photo fades to the ground colour at its edges, so the background dims with it and no plane edge shows.
  if (ground) scene.background.copy(ground).multiplyScalar(mood.room);
  if (mood.envx != null) scene.environmentRotation.x = mood.envx * Math.PI / 180;
  catcher.material.opacity = mood.shadow;
  catcher.visible = mood.shadow > 0.001;
  const s1 = pivots[0];
  if (contact && s1) {
    contact.position.set(s1.position.x, 0, s1.position.z);
    contact.material.opacity = mood.contact;
    contact.visible = mood.contact > 0.001;
  }
  // Entry 3 rewritten: its face now reads the new answer, and the steel takes the colour of the break.
  if (three3) {
    const t = mood.tamper;
    three3.face.visible = t < 0.5;
    three3.rewritten.visible = t >= 0.5;
    for (const [m, c] of steel3) m.color.copy(c).lerp(amber, t * 0.85);
  }
  // Labels sit under each seal, placed from the camera so they follow the seal on screen.
  const v = new THREE.Vector3(), camUp = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  up[0] = camUp.x; up[1] = camUp.y; up[2] = camUp.z;
  labels.forEach((el, i) => {
    const pv = pivots[i];
    if (!pv) { el.style.opacity = '0'; return; }
    v.copy(pv.position).addScaledVector(camUp, -1.18).project(camera);
    el.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%, 0)`;
    el.style.opacity = '';
  });
}

// Type and labels follow the same timeline before the scene is live, so a fast scroll never shows stale words.
export function dom(p, mood) {
  if (!beats) return;
  for (const k of ['hero', 'b1', 'b2', 'b3', 'labels']) beats.style.setProperty(`--${k}`, (mood[k] ?? 0).toFixed(3));
  beats.classList.toggle('is-broken', (mood.tamper ?? 0) >= 0.5);
}
