// 1. Get all column containers by their IDs
const TodoContainer = document.getElementById("todo");
const ProcessingContainer = document.getElementById("processing");
const DoneContainer = document.getElementById("done");
const inputField = document.getElementById("input");
const addTaskButton = document.getElementById("addTask");

// 2. Load Tasks from localStorage or initialize an empty array
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Array of all drop zones
const dropZones = [TodoContainer, ProcessingContainer, DoneContainer];

// Global variable to hold the ID of the currently dragged element
let selectedDragItem = null;
let selectedTaskId = null;

function saveTasksToLocalStorage() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}
// clear items
function clearListItems(container) {
  let items = container.querySelectorAll("li");
  items.forEach((item) => item.remove());
}

// ==========================================================
addTaskButton.addEventListener("click", () => {
  const taskTitle = inputField.value.trim();
  if (taskTitle) {
    const newTask = {
      id: Date.now().toString(),
      title: taskTitle,
      status: "todo",
    };
    tasks.push(newTask);
    saveTasksToLocalStorage();
    renderTasks();
    inputField.value = "";
  }
});

// render task
function renderTasks() {
  // clear container
  clearListItems(TodoContainer);
  clearListItems(ProcessingContainer);
  clearListItems(DoneContainer);

  // loop
  tasks.forEach((task) => {
    const listItem = document.createElement("li");
    listItem.setAttribute("data-id", task.id);
    listItem.setAttribute("draggable", "true");

    listItem.className =
      "bg-amber-600 p-2 flex justify-between items-center mb-1";

    listItem.innerHTML = `
        ${task.title}
         <span class="border-2 border-white/50 text-sm rounded bg-white/30 delete-task" data-id="${task.id}">❌</span>
    `;

    switch (task.status) {
      case "todo":
        TodoContainer.appendChild(listItem);
        break;
      case "processing":
        ProcessingContainer.appendChild(listItem);
        break;
      case "done":
        DoneContainer.appendChild(listItem);
    }
  });
  dragStartHandler();
  attachDeleteListeners();
}

function dragStartHandler() {
  let items = document.querySelectorAll("#todo li, #processing li, #done li");

  items.forEach((item) => {
    if (item.hasAttribute("data-drag-listener")) return;
    item.setAttribute("data-drag-listener", "true");

    item.addEventListener("dragstart", (e) => {
      selectedTaskId = e.target.getAttribute("data-id");
        e.dataTransfer.setData("text/plain", selectedTaskId);
      item.style.opacity = "0.5";
    });

    item.addEventListener("dragend", () => {
      selectedTaskId = null;
      item.style.opacity = "1";
    });
  });
}

dropZones.forEach((zone) => {
  zone.addEventListener("dragover", function (e) {
    e.preventDefault();
  });

  zone.addEventListener("drop", (e) => {
    e.preventDefault();
    const taskId = selectedTaskId || e.dataTransfer.getData("text/plain");
    if (!taskId) return;
    const newStatus = zone.id;
    const taskIndex = tasks.findIndex((t) => t.id === taskId);
    if (taskIndex === -1) return;
    tasks[taskIndex].status = newStatus;
    saveTasksToLocalStorage();
    renderTasks();
  });
});

function attachDeleteListeners() {
  document.querySelectorAll(".delete-task").forEach((deleteBtn) => {
    if (deleteBtn.hasAttribute("data-delete-listener")) return;
    deleteBtn.setAttribute("data-delete-listener", "true");
    deleteBtn.addEventListener("click", (e) => {
      const idToDelete = e.target.getAttribute("data-id");
          // filter out the task to delete
      tasks = tasks.filter((t) => t.id != idToDelete);

      saveTasksToLocalStorage();
      renderTasks();
    });
  });
}

renderTasks();
