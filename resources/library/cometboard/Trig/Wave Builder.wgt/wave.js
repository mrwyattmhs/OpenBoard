/*
 * Wave Builder of CometBoard.
 *
 * A small unit circle on the left, the curve on the right, both at the same scale: the height
 * of the curve is the very length taken from the circle, carried across by a dashed line.
 *   sin θ  the vertical leg of the triangle, carried straight across
 *   cos θ  the horizontal leg, turned up onto the vertical axis first, so that the length the
 *          curve shows is seen to be the one on the circle
 *   tan θ  the terminal side carried out to the tangent line at x = 1, which is why the curve
 *          runs away at 90° and 270°
 *
 * The page remembers the angle and the switches, so a document opens as it was left.
 */
"use strict";

const $ = id => document.getElementById(id);
const svg = Trig.svg;

const CX = 100, CY = 160, R = 78;       // the circle
const LEFT = 204, RIGHT = 756;          // the curve
const TURNS = 720;                      // how far round the curve goes, in degrees
const STEP = (RIGHT - LEFT) / TURNS;    // drawing units per degree
const TALL = 1.45;                      // how far above the axis the frame reaches, in radii

// a value kept inside the frame, so that the tangent never draws outside the application
const held = value => Math.max(-TALL, Math.min(TALL, value));

const state = { theta: 0, which: "sin", degrees: true };

const radians = deg => deg * Math.PI / 180;
const valueAt = deg => ({ sin: Math.sin, cos: Math.cos, tan: Math.tan }[state.which])(radians(deg));

// --- what the page remembers -------------------------------------------------

function remember() {
  if (window.sankore) window.sankore.setPreference("state", JSON.stringify(state));
}

async function restore() {
  if (!window.sankore) return;
  try {
    const saved = JSON.parse(await window.sankore.async.preference("state", "null"));
    if (saved && Number.isFinite(saved.theta)) Object.assign(state, saved);
  } catch (error) {
    // the page has nothing saved yet
  }
}

// --- drawing helpers ---------------------------------------------------------

const place = (element, attributes) => {
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  return element;
};

const line = (x1, y1, x2, y2, klass) => place(svg("line"), { x1, y1, x2, y2, class: klass });

// a point of the circle
const onCircle = (deg, radius = R) => ({
  x: CX + Math.cos(radians(deg)) * radius,
  y: CY - Math.sin(radians(deg)) * radius,
});

// a point of the curve
const onCurve = (deg, value) => ({ x: LEFT + deg * STEP, y: CY - value * R });

// the name of an angle on the axis of the curve
function tickName(deg) {
  if (state.degrees) return `${deg}°`;
  const halves = deg / 90;                        // in quarter turns
  return ["0", "π/2", "π", "3π/2", "2π", "5π/2", "3π", "7π/2", "4π"][halves] || "";
}

// --- the drawing which does not change ---------------------------------------

function drawStage() {
  const board = $("board");
  board.textContent = "";

  const top = CY - TALL * R;
  const bottom = CY + TALL * R;
  board.append(place(svg("rect"), {
    x: LEFT - 10, y: top, width: RIGHT - LEFT + 20, height: bottom - top, rx: 8, class: "frame",
  }));

  // the lines of the curve at 1 and −1, which the circle reaches
  for (const level of [-1, 1]) {
    board.append(line(LEFT - 10, CY - level * R, RIGHT + 10, CY - level * R, "grid"));
    board.appendChild(place(Trig.label(RIGHT + 24, CY - level * R + 5, level === 1 ? "1" : Trig.MINUS + "1", 15), { class: "tickLabel" }));
  }

  // every quarter turn
  for (let deg = 0; deg <= TURNS; deg += 90) {
    const x = LEFT + deg * STEP;
    board.append(line(x, top, x, bottom, "grid"));
    if (deg === 0) continue;
    const name = tickName(deg);
    const group = svg("g");
    group.setAttribute("class", "tickLabel");
    board.appendChild(group);
    if (state.degrees || name.indexOf("/") < 0) group.appendChild(Trig.label(x, bottom + 20, name, 15));
    else Trig.draw(group, x, bottom + 15, name, 14);
  }

  board.append(line(LEFT - 10, CY, RIGHT + 10, CY, "axis"));

  // the circle, at the same scale as the curve
  board.append(place(svg("circle"), { cx: CX, cy: CY, r: R, class: "circle" }));
  board.append(line(CX - R - 14, CY, CX + R + 14, CY, "axis"), line(CX, CY - R - 14, CX, CY + R + 14, "axis"));

  board.appendChild(place(Trig.label(CX, CY - R - 26, `${state.which} θ`, 20, 700), { class: "title" }));

  const moving = svg("g");
  moving.setAttribute("id", "moving");
  board.appendChild(moving);
}

// --- the drawing which follows the angle --------------------------------------

// the curve from 0 to the angle reached, cut where the tangent runs away
function curve(moving) {
  const limit = TALL;
  let path = "";
  let drawing = false;

  for (let deg = 0; deg <= state.theta + 0.001; deg += 1.5) {
    const at = Math.min(deg, state.theta);
    const value = valueAt(at);

    if (!Number.isFinite(value) || Math.abs(value) > limit) {
      drawing = false;
      continue;
    }
    const point = onCurve(at, value);
    path += `${drawing ? "L" : "M"} ${point.x.toFixed(1)} ${point.y.toFixed(1)} `;
    drawing = true;
  }

  if (path) moving.append(place(svg("path"), { d: path, class: "curve" }));
}

// what the value is on the circle, and the dashed line which carries it across
function construction(moving, value) {
  const at = onCircle(state.theta);
  moving.append(line(CX, CY, at.x, at.y, "radius"));

  if (state.which === "sin") {
    moving.append(line(at.x, CY, at.x, at.y, "part"));
  } else if (state.which === "cos") {
    moving.append(line(CX, CY, at.x, CY, "part"));
    // the horizontal leg turned up onto the vertical axis: the same length, now a height
    const size = Math.abs(value) * R;
    if (size > 1) {
      const from = { x: CX + value * R, y: CY };
      const to = { x: CX, y: CY - value * R };
      moving.append(place(svg("path"), {
        d: `M ${from.x} ${from.y} A ${size} ${size} 0 0 ${value > 0 ? 1 : 0} ${to.x} ${to.y}`,
        class: "turned",
      }));
    }
    moving.append(line(CX, CY, CX, CY - value * R, "part"));
  } else {
    // the terminal side carried out to the tangent line at x = 1, where its height is tan θ
    moving.append(line(CX + R, CY - R * TALL, CX + R, CY + R * TALL, "tangent"));
    const quadrant = Math.cos(radians(state.theta)) < 0 ? -1 : 1;
    const reach = held(value) * quadrant;
    moving.append(line(CX, CY, CX + quadrant * R, CY - reach * R, "ray"));
    moving.append(line(CX + R, CY, CX + R, CY - held(value) * R, "part"));
  }

  if (Math.abs(value) <= TALL && Number.isFinite(value)) {
    const head = onCurve(state.theta, value);
    const fromX = state.which === "sin" ? at.x : CX + (state.which === "tan" ? R : 0);
    moving.append(line(fromX, head.y, head.x, head.y, "link"));
    moving.append(place(svg("circle"), { cx: head.x, cy: head.y, r: 7, class: "head" }));
  }

  moving.append(place(svg("circle"), { cx: at.x, cy: at.y, r: 8, class: "point" }));
}

function render() {
  const moving = $("moving");
  if (!moving) return;
  moving.textContent = "";

  const value = valueAt(state.theta);
  curve(moving);
  construction(moving, value);

  // the angle and the value it gives, above the curve
  const shown = Number.isFinite(value) && Math.abs(value) < 1e6 ? value.toFixed(3) : "undefined";
  const angle = state.degrees
    ? `${Math.round(state.theta)}°`
    : `${(state.theta / 180).toFixed(2)}π`;
  moving.appendChild(place(Trig.label(LEFT + 6, CY - TALL * R - 10, `θ = ${angle}`, 19, 700), { class: "value", "text-anchor": "start" }));
  moving.appendChild(place(Trig.label(RIGHT + 4, CY - TALL * R - 10, `${state.which} θ = ${shown}`, 19, 700), { class: "value", "text-anchor": "end" }));

  for (const [id, which] of [["asSin", "sin"], ["asCos", "cos"], ["asTan", "tan"]]) {
    $(id).classList.toggle("on", state.which === which);
  }
  $("asDegrees").classList.toggle("on", state.degrees);
  $("asRadians").classList.toggle("on", !state.degrees);
}

const redrawAll = () => { drawStage(); render(); };

// --- dragging the point -------------------------------------------------------

let dragging = false;

function angleOf(event) {
  const board = $("board");
  const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(board.getScreenCTM().inverse());
  return Math.atan2(CY - at.y, at.x - CX) * 180 / Math.PI;
}

// the angle goes on round rather than jumping back to zero
function dragTo(event) {
  const raw = angleOf(event);
  const now = ((state.theta % 360) + 360) % 360;
  let step = raw - now;
  while (step <= -180) step += 360;
  while (step > 180) step -= 360;
  state.theta = Math.max(0, Math.min(TURNS, state.theta + step));
  render();
}

// --- playing ------------------------------------------------------------------

let playing = 0;

function play() {
  if (playing) { stop(); return; }
  if (state.theta >= TURNS) state.theta = 0;
  $("play").textContent = "❚❚ Pause";
  $("play").classList.add("on");

  let last = performance.now();
  const step = now => {
    state.theta = Math.min(TURNS, state.theta + (now - last) * 0.09);
    last = now;
    render();
    if (state.theta >= TURNS) { stop(); return; }
    playing = requestAnimationFrame(step);
  };
  playing = requestAnimationFrame(step);
}

function stop() {
  cancelAnimationFrame(playing);
  playing = 0;
  $("play").textContent = "▶ Play";
  $("play").classList.remove("on");
  remember();
}

// --- start --------------------------------------------------------------------

function setUp() {
  const board = $("board");
  board.addEventListener("pointerdown", event => {
    stop();
    dragging = true;
    board.setPointerCapture(event.pointerId);
    dragTo(event);
    event.preventDefault();
  });
  board.addEventListener("pointermove", event => { if (dragging) dragTo(event); });
  board.addEventListener("pointerup", () => { if (dragging) { dragging = false; remember(); } });
  board.addEventListener("pointercancel", () => { dragging = false; });

  const pick = which => { state.which = which; redrawAll(); remember(); };
  $("asSin").addEventListener("click", () => pick("sin"));
  $("asCos").addEventListener("click", () => pick("cos"));
  $("asTan").addEventListener("click", () => pick("tan"));
  $("asDegrees").addEventListener("click", () => { state.degrees = true; redrawAll(); remember(); });
  $("asRadians").addEventListener("click", () => { state.degrees = false; redrawAll(); remember(); });
  $("play").addEventListener("click", play);
  $("clear").addEventListener("click", () => { stop(); state.theta = 0; render(); remember(); });
}

(async () => {
  setUp();
  await restore();
  redrawAll();
})();
