/* Client-side search over search-index.json (built by tools/build_search_index.py).
   No dependencies. Every word in the query must appear in a page; pages are ranked
   by where the words appear (title, then headings, then description, then body). */
(function () {
  const input = document.getElementById("q");
  const status = document.getElementById("search-status");
  const list = document.getElementById("search-results");
  const MAX_RESULTS = 40;
  let pages = null;

  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const terms = (q) => q.toLowerCase().split(/\s+/).map((t) => t.replace(/^[^\w.-]+|[^\w.-]+$/g, "")).filter((t) => t.length > 1);

  function count(haystack, term) {
    let n = 0, i = haystack.indexOf(term);
    while (i !== -1 && n < 20) { n++; i = haystack.indexOf(term, i + term.length); }
    return n;
  }

  function score(page, ts) {
    let total = 0;
    for (const t of ts) {
      const inTitle = page.lt.includes(t), inHead = page.lh.includes(t), inDesc = page.ld.includes(t);
      const inBody = count(page.lb, t);
      if (!inTitle && !inHead && !inDesc && !inBody && !page.lc.includes(t)) return 0; // every word must match
      total += (inTitle ? 12 : 0) + (inHead ? 5 : 0) + (inDesc ? 3 : 0) + Math.min(inBody, 10) + (page.lc.includes(t) ? 2 : 0);
    }
    const phrase = ts.join(" ");
    if (ts.length > 1 && (page.lt.includes(phrase) || page.lh.includes(phrase) || page.lb.includes(phrase))) total += 10;
    return total;
  }

  // A short excerpt around the first matching word, with every query word highlighted.
  function snippet(page, ts) {
    const text = page.b || page.d;
    const lower = page.lb || page.ld;
    let at = -1;
    for (const t of ts) { const i = lower.indexOf(t); if (i !== -1 && (at === -1 || i < at)) at = i; }
    const start = Math.max(0, at - 80);
    let cut = text.slice(start, start + 240);
    if (start > 0) cut = "…" + cut.slice(cut.indexOf(" ") + 1);
    if (start + 240 < text.length) cut += "…";
    return highlight(cut, ts);
  }

  // Split the raw text on the query words and escape each piece, so a word such as
  // "lt" can never land inside an HTML entity.
  function highlight(text, ts) {
    const pattern = [...ts].sort((a, b) => b.length - a.length).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
    return text.split(new RegExp("(" + pattern + ")", "gi"))
      .map((part, i) => (i % 2 ? `<mark>${esc(part)}</mark>` : esc(part))).join("");
  }

  function run() {
    const q = input.value.trim();
    const url = new URL(location.href);
    if (q) url.searchParams.set("q", q); else url.searchParams.delete("q");
    history.replaceState(null, "", url);
    list.replaceChildren();
    if (!pages) return;
    const ts = terms(q);
    if (!ts.length) { status.textContent = `${pages.length} pages indexed. Type at least two letters.`; return; }
    const hits = pages.map((p) => ({ p, s: score(p, ts) })).filter((h) => h.s > 0).sort((a, b) => b.s - a.s);
    status.textContent = hits.length
      ? `${hits.length} page${hits.length === 1 ? "" : "s"} match “${q}”${hits.length > MAX_RESULTS ? `, showing the best ${MAX_RESULTS}` : ""}.`
      : `No pages contain every word of “${q}”. Try fewer or different words.`;
    for (const { p } of hits.slice(0, MAX_RESULTS)) {
      const li = document.createElement("li");
      li.innerHTML = `<a href="${esc(p.u)}">${highlight(p.t, ts)}</a><span class="search-course">${esc(p.c)}</span><p>${snippet(p, ts)}</p>`;
      list.appendChild(li);
    }
  }

  let timer;
  input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(run, 120); });
  document.querySelector(".search-box").addEventListener("submit", (e) => { e.preventDefault(); run(); });

  input.value = new URLSearchParams(location.search).get("q") || "";
  input.focus();

  fetch("search-index.json")
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => {
      // lower-case copies once, so each keystroke only compares strings
      pages = data.map((p) => Object.assign(p, {
        lt: p.t.toLowerCase(), lc: p.c.toLowerCase(), ld: (p.d || "").toLowerCase(),
        lh: p.h.join(" · ").toLowerCase(), lb: (p.b || "").toLowerCase(),
      }));
      run();
    })
    .catch(() => { status.textContent = "The search index could not be loaded. Browse the courses from the catalog instead."; });
})();
