const STORAGE_KEY = "research-paper-notes";

const form = document.getElementById("paper-form");
const notesList = document.getElementById("notes-list");
const countLabel = document.getElementById("count");
const searchInput = document.getElementById("search-input");
const tagFilter = document.getElementById("tag-filter");
const template = document.getElementById("note-card-template");
const seedDataButton = document.getElementById("seed-data");

const seedNotes = [
  {
    id: crypto.randomUUID(),
    title: "Attention Is All You Need",
    authors: "Vaswani et al.",
    year: 2017,
    venue: "NeurIPS",
    link: "https://arxiv.org/abs/1706.03762",
    tags: ["nlp", "transformer", "deep-learning"],
    summary: "Introduces the Transformer architecture based entirely on attention mechanisms.",
    findings: "Outperformed prior sequence models on translation tasks with better parallelization.",
    limitations: "Early architecture still requires significant computational resources.",
    notes: "Useful baseline paper for almost any modern NLP model discussion.",
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: "The Elements of Statistical Learning",
    authors: "Hastie, Tibshirani, Friedman",
    year: 2009,
    venue: "Springer",
    link: "https://hastie.su.domains/ElemStatLearn/",
    tags: ["statistics", "ml-theory"],
    summary: "Comprehensive treatment of classical and modern statistical learning methods.",
    findings: "Builds intuition behind bias/variance trade-off and model selection strategies.",
    limitations: "Dense for beginners without prior statistical background.",
    notes: "Good source to complement application-heavy deep learning papers.",
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: "Synthetic Seismograms Generated on a Two-Layer Geological Model",
    authors: "Aki, Richards",
    year: 1980,
    venue: "Quantitative Seismology",
    link: "",
    tags: ["geophysics", "seismology", "forward-modeling"],
    summary:
      "Demonstrates how body-wave travel times and amplitudes can be modeled in a simplified two-layer Earth to produce interpretable synthetic seismograms.",
    findings:
      "Shows that interface contrast and layer thickness strongly control reflected and refracted arrivals, enabling parameter sensitivity studies before field inversion.",
    limitations:
      "Two-layer assumptions neglect lateral heterogeneity, attenuation, and complex anisotropy seen in real subsurface environments.",
    notes:
      "Useful teaching example for validating picking workflows and understanding how model parameters map to waveform features.",
    createdAt: new Date().toISOString(),
  },
];

function loadNotes() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveNotes(notes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function collectTags(notes) {
  const allTags = new Set();
  notes.forEach((note) => note.tags.forEach((tag) => allTags.add(tag)));
  return [...allTags].sort((a, b) => a.localeCompare(b));
}

function refreshTagFilter(notes) {
  const previousValue = tagFilter.value;
  const tags = collectTags(notes);

  tagFilter.innerHTML = '<option value="">All tags</option>';
  tags.forEach((tag) => {
    const option = document.createElement("option");
    option.value = tag;
    option.textContent = tag;
    tagFilter.appendChild(option);
  });

  if (tags.includes(previousValue)) {
    tagFilter.value = previousValue;
  }
}

function noteMatchesFilter(note, query, selectedTag) {
  const lowered = query.toLowerCase();
  const haystack = [note.title, note.authors, note.summary, ...note.tags].join(" ").toLowerCase();
  const queryMatch = !query || haystack.includes(lowered);
  const tagMatch = !selectedTag || note.tags.includes(selectedTag);
  return queryMatch && tagMatch;
}

function renderNotes() {
  const notes = loadNotes();
  const query = searchInput.value.trim();
  const selectedTag = tagFilter.value;
  const filtered = notes
    .filter((note) => noteMatchesFilter(note, query, selectedTag))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  notesList.innerHTML = "";

  if (filtered.length === 0) {
    notesList.innerHTML = '<p class="muted">No notes yet. Add your first paper summary.</p>';
  }

  filtered.forEach((note) => {
    const clone = template.content.cloneNode(true);
    clone.querySelector(".note-title").textContent = note.title;
    clone.querySelector(".note-meta").textContent = `${note.authors} • ${note.venue} (${note.year})`;
    clone.querySelector(".note-summary").textContent = note.summary;
    clone.querySelector(".note-findings").textContent = note.findings || "-";
    clone.querySelector(".note-limitations").textContent = note.limitations || "-";
    clone.querySelector(".note-notes").textContent = note.notes || "-";

    const link = clone.querySelector(".note-link");
    link.textContent = note.link || "No link";
    link.href = note.link || "#";
    if (!note.link) {
      link.removeAttribute("target");
      link.removeAttribute("rel");
    }

    const tagsContainer = clone.querySelector(".tags");
    note.tags.forEach((tag) => {
      const chip = document.createElement("span");
      chip.className = "tag";
      chip.textContent = tag;
      tagsContainer.appendChild(chip);
    });

    clone.querySelector(".delete-note").addEventListener("click", () => {
      const updated = loadNotes().filter((item) => item.id !== note.id);
      saveNotes(updated);
      refreshTagFilter(updated);
      renderNotes();
    });

    notesList.appendChild(clone);
  });

  countLabel.textContent = `${filtered.length} of ${notes.length} notes shown`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const payload = new FormData(form);
  const note = {
    id: crypto.randomUUID(),
    title: payload.get("title").toString().trim(),
    authors: payload.get("authors").toString().trim(),
    year: Number(payload.get("year")),
    venue: payload.get("venue").toString().trim(),
    link: payload.get("link").toString().trim(),
    tags: payload
      .get("tags")
      .toString()
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean),
    summary: payload.get("summary").toString().trim(),
    findings: payload.get("findings").toString().trim(),
    limitations: payload.get("limitations").toString().trim(),
    notes: payload.get("notes").toString().trim(),
    createdAt: new Date().toISOString(),
  };

  const notes = loadNotes();
  notes.push(note);
  saveNotes(notes);
  form.reset();
  refreshTagFilter(notes);
  renderNotes();
});

searchInput.addEventListener("input", renderNotes);
tagFilter.addEventListener("change", renderNotes);

seedDataButton.addEventListener("click", () => {
  const existing = loadNotes();
  if (existing.length > 0) return;

  saveNotes(seedNotes);
  refreshTagFilter(seedNotes);
  renderNotes();
});

const initialNotes = loadNotes();
refreshTagFilter(initialNotes);
renderNotes();
