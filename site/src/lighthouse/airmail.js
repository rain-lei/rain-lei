import * as T from 'three';
import { PI, TAU, sin, cos, mat, group, box, ring, lathe, ball, rod, tube, plate, extrude, star, batch, palette as p } from './shapes.js';

const vermilion = mat(0xe93c2a, .43, .10);
const cherry = mat(0x9f2723, .37, .14);
const linen = mat(0xffedc4, .56, .02);
const lacquer = mat(0x1c4774, .32, .23);
const bronze = mat(0xffbd53, .32, .55);
const rubber = mat(0x192644, .72);
const chrome = mat(0x93a8bc, .37, .52);

// The long axis points towards the propeller. A single turned profile makes the
// fuselage taper all the way to the tail without a seam between cylinders.
function turn(parent, profile, finish) {
  const part = lathe(parent, profile, finish, 0, 0, 0, 40);
  part.rotation.z = -PI / 2;
  return part;
}

function wings(frame) {
  for (const upper of [false, true]) {
    const deck = group(frame, upper ? 'Upper wing' : 'Lower wing', upper ? .54 : .37, upper ? .98 : -.33);
    const span = upper ? 5.88 : 5.38;
    const chord = upper ? 1.27 : 1.11;
    const wing = plate(deck, chord, span, .126, .36, .061, vermilion);
    wing.rotation.x = -PI / 2;
    for (const side of [-1, 1]) {
      const end = side * (span / 2 - .55);
      for (const [offset, size] of [[0, .21], [-.23, .065]]) {
        box(deck, chord + .008, .134, size, linen, 0, 0, end + offset * side, .047);
      }
      // Aileron hinges and brass navigation lights.
      box(deck, .018, .13, 1.03, cherry, -.39, 0, 1.54 * side);
      ball(deck, .08, .005, side * (span / 2 - .006), .075, .049, .054, p.pearl);
    }
  }
  for (const side of [-1, 1]) {
    for (const x of [-.35, .35]) {
      rod(frame, [.37 + x, -.29, side * 1.8], [.54 + x, .94, side * 1.95], .036, lacquer);
      rod(frame, [.34 + x, .3, side * .32], [.54 + x, .95, side * .65], .03, bronze);
      rod(frame, [.37 + x, -.29, side * 1.8], [.54 - x, .94, side * 1.95], .009, chrome);
    }
  }
}

function tail(frame) {
  const fin = new T.Shape();
  fin.moveTo(-2.4, 0);
  fin.bezierCurveTo(-2.51, .66, -2.48, 1.07, -2.12, 1.05);
  fin.bezierCurveTo(-1.68, 1.04, -1.63, .42, -1.26, .05);
  fin.closePath();
  extrude(frame, fin, .08, .037, vermilion);
  const stabiliser = ball(frame, -2.03, .057, 0, .52, .067, 1.09, vermilion, 28);
  stabiliser.rotation.z = .025;
  for (const side of [-1, 1]) {
    star(frame, -2.08, .62, side * .083, .212, linen, 5, .52, .055);
    rod(frame, [-2.12, .075, side * .72], [-2.18, .52, 0], .018, bronze);
  }
  rod(frame, [-2.15, -.05, 0], [-2.29, -.24, 0], .028, lacquer);
  ring(frame, -2.29, -.253, 0, .088, .04, rubber, false, 22);
}

function undercarriage(frame) {
  rod(frame, [.7, -.94, -.71], [.7, -.94, .71], .044, chrome);
  for (const side of [-1, 1]) {
    for (const x of [.05, 1.04]) {
      rod(frame, [x, -.36, .3 * side], [.7, -.94, side * .63], .047, lacquer);
    }
    ring(frame, .7, -.94, side * .71, .209, .086, rubber, false, 32, 10);
    for (const [r, z, finish] of [[.188, .716, bronze], [.144, .75, vermilion], [.069, .784, p.edge]]) {
      ball(frame, .7, -.94, z * side, r, .054, r, finish, 20).rotation.x = PI / 2;
    }
  }
}

function cockpit(frame) {
  ball(frame, -.36, .402, 0, .465, .1, .32, p.wood, 26);
  ball(frame, -.36, .427, 0, .405, .093, .272, p.night, 26);
  ball(frame, -.681, .507, 0, .104, .186, .222, cherry, 18).rotation.z = .26;
  const glass = mat(0x75cdec, .19, .24);
  ball(frame, -.03, .511, 0, .129, .222, .277, glass, 22).rotation.z = .36;
  const rim = Array.from({length:15}, (_,i) => {
    const a = i * PI / 14;
    return [-.075 - sin(a) * .065, .507 + sin(a) * .222, .277 * cos(a)];
  });
  tube(frame, rim, .016, bronze);
  // A tiny enamel envelope, on both sides of the airframe.
  for (const side of [-1, 1]) {
    const badge = group(frame, 'Air mail', -.56, .015, side * .406);
    badge.rotation.y = (side === 1 ? 0 : PI) - side * .166;
    plate(badge, .548, .347, .032, .045, .012, lacquer);
    plate(badge, .48, .28, .017, .025, .008, p.cream, 0, 0, .024);
    for (const corner of [-1, 1]) {
      rod(badge, [0, -.046, .04], [corner * .23, .126, .04], .013, vermilion);
    }
  }
}

export function makePlane() {
  const plane = new T.Group();
  const frame = group(plane, 'Dalian air mail');
  turn(frame, [[0,-2.46],[.087,-2.42],[.136,-2.12],[.245,-1.41],[.401,-.57],[.485,.02],
    [.531,.62],[.522,1.28],[0,1.29]], linen);
  turn(frame, [[.513,1.01],[.544,1.02],[.543,1.105],[.501,1.11]], lacquer);
  turn(frame, [[.514,1.17],[.55,1.19],[.549,1.24],[.514,1.25]], bronze);
  turn(frame, [[.508,1.25],[.55,1.26],[.584,1.31],[.584,1.57],[.558,1.65],
    [.458,1.71],[.413,1.704],[.401,1.58],[0,1.58]], vermilion);
  turn(frame, [[0,1.59],[.413,1.59],[.41,1.62],[0,1.62]], rubber);
  for (let i = 0; i < 9; i++) {
    const a = i * TAU / 9;
    rod(frame, [1.646, .19 * sin(a), .19 * cos(a)], [1.646, .385 * sin(a), .385 * cos(a)], .046, chrome);
  }
  turn(frame, [[.17,1.6],[.17,1.76],[.132,1.82],[0,1.82]], bronze);
  tail(frame);
  wings(frame);
  undercarriage(frame);
  cockpit(frame);
  const propeller = group(plane, 'Two-blade propeller', 1.805);
  for (const side of [-1, 1]) {
    const blade = group(propeller, 'Blade');
    blade.rotation.x = side > 0 ? 0 : PI;
    ball(blade, 0, .578, 0, .063, .54, .114, lacquer, 18).rotation.y = .42;
    ball(blade, 0, 1.014, 0, .047, .119, .078, p.edge, 16).rotation.y = .42;
  }
  ball(propeller, .086, 0, 0, .235, .182, .182, p.gold, 24);
  batch(frame);
  batch(propeller);
  return { plane, propeller };
}

export function fly(button) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha:true, antialias:true, powerPreference:'low-power' });
  if (!context) return;
  const renderer = new T.WebGLRenderer({ canvas, context, alpha:true, antialias:true });
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-3.65, 3.65, 3.65, -3.65, .1, 40);
  camera.position.set(6.05, 4.9, 10);
  camera.lookAt(0, 0, 0);
  camera.rotateZ(-.196);
  const { plane, propeller } = makePlane();
  const sky = new T.HemisphereLight(0xfffbf6, 0xb0c3ec, 1.75);
  const sunlight = new T.DirectionalLight(0xffedd6, 2.6);
  sunlight.position.set(3, 6, 5);
  const rim = new T.DirectionalLight(0xffdbac, 2.6);
  rim.position.set(-6, 4, -3);
  scene.add(sky, sunlight, rim, plane);

  let visible = true, lost = false, frame = 0, last = 0, elapsed = 0, roll = 1;
  let aimX = 0, aimY = 0, x = 0, y = 0;
  const moving = () => document.documentElement.dataset.motion === 'on';
  const active = () => visible && !document.hidden && !lost;
  const render = () => {
    const phase = roll * PI;
    plane.rotation.set(-.11 + x * .17 + TAU * (.5 - .5 * cos(phase)), -.03 + x * .21,
      .235 + y * .16 + .034 * sin(elapsed * 1.6) + .12 * sin(2 * phase), 'ZYX');
    plane.position.y = -.19 + .075 * sin(elapsed * 1.6) + .18 * sin(phase);
    plane.scale.setScalar(1 - .22 * sin(phase) ** 2);
    propeller.rotation.x = .49 + elapsed * 8;
    renderer.render(scene, camera);
  };
  function tick(time) {
    if (!active() || !moving()) { frame = 0; return; }
    frame = requestAnimationFrame(tick);
    if (time - last < 32) return;
    const delta = Math.min(.065, (time - last) / 1000);
    last = time;
    elapsed += delta;
    roll = Math.min(1, roll + delta / 1.42);
    x += (aimX - x) * .095;
    y += (aimY - y) * .095;
    render();
  }
  function sync() {
    cancelAnimationFrame(frame);
    const interactive = moving() && !lost;
    const label = interactive ? '让双翼邮机翻个跟头' : '双翼邮机';
    button.disabled = !interactive;
    button.setAttribute('aria-label', label);
    button.title = interactive ? label : '';
    button.classList.toggle('live', !lost);
    if (!interactive) {
      elapsed = x = y = aimX = aimY = 0;
      roll = 1;
    }
    if (!active()) return;
    render();
    if (interactive) frame = requestAnimationFrame(tick);
  }
  function size() {
    // A full wingspan of vertical clearance is needed at 90° of bank.
    renderer.setSize(button.clientWidth, button.clientWidth, false);
    sync();
  }
  canvas.setAttribute('aria-hidden', 'true');
  button.append(canvas);
  size();
  new ResizeObserver(size).observe(button);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(button);
  button.addEventListener('pointermove', event => {
    if (!moving() || event.pointerType !== 'mouse') return;
    const b = button.getBoundingClientRect();
    aimX = (event.clientX - b.left) / b.width * 2 - 1;
    aimY = 1 - (event.clientY - b.top) / b.height * 2;
  });
  button.addEventListener('pointerleave', () => { aimX = aimY = 0; });
  button.addEventListener('click', () => { if (roll === 1) roll = 0; });
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('rain:appearance', sync);
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); lost = true; sync(); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; size(); });
}
