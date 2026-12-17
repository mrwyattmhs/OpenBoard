/*
 * Seating Chart of Random Seats: the class seated on a chart of the room.
 *
 * Opening the tab seats the class at once: the seating saved for it, or a new shuffle when
 * it has none. A class keeps its seating until Reshuffle or Clear, so that the same students
 * sit in the same places from one lesson to the next. The seating is kept by CometBoard with
 * the classes (classes.js), so it follows the teacher to another computer.
 *
 * A student is moved to another seat by dragging: dropping on a seat taken swaps the two.
 *
 * The charts themselves are chart.js, made in builder.js or editor.js, and Insert draws the
 * chart on the page of the board (insert.js).
 */
"use strict";

let chart = SeatingChart.DEFAULT_CHART;   // the chart shown
let seating = null;                       // { className, chart, seats: { number: name } }

const seatingKey = className => `seating.${className}`;

function setChartStatus(text, isError = false) {
  $("chartStatus").textContent = text;
  $("chartStatus").className = isError ? "error" : "";
}

// --- the charts to choose from ---------------------------------------------

// the latest request to list the charts: an earlier one still waiting is dropped, e.g. the one
// of a tab change, when the chart just saved is to be shown
let chartsRequest = 0;

async function showCharts(selected) {
  const request = ++chartsRequest;
  const charts = await SeatingChart.all();
  const lastChosen = await SeatingChart.chosen();
  if (request !== chartsRequest) return;

  const choice = $("chartChoice");
  const wanted = selected || (seating && seating.chart) || choice.value || lastChosen;
  choice.innerHTML = "";

  for (const entry of charts) {
    const option = document.createElement("option");
    option.value = entry.name;
    option.textContent = `${entry.name} (${entry.seats.length} seats)`;
    choice.appendChild(option);
  }

  chart = charts.find(entry => entry.name === wanted) || SeatingChart.DEFAULT_CHART;
  choice.value = chart.name;
  $("editChart").disabled = $("removeChart").disabled = Boolean(chart.builtIn);
}

async function chooseChart() {
  chart = await SeatingChart.find($("chartChoice").value);
  await SeatingChart.setChosen(chart.name);
  $("editChart").disabled = $("removeChart").disabled = Boolean(chart.builtIn);
  rememberShowing();

  if (seating) {
    seating.chart = chart.name;
    await saveSeating();
  }
  await drawChart();
}

// a second click within a few seconds removes the chart
let removeTimer = null;

async function removeChart() {
  const button = $("removeChart");
  if (!removeTimer) {
    button.textContent = "Click again to remove";
    removeTimer = setTimeout(() => { button.textContent = "Remove"; removeTimer = null; }, 4000);
    return;
  }

  clearTimeout(removeTimer);
  removeTimer = null;
  button.textContent = "Remove";

  if (!(await SeatingChart.remove(chart.name))) {
    setChartStatus("The chart could not be removed. Check that the CometBoard folder can be written.", true);
    return;
  }
  await showCharts(SeatingChart.DEFAULT_CHART.name);
  await chooseChart();
}

// --- seating the class -----------------------------------------------------

async function saveSeating() {
  if (!seating) return true;
  const saved = await ClassLists.writeJson(seatingKey(seating.className), { chart: seating.chart, seats: seating.seats });
  if (!saved) setChartStatus("The seating could not be saved. Check that the CometBoard folder can be written.", true);
  return saved;
}

// the seating of the class chosen: the one it keeps, or a new shuffle
async function seatTheClass(reshuffle = false) {
  const entry = await chosenClass();

  if (!entry) {
    seating = null;
    await drawChart();
    setChartStatus("Add a class first with Classes…", true);
    return;
  }

  const names = await namesOfClass(entry);

  if (!names.length) {
    seating = null;
    await drawChart();
    setChartStatus(`${entry.name} has no names yet. Add them with Classes…`, true);
    return;
  }

  if (!reshuffle) {
    const saved = await ClassLists.readJson(seatingKey(entry.name), null);

    if (saved && saved.seats && Object.keys(saved.seats).length) {
      seating = { className: entry.name, chart: saved.chart || chart.name, seats: saved.seats };
      if (saved.chart && saved.chart !== chart.name) await showCharts(saved.chart);
      await drawChart();
      return;
    }
  }

  const order = shuffled(names);
  seating = { className: entry.name, chart: chart.name, seats: {} };
  order.forEach((name, i) => { seating.seats[i + 1] = name; });

  await saveSeating();
  await drawChart();
}

// the shuffle of the Seats & Groups tab becomes the seating of its class
async function seatFromResult() {
  if (!lastResult || lastResult.mode !== "seats") return;

  // the class of the shuffle is the one shown, so that the tab does not seat another one
  selectClass(lastResult.className);
  seating = { className: lastResult.className, chart: chart.name, seats: {} };
  for (const item of lastResult.items) seating.seats[item.number] = item.name;

  showTab("chartTab");
  await saveSeating();
  await drawChart();
}

async function clearSeating() {
  if (seating) await ClassLists.forget(seatingKey(seating.className));
  seating = null;
  await drawChart();
}

// the class chosen is seated, unless it already is
async function openChartTab() {
  await showCharts();
  const entry = await chosenClass();

  if (entry && seating && seating.className === entry.name) {
    await drawChart();
    return;
  }

  await seatTheClass();
}

// --- showing the chart -----------------------------------------------------

async function drawChart() {
  const image = $("chartImage");
  if (image.getAttribute("src") !== chart.image) {
    image.src = chart.image;
    await image.decode().catch(() => {});
  }

  const seated = seating ? seating.seats : {};
  // the seat number before the name, as on a printed chart: "1) Ava, M"
  const shown = ClassLists.chartNames(Object.values(seated));
  const pictures = await seatPhotos(seated);
  const layer = $("chartSeats");
  layer.innerHTML = "";

  for (const seat of chart.seats) {
    const box = document.createElement("div");
    box.className = "seatBox";
    box.dataset.n = seat.n;
    placeAt(box, seat);

    if (!seated[seat.n] && chart.built) {
      // the number of the seat, drawn here and not in the chart, so that a photo can take the box
      const number = document.createElement("span");
      number.className = "seatNumber";
      number.textContent = seat.n;
      box.appendChild(number);
    }

    if (seated[seat.n]) {
      box.classList.add("taken");
      box.title = `${seated[seat.n]} — drag to another seat`;
      box.addEventListener("pointerdown", startSeatDrag);
      const picture = pictures.get(seated[seat.n]);
      if (picture) {
        box.classList.add("withPhoto");
        const photo = document.createElement("img");
        photo.className = "seatPhoto";
        photo.src = picture;
        photo.alt = "";
        box.appendChild(photo);
      }
      const name = document.createElement("span");
      name.className = "seatName";
      name.textContent = `${seat.n}) ${shown.get(seated[seat.n])}`;
      box.appendChild(name);
    }

    layer.appendChild(box);
  }

  $("insertChart").disabled = !seating;
  layoutChart();
  await showChartStatus();
}

// the photos of the students seated, by name
async function seatPhotos(seated) {
  const pictures = new Map();
  if (!seating) return pictures;

  const names = Object.values(seated);
  const found = await Promise.all(names.map(name => ClassLists.photo(seating.className, name)));
  names.forEach((name, i) => { if (found[i]) pictures.set(name, found[i]); });
  return pictures;
}

async function showChartStatus() {
  if (!seating) {
    setChartStatus("Choose a class on the Seats & Groups tab to seat it here.");
    return;
  }

  const numbers = new Set(chart.seats.map(seat => seat.n));
  const entries = Object.entries(seating.seats);
  const shown = ClassLists.shortNames(entries.map(([, name]) => name));
  const noSeat = entries.filter(([number]) => !numbers.has(Number(number)))
                        .map(([number, name]) => `${shown.get(name)} (${number})`);
  const seated = entries.length - noSeat.length;

  // students who joined the class after it was seated
  const entry = await ClassLists.find(seating.className);
  const roster = entry && entry.names ? entry.names : [];
  const already = new Set(entries.map(([, name]) => name));
  const joined = roster.filter(name => !already.has(name));

  let text = `${seating.className}: ${seated} students seated.`;
  let isError = false;

  if (noSeat.length) {
    text += ` This chart has no seat for: ${noSeat.join(", ")}.`;
    isError = true;
  }
  if (joined.length) {
    text += ` ${joined.length} new in the class; press Reshuffle to seat everyone.`;
    isError = true;
  }

  setChartStatus(text, isError);
}

// All names in one size, the largest with which every name fits its box on one line, under the
// photo when the student has one. Only when that size would be too small to read does each name
// take its own size and go on two lines; the window is then much smaller than the printed chart.
const SMALLEST_NAME = 7;

function fitNames() {
  const names = [...document.querySelectorAll("#chartSeats .seatName")];
  const numbers = [...document.querySelectorAll("#chartSeats .seatNumber")];
  const withPhoto = name => name.parentElement.classList.contains("withPhoto");
  const fits = name => name.scrollWidth <= name.clientWidth + 1
                    && name.offsetHeight <= name.parentElement.clientHeight * (withPhoto(name) ? 0.19 : 0.6);
  const largest = name => {
    const box = name.parentElement;
    return withPhoto(name) ? Math.max(6, Math.min(box.clientHeight * 0.16, box.clientWidth * 0.24))
                           : Math.max(6, Math.min(box.clientHeight * 0.26, box.clientWidth * 0.26));
  };

  // the largest one-line size of a name, at most `limit`
  const oneLineSize = (name, limit) => {
    name.style.whiteSpace = "nowrap";
    name.style.overflowWrap = "normal";
    let size = limit;
    name.style.fontSize = `${size}px`;
    while (size > 6 && !fits(name)) {
      size -= 0.5;
      name.style.fontSize = `${size}px`;
    }
    return size;
  };

  if (!names.length) return;
  const common = Math.min(...names.map(name => oneLineSize(name, largest(name))));

  // the number of an empty seat, as large as the names of the students
  for (const number of numbers) {
    const box = number.parentElement;
    number.style.fontSize = `${Math.max(7, Math.min(box.clientHeight * 0.3, box.clientWidth * 0.3))}px`;
  }

  if (common >= SMALLEST_NAME) {
    for (const name of names) name.style.fontSize = `${common}px`;
    return;
  }

  for (const name of names) {
    for (const [lines, breaking, smallest] of [["nowrap", "normal", SMALLEST_NAME], ["normal", "normal", 8], ["normal", "anywhere", 6]]) {
      name.style.whiteSpace = lines;
      name.style.overflowWrap = breaking;
      let size = largest(name);
      name.style.fontSize = `${size}px`;
      while (size > smallest && !fits(name)) {
        size -= 0.5;
        name.style.fontSize = `${size}px`;
      }
      if (fits(name)) break;
    }
  }
}

// --- moving a student to another seat --------------------------------------

let seatDrag = null;   // { from, box, ghost, pointerId }

// the seat of the chart under a point of the stage, or null
function seatAt(x, y) {
  const stage = $("chartStage").getBoundingClientRect();
  if (!stage.width || !stage.height) return null;

  const left = (x - stage.left) / stage.width;
  const top = (y - stage.top) / stage.height;
  return chart.seats.find(seat => left >= seat.x && left <= seat.x + seat.w
                               && top >= seat.y && top <= seat.y + seat.h) || null;
}

function startSeatDrag(event) {
  const box = event.currentTarget;
  const from = Number(box.dataset.n);
  if (!seating || !seating.seats[from]) return;

  const ghost = box.cloneNode(true);
  ghost.className = "seatBox taken ghost";
  ghost.style.width = `${box.clientWidth}px`;
  ghost.style.height = `${box.clientHeight}px`;
  $("chartStage").appendChild(ghost);

  seatDrag = { from, box, ghost, pointerId: event.pointerId };
  box.classList.add("moving");
  box.setPointerCapture(event.pointerId);
  moveSeatDrag(event);
  event.preventDefault();
}

function moveSeatDrag(event) {
  if (!seatDrag) return;

  const stage = $("chartStage").getBoundingClientRect();
  const ghost = seatDrag.ghost;
  ghost.style.left = `${event.clientX - stage.left - ghost.clientWidth / 2}px`;
  ghost.style.top = `${event.clientY - stage.top - ghost.clientHeight / 2}px`;

  const over = seatAt(event.clientX, event.clientY);
  for (const box of document.querySelectorAll("#chartSeats .seatBox")) {
    box.classList.toggle("dropHere", Boolean(over) && Number(box.dataset.n) === over.n && over.n !== seatDrag.from);
  }
}

async function endSeatDrag(event) {
  if (!seatDrag) return;

  const { from, box, ghost } = seatDrag;
  seatDrag = null;
  ghost.remove();
  box.classList.remove("moving");

  const over = seatAt(event.clientX, event.clientY);
  if (!over || over.n === from) {
    for (const other of document.querySelectorAll("#chartSeats .seatBox")) other.classList.remove("dropHere");
    return;
  }

  // the seat taken gives its student the seat left behind: the two are swapped
  const seats = seating.seats;
  const moving = seats[from];

  if (seats[over.n]) seats[from] = seats[over.n];
  else delete seats[from];
  seats[over.n] = moving;

  await saveSeating();
  await drawChart();
}

function layoutChart() {
  fitStage($("chartArea"), $("chartStage"), $("chartImage"));
  fitNames();
}

function setUpChart() {
  $("chartChoice").addEventListener("change", chooseChart);
  $("reshuffleChart").addEventListener("click", () => seatTheClass(true));
  $("clearChart").addEventListener("click", clearSeating);
  $("newChart").addEventListener("click", () => openEditor(null));
  $("editChart").addEventListener("click", () => chart.built ? openBuilder(chart) : openEditor(chart));
  $("removeChart").addEventListener("click", removeChart);
  $("chartStage").addEventListener("pointermove", moveSeatDrag);
  $("chartStage").addEventListener("pointerup", endSeatDrag);
  $("chartStage").addEventListener("pointercancel", endSeatDrag);
  new ResizeObserver(layoutChart).observe($("chartArea"));
}
