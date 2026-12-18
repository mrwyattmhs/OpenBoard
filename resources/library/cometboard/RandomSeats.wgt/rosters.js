/*
 * Classes... of Random Seats: the classes and their names (the rosters).
 *
 * A class is a name and the names of its students, typed or pasted here. The order of the
 * list is the order of the class dropdowns, here and in Random Student. The classes are kept
 * by CometBoard on this computer (classes.js).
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
    source.textContent = `${(entry.names || []).length} names`;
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
  $("classNames").value = (entry.names || []).join("\n");
  setFormStatus("");
}

function clearForm() {
  $("formTitle").textContent = "Add a class";
  $("className").value = "";
  $("classNames").value = "";
  setFormStatus("");
}

async function saveClass() {
  const name = $("className").value.trim();
  const names = ClassLists.namesFromText($("classNames").value);

  if (!name) {
    setFormStatus("Give the class a name.", true);
    return;
  }
  if (names.length === 0) {
    setFormStatus("Type or paste the names of the class, one student per line.", true);
    return;
  }

  if (!(await ClassLists.save({ name, names }))) {
    setFormStatus("The class could not be saved. Check that the CometBoard folder can be written.", true);
    return;
  }

  await showClasses(name);
  clearForm();
  setFormStatus(`${name} saved, ${names.length} students.`);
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
