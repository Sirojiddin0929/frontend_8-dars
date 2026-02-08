const root = document.querySelector("#app")

if (!root) {
	throw new Error("Missing #app container in index.html")
}


const STORAGE_KEY = "todo-list-tasks"

const loadTasks = () => {
	if (typeof localStorage === "undefined") {
		return []
	}
	try {
		const raw = localStorage.getItem(STORAGE_KEY)
		if (!raw) {
			return []
		}
		const parsed = JSON.parse(raw)
		if (!Array.isArray(parsed)) {
			return []
		}
		return parsed
			.filter((task) => typeof task.text === "string" && task.text.trim())
			.map((task, index) => ({
				id: typeof task.id === "string" && task.id ? task.id : `task-${Date.now()}-${index}`,
				text: task.text.trim(),
				completed: Boolean(task.completed),
				createdAt: task.createdAt || new Date().toISOString(),
			}))
	} catch (error) {
		console.warn("Todo storage load failed", error)
		return []
	}
}

let tasks = loadTasks()
let editingTaskId = null
let editingDraft = ""

const persistTasks = () => {
	if (typeof localStorage === "undefined") {
		return
	}
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
	} catch (error) {
		console.warn("Todo storage save failed", error)
	}
}

const card = document.createElement("section")
card.className = "todo-card theme-sky"
card.setAttribute("aria-label", "Todo app container")

const header = document.createElement("header")
header.className = "todo-header"

const headerTitle = document.createElement("div")
headerTitle.className = "todo-title"

const icon = document.createElement("span")
icon.className = "todo-icon"
icon.textContent = "🗒️"

const title = document.createElement("h1")
title.textContent = "My Todo List"

headerTitle.append(icon, title)

const themeSelect = document.createElement("select")
themeSelect.setAttribute("aria-label", "Theme selector")

const themeOptions = [
	{ value: "sky", label: "sky" },
	{ value: "mink", label: "mink" },
	{ value: "dark", label: "dark" },
]

themeOptions.forEach(({ value, label }) => {
	const option = document.createElement("option")
	option.value = value
	option.textContent = label
	themeSelect.append(option)
})

header.append(headerTitle, themeSelect)

const inputRow = document.createElement("div")
inputRow.className = "todo-input-row"

const addInput = document.createElement("input")
addInput.type = "text"
addInput.placeholder = "Add new..."
addInput.setAttribute("aria-label", "Add new task")

const addButton = document.createElement("button")
addButton.type = "button"
addButton.textContent = "+ Add"

inputRow.append(addInput, addButton)

const toolsRow = document.createElement("div")
toolsRow.className = "todo-tools-row"

const searchInput = document.createElement("input")
searchInput.type = "search"
searchInput.placeholder = "Search..."
searchInput.setAttribute("aria-label", "Search tasks")

const filterSelect = document.createElement("select")
filterSelect.setAttribute("aria-label", "Filter selector")

const filterOptions = [
	{ value: "all", label: "All" },
	{ value: "active", label: "Active" },
	{ value: "completed", label: "Completed" },
]

filterOptions.forEach(({ value, label }) => {
	const option = document.createElement("option")
	option.value = value
	option.textContent = label
	filterSelect.append(option)
})

filterSelect.value = "active"

toolsRow.append(searchInput, filterSelect)

const list = document.createElement("ul")
list.className = "todo-list"

const divider = document.createElement("hr")
divider.className = "todo-divider"

const total = document.createElement("p")
total.className = "todo-total"
total.textContent = "Total: 0"

const actions = document.createElement("div")
actions.className = "todo-actions"

const actionButtons = [
	"Set All Completed",
	"Set All Active",
	"Clear All Completed",
	"Clear All",
]

actionButtons.forEach((label) => {
	const button = document.createElement("button")
	button.type = "button"
	button.textContent = label
	actions.append(button)
})

card.append(header, inputRow, toolsRow, list, divider, total, actions)
root.append(card)

const applyTheme = (theme) => {
	const themes = ["sky", "mink", "dark"]
	card.classList.remove(...themes.map((name) => `theme-${name}`))
	const themeClass = `theme-${theme}`
	card.classList.add(themeClass)
}

themeSelect.addEventListener("change", (event) => {
	applyTheme(event.target.value)
})

applyTheme(themeSelect.value)

let activeFilter = filterSelect.value
let searchTerm = ""

const formatTimestamp = (value) => {
	const candidate = value ? new Date(value) : new Date()
	const isValid = !Number.isNaN(candidate.getTime())
	const date = isValid ? candidate : new Date()
	return date.toLocaleString("en-GB", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
	})
}

const createTaskItem = (task) => {
	const item = document.createElement("li")
	item.className = "todo-item"
	if (task.completed) {
		item.classList.add("todo-item--completed")
	}

	const left = document.createElement("label")
	left.className = "todo-item-left"

	const checkbox = document.createElement("input")
	checkbox.type = "checkbox"
	checkbox.checked = task.completed
	checkbox.dataset.taskId = task.id

	const textWrapper = document.createElement("div")
	textWrapper.className = "todo-item-text"

	const meta = document.createElement("span")
	meta.className = "todo-item-meta"
	meta.textContent = formatTimestamp(task.createdAt)

	const buttons = document.createElement("div")
	buttons.className = "todo-item-buttons"

	const buildDeleteButton = () => {
		const button = document.createElement("button")
		button.type = "button"
		button.textContent = "×"
		button.className = "todo-item-delete"
		button.setAttribute("aria-label", "Delete task")
		button.dataset.taskId = task.id
		button.dataset.action = "delete"
		return button
	}

	if (task.id === editingTaskId) {
		left.classList.add("todo-item-left--editing")
		checkbox.disabled = true

		const input = document.createElement("input")
		input.type = "text"
		input.value = editingDraft
		input.placeholder = "Update task..."
		input.className = "todo-item-edit-input"
		input.dataset.role = "edit-input"

		textWrapper.append(input, meta)

		const saveButton = document.createElement("button")
		saveButton.type = "button"
		saveButton.textContent = "Save"
		saveButton.className = "todo-item-save"
		saveButton.dataset.taskId = task.id
		saveButton.dataset.action = "save"

		const cancelButton = document.createElement("button")
		cancelButton.type = "button"
		cancelButton.textContent = "Cancel"
		cancelButton.className = "todo-item-cancel"
		cancelButton.dataset.taskId = task.id
		cancelButton.dataset.action = "cancel"

		buttons.append(saveButton, cancelButton, buildDeleteButton())
	} else {
		const title = document.createElement("span")
		title.className = "todo-item-title"
		title.textContent = task.text
		textWrapper.append(title, meta)

		const editButton = document.createElement("button")
		editButton.type = "button"
		editButton.textContent = "✎"
		editButton.className = "todo-item-edit"
		editButton.setAttribute("aria-label", "Edit task")
		editButton.dataset.taskId = task.id
		editButton.dataset.action = "edit"

		buttons.append(editButton, buildDeleteButton())
	}

	left.append(checkbox, textWrapper)
	item.append(left, buttons)
	return item
}

const renderTasks = () => {
	list.innerHTML = ""

	if (editingTaskId && !tasks.some((task) => task.id === editingTaskId)) {
		editingTaskId = null
		editingDraft = ""
	}

	const normalizedTerm = searchTerm.trim().toLowerCase()

	const visibleTasks = tasks
		.filter((task) => {
			if (!normalizedTerm) {
				return true
			}
			return task.text.toLowerCase().includes(normalizedTerm)
		})
		.filter((task) => {
			if (activeFilter === "all") {
				return true
			}
			if (activeFilter === "active") {
				return !task.completed
			}
			if (activeFilter === "completed") {
				return task.completed
			}
			return true
		})

	if (visibleTasks.length === 0) {
		const emptyState = document.createElement("li")
		emptyState.textContent = tasks.length ? "No tasks match your filters" : "Empty... add your first task"
		emptyState.style.width = "100%"
		emptyState.style.textAlign = "center"
		emptyState.style.color = "#a0a2b3"
		emptyState.style.padding = "20px 0"
		list.append(emptyState)
	} else {
		visibleTasks.forEach((task) => {
			list.append(createTaskItem(task))
		})
	}

	total.textContent = `Total: ${tasks.length}`

	if (editingTaskId) {
		const editField = list.querySelector('input[data-role="edit-input"]')
		if (editField) {
			const { value } = editField
			editField.focus()
			const length = value.length
			editField.setSelectionRange(length, length)
		}
	}
}

const addTask = () => {
	const text = addInput.value.trim()
	if (!text) {
		return
	}
	const newTask = {
		id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
		text,
		completed: false,
		createdAt: new Date().toISOString(),
	}
	tasks.push(newTask)
	addInput.value = ""
	addInput.focus()
	persistTasks()
	renderTasks()
}

const resetEditingState = () => {
	editingTaskId = null
	editingDraft = ""
}

const startEditingTask = (taskId) => {
	const targetTask = tasks.find((task) => task.id === taskId)
	if (!targetTask) {
		return
	}
	editingTaskId = taskId
	editingDraft = targetTask.text
	renderTasks()
}

const commitEditingTask = () => {
	if (!editingTaskId) {
		return
	}
	const trimmed = editingDraft.trim()
	if (!trimmed) {
		cancelEditingTask()
		return
	}
	tasks = tasks.map((task) =>
		task.id === editingTaskId ? { ...task, text: trimmed } : task,
	)
	resetEditingState()
	persistTasks()
	renderTasks()
}

const cancelEditingTask = () => {
	if (!editingTaskId) {
		return
	}
	resetEditingState()
	renderTasks()
}

addButton.addEventListener("click", addTask)

addInput.addEventListener("keydown", (event) => {
	if (event.key === "Enter") {
		addTask()
	}
})

filterSelect.addEventListener("change", (event) => {
	activeFilter = event.target.value
	renderTasks()
})

searchInput.addEventListener("input", (event) => {
	searchTerm = event.target.value
	renderTasks()
})

list.addEventListener("change", (event) => {
	if (event.target.matches("input[type=checkbox][data-task-id]")) {
		const { taskId } = event.target.dataset
		tasks = tasks.map((task) =>
			task.id === taskId ? { ...task, completed: event.target.checked } : task,
		)
		persistTasks()
		renderTasks()
	}
})

list.addEventListener("click", (event) => {
	const button = event.target.closest("button[data-task-id]")
	if (!button) {
		return
	}
	const { taskId, action } = button.dataset
	if (action === "delete") {
		const removingEditedTask = editingTaskId === taskId
		tasks = tasks.filter((task) => task.id !== taskId)
		if (removingEditedTask) {
			resetEditingState()
		}
		persistTasks()
		renderTasks()
		return
	}
	if (action === "edit") {
		startEditingTask(taskId)
		return
	}
	if (action === "save" && taskId === editingTaskId) {
		commitEditingTask()
		return
	}
	if (action === "cancel" && taskId === editingTaskId) {
		cancelEditingTask()
	}
})

list.addEventListener("input", (event) => {
	if (event.target.matches('input[data-role="edit-input"]')) {
		editingDraft = event.target.value
	}
})

list.addEventListener("keydown", (event) => {
	if (event.target.matches('input[data-role="edit-input"]')) {
		if (event.key === "Enter") {
			event.preventDefault()
			commitEditingTask()
		}
		if (event.key === "Escape") {
			event.preventDefault()
			cancelEditingTask()
		}
	}
})

const [completeAllBtn, activateAllBtn, clearCompletedBtn, clearAllBtn] = actions.querySelectorAll("button")

completeAllBtn.addEventListener("click", () => {
	tasks = tasks.map((task) => ({ ...task, completed: true }))
	persistTasks()
	renderTasks()
})

activateAllBtn.addEventListener("click", () => {
	tasks = tasks.map((task) => ({ ...task, completed: false }))
	persistTasks()
	renderTasks()
})

clearCompletedBtn.addEventListener("click", () => {
	tasks = tasks.filter((task) => !task.completed)
	if (editingTaskId && !tasks.some((task) => task.id === editingTaskId)) {
		resetEditingState()
	}
	persistTasks()
	renderTasks()
})

clearAllBtn.addEventListener("click", () => {
	if (editingTaskId) {
		resetEditingState()
	}
	tasks = []
	persistTasks()
	renderTasks()
})

renderTasks()