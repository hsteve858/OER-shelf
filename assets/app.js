const state = { resources: [], view: "shelf" };
const $ = (selector) => document.querySelector(selector);
const grid = $("#resource-grid");
const search = $("#search");
const topicFilter = $("#topic-filter");
const typeFilter = $("#type-filter");

function unique(values) {
  return [...new Set(values.flat())].sort((a,b) => a.localeCompare(b));
}
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function cardTemplate(item) {
  return `<article class="resource-card">
    <div class="card-top"><span class="card-number">NO. ${String(item.pathway || "—").padStart(2,"0")}</span><span class="tag">${escapeHtml(item.type)}</span></div>
    <div><h3>${escapeHtml(item.title)}</h3><div class="card-creator">${escapeHtml(item.creator)}${item.year ? ` · ${item.year}` : ""}</div></div>
    <p class="card-description">${escapeHtml(item.description)}</p>
    <div class="card-bottom"><span class="card-meta">${escapeHtml(item.level)} · ${escapeHtml(item.time)}</span><button class="detail-button" type="button" data-id="${escapeHtml(item.id)}">View details ↗</button></div>
  </article>`;
}
const bookColors = ["#73202b","#24574f","#2b3442","#9a4a22","#5a3d63","#6b5a24","#1f4b6e","#3f5a2e"];
function bookTemplate(item) {
  const n = state.resources.indexOf(item);
  const height = 250 + (n * 37) % 51;
  const width = Math.min(78, 52 + Math.round(item.title.length / 3)) + (n % 3) * 4;
  const label = `${item.title}, ${item.creator}. View details${item.pathway ? `. Pathway step ${item.pathway}` : ""}`;
  return `<div class="book-slot"><button class="book" type="button" data-id="${escapeHtml(item.id)}" aria-label="${escapeHtml(label)}" style="--c:${bookColors[n % bookColors.length]};--h:${height}px;--w:${width}px">
    ${item.pathway ? `<span class="book-slip">${item.pathway}</span>` : ""}
    <span class="book-pop" aria-hidden="true">${escapeHtml(item.title)}</span>
    <span class="book-title">${escapeHtml(item.spine || item.title)}</span>
    <span class="book-creator">${escapeHtml(item.creator.split(",")[0])}</span>
  </button></div>`;
}
function filteredResources() {
  const term = search.value.trim().toLowerCase();
  const topic = topicFilter.value;
  const type = typeFilter.value;
  return state.resources.filter(item => {
    const haystack = [item.title,item.creator,item.description,item.type,item.license,item.access,...item.topics].join(" ").toLowerCase();
    return (!term || haystack.includes(term)) && (!topic || item.topics.includes(topic)) && (!type || item.type === type);
  });
}
function render() {
  const items = filteredResources();
  const isList = state.view === "list";
  grid.className = isList ? "resource-grid list-view" : "bookshelf";
  grid.hidden = items.length === 0;
  if (isList) {
    grid.innerHTML = items.map(cardTemplate).join("");
  } else {
    // Each shelf has a brass plate and a short description. To change them, edit the words here.
    const shelves = [
      ["Start here", "Guides, textbooks and repositories, numbered in reading order", items.filter(item => item.pathway)],
      ["Journals & open media", "Research journals, images and other media", items.filter(item => !item.pathway && item.shelf !== "subjects")],
      ["Subjects & disciplines", "Higher education resources by field of study", items.filter(item => item.shelf === "subjects")]
    ];
    grid.innerHTML = shelves.filter(([, , books]) => books.length)
      .map(([label, about, books]) => `<div role="group" aria-label="${label}"><div class="shelf-row">${books.map(bookTemplate).join("")}</div><div class="shelf-ledge"><h3 class="shelf-plate">${label}</h3><p>${about}</p></div></div>`)
      .join("");
  }
  $("#result-count").textContent = `Showing ${items.length} of ${state.resources.length} resources`;
  $("#empty-state").hidden = items.length !== 0;
  document.querySelectorAll(".view-button").forEach(button => {
    const active = button.dataset.view === state.view;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}
function showDetails(id) {
  const item = state.resources.find(resource => resource.id === id);
  if (!item) return;
  $("#dialog-content").innerHTML = `
    <div class="dialog-kicker">${escapeHtml(item.type)} · ${escapeHtml(item.level)}</div>
    <h2>${escapeHtml(item.title)}</h2>
    <p class="card-creator">${escapeHtml(item.creator)}${item.year ? ` · ${item.year}` : ""}</p>
    <p class="dialog-description">${escapeHtml(item.description)}</p>
    <dl class="detail-list">
      <div><dt>Topic</dt><dd>${escapeHtml(item.topics.join(", "))}</dd></div>
      <div><dt>Estimated time</dt><dd>${escapeHtml(item.time)}</dd></div>
      <div><dt>Access</dt><dd>${escapeHtml(item.access)}</dd></div>
      <div><dt>License</dt><dd>${escapeHtml(item.license)}</dd></div>
      <div><dt>Suggested pathway</dt><dd>${item.pathway ? `Step ${item.pathway}` : "Browse freely"}</dd></div>
      <div><dt>Last checked</dt><dd>${escapeHtml(item.verified)}</dd></div>
    </dl>
    <p class="dialog-note"><strong>Curator's note:</strong> ${escapeHtml(item.notes)}</p>
    <a class="dialog-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">Visit resource ↗</a>`;
  $("#resource-dialog").showModal();
}
async function init() {
  try {
    const response = await fetch("data/resources.json");
    if (!response.ok) throw new Error(`Could not load resource data (${response.status})`);
    state.resources = await response.json();
    topicFilter.innerHTML += unique(state.resources.flatMap(item => item.topics)).map(topic => `<option value="${escapeHtml(topic)}">${escapeHtml(topic)}</option>`).join("");
    typeFilter.innerHTML += unique(state.resources.map(item => item.type)).map(type => `<option value="${escapeHtml(type)}">${escapeHtml(type)}</option>`).join("");
    render();
  } catch (error) {
    grid.innerHTML = `<div class="empty-state"><strong>The collection couldn't load.</strong><p>Run this site from a local web server or publish it on GitHub Pages. ${escapeHtml(error.message)}</p></div>`;
  }
}
search.addEventListener("input", render);
topicFilter.addEventListener("change", render);
typeFilter.addEventListener("change", render);
$("#clear-filters").addEventListener("click", () => { search.value = ""; topicFilter.value = ""; typeFilter.value = ""; render(); });
document.querySelectorAll(".view-button").forEach(button => button.addEventListener("click", () => { state.view = button.dataset.view; render(); }));
grid.addEventListener("click", event => { const button = event.target.closest("[data-id]"); if (button) showDetails(button.dataset.id); });
$(".dialog-close").addEventListener("click", () => $("#resource-dialog").close());
$("#resource-dialog").addEventListener("click", event => { if (event.target === $("#resource-dialog")) $("#resource-dialog").close(); });
init();
