/* Link and host networking labs. No dependencies.
   Each lab is an element with data-net="<name>"; the static .no-js text inside it
   explains the same outcome when JavaScript is off. Motion respects prefers-reduced-motion. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  // ---- tiny helpers -------------------------------------------------------
  function svg(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);
    for (const k in attrs || {}) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }
  function text(parent, x, y, str, cls, anchor) {
    const t = svg("text", { x, y, class: cls || "lbl", "text-anchor": anchor || "start" }, parent);
    t.textContent = str;
    return t;
  }
  function el(tag, cls, parent, html) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    if (parent) parent.appendChild(n);
    return n;
  }
  function button(label, onClick, ghost) {
    const b = el("button", ghost ? "ghost" : "");
    b.type = "button";
    b.textContent = label;
    b.addEventListener("click", onClick);
    return b;
  }
  function select(label, options, onChange) {
    const wrap = el("label");
    wrap.textContent = label + " ";
    const s = el("select", "", wrap);
    options.forEach(([value, name]) => { const o = el("option", "", s); o.value = value; o.textContent = name; });
    s.addEventListener("change", () => onChange(s.value));
    return { wrap, input: s };
  }
  function status(host, first) {
    const p = el("p", "lab-status", host);
    p.setAttribute("role", "status");
    p.textContent = first;
    return p;
  }
  function readout(host, items) {
    const box = el("div", "readout", host);
    const cells = {};
    items.forEach(([key, label]) => { cells[key] = el("div", "", box, `${label}<b>–</b>`).querySelector("b"); });
    return cells;
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced.matches ? 0 : ms));
  const short = (mac) => "…:" + mac.slice(-2);

  // ---- a small LAN: hosts wired to one box in the middle --------------------
  // hosts: [{ id, ip, mac, x, y }]. Returns helpers to mark hosts and fly frames.
  function drawLan(root, hosts, hub) {
    const wires = svg("g", {}, root);
    const hubG = svg("g", { class: "hub" }, root);
    svg("rect", { x: hub.x, y: hub.y, width: hub.w, height: hub.h, rx: 10 }, hubG);
    const hubTitle = text(hubG, hub.x + hub.w / 2, hub.y + 21, hub.label, "name", "middle");
    const hubSub = text(hubG, hub.x + hub.w / 2, hub.y + 38, hub.sub || "", "op", "middle");
    const frames = svg("g", {}, root);
    hosts.forEach((h, i) => {
      // Where this host's cable meets the middle box (its "port").
      h.port = [Math.min(hub.x + hub.w - 12, Math.max(hub.x + 12, h.x)), h.y < hub.y ? hub.y : hub.y + hub.h];
      h.wire = svg("line", { x1: h.x, y1: h.y, x2: h.port[0], y2: h.port[1], class: "cable" + (h.cable ? " " + h.cable : "") }, wires);
      // Port number sits just outside the box, beside its cable, so it never hits the title.
      h.portLbl = text(hubG, h.port[0] + (h.x < hub.x + hub.w / 2 ? -9 : 9), h.port[1] + (h.y < hub.y ? -5 : 13), String(i + 1), "port-n", "middle");
      const g = svg("g", { class: "host" + (h.cls ? " " + h.cls : "") }, root);
      h.g = g;
      svg("rect", { x: h.x - 66, y: h.y - 29, width: 132, height: 58, rx: 9 }, g);
      text(g, h.x, h.y - 10, h.label || "Host " + h.id, "name", "middle");
      text(g, h.x, h.y + 6, h.ip || "", "op", "middle");
      h.macLbl = text(g, h.x, h.y + 21, h.mac ? "MAC " + h.mac : "", "op", "middle");
      const above = h.y < hub.y;
      h.badge = text(root, h.x, above ? h.y - 37 : h.y + 46, "", "badge", "middle");
      // Extra label (group member, floating IP) on the side opposite the badge.
      h.tag = text(root, h.x, above ? h.y + 46 : h.y - 37, "", "lbl-signal host-tag", "middle");
    });
    function mark(h, state, note) {
      h.g.setAttribute("class", "host" + (h.cls ? " " + h.cls : "") + (state ? " " + state : ""));
      h.badge.textContent = note || "";
      h.badge.setAttribute("class", "badge " + (state || ""));
    }
    function clear() { hosts.forEach((h) => mark(h, "", "")); }
    // Move one or more frames at once. Each item: { from, to, label, kind }.
    function fly(items, ms) {
      const nodes = items.map((it) => {
        const g = svg("g", { class: "frame " + (it.kind || "") }, frames);
        const t = text(g, 0, 4, it.label, "", "middle");
        const w = Math.max(56, it.label.length * 6.6 + 14);
        svg("rect", { x: -w / 2, y: -10, width: w, height: 20, rx: 5 }, g).after(t);
        return { g, it };
      });
      const place = (k) => nodes.forEach(({ g, it }) => {
        const x = it.from[0] + (it.to[0] - it.from[0]) * k, y = it.from[1] + (it.to[1] - it.from[1]) * k;
        g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      });
      return new Promise((resolve) => {
        const done = () => { nodes.forEach(({ g }) => g.remove()); resolve(); };
        if (reduced.matches) { place(1); setTimeout(done, 0); return; }
        let start;
        (function frame(now) {
          if (!start) start = now;
          const k = Math.min(1, (now - start) / (ms || 700));
          place(k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
          if (k < 1) requestAnimationFrame(frame); else done();
        })(performance.now());
      });
    }
    const toHub = (h, label, kind) => ({ from: [h.x, h.y], to: h.port, label, kind });
    const fromHub = (h, label, kind) => ({ from: h.port, to: [h.x, h.y], label, kind });
    return { mark, clear, fly, toHub, fromHub, hubG, hubTitle, hubSub };
  }

  // Disable a lab's buttons while an animation runs so clicks cannot overlap.
  function busyGuard(host) {
    let busy = false;
    return async function run(fn) {
      if (busy) return;
      busy = true;
      host.querySelectorAll("button,select,input").forEach((b) => { b.disabled = true; });
      try { await fn(); } finally {
        busy = false;
        host.querySelectorAll("button,select,input").forEach((b) => { b.disabled = false; });
      }
    };
  }

  const MACS = { A: "02:1a:2b:00:00:aa", B: "02:1a:2b:00:00:bb", C: "02:1a:2b:00:00:cc", D: "02:1a:2b:00:00:dd", E: "02:1a:2b:00:00:ee", F: "02:1a:2b:00:00:ff" };
  function fourHosts() {
    return [
      { id: "A", ip: "10.0.1.5", x: 96, y: 62 },
      { id: "B", ip: "10.0.1.6", x: 544, y: 62 },
      { id: "C", ip: "10.0.1.7", x: 96, y: 282 },
      { id: "D", ip: "10.0.1.8", x: 544, y: 282 },
    ].map((h) => Object.assign(h, { mac: short(MACS[h.id]) }));
  }

  // ---- Lab: how a switch learns (lesson 1) ---------------------------------
  function switchLab(host) {
    const stage = el("div", "wide-scroll", host);
    const root = svg("svg", { viewBox: "0 0 640 350", role: "img", "aria-label": "Four hosts, A to D, each cabled to one port of a switch. Frames travel along the cables." }, stage);
    const hosts = fourHosts();
    const lan = drawLan(root, hosts, { x: 245, y: 148, w: 150, h: 50, label: "Switch", sub: "ports 1 to 4" });

    const controls = el("div", "lab-controls", host);
    const ids = hosts.map((h) => [h.id, "Host " + h.id]);
    const from = select("from", ids, () => {});
    const to = select("to", ids, () => {});
    to.input.value = "D";
    const run = busyGuard(host);
    const sendBtn = button("Send frame ▶", () => run(send));
    const resetBtn = button("Clear switch table", () => { table = {}; renderTable(); lan.clear(); say.textContent = "Table cleared, as after a reboot. The switch knows nobody again."; }, true);
    controls.append(from.wrap, to.wrap, sendBtn, resetBtn);

    const tableBox = el("div", "mac-table", host);
    const cells = readout(host, [["sent", "copies the switch sent"], ["dropped", "hosts that dropped it"]]);
    const say = status(host, "Pick a sender and a receiver, then send. Watch the switch's table fill in.");

    let table = {}; // full MAC -> port number
    function renderTable(fresh) {
      const rows = Object.keys(table).sort((a, b) => table[a] - table[b]).map((m) =>
        `<tr class="${m === fresh ? "fresh" : ""}"><td>${m}</td><td>port ${table[m]}</td></tr>`).join("");
      tableBox.innerHTML = `<table><caption>Switch MAC address table</caption><tr><th>MAC address</th><th>Learned on</th></tr>${rows || '<tr><td colspan="2" class="muted">empty: the switch has not heard anyone yet</td></tr>'}</table>`;
    }
    renderTable();

    async function send() {
      const a = hosts.find((h) => h.id === from.input.value), b = hosts.find((h) => h.id === to.input.value);
      lan.clear();
      if (a === b) { say.textContent = "A host does not need the network to talk to itself. Pick two different hosts."; return; }
      const label = "to " + b.mac;
      lan.mark(a, "sender", "sending");
      await lan.fly([lan.toHub(a, label)], 650);
      const known = table[MACS[b.id]];
      const learned = !table[MACS[a.id]];
      table[MACS[a.id]] = hosts.indexOf(a) + 1;
      renderTable(learned ? MACS[a.id] : null);
      say.textContent = (learned ? `Learned: ${a.mac} lives on port ${table[MACS[a.id]]}. ` : "") +
        (known ? `${b.mac} is in the table (port ${known}), so only that port gets a copy.` : `${b.mac} is not in the table yet. Unknown destination: send a copy out of every other port (flooding).`);
      await wait(500);
      const targets = known ? [b] : hosts.filter((h) => h !== a);
      await lan.fly(targets.map((h) => lan.fromHub(h, label, known ? "" : "flood")), 650);
      targets.forEach((h) => lan.mark(h, h === b ? "ok" : "drop", h === b ? "✓ my MAC: accept" : "✗ not my MAC: drop"));
      cells.sent.textContent = targets.length;
      cells.dropped.textContent = targets.length - 1;
      say.textContent += known
        ? " Nobody else was disturbed. This is the normal case on a busy network."
        : ` The other ${targets.length - 1} NICs compared the destination MAC with their own and threw the frame away. When ${b.id} replies, the switch will learn where ${b.id} is too.`;
    }
  }

  // ---- Lab: unicast, broadcast, multicast (lesson 2) -----------------------
  function castLab(host) {
    const stage = el("div", "wide-scroll", host);
    const root = svg("svg", { viewBox: "0 0 720 370", role: "img", "aria-label": "Six hosts around a switch. Host A sends one frame and you can see which hosts receive a copy." }, stage);
    const hosts = [
      { id: "A", x: 100, y: 58 }, { id: "B", x: 360, y: 58 }, { id: "C", x: 620, y: 58 },
      { id: "D", x: 100, y: 308 }, { id: "E", x: 360, y: 308 }, { id: "F", x: 620, y: 308 },
    ];
    hosts.forEach((h, i) => { h.ip = "10.0.1." + (5 + i); h.mac = short(MACS[h.id]); });
    const lan = drawLan(root, hosts, { x: 285, y: 160, w: 150, h: 50, label: "Switch", sub: "knows every MAC" });
    const members = new Set(["B", "E"]);
    function showMembers() { hosts.forEach((h) => { h.tag.textContent = members.has(h.id) ? "♪ in group" : ""; }); }
    hosts.slice(1).forEach((h) => {
      h.g.setAttribute("tabindex", "0");
      h.g.setAttribute("role", "button");
      h.g.setAttribute("aria-label", "Toggle host " + h.id + " in the multicast group");
      h.g.style.cursor = "pointer";
      const toggle = () => { members.has(h.id) ? members.delete(h.id) : members.add(h.id); showMembers(); say.textContent = `Host ${h.id} ${members.has(h.id) ? "joined" : "left"} the group 239.1.1.1 (♪). Members now: ${[...members].join(", ") || "none"}.`; };
      h.g.addEventListener("click", toggle);
      h.g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
    });
    showMembers();

    const controls = el("div", "lab-controls", host);
    const mode = select("A sends", [["uni", "unicast to F"], ["bcast", "broadcast to everyone"], ["multi", "multicast to group ♪"]], () => {});
    const snoopWrap = el("label", "", controls);
    const snoop = el("input", "", snoopWrap);
    snoop.type = "checkbox";
    snoopWrap.append(" switch does IGMP snooping");
    const run = busyGuard(host);
    controls.prepend(mode.wrap);
    controls.append(button("Send ▶", () => run(send)));
    const cells = readout(host, [["sent", "copies sent"], ["read", "CPUs that read it"], ["wanted", "hosts that wanted it"]]);
    const say = status(host, "Choose how A addresses the frame. Click hosts B to F to add or remove them from the music group ♪.");

    async function send() {
      lan.clear();
      const a = hosts[0], others = hosts.slice(1), m = mode.input.value;
      let label, kind, targets, wantedBy;
      if (m === "uni") { label = "to " + hosts[5].mac; kind = ""; targets = [hosts[5]]; wantedBy = (h) => h.id === "F"; }
      if (m === "bcast") { label = "to ff:…:ff"; kind = "flood"; targets = others; wantedBy = () => true; }
      if (m === "multi") {
        label = "to 01:00:5e:…"; kind = "multi";
        targets = snoop.checked ? others.filter((h) => members.has(h.id)) : others;
        wantedBy = (h) => members.has(h.id);
      }
      lan.mark(a, "sender", "sending");
      await lan.fly([lan.toHub(a, label, kind)], 600);
      await wait(250);
      if (targets.length) await lan.fly(targets.map((h) => lan.fromHub(h, label, kind)), 650);
      let read = 0;
      targets.forEach((h) => {
        if (m === "bcast") { lan.mark(h, "ok", "✓ broadcast: must read"); read++; }
        else if (wantedBy(h)) { lan.mark(h, "ok", "✓ for me"); read++; }
        else lan.mark(h, "drop", "✗ NIC filter drops it");
      });
      cells.sent.textContent = targets.length;
      cells.read.textContent = read;
      cells.wanted.textContent = others.filter(wantedBy).length;
      if (m === "uni") say.textContent = "Unicast: one sender, one receiver. The switch knows F's port, so one copy goes out and nobody else notices.";
      if (m === "bcast") say.textContent = "Broadcast: the switch must copy it out of every port, and every host's CPU has to open it, because ff:ff:ff:ff:ff:ff means \"you, whoever you are\". Five hosts disturbed for one message.";
      if (m === "multi") say.textContent = !members.size
        ? "Nobody is in the group, yet " + (snoop.checked ? "with snooping the switch sends nothing. Good." : "without snooping the switch still floods every port. Wasted bandwidth.")
        : snoop.checked
          ? `With IGMP snooping the switch has watched hosts join, so only the ${targets.length} member port(s) get a copy.`
          : `Without snooping a switch treats multicast like broadcast: ${targets.length} copies. The non-members' NICs drop it in hardware, so their CPUs are spared, but the cables still carried it.`;
    }
  }

  // ---- Lab: ARP step by step (lesson 2) ------------------------------------
  function arpLab(host) {
    const stage = el("div", "wide-scroll", host);
    const root = svg("svg", { viewBox: "0 0 640 350", role: "img", "aria-label": "Host A finds the MAC address of 10.0.1.7 using ARP: a broadcast question and a unicast answer." }, stage);
    const hosts = fourHosts();
    const lan = drawLan(root, hosts, { x: 245, y: 148, w: 150, h: 50, label: "Switch", sub: "" });
    const [A, B, C, D] = hosts;

    const controls = el("div", "lab-controls", host);
    const run = busyGuard(host);
    const next = button("Next step ▶", () => run(step));
    const reset = button("Start again", () => { i = 0; cache = []; render(); lan.clear(); }, true);
    controls.append(next, reset);
    const cacheBox = el("div", "mac-table", host);
    const list = el("ol", "steps-list", host);
    const STEPS = [
      "A's app wants to send to 10.0.1.7. The address is in A's own subnet, so A can deliver it directly, but a frame needs a MAC address. A checks its ARP cache: empty.",
      "A broadcasts an ARP request: \"Who has 10.0.1.7? Tell 10.0.1.5.\" The destination is ff:ff:ff:ff:ff:ff, so the switch floods it.",
      "Every host reads the question. B and D see it is not their IP and ignore it. C recognises 10.0.1.7 as its own.",
      "C replies by unicast, straight to A: \"10.0.1.7 is at " + MACS.C + ".\" C also notes A's MAC, since A will probably talk to it next.",
      "A saves the answer in its ARP cache and sends the real packet as a plain unicast frame. Until the entry expires, no more broadcasts are needed.",
    ];
    STEPS.forEach((s) => el("li", "", list, s));
    let i = 0, cache = [];
    function render() {
      [...list.children].forEach((li, k) => { li.className = k < i - 1 ? "is-done" : k === i - 1 ? "is-current" : ""; });
      cacheBox.innerHTML = `<table><caption>A's ARP cache (Linux: ip neigh)</caption><tr><th>IP address</th><th>MAC address</th></tr>${cache.map((r) => `<tr class="fresh"><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("") || '<tr><td colspan="2" class="muted">empty</td></tr>'}</table>`;
      next.textContent = i >= STEPS.length ? "Done ✓ (start again?)" : `Step ${i + 1} of ${STEPS.length} ▶`;
    }
    render();
    async function step() {
      if (i >= STEPS.length) { i = 0; cache = []; lan.clear(); render(); return; }
      i++; render();
      if (i === 1) { lan.clear(); lan.mark(A, "sender", "who is 10.0.1.7?"); }
      if (i === 2) {
        await lan.fly([lan.toHub(A, "who-has 10.0.1.7", "flood")], 650);
        await lan.fly([B, C, D].map((h) => lan.fromHub(h, "who-has 10.0.1.7", "flood")), 650);
      }
      if (i === 3) { lan.mark(B, "drop", "✗ not my IP"); lan.mark(D, "drop", "✗ not my IP"); lan.mark(C, "ok", "✓ that's me!"); }
      if (i === 4) {
        await lan.fly([lan.toHub(C, "ARP reply: at …:cc", "reply")], 650);
        await lan.fly([lan.fromHub(A, "ARP reply: at …:cc", "reply")], 650);
        lan.mark(A, "ok", "got the answer");
      }
      if (i === 5) {
        cache = [["10.0.1.7", MACS.C]]; render();
        lan.clear();
        await lan.fly([lan.toHub(A, "data to …:cc")], 600);
        await lan.fly([lan.fromHub(C, "data to …:cc")], 600);
        lan.mark(C, "ok", "✓ data arrives");
      }
    }
  }

  // ---- Lab: the same LAN, but in the cloud (lesson 3) ----------------------
  function cloudLab(host) {
    const stage = el("div", "wide-scroll", host);
    const root = svg("svg", { viewBox: "0 0 640 350", role: "img", "aria-label": "Four hosts connected either to an office switch or to a cloud virtual network that answers ARP itself and drops broadcasts." }, stage);
    const hosts = fourHosts();
    const lan = drawLan(root, hosts, { x: 230, y: 143, w: 180, h: 60, label: "Switch", sub: "" });
    const [A, B, C, D] = hosts;
    B.tag.textContent = "+10.0.1.50";

    const controls = el("div", "lab-controls", host);
    const where = select("network", [["lan", "Office LAN"], ["cloud", "Cloud VPC / VNet"]], () => setMode());
    const prov = select("provider", [["aws", "AWS"], ["azure", "Azure"], ["gcp", "Google Cloud"]], () => setMode());
    const run = busyGuard(host);
    const actions = el("div", "lab-controls", host);
    actions.append(
      button("A: ARP for 10.0.1.7", () => run(arp)),
      button("A: broadcast to 10.0.1.255", () => run(bcast), true),
      button("D: gratuitous ARP for 10.0.1.50", () => run(garp), true),
      button("Move 10.0.1.50 with the API", () => run(api), true),
    );
    controls.append(where.wrap, prov.wrap);
    const mapBox = el("div", "mac-table", host);
    const cells = readout(host, [["saw", "hosts that saw A's frame"], ["owner", "10.0.1.50 now reaches"]]);
    const say = status(host, "");
    let owner = B; // who really receives traffic for the floating IP 10.0.1.50

    const cloud = () => where.input.value === "cloud";
    function setMode() {
      lan.clear();
      prov.wrap.style.display = cloud() ? "" : "none";
      lan.hubTitle.textContent = cloud() ? "Virtual network" : "Switch";
      lan.hubSub.textContent = cloud() ? "host software + mapping" : "floods what it doesn't know";
      lan.hubG.setAttribute("class", "hub" + (cloud() ? " sdn" : ""));
      hosts.forEach((h) => h.wire.setAttribute("class", "cable" + (cloud() ? " virtual" : "")));
      mapBox.style.display = cloud() ? "" : "none";
      renderMap();
      cells.saw.textContent = "–";
      cells.owner.textContent = "Host " + owner.id;
      say.textContent = cloud()
        ? "In the cloud there is no shared cable. Each VM's frames go to software on its physical host, which looks up the provider's mapping table. Try the same three buttons."
        : "An ordinary office network: one switch, real broadcast. Try each button, then switch to the cloud.";
    }
    function renderMap(fresh) {
      const rows = hosts.map((h) => [h.ip, "Host " + h.id]).concat([["10.0.1.50 (secondary)", "Host " + owner.id]]);
      mapBox.innerHTML = `<table><caption>Provider mapping table (you change it only through the API)</caption><tr><th>Private IP</th><th>Delivered to</th></tr>${rows.map((r) => `<tr class="${fresh && r[0].startsWith("10.0.1.50") ? "fresh" : ""}"><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</table>`;
    }

    async function arp() {
      lan.clear();
      lan.mark(A, "sender", "asking");
      if (!cloud()) {
        await lan.fly([lan.toHub(A, "who-has 10.0.1.7", "flood")], 600);
        await lan.fly([B, C, D].map((h) => lan.fromHub(h, "who-has 10.0.1.7", "flood")), 600);
        lan.mark(B, "drop", "✗ not me"); lan.mark(D, "drop", "✗ not me"); lan.mark(C, "ok", "✓ that's me");
        await lan.fly([lan.toHub(C, "at …:cc", "reply")], 500);
        await lan.fly([lan.fromHub(A, "at …:cc", "reply")], 500);
        cells.saw.textContent = 3;
        say.textContent = "On a LAN the question reaches every host and the real owner answers.";
        return;
      }
      const p = prov.input.value;
      const ask = p === "gcp" ? "who-has 10.0.1.1" : "who-has 10.0.1.7";
      const answer = p === "aws" ? "at …:cc" : p === "azure" ? "at 12:34:56:78:9a:bc" : "gateway's MAC";
      await lan.fly([lan.toHub(A, ask, "flood")], 600);
      await wait(300);
      await lan.fly([lan.fromHub(A, answer, "reply")], 600);
      lan.mark(A, "ok", "answered by the platform");
      cells.saw.textContent = 0;
      say.textContent = {
        aws: "AWS: the VPC answers the ARP itself from its mapping table, typically with C's real interface MAC. C never saw the question.",
        azure: "Azure: the virtual network answers every ARP with the same placeholder MAC, 12:34:56:78:9a:bc. The MAC no longer decides delivery; Azure's host software does.",
        gcp: "Google Cloud: the VM usually gets its address as a /32, so it never ARPs for neighbours at all. Everything is sent to the gateway 10.0.1.1, and the platform answers for the gateway.",
      }[p];
    }
    async function bcast() {
      lan.clear();
      lan.mark(A, "sender", "to everyone");
      await lan.fly([lan.toHub(A, "to 10.0.1.255", "flood")], 600);
      if (!cloud()) {
        await lan.fly([B, C, D].map((h) => lan.fromHub(h, "to 10.0.1.255", "flood")), 600);
        [B, C, D].forEach((h) => lan.mark(h, "ok", "✓ received"));
        cells.saw.textContent = 3;
        say.textContent = "Every host on the LAN gets the broadcast. Old discovery tools, DHCP and clustering software rely on exactly this.";
        return;
      }
      lan.mark(A, "drop", "✗ dropped by the platform");
      cells.saw.textContent = 0;
      say.textContent = "Dropped. AWS, Azure and Google Cloud VPCs do not deliver broadcast between VMs. Anything that discovers peers by shouting must be given their addresses another way.";
    }
    async function garp() {
      lan.clear();
      lan.mark(D, "sender", "10.0.1.50 is me now!");
      await lan.fly([lan.toHub(D, "10.0.1.50 at …:dd", "flood")], 600);
      if (!cloud()) {
        await lan.fly([A, B, C].map((h) => lan.fromHub(h, "10.0.1.50 at …:dd", "flood")), 600);
        [A, B, C].forEach((h) => lan.mark(h, "ok", "cache updated"));
        owner = D; B.tag.textContent = ""; D.tag.textContent = "+10.0.1.50";
        cells.owner.textContent = "Host D";
        say.textContent = "A gratuitous ARP is an announcement nobody asked for. Everyone updates their cache, and the floating IP moves to D in under a second. This is how keepalived and VRRP fail over on-premises.";
        return;
      }
      lan.mark(D, "drop", "✗ ignored");
      cells.owner.textContent = "Host " + owner.id;
      say.textContent = `Ignored. The mapping table still sends 10.0.1.50 to Host ${owner.id}, whatever D announces. In the cloud the provider's table is the truth, and you change it with an API call.`;
    }
    async function api() {
      lan.clear();
      const target = owner === B ? D : B;
      if (!cloud()) { say.textContent = "On a LAN there is no API: the network simply believes ARP. Switch to the cloud to try this."; return; }
      owner.tag.textContent = ""; owner = target; owner.tag.textContent = "+10.0.1.50";
      renderMap(true);
      lan.mark(owner, "ok", "now owns 10.0.1.50");
      cells.owner.textContent = "Host " + owner.id;
      say.textContent = {
        aws: "AWS: reassign the secondary private IP to D's network interface (assign-private-ip-addresses with --allow-reassignment), or point a route at D.",
        azure: "Azure: remove the IP configuration from B's NIC and add it to D's, or, more commonly, put both behind an internal load balancer.",
        gcp: "Google Cloud: move the alias IP range to D's interface, or use an internal passthrough load balancer or a route.",
      }[prov.input.value] + " It takes seconds, not milliseconds, and the caller needs cloud permissions to do it.";
    }
    setMode();
  }

  // ---- Index: the journey of one frame out of a VM on a KVM host ------------
  function mapLab(host) {
    const stage = el("div", "wide-scroll", host);
    const root = svg("svg", { viewBox: "0 0 892 200", role: "img", "aria-label": "A frame leaves an app in a virtual machine, passes the VM's NIC, a bridge, the host firewall and a VLAN tag, and reaches the switch. Netplan, which configures the host, sits above." , class: "map-svg" }, stage);
    const stages = [
      { t: "App in a VM", s: "opens a socket", info: "An app inside a virtual machine writes to a socket. ss shows those sockets, inside the VM or on the host (lesson 6).", chip: "data" },
      { t: "VM's NIC", s: "lessons 1 and 6", info: "The guest sees an ordinary network card with a MAC address (lesson 1). On KVM it is usually a virtio-net device; on the host it appears as a tap interface such as vnet0 (lesson 6).", chip: "frame" },
      { t: "Bridge", s: "lesson 6", info: "The tap interface is plugged into a Linux bridge, a software switch inside the host. It learns MACs and floods exactly like the switch in lesson 1.", chip: "bridged" },
      { t: "Host firewall", s: "lesson 6", info: "nftables or iptables on the host can filter, NAT or load-balance the VM's traffic. Whether bridged frames are filtered at all depends on one kernel setting (lesson 6).", chip: "allowed ✓" },
      { t: "VLAN tag", s: "lesson 4", info: "If the host's uplink is a trunk, the frame gets an 802.1Q tag so the physical switch knows which network it belongs to (lesson 4).", chip: "tag 10" },
      { t: "Switch / cloud", s: "lessons 2 and 3", info: "A physical switch floods broadcasts and learns MACs (lesson 2). In a cloud VPC, software answers ARP and drops broadcast instead (lesson 3).", chip: "delivered" },
    ];
    const BW = 132, GAP = 16, Y = 70, H = 62;
    const xs = stages.map((_, i) => 10 + i * (BW + GAP));
    const dns = svg("g", { class: "stage", tabindex: 0, role: "button" }, root);
    svg("rect", { x: xs[1], y: 4, width: BW * 4 + GAP * 3, height: 36, rx: 8 }, dns);
    text(dns, xs[1] + BW * 2 + GAP * 1.5, 27, "Netplan: the host's network config (lesson 5)", "title", "middle");
    svg("path", { d: `M${xs[2] + BW / 2} 40 V${Y}`, class: "loop" }, root);
    const detail = el("p", "map-detail lab-status", host);
    detail.setAttribute("role", "status");
    const show = (info) => { detail.textContent = info; };
    const bind = (g, info) => {
      g.addEventListener("click", () => show(info));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(info); } });
    };
    bind(dns, "Lesson 5. Netplan is the YAML file that tells an Ubuntu host which NICs, VLANs, bridges, addresses and routes to create. Everything in the boxes below was set up by it.");
    stages.forEach((s, i) => {
      if (i) svg("path", { d: `M${xs[i - 1] + BW} ${Y + H / 2} H${xs[i]}`, class: "pipe" }, root);
      const g = svg("g", { class: "stage", tabindex: 0, role: "button" }, root);
      svg("rect", { x: xs[i], y: Y, width: BW, height: H, rx: 10 }, g);
      text(g, xs[i] + BW / 2, Y + 26, s.t, "title", "middle");
      text(g, xs[i] + BW / 2, Y + 45, s.s, "sub", "middle");
      bind(g, s.info);
    });
    show("Click any box to see what it does and which lesson teaches it.");
    const chip = svg("g", { class: "chip" }, root);
    const chipRect = svg("rect", { height: 22, rx: 6 }, chip);
    const chipText = text(chip, 0, 15, "", "", "middle");
    const CY = Y + H + 22;
    function place(pos) {
      const i = Math.min(stages.length - 1, Math.floor(pos)), t = pos - i;
      const a = xs[i] + BW / 2, b = i < stages.length - 1 ? xs[i + 1] + BW / 2 : a;
      chipText.textContent = stages[i].chip;
      const w = Math.max(54, chipText.getComputedTextLength() + 16);
      chipRect.setAttribute("width", w); chipRect.setAttribute("x", -w / 2);
      chip.setAttribute("transform", `translate(${(a + (b - a) * Math.min(1, Math.max(0, (t - 0.55) / 0.45))).toFixed(1)} ${CY})`);
    }
    if (reduced.matches) { place(1); return; }
    let start = null, raf;
    (function frame(now) {
      if (start === null) start = now;
      place((Math.max(0, now - start) / 1300) % stages.length);
      raf = requestAnimationFrame(frame);
    })(performance.now());
    reduced.addEventListener("change", () => { if (reduced.matches) { cancelAnimationFrame(raf); place(1); } });
  }

  // ---- Lab: VLANs on one switch, with a trunk to a server (lesson 4) -------
  function vlanLab(host) {
    const stage = el("div", "wide-scroll", host);
    const root = svg("svg", { viewBox: "0 0 720 370", role: "img", "aria-label": "Four hosts in VLAN 10 or VLAN 20 and a server on a trunk port share one switch. A broadcast stays inside its VLAN." }, stage);
    const hosts = [
      { id: "A", vlan: 10, x: 100, y: 58 }, { id: "B", vlan: 20, x: 360, y: 58 }, { id: "C", vlan: 10, x: 620, y: 58 },
      { id: "D", vlan: 20, x: 100, y: 308 }, { id: "S", vlan: 0, x: 620, y: 308 },
    ];
    hosts.forEach((h, i) => {
      h.ip = h.vlan === 10 ? "10.10.0." + (5 + i) : h.vlan === 20 ? "10.20.0." + (5 + i) : "eth0.10 + eth0.20";
      h.cls = h.vlan ? "v" + h.vlan : "trunk-host";
      if (!h.vlan) { h.label = "Server S"; h.cable = "trunk"; }
    });
    const lan = drawLan(root, hosts, { x: 285, y: 160, w: 150, h: 50, label: "Switch", sub: "" });
    const S = hosts[4];
    function labels() {
      hosts.forEach((h) => {
        h.macLbl.textContent = !vlans.checked ? "no VLAN" : h.vlan ? "VLAN " + h.vlan + " · access" : "trunk: tags 10, 20";
      });
      lan.hubSub.textContent = vlans.checked ? "VLANs 10 and 20" : "one flat network";
    }

    const controls = el("div", "lab-controls", host);
    const from = select("broadcast from", [["A", "A (VLAN 10)"], ["B", "B (VLAN 20)"], ["D", "D (VLAN 20)"], ["S10", "S via eth0.10"], ["S20", "S via eth0.20"]], () => {});
    const vWrap = el("label", "", controls);
    const vlans = el("input", "", vWrap);
    vlans.type = "checkbox"; vlans.checked = true;
    vWrap.append(" VLANs configured");
    vlans.addEventListener("change", () => { lan.clear(); labels(); });
    controls.prepend(from.wrap);
    const run = busyGuard(host);
    controls.append(button("Send broadcast ▶", () => run(send)));
    const cells = readout(host, [["reached", "hosts that got it"], ["tag", "tag on the trunk cable"]]);
    const say = status(host, "Pick a sender. A broadcast should reach only its own VLAN. Then untick “VLANs configured” and compare.");
    labels();

    async function send() {
      lan.clear();
      const v = from.input.value;
      const sender = v.startsWith("S") ? S : hosts.find((h) => h.id === v);
      const vlan = v === "S10" ? 10 : v === "S20" ? 20 : sender.vlan;
      const on = vlans.checked;
      const tagged = (h) => on && h === S;
      const lbl = (h) => (tagged(h) ? "ff:…:ff [tag " + vlan + "]" : "ff:…:ff");
      lan.mark(sender, "sender", on ? "VLAN " + vlan : "sending");
      await lan.fly([lan.toHub(sender, lbl(sender), "flood")], 600);
      await wait(250);
      const targets = hosts.filter((h) => h !== sender && (!on || h === S || h.vlan === vlan));
      await lan.fly(targets.map((h) => lan.fromHub(h, lbl(h), "flood")), 650);
      targets.forEach((h) => lan.mark(h, "ok", h === S && on ? "✓ on eth0." + vlan : "✓ received"));
      hosts.filter((h) => h !== sender && !targets.includes(h)).forEach((h) => lan.mark(h, "drop", "never sent"));
      cells.reached.textContent = targets.length;
      cells.tag.textContent = on ? (sender === S || targets.includes(S) ? vlan : "not used") : "none";
      say.textContent = !on
        ? "No VLANs: one broadcast domain, so every host hears it, exactly as in lesson 2. The server's single NIC gets it untagged."
        : sender === S
          ? `The server sent from eth0.${vlan}, so Linux added tag ${vlan}. The switch read the tag, removed it, and flooded only the VLAN ${vlan} access ports.`
          : `The switch flooded only the VLAN ${vlan} ports. On the trunk to the server it added tag ${vlan}, and Linux delivered the frame to eth0.${vlan}. The VLAN ${vlan === 10 ? 20 : 10} hosts never saw a thing.`;
    }
  }

  // ---- Lab: build a Netplan file (lesson 5) ---------------------------------
  function netplanLab(host) {
    const controls = el("div", "lab-controls", host);
    const addr = select("eth0 address", [["dhcp", "from DHCP"], ["static", "static 192.168.1.10"]], draw);
    controls.append(addr.wrap);
    const box = (label) => { const w = el("label", "", controls); const c = el("input", "", w); c.type = "checkbox"; w.append(" " + label); c.addEventListener("change", draw); return c; };
    const vlan = box("add VLAN 10");
    const bridge = box("put eth0 in bridge br0 (for VMs)");
    const grid = el("div", "lab-grid", host);
    const left = el("div", "", grid);
    el("p", "muted", left, "/etc/netplan/60-lab.yaml");
    const yaml = el("pre", "netplan-yaml", left);
    const code = el("code", "", yaml);
    const right = el("div", "", grid);
    const root = svg("svg", { viewBox: "0 0 340 250", role: "img", "aria-label": "The interfaces this file creates, stacked on the physical NIC" }, right);
    el("p", "muted", right, "What ip -br addr would then show:");
    const ipOut = el("pre", "netplan-out", right);
    const say = status(host, "");

    function addressing(indent) {
      const p = " ".repeat(indent);
      return addr.input.value === "dhcp" ? `${p}dhcp4: true\n` :
        `${p}addresses: [192.168.1.10/24]\n${p}routes:\n${p}  - to: default\n${p}    via: 192.168.1.1\n${p}nameservers:\n${p}  addresses: [192.168.1.1]\n`;
    }
    function draw() {
      let y = "network:\n  version: 2\n  renderer: networkd\n  ethernets:\n    eth0:\n";
      y += bridge.checked ? "      dhcp4: false   # the address moves to br0\n" : addressing(6);
      if (bridge.checked) y += "  bridges:\n    br0:\n      interfaces: [eth0]\n" + addressing(6);
      if (vlan.checked) y += "  vlans:\n    eth0.10:\n      id: 10\n      link: eth0\n      addresses: [10.10.0.5/24]\n";
      code.textContent = y;

      const ip = addr.input.value === "dhcp" ? "192.168.1.57/24" : "192.168.1.10/24";
      const rows = [["lo", "UNKNOWN", "127.0.0.1/8"], ["eth0", "UP", bridge.checked ? "" : ip]];
      if (bridge.checked) rows.push(["br0", "UP", ip]);
      if (vlan.checked) rows.push(["eth0.10@eth0", "UP", "10.10.0.5/24"]);
      ipOut.textContent = rows.map((r) => r[0].padEnd(15) + r[1].padEnd(9) + r[2]).join("\n");

      root.textContent = "";
      const layer = (x, yy, w, label, sub, cls) => {
        const g = svg("g", { class: "if-box " + (cls || "") }, root);
        svg("rect", { x, y: yy, width: w, height: 50, rx: 8 }, g);
        text(g, x + w / 2, yy + 22, label, "name", "middle");
        text(g, x + w / 2, yy + 39, sub, "op", "middle");
      };
      layer(20, 180, 300, "eth0", bridge.checked ? "physical NIC, no IP: a bridge port" : "physical NIC · " + ip, "phys");
      if (bridge.checked) {
        layer(20, 100, vlan.checked ? 160 : 300, "br0", ip, "virt");
        text(root, 100, 90, "VMs plug in here (vnet0…)", "lbl-muted", "middle");
      }
      if (vlan.checked) layer(bridge.checked ? 200 : 170, bridge.checked ? 100 : 100, bridge.checked ? 120 : 150, "eth0.10", "tag 10 · 10.10.0.5", "vlan");
      if (!bridge.checked && !vlan.checked) text(root, 170, 120, "one NIC, one network", "lbl-muted", "middle");
      say.textContent = bridge.checked
        ? "With a bridge, eth0 becomes a plain switch port and the host's address moves to br0. Forget that, and the host loses its address the moment you apply. This is why netplan try exists."
        : vlan.checked
          ? "eth0.10 is a second interface on the same cable: frames it sends carry tag 10. The switch port must be a trunk that allows VLAN 10."
          : "The simplest file: one NIC, one address. Apply with sudo netplan try, which rolls back after 120 seconds unless you confirm.";
    }
    draw();
  }

  // ---- Lab: a packet's path through a KVM host (lesson 6) -------------------
  function kvmLab(host) {
    const stage = el("div", "wide-scroll", host);
    const root = svg("svg", { viewBox: "0 0 760 170", role: "img", "aria-label": "Six boxes in a row: the VM's eth0, the tap device, the bridge, the host firewall, the host's eth0 and the outside network." }, stage);
    const BOX = [["VM eth0", "virtio-net"], ["vnet0", "tap device"], ["bridge", ""], ["host firewall", "nftables"], ["host eth0", "uplink"], ["outside", ""]];
    const BW = 112, GAP = 16, Y = 54, H = 58;
    const xs = BOX.map((_, i) => 8 + i * (BW + GAP));
    svg("rect", { x: 2, y: 30, width: BW + 12, height: 100, rx: 12, class: "kvm-vm" }, root);
    text(root, xs[0] + BW / 2, 24, "inside the VM", "lbl-muted", "middle");
    svg("rect", { x: xs[1] - 6, y: 30, width: (BW + GAP) * 4 - GAP + 12, height: 100, rx: 12, class: "kvm-host" }, root);
    text(root, xs[1] + ((BW + GAP) * 4 - GAP) / 2, 24, "the KVM host (Linux)", "lbl-muted", "middle");
    const boxes = BOX.map((b, i) => {
      if (i) svg("path", { d: `M${xs[i - 1] + BW} ${Y + H / 2} H${xs[i]}`, class: "pipe-line" }, root);
      const g = svg("g", { class: "if-box" }, root);
      svg("rect", { x: xs[i], y: Y, width: BW, height: H, rx: 9 }, g);
      text(g, xs[i] + BW / 2, Y + 24, b[0], "name", "middle");
      const sub = text(g, xs[i] + BW / 2, Y + 42, b[1], "op", "middle");
      return { g, sub };
    });
    const chip = svg("g", { class: "frame" }, root);
    svg("rect", { x: -40, y: -10, width: 80, height: 20, rx: 5 }, chip);
    const chipText = text(chip, 0, 4, "", "", "middle");

    const SCEN = {
      nat: { bridge: "virbr0", out: "internet", chip: "packet", steps: [
        [0, "The VM (192.168.122.50) sends to 1.1.1.1 out of its virtio NIC. It thinks this is an ordinary network card.", "inside the VM: ip -br addr; ip route"],
        [1, "The frame appears on the host on the VM's tap device, vnet0. One tap per VM NIC.", "virsh domiflist web1"],
        [2, "vnet0 is a port of virbr0, libvirt's default NAT bridge. The host is 192.168.122.1 on it, and dnsmasq hands out DHCP leases.", "bridge link; virsh net-dumpxml default; virsh net-dhcp-leases default"],
        [3, "1.1.1.1 is not on virbr0, so the host routes the packet (ip_forward must be 1). The forward rules allow it, and a masquerade rule rewrites the source to the host's own address.", "sysctl net.ipv4.ip_forward; sudo nft list ruleset"],
        [4, "It leaves the host's eth0 from 203.0.113.10. Connection tracking remembers the mapping so the reply can be translated back.", "sudo conntrack -L -d 1.1.1.1"],
        [5, "The internet only ever sees the host. Nobody outside can open a connection to the VM: the same idea as a cloud NAT gateway.", "sudo tcpdump -ni eth0 host 1.1.1.1"],
      ] },
      bridged: { bridge: "br0", out: "office LAN", chip: "frame", steps: [
        [5, "A laptop on the office LAN (192.168.1.20) connects to the VM's own LAN address, 192.168.1.60. It ARPs for it like any other machine.", "on the laptop: ip neigh"],
        [4, "The host's eth0 is just a port of br0 (the host's own IP lives on br0, set by Netplan). The frame passes straight in.", "bridge link; ip -br addr"],
        [3, "Bridged frames skip the IP firewall unless br_netfilter is loaded and bridge-nf-call-iptables is 1. Then the host's FORWARD rules apply too, and a FORWARD policy of DROP (Docker sets one) silently cuts the VM off.", "sysctl net.bridge.bridge-nf-call-iptables; sudo iptables -L FORWARD -n -v"],
        [2, "br0 is a learning switch, just like lesson 1. It looks the VM's MAC up in its table and picks the vnet0 port.", "bridge fdb show br br0"],
        [1, "Out through the tap device into the VM.", "ip -s link show vnet0"],
        [0, "The VM is a full member of the LAN, with its own address. Its own firewall inside the guest decides the rest.", "inside the VM: sudo nft list ruleset; ss -tlnp"],
      ] },
      lb: { bridge: "virbr0", out: "client", chip: "request", steps: [
        [5, "A client connects to the host's public address, 203.0.113.10, port 8080. It does not know any VMs exist.", "curl -v http://203.0.113.10:8080/"],
        [4, "The packet arrives on the host's eth0.", "sudo tcpdump -ni eth0 port 8080"],
        [3, "Option 1, port forward: a DNAT rule rewrites the destination to 192.168.122.50:80. Option 2, load balancer: HAProxy or nginx on the host listens on 8080 and opens its own connection to one of several VMs.", "sudo nft list ruleset | grep dnat; ss -tlnp | grep 8080"],
        [2, "The host routes the packet onto virbr0, towards the chosen VM.", "ip route get 192.168.122.50"],
        [1, "Through that VM's tap device.", "virsh domiflist web1"],
        [0, "The web server in the VM answers. With DNAT it sees the client's real IP; behind HAProxy it sees the host's IP, unless the proxy adds X-Forwarded-For or the PROXY protocol.", "inside the VM: ss -tn state established"],
      ] },
    };

    const controls = el("div", "lab-controls", host);
    const scen = select("scenario", [["nat", "VM → internet (NAT)"], ["bridged", "LAN → bridged VM"], ["lb", "client → host → VM (DNAT or LB)"]], reset);
    const next = button("Next hop ▶", step);
    controls.append(scen.wrap, next, button("Start again", reset, true));
    const list = el("ol", "steps-list", host);
    let i = 0;
    function reset() {
      i = 0;
      const sc = SCEN[scen.input.value];
      boxes[2].sub.textContent = sc.bridge;
      boxes[5].sub.textContent = sc.out;
      chipText.textContent = sc.chip;
      list.innerHTML = "";
      sc.steps.forEach((s) => el("li", "", list, `${s[1]}<br><code>${s[2]}</code>`));
      render();
    }
    function render() {
      const sc = SCEN[scen.input.value];
      [...list.children].forEach((li, k) => { li.className = k < i - 1 ? "is-done" : k === i - 1 ? "is-current" : ""; });
      boxes.forEach((b) => b.g.setAttribute("class", "if-box"));
      const at = i ? sc.steps[i - 1][0] : sc.steps[0][0];
      if (i) boxes[at].g.setAttribute("class", "if-box current");
      chip.setAttribute("transform", `translate(${xs[at] + BW / 2} ${Y + H + 34})`);
      chip.style.opacity = i ? 1 : 0.35;
      next.textContent = i >= sc.steps.length ? "Done ✓ (start again?)" : `Hop ${i + 1} of ${sc.steps.length} ▶`;
    }
    function step() {
      const sc = SCEN[scen.input.value];
      if (i >= sc.steps.length) { reset(); return; }
      i++; render();
    }
    reset();
  }

  const LABS = { switch: switchLab, cast: castLab, arp: arpLab, cloud: cloudLab, vlan: vlanLab, netplan: netplanLab, kvm: kvmLab, map: mapLab };
  document.querySelectorAll("[data-net]").forEach((host) => {
    const lab = LABS[host.dataset.net];
    if (!lab) return;
    host.querySelectorAll(".no-js").forEach((n) => n.remove());
    lab(host);
  });
})();
