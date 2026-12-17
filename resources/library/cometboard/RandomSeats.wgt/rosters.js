/*
 * Classes... of Random Seats: the classes and their names (the rosters).
 *
 * A class has either the link of a Google Sheet published as CSV, or names typed or pasted
 * here. The order of the list is the order of the class dropdowns, here and in Random Student.
 * The classes themselves are kept by CometBoard (classes.js).
 */
"use strict";

function setFormStatus(text, isError = false) {
  $("formStatus").textContent = text;
  $("formStatus").className = isError ? "error" : "";
}

async function showClasses(selected) {
  const classes = await ClassLists.all();
  const choice = $("classChoice");
  const current = selected || choice.value || await ClassLists.lastClass();
  choice.innerHTML = "";

  for (const entry of classes) {
    const option = document.createElement("option");
    option.value = entry.name;
    option.textContent = entry.name;
    choice.appendChild(option);
  }

  if (classes.length === 0) {
    const option = document.createElement("option");
    option.textContent = "No class yet";
    option.value = "";
    choice.appendChild(option);
  } else if (classes.some(entry => entry.name === current)) {
    choice.value = current;
  }

  const list = $("classList");
  list.innerHTML = classes.length ? "" : "<p>No class yet.</p>";

  classes.forEach((entry, index) => {
    const row = document.createElement("div");
    row.className = "classRow";
    const up = moveButton("▲", "Move up", entry.name, -1, index === 0);
    const down = moveButton("▼", "Move down", entry.name, 1, index === classes.length - 1);
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = entry.name;
    const source = document.createElement("span");
    source.className = "source";
    const count = entry.names ? `${entry.names.length} names` : "not loaded yet";
    source.textContent = entry.link ? `Google Sheet (${count})` : `${count}, typed`;
    source.title = entry.link || "";
    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.addEventListener("click", () => editClass(entry));
    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.addEventListener("click", async () => {
      await ClassLists.remove(entry.name);
      await showClasses();
    });
    row.append(up, down, name, source, edit, remove);
    list.appendChild(row);
  });
}

function moveButton(text, title, className, step, disabled) {
  const button = document.createElement("button");
  button.className = "move";
  button.textContent = text;
  button.title = title;
  button.setAttribute("aria-label", `${title}: ${className}`);
  button.disabled = disabled;
  button.addEventListener("click", async () => {
    if (!(await ClassLists.move(className, step))) {
      setFormStatus("The new order could not be saved. Check that the CometBoard folder can be written.", true);
      return;
    }
    await showClasses();
  });
  return button;
}

function editClass(entry) {
  $("formTitle").textContent = `Edit ${entry.name}`;
  $("className").value = entry.name;
  $("classLink").value = entry.link || "";
  $("classNames").value = entry.link ? "" : (entry.names || []).join("\n");
  setFormStatus("");
}

function clearForm() {
  $("formTitle").textContent = "Add a class";
  $("className").value = "";
  $("classLink").value = "";
  $("classNames").value = "";
  setFormStatus("");
}

async function saveClass() {
  const name = $("className").value.trim();
  const link = $("classLink").value.trim();
  const names = ClassLists.namesFromText($("classNames").value);

  if (!name) {
    setFormStatus("Give the class a name.", true);
    return;
  }
  if (link && !ClassLists.isSheetLink(link)) {
    setFormStatus("The link should be the link of a Google Sheet (https://docs.google.com/spreadsheets/…).", true);
    return;
  }
  if (!link && names.length === 0) {
    setFormStatus("Paste the link of the sheet, or type the names.", true);
    return;
  }

  const previous = await ClassLists.find(name);
  const entry = link ? { name, link } : { name, names };
  // keep the names read from the same sheet, so that the class works before it is loaded again
  if (link && previous && previous.link === link) {
    entry.names = previous.names;
    entry.column = previous.column;
  }

  if (!(await ClassLists.save(entry))) {
    setFormStatus("The class could not be saved. Check that the CometBoard folder can be written.", true);
    return;
  }

  await showClasses(name);
  clearForm();
  setFormStatus(`${name} saved.`);
  setStatus(`${name} saved. Press Load names.`);
}

function setUpRosters() {
  $("openSettings").addEventListener("click", async () => {
    await showClasses();
    $("settings").classList.add("open");
  });
  $("closeSettings").addEventListener("click", async () => {
    $("settings").classList.remove("open");
    await onClassChosen();
  });
  $("saveClass").addEventListener("click", saveClass);
  $("clearForm").addEventListener("click", clearForm);
}
