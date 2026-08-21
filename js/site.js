(function () {
  "use strict";
  const config = window.KPC_CONFIG;
  const defaultState = {
    failedLoginAttempts: 0,
    authenticated: false,
    proof04Opened: false,
    reverseScanRevealed: false,
    phraseBlueFourShown: false,
    branchSelection: null,
    laboratoryNumberEntered: null,
    missionCompleted: false,
    orderCompromised: false,
    finalSelectionTimestamp: null
  };

  function cleanState(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return { ...defaultState };
    const state = { ...defaultState };
    Object.keys(defaultState).forEach((key) => {
      if (defaultState[key] === null) {
        if (value[key] === null || typeof value[key] === "string") state[key] = value[key];
      } else if (typeof value[key] === typeof defaultState[key]) state[key] = value[key];
    });
    return state;
  }
  function readState() {
    try { return cleanState(JSON.parse(localStorage.getItem(config.storageKey))); }
    catch (_) { return { ...defaultState }; }
  }
  function writeState(patch) {
    const state = cleanState({ ...readState(), ...patch });
    try { localStorage.setItem(config.storageKey, JSON.stringify(state)); } catch (_) { /* storage can be unavailable */ }
    return state;
  }
  function resetState() {
    try { localStorage.removeItem(config.storageKey); } catch (_) { /* no-op */ }
    try { sessionStorage.removeItem("kpc_archive_authenticated"); } catch (_) { /* no-op */ }
    return { ...defaultState };
  }
  function isAuthenticated() {
    try { return sessionStorage.getItem("kpc_archive_authenticated") === "true"; } catch (_) { return false; }
  }
  function setAuthenticated(value) {
    try { value ? sessionStorage.setItem("kpc_archive_authenticated", "true") : sessionStorage.removeItem("kpc_archive_authenticated"); } catch (_) { /* no-op */ }
    writeState({ authenticated: Boolean(value) });
  }
  function ticketSerial() {
    let hash = 0;
    const source = `${config.orderNumber}-${config.correctLab}-${config.accessCode}`;
    for (let i = 0; i < source.length; i += 1) hash = ((hash << 5) - hash + source.charCodeAt(i)) | 0;
    return `KPC-${config.orderNumber}-${String(Math.abs(hash) % 10000).padStart(4, "0")}`;
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[character]));
  }

  window.KPC = { config, defaultState, readState, writeState, resetState, isAuthenticated, setAuthenticated, ticketSerial, escapeHtml };

  document.querySelectorAll("[data-config]").forEach((element) => {
    const value = config[element.dataset.config];
    if (typeof value === "string") element.textContent = value;
  });
  document.querySelectorAll("[data-current-date]").forEach((element) => {
    element.textContent = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date());
  });
  document.querySelectorAll("[data-ticket-serial]").forEach((element) => { element.textContent = ticketSerial(); });
  const counter = document.getElementById("visitor-count");
  if (counter) counter.textContent = String(184 + (new Date().getDate() * 7)).padStart(6, "0");
  document.querySelectorAll("[data-print-page]").forEach((button) => button.addEventListener("click", () => window.print()));
}());
