/*
 * From picture... of Random Seats: a seating chart made from a picture of the room.
 *
 * The boxes of the picture are found on their own (chart.js) and shown dashed; clicking them
 * in the order of their numbers makes the seats. A click where no box was found adds one.
 * A chart made this way keeps the picture; the charts of the chart builder keep only their
 * seats (builder.js).
 *
 * It uses the page of Random Seats: $, placeAt, round, fitStage, showCharts and chooseChart.
 */
"use strict";

const editor = {
  editing: null,   // name of the chart being renumbered, or null for a new chart
  picture: null,   // the picture as data
  boxes: [],       // the boxes found on the picture
  seats: [],       // the numbered seats, in the order of their numbers
};

function setEditorStatus(text, isError = false) {
  $("editorStatus").textContent = text;
  $("editorStatus").className = isError ? "error" : "";
}

function openEditor(existing) {
  editor.editing = existing ? existing.name : null;
  editor.picture = null;
  editor.boxes = [];
  editor.seats = [];
  $("editorTitle").textContent = existing ? `Renumber ${existing.name}` : "New seating chart";
  $("chartName").value = existing ? existing.name : "";
  $("editorImage").removeAttribute("src");
  $("editorStage").style.width = $("editorStage").style.height = "0";
  $("chartEditor").classList.add("open");
  updateEditor();
  if (existing) usePicture(existing.image);
}

function closeEditor() {
  $("chartEditor").classList.remove("open");
}

async function usePicture(picture) {
  try {
    const image = await SeatingChart.loadImage(picture);
    editor.boxes = SeatingChart.findBoxes(image);
  } catch (error) {
    setEditorStatus("This file could not be opened as a picture. Use a PNG or JPG file.", true);
    return;
  }

  editor.picture = picture;
  editor.seats = [];
  $("editorImage").src = picture;
  await $("editorImage").decode().catch(() => {});
  fitStage($("editorArea"), $("editorStage"), $("editorImage"));
  updateEditor();
}

async function onPictureChosen() {
  const file = $("chartFile").files[0];
  $("chartFile").value = "";
  if (!file) return;

  setEditorStatus("Opening the picture…");
  try {
    const picture = await SeatingChart.pictureFromFile(file);
    if (!$("chartName").value.trim()) $("chartName").value = file.name.replace(/\.[^.]+$/, "");
    await usePicture(picture);
  } catch (error) {
    setEditorStatus("This file could not be opened as a picture. Use a PNG or JPG file.", true);
  }
}

function typicalBoxSize() {
  if (!editor.boxes.length) return { w: 0.08, h: 0.1 };
  const middle = list => list.slice().sort((a, b) => a - b)[Math.floor(list.length / 2)];
  return { w: middle(editor.boxes.map(box => box.w)), h: middle(editor.boxes.map(box => box.h)) };
}

function onEditorClick(event) {
  if (!editor.picture) return;

  const rect = $("editorStage").getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  const contains = box => x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;

  if (editor.seats.some(contains)) {
    setEditorStatus(`That box already has a number. Click seat ${editor.seats.length + 1}.`, true);
    return;
  }

  // a box found on the picture, else a box of the usual size around the click
  let box = editor.boxes.find(contains);
  if (!box) {
    const size = typicalBoxSize();
    box = {
      x: Math.min(Math.max(0, x - size.w / 2), 1 - size.w),
      y: Math.min(Math.max(0, y - size.h / 2), 1 - size.h),
      w: size.w,
      h: size.h,
    };
  }

  editor.seats.push({ n: editor.seats.length + 1, x: round(box.x), y: round(box.y), w: round(box.w), h: round(box.h) });
  updateEditor();
}

function updateEditor() {
  const layer = $("editorSeats");
  layer.innerHTML = "";

  const numbered = box => editor.seats.some(seat => Math.abs(seat.x - box.x) < 0.001 && Math.abs(seat.y - box.y) < 0.001);
  const waiting = editor.boxes.filter(box => !numbered(box));

  for (const box of waiting) {
    const outline = document.createElement("div");
    outline.className = "found";
    placeAt(outline, box);
    layer.appendChild(outline);
  }

  for (const seat of editor.seats) {
    const mark = document.createElement("div");
    mark.className = "numbered";
    placeAt(mark, seat);
    const number = document.createElement("span");
    number.textContent = seat.n;
    mark.appendChild(number);
    layer.appendChild(mark);
  }

  const next = editor.seats.length + 1;
  if (!editor.picture) {
    setEditorStatus("Choose a picture of the room with numbered boxes, e.g. a screenshot or a photo of the chart (PNG or JPG).");
  } else if (!editor.boxes.length && !editor.seats.length) {
    setEditorStatus("No boxes were found on this picture. Click the middle of seat 1: a box is added where you click.");
  } else if (waiting.length) {
    setEditorStatus(`${editor.boxes.length} boxes found (dashed). Click the box of seat ${next}, following the numbers of the picture.`);
  } else {
    setEditorStatus(`${editor.seats.length} seats numbered. Press Save chart, or click elsewhere to add seat ${next}.`);
  }

  $("editorSave").disabled = !editor.picture || !editor.seats.length;
  $("editorUndo").disabled = $("editorRestart").disabled = !editor.seats.length;
}

async function saveChart() {
  const name = $("chartName").value.trim();
  if (!name) {
    setEditorStatus("Give the chart a name.", true);
    return;
  }
  if (SeatingChart.isBuiltInName(name)) {
    setEditorStatus(`"${name}" is the name of a chart of CometBoard. Choose another name.`, true);
    return;
  }
  const existing = (await SeatingChart.all()).some(entry => entry.name === name);
  if (existing && name !== editor.editing) {
    setEditorStatus(`There is already a chart called "${name}". Choose another name.`, true);
    return;
  }

  if (!(await SeatingChart.save({ name, image: editor.picture, seats: editor.seats }))) {
    setEditorStatus("The chart could not be saved. Check that the CometBoard folder can be written.", true);
    return;
  }
  if (editor.editing && editor.editing !== name) await SeatingChart.remove(editor.editing);

  closeEditor();
  await showCharts(name);
  await chooseChart();
}

function setUpEditor() {
  $("choosePicture").addEventListener("click", () => $("chartFile").click());
  $("chartFile").addEventListener("change", onPictureChosen);
  $("editorStage").addEventListener("click", onEditorClick);
  $("editorUndo").addEventListener("click", () => { editor.seats.pop(); updateEditor(); });
  $("editorRestart").addEventListener("click", () => { editor.seats = []; updateEditor(); });
  $("editorCancel").addEventListener("click", closeEditor);
  $("editorSave").addEventListener("click", saveChart);
  new ResizeObserver(() => fitStage($("editorArea"), $("editorStage"), $("editorImage"))).observe($("editorArea"));
}
