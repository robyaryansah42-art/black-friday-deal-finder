// Deal Scout — renders the deal board from data.js.
//
// Routes (hash-based, so the static files work opened from disk too):
//   #/            the board: search, filters, sort, deal cards
//   #/deal/<id>   one deal, with the full check details
//
// window.__shotReady flips to true once a render has finished, so a
// screenshot script knows the page is settled.

import { deals } from "./data.js";

const root = document.getElementById("board");

const money = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const stamp = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }) + " UTC";

function verdict(d) {
  const p = pctOff(d);
  if (p >= 50) return { label: "Standout deal", cls: "v-standout", why: "Half price or better." };
  if (p >= 30) return { label: "Solid deal", cls: "v-solid", why: "A real cut, well under the usual price." };
  if (p >= 15) return { label: "Fair deal", cls: "v-fair", why: "A genuine saving, not a doorbuster." };
  return { label: "Small saving", cls: "v-small", why: "A modest cut — check it against other stores." };
}

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// One simple geometric mark per category, drawn here — no images.
const ICONS = {
  TVs: '<rect x="6" y="8" width="52" height="32" rx="3"/><line x1="32" y1="40" x2="32" y2="48"/><line x1="20" y1="48" x2="44" y2="48"/>',
  Audio:
    '<path d="M12 40v-6a20 20 0 0 1 40 0v6"/><rect x="8" y="38" width="10" height="16" rx="4"/><rect x="46" y="38" width="10" height="16" rx="4"/>',
  Gaming:
    '<path d="M16 22h32a10 10 0 0 1 10 10v8a12 12 0 0 1-20 9l-4-5h-4l-4 5a12 12 0 0 1-20-9v-8a10 10 0 0 1 10-10z"/><circle cx="24" cy="32" r="2.4"/><circle cx="40" cy="32" r="2.4"/>',
  Phones: '<rect x="20" y="6" width="24" height="52" rx="4"/><line x1="28" y1="50" x2="36" y2="50"/>',
  "Smart home":
    '<path d="M8 32 32 10l24 22v22a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z"/><rect x="26" y="36" width="12" height="18"/>',
  Kitchen:
    '<path d="M10 26h44v6a18 18 0 0 1-36 0v-6z"/><line x1="14" y1="26" x2="14" y2="18"/><line x1="50" y1="26" x2="50" y2="18"/>',
  Home: '<path d="M10 44 32 14l22 30"/><path d="M16 40v14h32V40"/><rect x="27" y="42" width="10" height="12"/>',
  Toys: '<rect x="10" y="34" width="18" height="18"/><rect x="36" y="34" width="18" height="18"/><rect x="23" y="12" width="18" height="18"/>',
  Tablets: '<rect x="12" y="10" width="40" height="44" rx="3"/><line x1="28" y1="48" x2="36" y2="48"/>',
  Laptops:
    '<rect x="14" y="14" width="36" height="26" rx="2"/><path d="M6 46h52l-4 8H10z"/>',
  Wearables:
    '<rect x="22" y="18" width="20" height="28" rx="6"/><line x1="27" y1="18" x2="27" y2="8"/><line x1="37" y1="18" x2="37" y2="8"/><line x1="27" y1="46" x2="27" y2="56"/><line x1="37" y1="46" x2="37" y2="56"/>',
  Outdoor:
    '<path d="M32 6 14 34h10l-8 14h32l-8-14h10z"/><line x1="32" y1="48" x2="32" y2="56"/>',
  Fitness:
    '<rect x="6" y="26" width="8" height="12"/><rect x="50" y="26" width="8" height="12"/><rect x="14" y="28" width="36" height="8"/>',
  Tools:
    '<path d="M40 8a14 14 0 0 0-13 20L14 41a7 7 0 1 0 10 10l13-13A14 14 0 0 0 50 22l-8 8-6-2-2-6z"/>',
};
const icon = (cat) =>
  `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${
    ICONS[cat] ?? ICONS.Home
  }</svg>`;

const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

const state = { q: "", cat: "All", store: "All", minOff: 0, sort: "pct" };

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter(
    (d) =>
      (state.cat === "All" || d.category === state.cat) &&
      (state.store === "All" || d.store === state.store) &&
      pctOff(d) >= state.minOff &&
      (q === "" || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
  );
  const by = {
    pct: (a, b) => pctOff(b) - pctOff(a),
    saved: (a, b) => saved(b) - saved(a),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  };
  return out.sort(by[state.sort] || by.pct);
}

function card(d) {
  const v = verdict(d);
  return `<article class="card">
    <div class="thumb">${icon(d.category)}<span class="cat">${esc(d.category)}</span></div>
    <div class="card-body">
      <h3><a href="#/deal/${encodeURIComponent(d.id)}">${esc(d.title)}</a></h3>
      <p class="note">${esc(d.note)}</p>
      <p class="price-row"><span class="price">${money(d.price)}</span>
        <s>${money(d.was)}</s>
        <span class="off">${pctOff(d)}% off</span></p>
      <p class="save-line">You save ${money(saved(d))} · <span class="verdict ${v.cls}">${v.label}</span></p>
      <p class="meta"><span class="store">${esc(d.store)}</span> · Checked ${stamp(d.checked)}</p>
      <p class="actions"><a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">See it at ${esc(d.store)} ↗</a>
      <a class="btn ghost" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
    </div>
  </article>`;
}

function boardView() {
  const shown = applyFilters();
  const biggest = deals.reduce((m, d) => (saved(d) > saved(m) ? d : m), deals[0]);
  const avg = Math.round(deals.reduce((s, d) => s + pctOff(d), 0) / deals.length);
  return `
  <section class="hero">
    <h1>Black Friday deals, checked by hand.</h1>
    <p class="lede">Every price below was read from a deals source on 28 November 2026 and
    written down with its store, its usual price and the time it was checked.
    No made-up prices, no dead links — if a price could not be verified, the
    deal is not on this board.</p>
    <ul class="stats">
      <li><strong>${deals.length}</strong> deals</li>
      <li><strong>${stores.length}</strong> stores</li>
      <li><strong>${categories.length}</strong> categories</li>
      <li><strong>${avg}%</strong> average discount</li>
      <li><strong>${money(saved(biggest))}</strong> biggest saving</li>
    </ul>
  </section>
  <section class="controls" aria-label="Search and filter deals">
    <label>Search <input id="q" type="search" placeholder="TV, Dyson, LEGO…" value="${esc(state.q)}"></label>
    <label>Category
      <select id="cat"><option>All</option>${categories
        .map((c) => `<option${c === state.cat ? " selected" : ""}>${esc(c)}</option>`)
        .join("")}</select></label>
    <label>Store
      <select id="store"><option>All</option>${stores
        .map((s) => `<option${s === state.store ? " selected" : ""}>${esc(s)}</option>`)
        .join("")}</select></label>
    <label>Discount
      <select id="minOff">
        <option value="0"${state.minOff === 0 ? " selected" : ""}>Any discount</option>
        <option value="25"${state.minOff === 25 ? " selected" : ""}>25% off or more</option>
        <option value="40"${state.minOff === 40 ? " selected" : ""}>40% off or more</option>
        <option value="50"${state.minOff === 50 ? " selected" : ""}>50% off or more</option>
      </select></label>
    <label>Sort by
      <select id="sort">
        <option value="pct"${state.sort === "pct" ? " selected" : ""}>Biggest % off</option>
        <option value="saved"${state.sort === "saved" ? " selected" : ""}>Biggest $ saved</option>
        <option value="low"${state.sort === "low" ? " selected" : ""}>Lowest price</option>
        <option value="high"${state.sort === "high" ? " selected" : ""}>Highest price</option>
      </select></label>
    <button id="reset" type="button">Reset</button>
  </section>
  <p class="count" id="count">${shown.length} of ${deals.length} deals</p>
  <div class="grid" id="grid">${shown.map(card).join("") || '<p class="empty">No deal matches those filters. Try clearing the search or lowering the discount.</p>'}</div>`;
}

function detailView(d) {
  const v = verdict(d);
  const others = deals.filter(
    (o) => o.id !== d.id && (o.category === d.category || o.title === d.title),
  );
  return `
  <p class="back"><a href="#/">&larr; All deals</a></p>
  <article class="detail">
    <div class="thumb big">${icon(d.category)}<span class="cat">${esc(d.category)}</span></div>
    <div>
      <h1>${esc(d.title)}</h1>
      <p class="note">${esc(d.note)}</p>
      <p class="price-row big-price"><span class="price">${money(d.price)}</span>
        <s>${money(d.was)}</s> <span class="off">${pctOff(d)}% off</span></p>
      <p class="save-line">You save <strong>${money(saved(d))}</strong> off the usual ${money(d.was)}.
        <span class="verdict ${v.cls}">${v.label}</span> — ${v.why}</p>
      <dl class="facts">
        <dt>Store</dt><dd>${esc(d.store)}</dd>
        <dt>Category</dt><dd>${esc(d.category)}</dd>
        <dt>Sale price</dt><dd>${money(d.price)}</dd>
        <dt>Usual price</dt><dd>${money(d.was)}</dd>
        <dt>Discount</dt><dd>${pctOff(d)}% (${money(saved(d))} saved)</dd>
        <dt>Price checked</dt><dd>${stamp(d.checked)}</dd>
        <dt>Read in</dt><dd>${esc(d.source)}</dd>
      </dl>
      <p class="actions"><a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">See it at ${esc(d.store)} ↗</a></p>
      <p class="how"><strong>How this price was checked:</strong> the sale price and the usual
      price above were read from the named source on ${stamp(d.checked)}. The link opens the
      store's own search for this product, so you can confirm the price is still live before
      buying. Prices can change or sell out — this board is a snapshot, not a live feed.</p>
    </div>
  </article>
  ${
    others.length
      ? `<section class="related"><h2>More like this</h2><div class="grid">${others
          .slice(0, 3)
          .map(card)
          .join("")}</div></section>`
      : ""
  }`;
}

function notFound() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?#]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} · Deal Scout`;
    root.innerHTML = found ? detailView(found) : notFound();
  } else {
    document.title = "Deal Scout — Black Friday 2026 deals, checked by hand";
    root.innerHTML = boardView();
    const grid = root.querySelector("#grid");
    const count = root.querySelector("#count");
    const refresh = () => {
      const shown = applyFilters();
      grid.innerHTML =
        shown.map(card).join("") ||
        '<p class="empty">No deal matches those filters. Try clearing the search or lowering the discount.</p>';
      count.textContent = `${shown.length} of ${deals.length} deals`;
    };
    root.querySelector("#q").addEventListener("input", (e) => {
      state.q = e.target.value;
      refresh();
    });
    root.querySelector("#cat").addEventListener("change", (e) => {
      state.cat = e.target.value;
      refresh();
    });
    root.querySelector("#store").addEventListener("change", (e) => {
      state.store = e.target.value;
      refresh();
    });
    root.querySelector("#minOff").addEventListener("change", (e) => {
      state.minOff = Number(e.target.value);
      refresh();
    });
    root.querySelector("#sort").addEventListener("change", (e) => {
      state.sort = e.target.value;
      refresh();
    });
    root.querySelector("#reset").addEventListener("click", () => {
      Object.assign(state, { q: "", cat: "All", store: "All", minOff: 0, sort: "pct" });
      render();
    });
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
