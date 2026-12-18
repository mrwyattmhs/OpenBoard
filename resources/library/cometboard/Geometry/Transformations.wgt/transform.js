/*
 * Transformations of CometBoard.
 *
 * A shape on the grid and its image under a translation, a reflection, a rotation or a
 * dilation. The vertices of the shape are dragged, and so is the centre of a rotation or a
 * dilation. The rule which takes a point to its image, and the coordinates of each image
 * point, stay blank until they are clicked: the class says them first.
 *
 * The page remembers everything it is showing.
 */
"use strict";

const $ = id => document.getElementById(id);
const NAMES = ["A", "B", "C", "D"];
const MINUS = Geom.MINUS;

const SHAPES = {
  triangle: [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 2, y: 4 }],
  quad: [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 4, y: 3 }, { x: 2, y: 4 }],
};

const paper = Geom.paper({ xMin: -9, xMax: 9, yMin: -9, yMax: 9, scale: 28 });

const state = {
  shape: "triangle",
  points: SHAPES.triangle.map(point => ({ ...point })),
  kind: "translate",
  move: { dx: 4, dy: 2 },
  mirror: "xAxis",
  turn: 90,
  factor: 2,
  centre: { x: 0, y: 0 },
  snap: true,
  shown: {},
};

// --- what the page remembers -------------------------------------------------

function remember() {
  if (window.sankore) window.sankore.setPreference("state", JSON.stringify(state));
}

async function restore() {
  if (!window.sankore) return;
  try {
    const saved = JSON.parse(await window.sankore.async.preference("state", "null"));
    if (saved && Array.isArray(saved.points)) Object.assign(state, saved);
  } catch (error) {
    // the page has nothing saved yet
  }
}

// --- the transformation -------------------------------------------------------

const MIRRORS = {
  xAxis: { name: "the x-axis", rule: "(x, \u2212y)", of: p => ({ x: p.x, y: -p.y }) },
  yAxis: { name: "the y-axis", rule: "(\u2212x, y)", of: p => ({ x: -p.x, y: p.y }) },
  yEqualsX: { name: "y = x", rule: "(y, x)", of: p => ({ x: p.y, y: p.x }) },
  yEqualsMinusX: { name: "y = \u2212x", rule: "(\u2212y, \u2212x)", of: p => ({ x: -p.y, y: -p.x }) },
};

const TURNS = {
  90: "(\u2212y, x)",
  180: "(\u2212x, \u2212y)",
  270: "(y, \u2212x)",
};

const atOrigin = () => state.centre.x === 0 && state.centre.y === 0;

function imageOf(point) {
  const { centre } = state;

  if (state.kind === "translate") return { x: point.x + state.move.dx, y: point.y + state.move.dy };
  if (state.kind === "reflect") return MIRRORS[state.mirror].of(point);

  if (state.kind === "rotate") {
    const angle = state.turn * Math.PI / 180;
    const dx = point.x - centre.x;
    const dy = point.y - centre.y;
    return {
      x: centre.x + dx * Math.cos(angle) - dy * Math.sin(angle),
      y: centre.y + dx * Math.sin(angle) + dy * Math.cos(angle),
    };
  }

  return {
    x: centre.x + (point.x - centre.x) * state.factor,
    y: centre.y + (point.y - centre.y) * state.factor,
  };
}

// the rule as it is written in a lesson
function ruleText() {
  if (state.kind === "translate") {
    const { dx, dy } = state.move;
    const part = (letter, by) => by === 0 ? letter
      : `${letter} ${by > 0 ? "+" : MINUS} ${Math.abs(by)}`;
    return `(x, y) \u2192 (${part("x", dx)}, ${part("y", dy)})`;
  }
  if (state.kind === "reflect") return `(x, y) \u2192 ${MIRRORS[state.mirror].rule}`;
  if (state.kind === "rotate") {
    return atOrigin()
      ? `(x, y) \u2192 ${TURNS[state.turn]}`
      : `${state.turn}\u00b0 about ${Geom.pair(state.centre.x, state.centre.y)}`;
  }
  const k = Geom.number(state.factor);
  return atOrigin()
    ? `(x, y) \u2192 (${k}x, ${k}y)`
    : `\u00d7 ${k} from ${Geom.pair(state.centre.x, state.centre.y)}`;
}

const usesCentre = () => state.kind === "rotate" || state.kind === "dilate";

// --- the drawing ---------------------------------------------------------------

function draw() {
  const board = $("board");
  board.setAttribute("viewBox", paper.viewBox);
  board.textContent = "";
  Geom.grid(board, paper);

  const images = state.points.map(imageOf);

  // the mirror, or the lines joining each point to its image
  if (state.kind === "reflect") {
    const far = 40;
    const ends = {
      xAxis: [[-far, 0], [far, 0]],
      yAxis: [[0, -far], [0, far]],
      yEqualsX: [[-far, -far], [far, far]],
      yEqualsMinusX: [[-far, far], [far, -far]],
    }[state.mirror];
    board.appendChild(Geom.place(Geom.svg("line"), {
      x1: paper.toX(ends[0][0]), y1: paper.toY(ends[0][1]),
      x2: paper.toX(ends[1][0]), y2: paper.toY(ends[1][1]), class: "mirror",
    }));
  }

  state.points.forEach((point, i) => {
    board.appendChild(Geom.place(Geom.svg("line"), {
      x1: paper.toX(point.x), y1: paper.toY(point.y),
      x2: paper.toX(images[i].x), y2: paper.toY(images[i].y), class: "joiner",
    }));
  });

  board.appendChild(Geom.place(Geom.svg("polygon"), {
    points: Geom.polygonPoints(images, paper), class: "shapeImage",
  }));
  board.appendChild(Geom.place(Geom.svg("polygon"), {
    points: Geom.polygonPoints(state.points, paper), class: "shape",
  }));

  const mark = (point, klass, name, nameClass) => {
    board.appendChild(Geom.place(Geom.svg("circle"), {
      cx: paper.toX(point.x), cy: paper.toY(point.y), r: 8, class: klass,
    }));
    board.appendChild(Geom.place(
      Geom.written(paper.toX(point.x) + 15, paper.toY(point.y) - 12, name, 19, 700),
      { class: nameClass },
    ));
  };

  images.forEach((point, i) => mark(point, "vertexImage", `${NAMES[i]}\u2032`, "nameImage"));
  state.points.forEach((point, i) => mark(point, "vertex", NAMES[i], "name"));

  if (usesCentre()) {
    board.appendChild(Geom.place(Geom.svg("circle"), {
      cx: paper.toX(state.centre.x), cy: paper.toY(state.centre.y), r: 8, class: "centre",
    }));
  }

  drawSettings();
  drawPanel(images);
  for (const [id, kind] of [["asTranslate", "translate"], ["asReflect", "reflect"], ["asRotate", "rotate"], ["asDilate", "dilate"]]) {
    $(id).classList.toggle("on", state.kind === kind);
  }
  $("asTriangle").classList.toggle("on", state.shape === "triangle");
  $("asQuad").classList.toggle("on", state.shape === "quad");
  $("snap").classList.toggle("on", state.snap);
}

// the settings of the transformation chosen
function drawSettings() {
  const bar = $("settings");
  bar.textContent = "";

  const button = (text, on, action, title) => {
    const element = document.createElement("button");
    element.textContent = text;
    if (title) element.title = title;
    if (on) element.classList.add("on");
    element.addEventListener("click", () => { action(); draw(); remember(); });
    return element;
  };

  const say = text => {
    const element = document.createElement("span");
    element.className = "what";
    element.textContent = text;
    return element;
  };

  if (state.kind === "translate") {
    const stepper = (name, read, write) => {
      const box = document.createElement("div");
      box.className = "step";
      const value = document.createElement("b");
      value.textContent = Geom.number(read());
      box.append(say(name), button("\u2212", false, () => write(read() - 1)), value,
                 button("+", false, () => write(read() + 1)));
      return box;
    };
    bar.append(
      say("Move by"),
      stepper("across", () => state.move.dx, v => { state.move.dx = Math.max(-12, Math.min(12, v)); }),
      stepper("up", () => state.move.dy, v => { state.move.dy = Math.max(-12, Math.min(12, v)); }),
    );
  } else if (state.kind === "reflect") {
    bar.append(say("Reflect in"));
    for (const [key, mirror] of Object.entries(MIRRORS)) {
      bar.append(button(mirror.name === "the x-axis" ? "x-axis" : mirror.name === "the y-axis" ? "y-axis" : mirror.name,
        state.mirror === key, () => { state.mirror = key; state.shown = {}; }));
    }
  } else if (state.kind === "rotate") {
    bar.append(say("Turn"));
    for (const turn of [90, 180, 270]) {
      bar.append(button(`${turn}\u00b0`, state.turn === turn, () => { state.turn = turn; state.shown = {}; }));
    }
    bar.append(say("anticlockwise about the yellow point \u2014 drag it"));
  } else {
    bar.append(say("Scale by"));
    for (const factor of [0.5, 1.5, 2]) {
      bar.append(button(`\u00d7 ${Geom.number(factor)}`, state.factor === factor,
        () => { state.factor = factor; state.shown = {}; }));
    }
    bar.append(say("from the yellow point \u2014 drag it"));
  }
}

// the rule and the coordinates, each blank until it is clicked
function drawPanel(images) {
  const panel = $("panel");
  panel.textContent = "";

  const blank = (key, text, klass) => {
    if (state.shown[key]) {
      const shown = document.createElement("span");
      shown.className = klass;
      shown.textContent = text;
      return shown;
    }
    const button = document.createElement("button");
    button.className = "blank";
    button.textContent = "?";
    button.addEventListener("click", () => { state.shown[key] = true; draw(); remember(); });
    return button;
  };

  const heading = text => {
    const element = document.createElement("h3");
    element.textContent = text;
    return element;
  };

  panel.append(heading("The rule"), blank("rule", ruleText(), "rule"), heading("The image"));

  state.points.forEach((point, i) => {
    const row = document.createElement("div");
    row.className = "row";
    const from = document.createElement("span");
    from.className = "from";
    from.textContent = `${NAMES[i]}${Geom.pair(point.x, point.y)}`;
    const arrow = document.createElement("span");
    arrow.textContent = "\u2192";
    const name = document.createElement("span");
    name.className = "to";
    name.textContent = `${NAMES[i]}\u2032`;
    row.append(from, arrow, name, blank(`p${i}`, Geom.pair(images[i].x, images[i].y), "to"));
    panel.appendChild(row);
  });
}

// --- the points which can be dragged ---------------------------------------------

const handles = () => usesCentre() ? [...state.points, state.centre] : state.points;

function setUp() {
  const board = $("board");
  board.setAttribute("viewBox", paper.viewBox);

  Geom.dragging(board, paper, handles, (index, to) => {
    const target = handles()[index];
    target.x = to.x;
    target.y = to.y;
    state.shown = {};
    draw();
  }, { snap: () => state.snap });
  board.addEventListener("pointerup", remember);

  const set = (id, change) => $(id).addEventListener("click", () => { change(); draw(); remember(); });
  for (const [id, kind] of [["asTranslate", "translate"], ["asReflect", "reflect"], ["asRotate", "rotate"], ["asDilate", "dilate"]]) {
    set(id, () => { state.kind = kind; state.shown = {}; });
  }
  for (const [id, shape] of [["asTriangle", "triangle"], ["asQuad", "quad"]]) {
    set(id, () => {
      state.shape = shape;
      state.points = SHAPES[shape].map(point => ({ ...point }));
      state.shown = {};
    });
  }
  set("snap", () => {
    state.snap = !state.snap;
    if (state.snap) {
      for (const point of handles()) { point.x = Math.round(point.x); point.y = Math.round(point.y); }
    }
  });
  set("revealAll", () => {
    state.shown.rule = true;
    state.points.forEach((point, i) => { state.shown[`p${i}`] = true; });
  });
  set("blankAll", () => { state.shown = {}; });
}

(async () => {
  setUp();
  await restore();
  draw();
})();
