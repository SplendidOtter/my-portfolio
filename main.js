/* =========================================================
   1. CONTENT: edit these lists, every page builds itself
   SECTIONS: id | title | intro (cards) | details (HTML, section page)
   PROJECTS: id | sec (a SECTIONS id) | title | status | summary (card)
             specs [[label,value]] (first 3 show on card) | img (cover photo path)
             gallery [paths] (project page) | notes (inspector) | details (HTML, project page)
   URLs:  project.html?id=DRN-01   section.html?s=drones
   ========================================================= */
const SECTIONS = [
  { id: "engineering", title: "Engineering",          intro: "Learning to design machines that do something.", details: "" },
  { id: "experiments", title: "Personal Experiments", intro: "Built for fun, no grade attached.",              details: "" },
  { id: "drones",      title: "Drones",               intro: "Airframes, flight controllers, tuning.",         details: "" },
  { id: "pullers",     title: "Aggie Pullers",        intro: "Team builds.",                                   details: "" },
  { id: "side-quests", title: "Side Quests",          intro: "Everything else.",                               details: "" },
];
const PROJECTS = [
  { id: "ENG-01", sec: "engineering", title: "Project title", status: "ACTIVE",
    summary: "One-line description of what it is.",
    specs: [["Tools", "Python, SolidWorks"], ["Role", "Lead"], ["Year", "2026"]],
    img: "", gallery: [], notes: "Short note shown in the inspector.",
    details: "<p>Long write-up for the full project page: goals, process, results, what broke.</p>" },
  { id: "EXP-01", sec: "experiments", title: "Morse Pi Device", status: "PLANNED",
    summary: "Always-on beeper that talks to a friend's Pi.",
    specs: [["Board", "Pi Zero W"], ["Link", "Wi-Fi"], ["Output", "Piezo buzzer"]],
    img: "", gallery: [], notes: "", details: "<p>Full write-up goes here.</p>" },
  { id: "EXP-02", sec: "experiments", title: "Weather Balloon", status: "PLANNED",
    summary: "Send a payload to the edge of space and recover it.",
    specs: [["Timeline", "Winter break 2026"], ["Payload", "TBD"], ["Tracking", "TBD"]],
    img: "", gallery: [], notes: "", details: "<p>Full write-up goes here.</p>" },
  { id: "DRN-01", sec: "drones", title: "Drone build", status: "DRAFT", summary: "Placeholder entry.",
    specs: [["Frame", "-"], ["FC", "-"], ["Weight", "-"]], img: "", gallery: [], notes: "", details: "" },
  { id: "PUL-01", sec: "pullers", title: "Puller project", status: "DRAFT", summary: "Placeholder entry.",
    specs: [["Role", "-"], ["Class", "-"], ["Year", "-"]], img: "", gallery: [], notes: "", details: "" },
  { id: "SDQ-01", sec: "side-quests", title: "Side quest", status: "DRAFT", summary: "Placeholder entry.",
    specs: [["Type", "-"], ["Year", "-"], ["Status", "-"]], img: "", gallery: [], notes: "", details: "" },
];

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const param = k => new URLSearchParams(location.search).get(k);
const sec = id => SECTIONS.find(s => s.id === id);
const proj = id => PROJECTS.find(p => p.id.toLowerCase() === String(id).toLowerCase());
const inSec = s => PROJECTS.filter(p => p.sec === s.id);
const rows = specs => specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
const pic = (src, alt = "") => `<div class="media">${src ? `<img src="${src}" alt="${alt}">` : '<span class="lbl">NO IMAGE · SET img IN main.js</span>'}</div>`;
const card = p => `<button class="card" data-id="${p.id}">
  <div class="ct"><span class="lbl">${p.id}</span><span class="st">${p.status}</span></div>
  <h3>${p.title}</h3><p>${p.summary}</p><dl>${rows(p.specs.slice(0, 3))}</dl><span class="go lbl">INSPECT ↗</span></button>`;
const grid = list => `<div class="grid">${list.map(card).join("") || '<div class="empty lbl">NO ENTRIES</div>'}</div>`;

/* =========================================================
   2. SHARED CHROME: top bar, line-arrow cursor, inspector
   ========================================================= */
document.body.insertAdjacentHTML("afterbegin", `
<header class="bar"><a class="logo" id="logo" href="index.html">ANSHUL DASYAM<span>/ PORTFOLIO</span></a>
  <nav><a href="index.html#engineering">PROJECTS</a><a href="thoughts.html">THOUGHTS</a><a href="about.html">ABOUT</a></nav>
  <div class="tel lbl"><span>30.628°N 96.334°W</span><span>SCR <b id="t-scr">000%</b></span><span>XY <b id="t-xy">0000,0000</b></span><span><b id="t-clk">--:--:--</b></span></div><i id="prog"></i></header>
<div id="cur"></div><div id="dot"></div>`);
document.body.insertAdjacentHTML("beforeend", `
<dialog id="insp"><div class="grip" id="grip" title="Drag to resize"></div><div class="ipane">
  <div class="ih"><span class="lbl" id="i-id"></span><span><a class="btn" id="i-full" href="#">OPEN FULL PAGE ↗</a><button class="btn" id="i-close">CLOSE ✕</button></span></div>
  <div class="ib" id="i-body"></div></div></dialog>`);

/* ---------- inspector: open, close, drag-to-resize ---------- */
const insp = $("#insp");
window.inspect = id => {
  const p = proj(id); if (!p) return false;
  $("#i-id").textContent = p.id + " · " + p.status;
  $("#i-full").href = "project.html?id=" + p.id;
  $("#i-body").innerHTML = `<span class="lbl">${sec(p.sec).title}</span><h3>${p.title}</h3>${pic(p.img, p.title)}
    <dl class="tbl">${rows(p.specs)}</dl><p class="notes">${p.summary} ${p.notes}</p>`;
  insp.showModal(); return true;
};
$("#i-close").onclick = () => insp.close();
insp.addEventListener("click", e => e.target === insp && insp.close());   // click the dimmed backdrop to close
const setW = w => { w = Math.min(innerWidth * .95, Math.max(360, w)); insp.style.width = w + "px"; try { localStorage.setItem("inspW", w); } catch {} };
try { const w = localStorage.getItem("inspW"); if (w) setW(+w); } catch {}
$("#grip").addEventListener("pointerdown", e => {
  const g = e.currentTarget; g.setPointerCapture(e.pointerId); g.classList.add("drag");
  const mv = ev => setW(innerWidth - ev.clientX);
  const up = () => { g.classList.remove("drag"); g.removeEventListener("pointermove", mv); g.removeEventListener("pointerup", up); };
  g.addEventListener("pointermove", mv); g.addEventListener("pointerup", up);
});
/* card clicks: inspector on the home page, full page on section pages (body data-nav="page") */
document.addEventListener("click", e => {
  const c = e.target.closest(".card"); if (!c) return;
  document.body.dataset.nav === "page" ? location.href = "project.html?id=" + c.dataset.id : inspect(c.dataset.id);
});

/* =========================================================
   3. PAGE BUILDERS (each only runs if its container exists)
   ========================================================= */
if ($("#sections")) {                                   // ---- home page
  $("#index").innerHTML = SECTIONS.map((s, i) => `<a href="#${s.id}"><span><i>0${i + 1}</i>${s.title}</span><span class="lbl">${inSec(s).length}</span></a>`).join("");
  $("#sections").innerHTML = SECTIONS.map((s, i) => `<section id="${s.id}">
    <header class="sh"><span class="n">0${i + 1}</span><h2><a href="section.html?s=${s.id}">${s.title}</a></h2><p>${s.intro}</p>
    <a class="lbl more" href="section.html?s=${s.id}">${inSec(s).length} ENTRIES · OPEN ↗</a></header>${grid(inSec(s))}</section>`).join("");
}
if ($("#secpage")) {                                    // ---- section page
  const s = sec(param("s")) || SECTIONS[0];
  document.title = s.title + " · Anshul Dasyam";
  $("#secpage").innerHTML = `<div class="pg"><span class="lbl crumb"><a href="index.html">HOME</a> / ${s.title.toUpperCase()}</span>
    <h1>${s.title}</h1><p class="lead">${s.intro}</p><div class="det">${s.details}</div></div>${grid(inSec(s))}`;
}
if ($("#projpage")) {                                   // ---- project page
  const p = proj(param("id")), s = p && sec(p.sec);
  if (!p) $("#projpage").innerHTML = '<div class="pg"><h1>Not found</h1><a class="btn" href="index.html">← HOME</a></div>';
  else {
    document.title = p.title + " · Anshul Dasyam";
    const sib = inSec(s), i = sib.indexOf(p), prev = sib[i - 1], next = sib[i + 1];
    const imgs = p.gallery.length ? p.gallery : [p.img];
    $("#projpage").innerHTML = `<div class="pg"><span class="lbl crumb"><a href="index.html">HOME</a> / <a href="section.html?s=${s.id}">${s.title.toUpperCase()}</a> / ${p.id}</span>
      <span class="st">${p.status}</span><h1>${p.title}</h1><p class="lead">${p.summary}</p></div>
      <div class="pj"><div><div class="gal">${imgs.map(x => pic(x, p.title)).join("")}</div><div class="det">${p.details}</div></div>
      <aside><span class="lbl">SPECIFICATIONS</span><dl class="tbl">${rows(p.specs)}</dl></aside></div>
      <div class="pn"><span>${prev ? `<a class="lbl" href="project.html?id=${prev.id}">← ${prev.title}</a>` : ""}</span><span>${next ? `<a class="lbl" href="project.html?id=${next.id}">${next.title} →</a>` : ""}</span></div>`;
  }
}

/* =========================================================
   4. TELEMETRY + CURSOR
   ========================================================= */
const pad = (n, l = 4) => String(Math.round(n)).padStart(l, "0");
let mx = 0, my = 0, rx = 0, ry = 0;
addEventListener("mousemove", e => {
  mx = e.clientX; my = e.clientY;
  document.body.classList.add("mv");
  $("#dot").style.transform = `translate(${mx}px,${my}px)`;
  $("#cur").classList.toggle("hot", !!e.target.closest("a,button,.card"));
  $("#t-xy").textContent = `${pad(mx)},${pad(my)}`;
});
/* ring trails the dot slightly; raise .25 toward 1 for a tighter follow */
(function follow() { rx += (mx - rx) * .25; ry += (my - ry) * .25; $("#cur").style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(follow); })();
document.documentElement.addEventListener("mouseleave", () => document.body.classList.remove("mv"));
addEventListener("scroll", () => {
  const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
  $("#prog").style.width = p * 100 + "%"; $("#t-scr").textContent = pad(p * 100, 3) + "%";
});
setInterval(() => $("#t-clk").textContent = new Date().toLocaleTimeString("en-GB"), 1000);

/* terminal-style prompt line: mirror the hidden <input> into visible text (+ blinking block). */
function wirePrompt(pl) {
  const inp = $("input", pl), ty = $(".ty", pl), mask = pl.dataset.mask;
  inp.addEventListener("input", () => ty.textContent = mask ? "•".repeat(inp.value.length) : inp.value);
  pl.closest(".win").addEventListener("click", () => inp.focus());
}
document.querySelectorAll(".pl").forEach(wirePrompt);

/* =========================================================
   5. SECRET TERMINAL
   ========================================================= */
const ov = document.createElement("div"); ov.id = "ov";
ov.innerHTML = `<div class="win"><div class="wh"><i></i><i></i><i></i><span>anshul@portfolio — zsh — 80×24</span></div>
  <div class="wb"><div id="out"></div><div class="pl"><span>~ ❯</span><span class="ty"></span><span class="cur"></span><input id="cmd" autocomplete="off" autocapitalize="off" spellcheck="false"></div></div></div>`;
document.body.appendChild(ov);
wirePrompt($(".pl", ov));                 // wired AFTER creation (this was the typing bug)
const out = $("#out", ov), cmd = $("#cmd", ov), term = $(".wb", ov), ty = $(".ty", ov);
const say = (h = "") => { out.insertAdjacentHTML("beforeend", `<div>${h || "&nbsp;"}</div>`); term.scrollTop = term.scrollHeight; };
const kv = (k, v) => say(`<span class="mu">${k.padEnd(10, " ").replace(/ /g, "&nbsp;")}</span>${v}`);

/* VISIBLE COMMANDS (listed by `help`). run(args) can call say() / kv(). */
const COMMANDS = {
  about:    { desc: "who is this",         run: () => { say(";) I'm Anshul"); say("<span class='mu'>Genius, billionare, playboy, philanthropist</span>"); } },
  projects: { desc: "list all entries",    run: () => PROJECTS.forEach(p => kv(p.id, `${p.title} <span class="ac">[${p.status}]</span>`)) },
  open:     { desc: "open <id> full page", run: a => proj(a) ? (location.href = "project.html?id=" + proj(a).id) : say(a ? `<span class="er">no such id:</span> ${esc(a)}` : "usage: open &lt;id&gt;") },
  status:   { desc: "system readout",      run: () => { kv("uptime", Math.round(performance.now() / 1000) + "s"); kv("entries", PROJECTS.length); kv("build", "2026.12"); } },
  contact:  { desc: "get in touch",        run: () => kv("email", "anshulcreates@gmail.com") },
  clear:    { desc: "clear screen",        run: () => out.innerHTML = "" },
  exit:     { desc: "close terminal",      run: () => closeTerm() },
};
/* HIDDEN COMMANDS: work when typed, never listed in help */
const HIDDEN = {
  hus: { run: () => say("<span class='ac'>hus</span> — replace this line with your message.") },
};
COMMANDS.help = { desc: "list commands", run: () => Object.entries(COMMANDS).forEach(([k, v]) => kv(k, v.desc)) };

function openTerm() {
  ov.classList.add("on"); out.innerHTML = "";
  say("<span class='mu'>portfolio shell v1.0 — type</span> <span class='ac'>help</span>"); say();
  cmd.focus(); setTimeout(() => cmd.focus(), 0);   // 2nd focus runs after the triggering keypress finishes
}
function closeTerm() { ov.classList.remove("on"); cmd.value = ""; ty.textContent = ""; }
ov.addEventListener("mousedown", e => { if (e.target === ov) closeTerm(); else setTimeout(() => cmd.focus(), 0); });
const hist = []; let hi = 0;
cmd.addEventListener("keydown", e => {
  if (e.key === "ArrowUp") { e.preventDefault(); hi = Math.max(0, hi - 1); cmd.value = hist[hi] || ""; ty.textContent = cmd.value; }
  if (e.key !== "Enter") return;
  const raw = cmd.value.trim(), [name = "", ...rest] = raw.split(/\s+/), c = COMMANDS[name.toLowerCase()] || HIDDEN[name.toLowerCase()];
  say(`<span class="ac">~ ❯</span> ${esc(raw)}`);
  if (raw) { hist.push(raw); hi = hist.length; c ? c.run(rest.join(" ")) : say(`<span class="er">zsh: command not found:</span> ${esc(name)}`); }
  cmd.value = ""; ty.textContent = "";
});
addEventListener("keydown", e => e.key === "Escape" && closeTerm());

/* Trigger A: click the logo 5x within 2s | Trigger B: type "terminal" anywhere */
let n = 0, t, go;
const home = /(^|\/)(index\.html)?$/.test(location.pathname);
$("#logo").addEventListener("click", e => {
  e.preventDefault(); clearTimeout(t); clearTimeout(go); t = setTimeout(() => n = 0, 2000);
  if (++n >= 5) { n = 0; openTerm(); return; }
  if (!home) go = setTimeout(() => n === 1 && (location.href = "index.html"), 400);   // a single click still goes home
});
let buf = "";
addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT" || e.key.length !== 1) return;
  buf = (buf + e.key.toLowerCase()).slice(-12);
  if (buf.endsWith("terminal")) { buf = ""; e.preventDefault(); openTerm(); }
});

/* =========================================================
   6. BINARY RAIN behind every .grid (one canvas per grid)
   Tune the four constants. ALPHA ~0.06 to 0.10 keeps cards readable.
   ========================================================= */
(function binaryRain() {
  const SIZE = 12;               // digit size in px (also the column width)
  const ALPHA = 0.08;            // trail opacity
  const DENSITY = 0.45;          // fraction of columns active at once (0 to 1)
  const SPEED = [16, 38];        // min/max fall speed in px per second
  const TRAIL = [8, 18];         // min/max digits per streak
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const bit = () => (Math.random() < .5 ? "0" : "1");

  const newCol = (h, first) => ({
    on: Math.random() < DENSITY,
    y: first ? rnd(0, h) : rnd(-h * .6, 0),              // head position
    v: rnd(...SPEED),
    len: Math.round(rnd(...TRAIL)),
    ch: Array.from({ length: TRAIL[1] }, bit),
  });

  const rains = [];
  document.querySelectorAll(".grid").forEach(g => {
    const c = document.createElement("canvas"); c.className = "rain"; g.prepend(c);
    const r = { c, g, ctx: c.getContext("2d"), cols: [], w: 0, h: 0, vis: true };

    const fit = () => {                                  // size canvas + (re)build columns
      const d = devicePixelRatio || 1;
      r.w = g.clientWidth; r.h = g.clientHeight;
      c.width = r.w * d; c.height = r.h * d;
      r.ctx.setTransform(d, 0, 0, d, 0, 0);
      r.ctx.font = `${SIZE}px ui-monospace,Menlo,Consolas,monospace`;
      r.ctx.textBaseline = "top";
      r.cols = Array.from({ length: Math.ceil(r.w / SIZE) }, () => newCol(r.h, true));
      draw(r, 0);
    };
    new ResizeObserver(fit).observe(g);
    new IntersectionObserver(([e]) => r.vis = e.isIntersecting).observe(g);   // pause offscreen grids
    rains.push(r);
  });

  function draw(r, dt) {
    const { ctx, cols, w, h } = r;
    ctx.clearRect(0, 0, w, h);
    cols.forEach((col, i) => {
      if (!col.on) { if (Math.random() < .002) col.on = true; return; }   // idle columns wake up randomly
      const x = i * SIZE;
      for (let k = 0; k < col.len; k++) {
        const y = col.y - k * SIZE;
        if (y < -SIZE || y > h) continue;
        // head digit is terracotta, the trail fades out in the cream color
        ctx.fillStyle = k === 0 ? `rgba(152,80,51,${ALPHA * 1.3})` : `rgba(197,193,184,${ALPHA * (1 - k / col.len)})`;
        ctx.fillText(col.ch[k], x, y);
      }
      col.y += col.v * dt;
      if (Math.random() < .03) col.ch[Math.floor(Math.random() * col.ch.length)] = bit();   // gentle flicker
      if (col.y - col.len * SIZE > h) Object.assign(col, newCol(h, false));                  // streak left the grid: respawn at top
    });
  }

  if (reduce) return;                                    // reduced-motion users get one static frame
  let last = 0;
  (function frame(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    rains.forEach(r => r.vis && draw(r, dt));
    requestAnimationFrame(frame);
  })(0);
})();