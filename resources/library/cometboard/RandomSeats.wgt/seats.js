/*
 * Seats & Groups of Random Seats: the class, the shuffle and its result.
 *
 * A shuffle gives every student of the class a seat number (1 to the size of the class) or
 * puts the class in random groups of 2, 3 or 4. The result is kept with the page, and seat
 * numbers can be placed on the seating chart (chartview.js). The names come from the class
 * itself (classes.js); nothing is loaded from anywhere.
 */
"use strict";

let students = [];       // names of the class chosen
let lastResult = null;   // { mode, className, items } shown and kept with the page

function setStatus(text, isError = false) {
  $("status").textContent = text;
  $("status").className = isError ? "error" : "";
}

// the class chosen is the one shuffled: its names are the ones used from now on
async function useChosenClass() {
  const entry = await chosenClass();
  useNames(namesOfClass(entry));
  if (!entry) setStatus("No class yet. Add your classes with Classes…");
}

function selectClass(name) {
  const choice = $("classChoice");
  if ([...choice.options].some(option => option.value === name)) choice.value = name;
}

// --- the class shown -------------------------------------------------------

function useNames(names) {
  students = names;
  $("shuffle").disabled = students.length === 0;
  setStatus(students.length ? `${students.length} students.` : "This class has no names yet. Add them with Classes…");
}

// the class chosen changed: its names and its seating are the ones shown from now on
async function onClassChosen() {
  const entry = await chosenClass();
  students = [];
  $("shuffle").disabled = true;
  lastResult = null;
  showResult();
  rememberShowing();

  if (!entry) return;
  await ClassLists.setLastClass(entry.name);
  useNames(namesOfClass(entry));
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
    result.innerHTML = '<div class="empty">Choose a class and press Shuffle.</div>';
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
  $("shuffle").addEventListener("click", shuffle);
  $("sortByName").addEventListener("change", showResult);
  $("toChart").addEventListener("click", seatFromResult);
  new ResizeObserver(fitResult).observe($("result"));
}
