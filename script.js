
// ========================================
// NOTES MANAGEMENT APPLICATION
// ========================================

// Get saved notes from LocalStorage
let notes = JSON.parse(localStorage.getItem("notes")) || [];

let editIndex = -1;
let sidebarCategoryFilter = "All";

// Save notes
function saveNotes() {
    localStorage.setItem("notes", JSON.stringify(notes));
}

// ========================================
// ADD OR UPDATE NOTE
// ========================================

function addNote() {

    const title = document.getElementById("noteTitle").value.trim();
    const content = document.getElementById("noteContent").value.trim();
    const category = document.getElementById("noteCategory").value;
    const reminder = document.getElementById("noteReminder").value;

    if (title === "" || content === "") {
        alert("Please enter both title and content!");
        return;
    }

    const note = {
        title: title,
        content: content,
        category: category,
        reminder: reminder,
        pinned: editIndex !== -1 ? notes[editIndex].pinned || false : false,
        notified: editIndex !== -1 ? notes[editIndex].notified || false : false
    };

    // Request notification permission when a reminder is set
    if (reminder && "Notification" in window &&
        Notification.permission === "default") {
        Notification.requestPermission();
    }

    if (editIndex === -1) {
        notes.push(note);
        alert("Note added successfully!");
    } else {
        notes[editIndex] = note;
        editIndex = -1;
        document.getElementById("saveBtn").textContent = "Add Note";
        alert("Note updated successfully!");
    }

    saveNotes();
    clearForm();
    displayNotes();
}

// ========================================
// DISPLAY NOTES
// ========================================

function displayNotes() {

    const container = document.getElementById("notesContainer");
    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");

    if (!container) return;

    const search = searchInput ? searchInput.value.toLowerCase() : "";
    const selectedCategory = categoryFilter
        ? categoryFilter.value
        : "All";

    container.innerHTML = "";

    // Show pinned notes first
    const sortedNotes = notes
        .map((note, index) => ({ note, index }))
        .sort((a, b) => Number(!!b.note.pinned) - Number(!!a.note.pinned));

    sortedNotes.forEach(({ note, index }) => {

        const matchesSearch =
            note.title.toLowerCase().includes(search) ||
            note.content.toLowerCase().includes(search) ||
            note.category.toLowerCase().includes(search);

        const matchesDropdown =
            selectedCategory === "All" ||
            note.category === selectedCategory;

        const matchesSidebar =
            sidebarCategoryFilter === "All" ||
            note.category === sidebarCategoryFilter;

        if (matchesSearch && matchesDropdown && matchesSidebar) {

            const card = document.createElement("div");
            card.className = "note-card";

            const title = document.createElement("h3");
            title.textContent = (note.pinned ? "📌 " : "") + note.title;

            const content = document.createElement("p");
            content.textContent = note.content;

            const category = document.createElement("small");
            category.textContent = "Category: " + note.category;

            const reminder = document.createElement("small");
            reminder.textContent = note.reminder
                ? "Reminder: " + new Date(note.reminder).toLocaleString()
                : "No reminder set";

            const pinButton = document.createElement("button");
            pinButton.textContent = note.pinned ? "Unpin" : "Pin";
            pinButton.className = "pin-btn";

            pinButton.onclick = () => {
                notes[index].pinned = !notes[index].pinned;
                saveNotes();
                displayNotes();
            };

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "edit-btn";
            editButton.onclick = () => editNote(index);

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.onclick = () => deleteNote(index);

            card.append(
                title,
                content,
                category,
                reminder,
                pinButton,
                editButton,
                deleteButton
            );

            container.appendChild(card);
        }
    });

    updateDashboard();
}

// ========================================
// DASHBOARD STATISTICS
// ========================================

function updateDashboard() {

    const totalNotesElement = document.getElementById("totalNotes");
    const pinnedNotesElement = document.getElementById("pinnedNotes");

    if (totalNotesElement) {
        totalNotesElement.textContent = notes.length;
    }

    if (pinnedNotesElement) {
        pinnedNotesElement.textContent =
            notes.filter(note => note.pinned).length;
    }
}

// ========================================
// EDIT NOTE
// ========================================

function editNote(index) {

    const note = notes[index];

    document.getElementById("noteTitle").value = note.title;
    document.getElementById("noteContent").value = note.content;
    document.getElementById("noteCategory").value = note.category;
    document.getElementById("noteReminder").value = note.reminder || "";

    editIndex = index;

    document.getElementById("saveBtn").textContent = "Update Note";

    document.getElementById("noteTitle").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// ========================================
// DELETE NOTE
// ========================================

function deleteNote(index) {

    if (confirm("Are you sure you want to delete this note?")) {

        notes.splice(index, 1);

        saveNotes();
        displayNotes();

        if (editIndex === index) {
            editIndex = -1;
            clearForm();
            document.getElementById("saveBtn").textContent = "Add Note";
        } else if (editIndex > index) {
            editIndex--;
        }
    }
}

// ========================================
// CLEAR FORM
// ========================================

function clearForm() {

    document.getElementById("noteTitle").value = "";
    document.getElementById("noteContent").value = "";
    document.getElementById("noteCategory").value = "Personal";
    document.getElementById("noteReminder").value = "";

    editIndex = -1;
}

// ========================================
// SEARCH AND CATEGORY FILTER
// ========================================

const searchElement = document.getElementById("searchInput");
const categoryElement = document.getElementById("categoryFilter");

if (searchElement) {
    searchElement.addEventListener("input", displayNotes);
}

if (categoryElement) {
    categoryElement.addEventListener("change", displayNotes);
}

// ========================================
// REMINDER SYSTEM
// ========================================

function checkReminders() {

    const currentTime = Date.now();
    let updated = false;

    notes.forEach(note => {

        if (
            note.reminder &&
            !note.notified &&
            new Date(note.reminder).getTime() <= currentTime
        ) {

            if (
                "Notification" in window &&
                Notification.permission === "granted"
            ) {
                new Notification("Notes Reminder", {
                    body: note.title
                });
            } else {
                alert("Reminder: " + note.title);
            }

            note.notified = true;
            updated = true;
        }
    });

    if (updated) {
        saveNotes();
    }
}

// Check reminders every 30 seconds
checkReminders();
setInterval(checkReminders, 30000);

// ========================================
// DARK MODE
// ========================================

function toggleDarkMode() {

    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    localStorage.setItem("darkMode", isDark);

    updateThemeButton();
}

function updateThemeButton() {

    const button = document.getElementById("themeBtn");

    if (!button) return;

    if (document.body.classList.contains("dark-mode")) {
        button.textContent = "☀️ Light Mode";
    } else {
        button.textContent = "🌙 Dark Mode";
    }
}

function loadTheme() {

    if (localStorage.getItem("darkMode") === "true") {
        document.body.classList.add("dark-mode");
    }

    updateThemeButton();
}

// ========================================
// SIDEBAR NAVIGATION
// ========================================

function navigateToSection(section) {

    const target = document.getElementById(section);

    if (target) {
        target.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

// Sidebar links
document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        document.querySelectorAll(".nav-link").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

        const text = this.textContent.trim().toLowerCase();

        if (text.includes("dashboard")) {
            window.scrollTo({ top: 0, behavior: "smooth" });
            sidebarCategoryFilter = "All";
            displayNotes();
        } else if (text.includes("all notes")) {
            sidebarCategoryFilter = "All";
            displayNotes();
            navigateToSection("notesContainer");
        } else if (text.includes("create note")) {
            navigateToSection("noteTitle");
        } else if (text.includes("my notes")) {
            sidebarCategoryFilter = "All";
            displayNotes();
            navigateToSection("notesContainer");
        }
    });
});

// Sidebar category clicks
document.querySelectorAll(".category-list span").forEach(item => {

    item.addEventListener("click", function() {

        const category = this.textContent.trim();

        sidebarCategoryFilter = category;

        if (categoryElement) {
            categoryElement.value = category;
        }

        displayNotes();
        navigateToSection("notesContainer");
    });
});

// New Note button
const newNoteButton = document.querySelector(".new-note-btn");

if (newNoteButton) {
    newNoteButton.addEventListener("click", function() {
        navigateToSection("noteTitle");
    });
}

// ========================================
// INITIAL PAGE LOAD
// ========================================

loadTheme();
displayNotes();
