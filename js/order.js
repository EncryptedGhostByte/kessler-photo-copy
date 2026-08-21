(function () {
  "use strict";
  if (!window.KPC) return;
  if (!KPC.isAuthenticated()) { window.location.replace("archive.html"); return; }

  const config = KPC.config;
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
  function activateTab(tab) {
    tabs.forEach((item) => { const selected = item === tab; item.setAttribute("aria-selected", selected); item.tabIndex = selected ? 0 : -1; });
    panels.forEach((panel) => { panel.hidden = panel.id !== tab.dataset.tab; });
    if (tab.dataset.tab === "collection-panel") renderCollection();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      activateTab(tabs[next]); tabs[next].focus();
    });
  });
  document.getElementById("sign-out").addEventListener("click", () => KPC.setAuthenticated(false));

  const branchList = document.getElementById("branch-list");
  function renderBranches(query) {
    const needle = String(query || "").trim().toLowerCase();
    const matches = config.branches.filter((branch) => [branch.lab, branch.name, branch.address, branch.status].some((value) => value.toLowerCase().includes(needle)));
    branchList.replaceChildren();
    matches.forEach((branch) => {
      const row = document.createElement("article"); row.className = "branch-row";
      const lab = document.createElement("b"); lab.textContent = `Lab ${branch.lab}`;
      [lab, branch.name, branch.address, `Status: ${branch.status}`].forEach((value) => { const cell = value instanceof Node ? value : document.createElement("span"); if (!(value instanceof Node)) cell.textContent = value; row.append(cell); });
      branchList.append(row);
    });
    document.getElementById("branch-empty").hidden = matches.length > 0;
  }
  renderBranches("");
  document.getElementById("branch-filter").addEventListener("input", (event) => renderBranches(event.target.value));

  const dialog = document.getElementById("proof-dialog");
  const viewer = document.getElementById("proof-viewer");
  const proofs = {
    1: { title: "Proof 01", image: "assets/portraits/proof-01.svg", alt: "Proof 01 portrait with gray background", status: "REJECTED — Eyes closed", time: "2:47 p.m." },
    2: { title: "Proof 02", image: "assets/portraits/proof-02.svg", alt: "Proof 02 portrait with off-white background", status: "REJECTED — Lens glare", time: "2:51 p.m." },
    3: { title: "Proof 03", image: "assets/portraits/proof-03.svg", alt: "Proof 03 portrait with muted red background", status: "REJECTED — Incorrect crop", time: "2:56 p.m." }
  };
  function openProof(number) {
    document.getElementById("proof-title").textContent = `Portrait Proof ${String(number).padStart(2, "0")}`;
    if (number !== 4) {
      const proof = proofs[number];
      viewer.innerHTML = `<div class="proof-view-layout proof-view-simple"><img class="proof-large" src="${proof.image}" alt="${proof.alt}"><div><h3>${proof.title}</h3><p><b>${proof.status}</b></p><p>Capture time: ${proof.time}</p><p>No reverse scan retained for rejected proof.</p></div></div>`;
      const proofImage = viewer.querySelector("img");
      proofImage.addEventListener("error", () => { const fallback = document.createElement("p"); fallback.className = "error-box"; fallback.textContent = "Portrait scan unavailable. The processing notes remain accessible."; proofImage.replaceWith(fallback); });
    } else {
      const firstOpen = !KPC.readState().proof04Opened;
      KPC.writeState({ proof04Opened: true, phraseBlueFourShown: true });
      viewer.innerHTML = `<div class="proof-view-layout">
        ${firstOpen ? '<p class="verification-note">Accepted proof located. Owner verification recommended before collection confirmation.</p>' : ''}
        <p>Verification phrase: <strong class="verification-phrase">BLUE FOUR</strong></p>
        <div class="proof-tabs" role="group" aria-label="Proof view"><button type="button" data-view="front" class="active">Front View</button><button type="button" data-view="reverse">Reverse Scan</button><button type="button" data-view="tools">Negative Scan Tools</button></div>
        <div id="proof-stage"><img class="proof-large" src="assets/portraits/proof-04-blue.svg" alt="Accepted Proof 04 with blue background"></div></div>`;
      viewer.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => showProofView(button.dataset.view, button)));
      viewer.querySelector(".proof-large").addEventListener("error", (event) => { const fallback = document.createElement("p"); fallback.className = "error-box"; fallback.textContent = "Accepted portrait scan unavailable. Proof 04 is the accepted blue-background portrait; reverse scan tools remain available."; event.target.replaceWith(fallback); });
    }
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
  }
  function selectViewButton(activeButton) { viewer.querySelectorAll("[data-view]").forEach((button) => button.classList.toggle("active", button === activeButton)); }
  function showProofView(view, button) {
    selectViewButton(button);
    const stage = document.getElementById("proof-stage");
    if (view === "front") stage.innerHTML = '<img class="proof-large" src="assets/portraits/proof-04-blue.svg" alt="Accepted Proof 04 with blue background">';
    if (view === "reverse") stage.innerHTML = '<div class="scan-frame"><img class="reverse-plain" src="assets/scans/proof-04-reverse-base.svg" alt="Dark faded reverse scan with an indistinct processing mark"></div><p>Reverse scan quality: LOW. Use Negative Scan Tools to adjust the image.</p>';
    if (view === "tools") renderScanTools(stage);
  }
  function renderScanTools(stage) {
    const recovered = KPC.readState().reverseScanRevealed;
    stage.innerHTML = `<div class="scan-workbench"><div class="scan-frame"><img id="scan-image" src="assets/scans/proof-04-reverse-revealed.svg" alt="Reverse negative scan with faded processing stamp"></div><div class="scan-controls">
      <b>SCANNER IMAGE ADJUSTMENT</b><label for="exposure">Exposure <output id="exposure-value">${recovered ? 72 : 28}</output></label><input id="exposure" type="range" min="0" max="100" value="${recovered ? 72 : 28}">
      <label for="contrast">Contrast <output id="contrast-value">${recovered ? 78 : 22}</output></label><input id="contrast" type="range" min="0" max="100" value="${recovered ? 78 : 22}">
      <label for="magnification">Magnification <output id="magnification-value">${recovered ? 140 : 100}%</output></label><input id="magnification" type="range" min="80" max="180" value="${recovered ? 140 : 100}">
      <button type="button" class="bevel-button" id="reset-scan">Reset Image</button><p class="fallback-clue"><button type="button" class="bevel-button" id="fallback-clue">Text-only scan transcript</button></p><div id="scan-status" aria-live="polite">${recovered ? '<p class="recovered-note">Processing mark recovered from reverse scan.</p>' : ''}</div></div></div>`;
    const exposure = document.getElementById("exposure"), contrast = document.getElementById("contrast"), zoom = document.getElementById("magnification"), image = document.getElementById("scan-image");
    function update() {
      document.getElementById("exposure-value").value = exposure.value; document.getElementById("contrast-value").value = contrast.value; document.getElementById("magnification-value").value = `${zoom.value}%`;
      image.style.filter = `brightness(${0.35 + Number(exposure.value) / 100}) contrast(${0.45 + Number(contrast.value) / 55}) grayscale(.8) sepia(.18)`; image.style.transform = `scale(${Number(zoom.value) / 100})`;
      if (Number(exposure.value) >= 55 && Number(contrast.value) >= 55) revealStamp();
    }
    function revealStamp() { if (!KPC.readState().reverseScanRevealed) KPC.writeState({ reverseScanRevealed: true }); document.getElementById("scan-status").innerHTML = '<p class="recovered-note">Processing mark recovered from reverse scan.</p>'; image.classList.add("mark-recovered"); }
    [exposure, contrast, zoom].forEach((input) => input.addEventListener("input", update));
    document.getElementById("reset-scan").addEventListener("click", () => { exposure.value = 28; contrast.value = 22; zoom.value = 100; update(); });
    document.getElementById("fallback-clue").addEventListener("click", () => { revealStamp(); document.getElementById("scan-status").innerHTML = '<p class="recovered-note">Processing mark recovered from reverse scan.<br>KPC RETAKE LAB 24<br>NEGATIVE BOX B · SHEET 17<br>CLIENT REF: M. VOSS</p>'; });
    update();
  }
  document.querySelectorAll("[data-proof]").forEach((button) => button.addEventListener("click", () => openProof(Number(button.dataset.proof))));
  function closeProof() { if (typeof dialog.close === "function") dialog.close(); else dialog.removeAttribute("open"); }
  document.getElementById("close-proof").addEventListener("click", closeProof);
  dialog.addEventListener("click", (event) => { if (event.target === dialog) closeProof(); });

  const collection = document.getElementById("collection-content");
  function resultMarkup(correct) {
    if (!correct) return `<div class="result-box compromised"><h3>BRANCH MISMATCH</h3><p class="error-box">The laboratory number does not correspond to the selected collection branch.</p><dl class="ticket-grid"><dt>Requester notification</dt><dd>SENT</dd><dt>Requesting party</dt><dd>${KPC.escapeHtml(config.currentRequester)}</dd><dt>Collection status</dt><dd>COMPROMISED</dd><dt>Physical transfer</dt><dd>ON HOLD</dd></dl><p>Contact the original processing location for manual verification.</p><div class="result-actions"><button class="bevel-button" data-return>Return to Order</button></div></div>`;
    return `<div class="result-box"><h3>COLLECTION TRANSFER AUTHORIZED</h3><dl class="ticket-grid"><dt>Order</dt><dd>${KPC.escapeHtml(config.orderNumber)}</dd><dt>Client</dt><dd>${KPC.escapeHtml(config.clientName)}</dd><dt>Requesting Party</dt><dd>${KPC.escapeHtml(config.currentRequester)}</dd><dt>Destination</dt><dd>${KPC.escapeHtml(config.correctBranch)}</dd><dt>Area</dt><dd>${KPC.escapeHtml(config.pickupArea)}</dd><dt>Access Point</dt><dd>${KPC.escapeHtml(config.pickupLandmark)}</dd><dt>Collection Locker</dt><dd>${KPC.escapeHtml(config.lockerNumber)}</dd><dt>Locker Access Code</dt><dd>${KPC.escapeHtml(config.accessCode)}</dd><dt>Collection Window</dt><dd>${KPC.escapeHtml(config.collectionWindow)}</dd></dl><p><b>Package Description:</b> ${KPC.escapeHtml(config.packageDescription)}</p><p class="phrase-box">Collection phrase: “${KPC.escapeHtml(config.pickupPhrase)}”</p><p class="migration-note">Current client: HOLLOWAY, GRACE<br>Previous client reference: ${KPC.escapeHtml(config.originalClientReference)}</p><p>Ticket serial: <b>${KPC.ticketSerial()}</b></p><p class="final-warning">Do not release the envelope to any person claiming to be the client. Return all originals directly to the account holder.</p><div class="result-actions"><button class="bevel-button" data-print>Print Collection Ticket</button><button class="bevel-button" data-save>Download or Save as Print</button><button class="bevel-button" data-return>Return to Order</button></div></div>`;
  }
  function bindResultActions() {
    collection.querySelectorAll("[data-print],[data-save]").forEach((button) => button.addEventListener("click", () => window.print()));
    collection.querySelectorAll("[data-return]").forEach((button) => button.addEventListener("click", () => activateTab(tabs[0])));
  }
  function renderCollection() {
    const state = KPC.readState();
    if (state.missionCompleted || state.orderCompromised) { collection.innerHTML = resultMarkup(state.missionCompleted); bindResultActions(); return; }
    collection.innerHTML = `<p>Enter the laboratory number from the accepted proof and select its corresponding archive branch.</p><form id="collection-form" class="collection-form"><div class="field"><label for="lab-number">Laboratory Number</label><input id="lab-number" name="lab" inputmode="numeric" maxlength="3" required></div><div class="field"><label for="branch-select">Collection Branch</label><select id="branch-select" name="branch" required><option value="">— Select archived branch —</option>${config.branches.map((b) => `<option value="${KPC.escapeHtml(b.name)}">${KPC.escapeHtml(b.name)}</option>`).join("")}</select></div><label class="acknowledge"><input type="checkbox" name="acknowledge" required><span>I understand that a branch mismatch will notify the requesting party and may compromise the collection.</span></label><button class="danger-button">Review Final Confirmation</button><div id="collection-error" class="form-message" role="alert"></div></form>`;
    const form = document.getElementById("collection-form");
    form.addEventListener("submit", (event) => {
      event.preventDefault(); const data = new FormData(form); if (!data.get("acknowledge")) { document.getElementById("collection-error").textContent = "You must acknowledge the branch confirmation warning."; return; }
      const modal = document.getElementById("confirm-dialog");
      if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", "");
      modal.addEventListener("close", function onClose() { modal.removeEventListener("close", onClose); if (modal.returnValue !== "confirm") return; submitCollection(String(data.get("lab") || "").trim(), String(data.get("branch") || "")); });
    });
  }
  function submitCollection(lab, branch) {
    const current = KPC.readState(); if (current.finalSelectionTimestamp) { renderCollection(); return; }
    const correct = lab === config.correctLab && branch === config.correctBranch;
    KPC.writeState({ laboratoryNumberEntered: lab, branchSelection: branch, missionCompleted: correct, orderCompromised: !correct, finalSelectionTimestamp: new Date().toISOString() });
    renderCollection();
  }
  if (window.location.hash.startsWith("#collection")) activateTab(tabs.find((tab) => tab.dataset.tab === "collection-panel"));
}());
