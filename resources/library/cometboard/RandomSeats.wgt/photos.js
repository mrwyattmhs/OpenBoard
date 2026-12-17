/*
 * Photos of the students in Random Seats: the Photos panel lists the students of the class
 * chosen, and each one gets a photo pasted from the clipboard (Paste, or Ctrl+V when the board
 * leaves it the key), dropped as a file or chosen as a file. The photos are shown on the
 * seating chart and by Random Student. They are kept by CometBoard (classes.js).
 *
 * It uses the page of Random Seats (index.html): $, chosenClass, setStatus and drawChart.
 */
"use strict";

const photoPanel = {
  className: "",    // the class whose photos are shown
  names: [],        // its students, by name
  selected: null,   // the student a pasted picture goes to
};

function setPhotosStatus(text, isError = false) {
  $("photosStatus").textContent = text;
  $("photosStatus").className = isError ? "error" : "";
}

async function openPhotos() {
  const entry = await chosenClass();
  if (!entry) {
    setStatus("Add a class first with Classes…", true);
    return;
  }

  let names = entry.names || [];
  if (!names.length && entry.link) {
    try {
      names = await ClassLists.loadNames(entry);
    } catch (error) {
      names = [];
    }
  }
  if (!names.length) {
    setStatus(`Load the names of ${entry.name} first.`, true);
    return;
  }

  photoPanel.className = entry.name;
  photoPanel.names = names.slice().sort((a, b) => a.localeCompare(b));
  photoPanel.selected = null;
  $("photosTitle").textContent = `Photos of ${entry.name}`;
  $("photos").classList.add("open");
  await showPhotos();
}

function closePhotos() {
  $("photos").classList.remove("open");
  if ($("chartTab").classList.contains("active")) drawChart();
}

async function showPhotos() {
  const { className, names } = photoPanel;
  const found = await Promise.all(names.map(name => ClassLists.photo(className, name)));
  const list = $("photoList");
  list.innerHTML = "";
  names.forEach((name, i) => list.appendChild(photoCard(name, found[i])));

  const count = found.filter(Boolean).length;
  setPhotosStatus(`${count} of ${names.length} students have a photo. Copy a picture, then press Paste under ` +
                  "the student, or drop a picture file on the student.");
}

function photoButton(text, title, action) {
  const button = document.createElement("button");
  button.textContent = text;
  button.title = title;
  button.addEventListener("click", event => {
    event.stopPropagation();
    action();
  });
  return button;
}

function photoCard(name, picture) {
  const card = document.createElement("div");
  card.className = "photoCard" + (name === photoPanel.selected ? " selected" : "");

  const frame = document.createElement("div");
  frame.className = "photoFrame";
  if (picture) {
    const image = document.createElement("img");
    image.src = picture;
    image.alt = name;
    frame.appendChild(image);
  } else {
    frame.textContent = "No photo";
  }

  const who = document.createElement("div");
  who.className = "who";
  who.textContent = name;
  who.title = name;

  const buttons = document.createElement("div");
  buttons.className = "photoButtons";
  const paste = photoButton("Paste", "Paste the picture copied", () => pastePhoto(name));
  const file = photoButton("File…", "Choose a picture file", () => {
    photoPanel.selected = name;
    $("photoFile").click();
  });
  const remove = photoButton("✕", "Remove the photo", () => savePhoto(name, ""));
  remove.disabled = !picture;
  buttons.append(paste, file, remove);

  card.append(frame, who, buttons);
  card.addEventListener("click", () => selectCard(name, card));
  card.addEventListener("dragover", event => {
    event.preventDefault();
    card.classList.add("dropping");
  });
  card.addEventListener("dragleave", () => card.classList.remove("dropping"));
  card.addEventListener("drop", event => {
    event.preventDefault();
    card.classList.remove("dropping");
    const dropped = event.dataTransfer.files[0];
    if (dropped) usePhoto(name, dropped);
  });
  return card;
}

function selectCard(name, card) {
  photoPanel.selected = name;
  for (const other of document.querySelectorAll(".photoCard")) other.classList.toggle("selected", other === card);
}

async function pastePhoto(name) {
  photoPanel.selected = name;
  const data = await ClassLists.clipboardPhoto().catch(() => "");
  if (!data) {
    setPhotosStatus("There is no picture to paste. Copy one first, e.g. with Windows + Shift + S.", true);
    return;
  }
  await savePhoto(name, data);
}

async function usePhoto(name, source) {
  try {
    await savePhoto(name, await ClassLists.photoFrom(source));
  } catch (error) {
    setPhotosStatus("This file could not be opened as a picture. Use a PNG or JPG file.", true);
  }
}

async function savePhoto(name, data) {
  photoPanel.selected = name;
  if (!(await ClassLists.setPhoto(photoPanel.className, name, data))) {
    setPhotosStatus("The photo could not be saved. Check that the CometBoard folder can be written.", true);
    return;
  }
  await showPhotos();
}

// Ctrl+V, when the board leaves the key to the application: the picture goes to the student selected
function onPaste(event) {
  if (!$("photos").classList.contains("open") || photoPanel.selected === null) return;
  const item = [...event.clipboardData.items].find(entry => entry.type.startsWith("image/"));
  if (!item) return;
  event.preventDefault();
  usePhoto(photoPanel.selected, item.getAsFile());
}

function setUpPhotos() {
  $("openPhotos").addEventListener("click", openPhotos);
  $("closePhotos").addEventListener("click", closePhotos);
  $("photoFile").addEventListener("change", () => {
    const chosen = $("photoFile").files[0];
    $("photoFile").value = "";
    if (chosen && photoPanel.selected !== null) usePhoto(photoPanel.selected, chosen);
  });
  document.addEventListener("paste", onPaste);
}
