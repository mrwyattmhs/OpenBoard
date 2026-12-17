/*
 * Chart builder of Random Seats: a seating chart made by adding numbered seats and dragging
 * them where they are in the room. A seat dragged near another lines up with it; seats side by
 * side are drawn as a table. The chart is saved as its seats (chart.js).
 *
 * It uses the page of Random Seats: $, placeAt, fitRatio, round, showTab, showCharts and
 * chooseChart.
 */
"use strict";

// --- chart builder: seats added and dragged in place -------------------------

const builder = {
  editing: null,    // name of the chart being changed, or null for a new chart
  startedFrom: "",  // name of the chart a new chart started from, shown in the list
  width: SeatingChart.DRAWING_WIDTH,
  height: SeatingChart.DRAWING_HEIGHT,
  tables: true,     // touching seats are drawn as tables
  seats: [],        // { n, x, y, w, h } as fractions of the drawing
  selected: null,   // number of the selected seat
};

const SNAP = 0.012;   // a seat dragged this close to the edge of another lines up with it
let drag = null;      // the seat being dragged

function setBuilderStatus(text, isError = false) {
  $("builderStatus").textContent = text;
  $("builderStatus").className = isError ? "error" : "";
}

// square seats on the drawing
function seatHeight(width) {
  return width * builder.width / builder.height;
}

// the charts which can be changed or started from: those drawn from their seats
async function showBuilderCharts() {
  const choice = $("builderStart");
  const charts = (await SeatingChart.all()).filter(entry => entry.built);
  choice.innerHTML = "";

  const empty = document.createElement("option");
  empty.value = "";
  empty.textContent = "Empty room";
  choice.appendChild(empty);

  for (const entry of charts) {
    const option = document.createElement("option");
    option.value = entry.name;
    option.textContent = entry.builtIn ? `Start from ${entry.name}` : `Edit ${entry.name}`;
    choice.appendChild(option);
  }

  choice.value = builder.editing || builder.startedFrom;
  drawBuilder();
}

async function openBuilder(existing) {
  builder.editing = existing && !existing.builtIn ? existing.name : null;
  builder.startedFrom = existing && existing.builtIn ? existing.name : "";
  builder.width = existing ? existing.width : SeatingChart.DRAWING_WIDTH;
  builder.height = existing ? existing.height : SeatingChart.DRAWING_HEIGHT;
  builder.tables = existing ? existing.tables !== false : true;
  builder.seats = existing ? existing.seats.map(({ n, x, y, w, h }) => ({ n, x, y, w, h })) : [];
  builder.selected = null;
  $("builderName").value = builder.editing || "";
  if (builder.seats.length) $("seatSize").value = Math.round(builder.seats[0].w * 200) / 2;
  showTab("builderTab");
}

async function onBuilderStart() {
  const name = $("builderStart").value;
  const existing = name ? (await SeatingChart.all()).find(entry => entry.name === name) : null;
  await openBuilder(existing);
}

function layoutBuilder() {
  fitRatio($("builderArea"), $("builderStage"), builder.width / builder.height);
}

function drawBuilder() {
  layoutBuilder();
  const layer = $("builderSeats");
  layer.innerHTML = "";

  for (const seat of builder.seats) {
    const box = document.createElement("div");
    box.className = "builtSeat" + (seat.n === builder.selected ? " selected" : "");
    box.dataset.n = seat.n;
    placeAt(box, seat);
    const number = document.createElement("span");
    number.textContent = seat.n;
    box.appendChild(number);
    box.addEventListener("pointerdown", startDrag);
    layer.appendChild(box);
  }

  $("removeSeat").disabled = builder.selected === null;
  $("saveBuilt").disabled = builder.seats.length === 0;

  if (!builder.seats.length) {
    setBuilderStatus("Press Add seat, then drag each seat where it is in the room. Seats placed side by side are drawn as a table.");
  } else if (builder.selected !== null) {
    setBuilderStatus(`Seat ${builder.selected} selected: drag it in place, or press Remove seat.`);
  } else {
    setBuilderStatus(`${builder.seats.length} seats. Drag a seat to move it; it lines up with the seats near it.`);
  }
}

function addSeat() {
  const w = Number($("seatSize").value) / 100;
  const h = seatHeight(w);
  const last = builder.seats[builder.seats.length - 1];
  let x = 0.03, y = 0.04;

  // next to the last seat, or at the start of the next row
  if (last) {
    x = last.x + last.w + 0.02;
    y = last.y;
    if (x + w > 1) {
      x = 0.03;
      y = last.y + last.h + 0.04;
    }
    if (y + h > 1) y = 0.04;
  }

  const n = builder.seats.length + 1;
  builder.seats.push({ n, x: round(x), y: round(y), w: round(w), h: round(h) });
  builder.selected = n;
  drawBuilder();
}

// the seats after the removed one take the numbers one lower
function removeSeat() {
  const removed = builder.selected;
  if (removed === null) return;
  builder.seats = builder.seats.filter(seat => seat.n !== removed);
  for (const seat of builder.seats) {
    if (seat.n > removed) seat.n--;
  }
  builder.selected = null;
  drawBuilder();
}

// Every seat takes the size chosen. The whole layout grows or shrinks with them, from its top
// left corner, so that seats side by side stay side by side and the gaps keep their proportions.
function resizeSeats() {
  const w = Number($("seatSize").value) / 100;
  const h = seatHeight(w);
  if (!builder.seats.length) return;

  const scale = w / builder.seats[0].w;
  const left = Math.min(...builder.seats.map(seat => seat.x));
  const top = Math.min(...builder.seats.map(seat => seat.y));

  for (const seat of builder.seats) {
    seat.x = left + (seat.x - left) * scale;
    seat.y = top + (seat.y - top) * scale;
    seat.w = w;
    seat.h = h;
  }

  // back inside the room when the layout became too large for its place
  const right = Math.max(...builder.seats.map(seat => seat.x + seat.w));
  const bottom = Math.max(...builder.seats.map(seat => seat.y + seat.h));
  const shiftX = Math.max(0, right - 1), shiftY = Math.max(0, bottom - 1);

  for (const seat of builder.seats) {
    seat.x = round(Math.max(0, seat.x - shiftX));
    seat.y = round(Math.max(0, seat.y - shiftY));
    seat.w = round(seat.w);
    seat.h = round(seat.h);
  }
  drawBuilder();
}

// a position lined up with the edges of the other seats, when close to them
function snapped(seat, x, y) {
  let bestX = x, distanceX = SNAP, bestY = y, distanceY = SNAP;
  for (const other of builder.seats) {
    if (other === seat) continue;
    for (const candidate of [other.x, other.x + other.w, other.x - seat.w, other.x + other.w - seat.w]) {
      if (Math.abs(candidate - x) < distanceX) { bestX = candidate; distanceX = Math.abs(candidate - x); }
    }
    for (const candidate of [other.y, other.y + other.h, other.y - seat.h, other.y + other.h - seat.h]) {
      if (Math.abs(candidate - y) < distanceY) { bestY = candidate; distanceY = Math.abs(candidate - y); }
    }
  }
  return { x: bestX, y: bestY };
}

function startDrag(event) {
  const element = event.currentTarget;
  const seat = builder.seats.find(entry => entry.n === Number(element.dataset.n));
  const rect = $("builderStage").getBoundingClientRect();
  drag = {
    seat, element, rect,
    offsetX: (event.clientX - rect.left) / rect.width - seat.x,
    offsetY: (event.clientY - rect.top) / rect.height - seat.y,
  };

  builder.selected = seat.n;
  for (const box of document.querySelectorAll(".builtSeat")) box.classList.toggle("selected", box === element);
  $("removeSeat").disabled = false;
  setBuilderStatus(`Seat ${seat.n} selected: drag it in place, or press Remove seat.`);
  element.setPointerCapture(event.pointerId);
  event.preventDefault();
  event.stopPropagation();
}

function moveDrag(event) {
  if (!drag) return;
  const { seat, rect } = drag;
  const x = Math.min(Math.max(0, (event.clientX - rect.left) / rect.width - drag.offsetX), 1 - seat.w);
  const y = Math.min(Math.max(0, (event.clientY - rect.top) / rect.height - drag.offsetY), 1 - seat.h);
  const position = snapped(seat, x, y);
  seat.x = round(position.x);
  seat.y = round(position.y);
  placeAt(drag.element, seat);
}

function endDrag() {
  if (!drag) return;
  drag = null;
  drawBuilder();
}

// a click beside the seats unselects
function onBuilderBackground(event) {
  if (event.target.closest(".builtSeat")) return;
  builder.selected = null;
  drawBuilder();
}

async function saveBuilt() {
  const name = $("builderName").value.trim();
  if (!name) {
    setBuilderStatus("Give the chart a name.", true);
    return;
  }
  if (SeatingChart.isBuiltInName(name)) {
    setBuilderStatus(`"${name}" is the name of a chart of CometBoard. Choose another name.`, true);
    return;
  }
  const existing = (await SeatingChart.all()).some(entry => entry.name === name);
  if (existing && name !== builder.editing) {
    setBuilderStatus(`There is already a chart called "${name}". Choose another name.`, true);
    return;
  }

  const saved = await SeatingChart.save({
    name, width: builder.width, height: builder.height, tables: builder.tables,
    seats: builder.seats.map(({ n, x, y, w, h }) => ({ n, x, y, w, h })),
  });
  if (!saved) {
    setBuilderStatus("The chart could not be saved. Check that the CometBoard folder can be written.", true);
    return;
  }
  if (builder.editing && builder.editing !== name) await SeatingChart.remove(builder.editing);
  builder.editing = name;

  showTab("chartTab");
  await showCharts(name);
  await chooseChart();
}

function setUpBuilder() {
  $("builderStart").addEventListener("change", onBuilderStart);
  $("addSeat").addEventListener("click", addSeat);
  $("removeSeat").addEventListener("click", removeSeat);
  $("seatSize").addEventListener("input", resizeSeats);
  $("saveBuilt").addEventListener("click", saveBuilt);
  $("builderStage").addEventListener("pointermove", moveDrag);
  $("builderStage").addEventListener("pointerup", endDrag);
  $("builderStage").addEventListener("pointercancel", endDrag);
  $("builderStage").addEventListener("pointerdown", onBuilderBackground);
  new ResizeObserver(layoutBuilder).observe($("builderArea"));
}
