const storageKey = "ruang-notes-v1";
const demoIds = new Set(["n1", "n2", "n3", "n4", "n5", "n6"]);
const $ = selector => document.querySelector(selector);
let notes = readNotes();
let currentId = "";
let toastTimer;

function readNotes() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return saved.filter(note => !demoIds.has(note.id));
  } catch {
    return [];
  }
}

function saveToStorage() {
  localStorage.setItem(storageKey, JSON.stringify(notes));
}

function escapeText(text) {
  return String(text).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function formatDate(timestamp) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(new Date(timestamp));
}

function renderNotes() {
  const search = $("#searchInput").value.trim().toLowerCase();
  const visibleNotes = notes
    .filter(note => `${note.title} ${note.body} ${note.category}`.toLowerCase().includes(search))
    .sort((a, b) => b.time - a.time);

  $("#notesList").innerHTML = visibleNotes.map(note => `
    <article class="saved-note" data-id="${escapeText(note.id)}">
      <button class="note-open" type="button" data-open="${escapeText(note.id)}">
        <strong>${escapeText(note.title || "Tanpa judul")}</strong>
        <span>${escapeText(note.body || "(Kosong)")}</span>
        <small>${escapeText(note.category || "Umum")} · ${formatDate(note.time)}</small>
      </button>
      <button class="delete-note" type="button" data-delete="${escapeText(note.id)}" aria-label="Hapus catatan">Hapus</button>
    </article>
  `).join("");

  $("#emptyState").hidden = visibleNotes.length > 0;
}

function clearEditor() {
  currentId = "";
  $("#noteId").value = "";
  $("#noteTitle").value = "";
  $("#noteBody").value = "";
  $("#noteCategory").value = "Umum";
  $("#saveStatus").textContent = "Catatan baru";
  $("#noteTitle").focus();
}

function openNote(id) {
  const note = notes.find(item => item.id === id);
  if (!note) return;
  currentId = note.id;
  $("#noteId").value = note.id;
  $("#noteTitle").value = note.title || "";
  $("#noteBody").value = note.body || "";
  $("#noteCategory").value = note.category || "Umum";
  $("#saveStatus").textContent = `Disimpan ${formatDate(note.time)}`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("#noteForm").addEventListener("submit", event => {
  event.preventDefault();
  const title = $("#noteTitle").value.trim();
  const body = $("#noteBody").value.trim();
  if (!title && !body) {
    showToast("Tulis judul atau isi catatan dulu");
    return;
  }

  const note = {
    id: currentId || `note-${Date.now()}`,
    title,
    body,
    category: $("#noteCategory").value,
    time: Date.now()
  };
  const oldIndex = notes.findIndex(item => item.id === currentId);
  if (oldIndex >= 0) notes[oldIndex] = note;
  else notes.unshift(note);
  currentId = note.id;
  $("#noteId").value = note.id;
  saveToStorage();
  renderNotes();
  $("#saveStatus").textContent = `Disimpan ${formatDate(note.time)}`;
  showToast("Catatan tersimpan");
});

$("#newNoteBtn").addEventListener("click", clearEditor);
$("#searchInput").addEventListener("input", renderNotes);
$("#notesList").addEventListener("click", event => {
  const openButton = event.target.closest("[data-open]");
  const deleteButton = event.target.closest("[data-delete]");
  if (openButton) openNote(openButton.dataset.open);
  if (deleteButton) {
    notes = notes.filter(note => note.id !== deleteButton.dataset.delete);
    if (currentId === deleteButton.dataset.delete) clearEditor();
    saveToStorage();
    renderNotes();
    showToast("Catatan dihapus");
  }
});

renderNotes();
