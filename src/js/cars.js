import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "./firebase-config.js";

const carsCollection = collection(db, "cars");
const carForm = document.querySelector("#car-form");
const carsTbody = document.querySelector("#cars-tbody");
const messageEl = document.querySelector("#cars-message");
const logoutBtn = document.querySelector("#logout-btn");

let cars = [];
let editingId = null;

function showMessage(text) {
  messageEl.textContent = text;
  messageEl.classList.remove("hidden");
}

function hideMessage() {
  messageEl.textContent = "";
  messageEl.classList.add("hidden");
}

function createCellInput(value, type = "text", mode = "") {
  const input = document.createElement("input");
  input.type = type;
  input.value = value;
  input.className =
    "w-full h-9 px-2.5 bg-surface border border-primary rounded-md text-sm " +
    "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary";
  if (mode === "year") {
    input.min = "1000";
    input.max = "2100";
  }
  if (mode === "price") {
    input.min = "0";
  }
  input.required = true;
  return input;
}

function createActionButton(label, title, classes, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = label;
  btn.title = title;
  btn.setAttribute("aria-label", title);
  btn.className = classes;
  btn.addEventListener("click", onClick);
  return btn;
}

function renderCars() {
  carsTbody.replaceChildren();

  if (cars.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.className = "py-6 px-4 text-center text-sm";
    td.textContent = "Автомобилей пока нет";
    tr.appendChild(td);
    carsTbody.appendChild(tr);
    return;
  }

  for (const car of cars) {
    const tr = document.createElement("tr");
    const isEditing = editingId === car.id;

    if (isEditing) {
      const brandInput = createCellInput(car.brand, "text");
      const modelInput = createCellInput(car.model, "text");
      const yearInput = createCellInput(String(car.year), "number", "year");
      const priceInput = createCellInput(String(car.price), "number", "price");

      for (const control of [brandInput, modelInput, yearInput, priceInput]) {
        const td = document.createElement("td");
        td.className = "py-2.5 px-3";
        td.appendChild(control);
        tr.appendChild(td);
      }

      const actionsTd = document.createElement("td");
      actionsTd.className = "py-2.5 px-4 text-right whitespace-nowrap";

      const saveBtn = createActionButton(
        "√",
        "Сохранить",
        "inline-flex items-center justify-center w-8 h-8 font-bold text-surface bg-primary rounded-md cursor-pointer hover:brightness-90",
        () => saveCar(car.id, brandInput, modelInput, yearInput, priceInput, saveBtn)
      );

      actionsTd.appendChild(saveBtn);
      tr.appendChild(actionsTd);
    } else {
      for (const value of [car.brand, car.model, String(car.year), String(car.price)]) {
        const td = document.createElement("td");
        td.className = "py-3 px-4";
        td.textContent = value;
        tr.appendChild(td);
      }

      const actionsTd = document.createElement("td");
      actionsTd.className = "py-3 px-4 text-right whitespace-nowrap space-x-2";

      const editBtn = createActionButton(
        "Изменить",
        "Изменить автомобиль",
        "h-8 px-3 text-xs font-semibold text-primary border border-accent rounded-md cursor-pointer hover:bg-bg",
        () => {
          editingId = car.id;
          renderCars();
        }
      );

      const deleteBtn = createActionButton(
        "Удалить",
        "Удалить автомобиль",
        "h-8 px-3 text-xs font-semibold text-danger border border-accent rounded-md cursor-pointer hover:bg-danger/10",
        () => removeCar(car.id, deleteBtn)
      );

      actionsTd.append(editBtn, deleteBtn);
      tr.appendChild(actionsTd);
    }

    carsTbody.appendChild(tr);
  }
}

async function loadCars() {
  hideMessage();
  try {
    const snapshot = await getDocs(carsCollection);
    cars = snapshot.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    }));
    renderCars();
  } catch {
    showMessage("Не удалось загрузить список автомобилей");
  }
}

carForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideMessage();

  const submitBtn = carForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  const newCar = {
    brand: carForm.elements.brand.value.trim(),
    model: carForm.elements.model.value.trim(),
    year: Number(carForm.elements.year.value),
    price: Number(carForm.elements.price.value),
  };

  try {
    const docRef = await addDoc(carsCollection, newCar);
    cars.push({ id: docRef.id, ...newCar });
    carForm.reset();
    renderCars();
  } catch {
    showMessage("Не удалось добавить автомобиль");
  } finally {
    submitBtn.disabled = false;
  }
});

async function saveCar(id, brandInput, modelInput, yearInput, priceInput, saveBtn) {
  hideMessage();

  const brand = brandInput.value.trim();
  const model = modelInput.value.trim();
  const year = Number(yearInput.value);
  const price = Number(priceInput.value);

  if (!brand || !model || !Number.isFinite(year) || !Number.isFinite(price)) {
    showMessage("Заполните все поля корректно");
    return;
  }

  saveBtn.disabled = true;
  const updatedCar = { brand, model, year, price };

  try {
    await updateDoc(doc(db, "cars", id), updatedCar);
    cars = cars.map((item) => (item.id === id ? { id, ...updatedCar } : item));
    editingId = null;
    renderCars();
  } catch {
    showMessage("Не удалось сохранить изменения");
    saveBtn.disabled = false;
  }
}

async function removeCar(id, deleteBtn) {
  hideMessage();
  deleteBtn.disabled = true;

  try {
    await deleteDoc(doc(db, "cars", id));
    cars = cars.filter((item) => item.id !== id);
    if (editingId === id) {
      editingId = null;
    }
    renderCars();
  } catch {
    showMessage("Не удалось удалить автомобиль");
    deleteBtn.disabled = false;
  }
}

logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "./index.html";
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "./index.html";
    return;
  }

  try {
    const userSnap = await getDoc(doc(db, "users", user.uid));
    if (!userSnap.exists() || userSnap.data().role !== "admin") {
      await signOut(auth);
      window.location.href = "./index.html";
      return;
    }
    await loadCars();
  } catch {
    showMessage("Ошибка проверки прав доступа");
  }
});