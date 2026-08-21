(function () {
  "use strict";
  const form = document.getElementById("archive-login");
  if (!form || !window.KPC) return;
  const message = document.getElementById("login-message");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const order = String(data.get("orderNumber") || "").trim();
    const surname = String(data.get("surname") || "").trim().toUpperCase();
    const pin = String(data.get("pin") || "").trim();
    const valid = order === KPC.config.orderNumber && surname === KPC.config.surname.toUpperCase() && pin === KPC.config.clientPin;
    if (valid) {
      KPC.setAuthenticated(true);
      window.location.assign("order.html");
      return;
    }
    const state = KPC.readState();
    const failures = state.failedLoginAttempts + 1;
    KPC.writeState({ failedLoginAttempts: failures, authenticated: false });
    message.textContent = "We could not locate a matching archived order. Confirm the order number, surname, and four-digit client PIN.";
    if (failures >= 3) message.textContent += " This archive does not support automatic account recovery. Please contact the original processing location during normal business hours.";
  });
}());
