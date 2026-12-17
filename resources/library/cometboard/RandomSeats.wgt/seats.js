/*
 * Seats & Groups of Random Seats: the class, the shuffle and its result.
 *
 * A shuffle gives every student of the class a seat number (1 to the size of the class) or
 * puts the class in random groups of 2, 3 or 4. The result is kept with the page, and seat
 * numbers can be placed on the seating chart (chartview.js).
 */
"use strict";

let rows = [];           // rows of the loaded sheet, when the class has a link
let students = [];       // names of the loaded class
let lastResult = null;   // { mode, className, items } shown and kept with the page

function setStatus(text, isError = false) {
  $("status").textContent = text;
  $("status").className = isError ? "error" : "";
}

function selectClass(name) {
  const choice = $("classChoice");
  if ([...choice.options].some(option => option.value === name)) choice.value = name;
}

// --- loading the names -----------------------------------------------------

function useNames(names) {
  students = names;
  $("shuffle").disabled = students.length === 0;
  setStatus(`${students.length} students loaded.`);
}

function listColumns(entry) {
  const choice = $("columnChoice");
  choice.innerHTML = "";
  const width = rows.length ? Math.max(...rows.map(r => r.length)) : 0;
  const header = ClassLists.hasHeader(rows);

  for (let i = 0; i < width; i++) {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = header && rows[0][i] ? rows[0][i] : `Column ${String.fromCharCode(65 + i)}`;
    choice.appendChild(option);
  }

  choice.value = Number.isInteger(entry.column) ? entry.column : ClassLists.guessNameColumn(rows);
  choice.hidden = width < 2;
}

async function onColumnChosen() {
  const entry = await chosenClass();
  if (!entry) return;
  entry.column = Number($("columnChoice").value);
  entry.names = ClassLists.namesInColumn(rows, entry.column);
  await ClassLists.save(entry);
  useNames(entry.names);
}

async function loadNames() {
  const entry = await chosenClass();
  if (!entry) {
    setStatus("Add a class first with Classes…", true);
    return;
  }

  await ClassLists.setLastClass(entry.name);
  $("columnChoice").hidden = true;

  if (!entry.link) {
    useNames(entry.names || []);
    return;
  }

  setStatus(`Loading ${entry.name}…`);
  $("loadNames").disabled = true;

  try {
    rows = await ClassLists.readSheet(entry.link);
    if (!Number.isInteger(entry.column)) entry.column = ClassLists.guessNameColumn(rows);
    listColumns(entry);
    entry.names = ClassLists.namesInColumn(rows, entry.column);
    await ClassLists.save(entry);
    useNames(entry.names);
  } catch (error) {
    if (entry.names && entry.names.length) {
      useNames(entry.names);
      setStatus(`The sheet could not be read, the names saved last time are used (${entry.names.length}).`, true);
    } else {
      setStatus("The sheet could not be read. Check that the tab is published as CSV and that " +
                "the computer is online, or type the names in Classes…", true);
    }
  } finally {
    $("loadNames").disabled = false;
  }
}

// the class chosen changed: its names and its seating are the ones shown from now on
async function onClassChosen() {
  const entry = await chosenClass();
  students = [];
  rows = [];
  $("columnChoice").hidden = true;
  $("shuffle").disabled = true;
  lastResult = null;
  showResult();
  rememberShowing();

  if (!entry) return;
  await ClassLists.setLastClass(entry.name);
  useNames(await namesOfClass(entry));
  if ($("chartTab").classList.contains("active")) await openChartTab();
}

// --- seats and groups ------------------------------------------------------

// Group sizes as close as possible to the chosen size: fewer, bigger groups or more, smaller
// groups, whichever changes the size of fewer places. Nobody is left alone in a group.
function groupSizes(count, size) {
  const split = groups => {
    const sizes = Array(groups).fill(Math.floor(count / groups));
    for (let i = 0; i < count % groups; i++) sizes[i]++;
    return sizes;
  };

  const fewerGroups = Math.max(1, Math.floor(count / size));
  const moreGroups = Math.max(1, Math.ceil(count / size));
  const studentsAboveSize = count - fewerGroups * size;
  const emptyPlaces = moreGroups * size - count;
  const nobodyAlone = moreGroups === 1 || Math.floor(count / moreGroups) >= 2;

  return nobodyAlone && emptyPlaces <= studentsAboveSize ? split(moreGroups) : split(fewerGroups);
}

function shuffle() {
  if (students.length === 0) return;

  const mode = document.querySelector("input[name=mode]:checked").value;
  const className = $("classChoice").value;
  const order = shuffled(students);

  if (mode === "seats") {
    lastResult = { mode, className, items: order.map((name, i) => ({ number: i + 1, name })) };
  } else {
    const groups = [];
    let next = 0;
    for (const size of groupSizes(order.length, Number(mode))) {
      groups.push(order.slice(next, next + size));
      next += size;
    }
    lastResult = { mode, className, items: groups };
  }

  showResult();
  rememberOnPage("result", lastResult);
}

function showResult() {
  const result = $("result");
  result.innerHTML = "";

  $("toChart").disabled = !lastResult || lastResult.mode !== "seats";

  if (!lastResult) {
    result.className = "seats";
    result.innerHTML = '<div class="empty">Choose a class and press Load names.</div>';
    return;
  }

  $("sortLabel").hidden = lastResult.mode !== "seats";
  const everyone = lastResult.mode === "seats" ? lastResult.items.map(item => item.name) : lastResult.items.flat();
  const shown = ClassLists.shortNames(everyone);

  if (lastResult.mode === "seats") {
    result.className = "seats";
    const items = lastResult.items.slice();
    if ($("sortByName").checked) items.sort((a, b) => a.name.localeCompare(b.name));

    for (const item of items) {
      const seat = document.createElement("div");
      seat.className = "seat";
      const number = document.createElement("span");
      number.className = "number";
      number.textContent = item.number;
      const name = document.createElement("span");
      name.textContent = shown.get(item.name);
      seat.append(number, name);
      result.appendChild(seat);
    }
  } else {
    result.className = "groups";
    lastResult.items.forEach((members, i) => {
      const group = document.createElement("div");
      group.className = "group";
      const title = document.createElement("h3");
      title.textContent = `Group ${i + 1}`;
      group.appendChild(title);
      for (const member of members) {
        const line = document.createElement("div");
        line.textContent = shown.get(member);
        group.appendChild(line);
      }
      result.appendChild(group);
    });
  }

  fitResult();
}

// The largest text with which every seat or group fits the window, without scrolling.
// Scrolling is left only when even small text does not fit.
const SMALLEST_TEXT = 11;
const LARGEST_TEXT = 64;

function fitResult() {
  const result = $("result");
  if (!lastResult || !result.clientHeight) return;

  const fits = size => {
    result.style.fontSize = `${size}px`;
    return result.scrollHeight <= result.clientHeight + 1 && result.scrollWidth <= result.clientWidth + 1;
  };

  let low = SMALLEST_TEXT, high = LARGEST_TEXT;
  if (fits(high)) return;
  while (high - low > 0.5) {
    const middle = (low + high) / 2;
    if (fits(middle)) low = middle;
    else high = middle;
  }
  fits(low);
}

// the shuffle this page was showing
async function restoreResult() {
  const saved = await readFromPage("result", null);
  if (!saved || !Array.isArray(saved.items)) return;

  lastResult = saved;
  const radio = document.querySelector(`input[name=mode][value="${saved.mode}"]`);
  if (radio) radio.checked = true;
  showResult();
}

function setUpSeats() {
  $("classChoice").addEventListener("change", onClassChosen);
  $("loadNames").addEventListener("click", loadNames);
  $("columnChoice").addEventListener("change", onColumnChosen);
  $("shuffle").addEventListener("click", shuffle);
  $("sortByName").addEventListener("change", showResult);
  $("toChart").addEventListener("click", seatFromResult);
  new ResizeObserver(fitResult).observe($("result"));
}
