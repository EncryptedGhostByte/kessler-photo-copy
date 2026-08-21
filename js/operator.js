(function () {
  "use strict";
  if (!window.KPC) return;
  const ticket = document.getElementById("ticket-fields");
  if (ticket) {
    const rows = [["Order",KPC.config.orderNumber],["Client",KPC.config.clientName],["Requesting Party",KPC.config.currentRequester],["Destination",KPC.config.correctBranch],["Area",KPC.config.pickupArea],["Access Point",KPC.config.pickupLandmark],["Collection Locker",KPC.config.lockerNumber],["Locker Access Code",KPC.config.accessCode],["Collection Window",KPC.config.collectionWindow]];
    rows.forEach(([term,value]) => { const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=term;dd.textContent=value;ticket.append(dt,dd); }); return;
  }
  const form = document.getElementById("operator-form"); if (!form) return;
  const tools = document.getElementById("operator-tools"), login = document.getElementById("operator-login"), stateView = document.getElementById("state-view"), message = document.getElementById("operator-message");
  function refresh() { stateView.textContent = JSON.stringify(KPC.readState(), null, 2); }
  form.addEventListener("submit", (event) => { event.preventDefault(); if (document.getElementById("operator-pin").value.trim() !== KPC.config.operatorPin) { document.getElementById("operator-error").textContent="Operator PIN not recognized."; return; } login.hidden=true;tools.hidden=false;refresh(); });
  async function copy(text) { try { await navigator.clipboard.writeText(text); message.textContent="Copied to clipboard."; } catch (_) { message.textContent=`Copy manually: ${text}`; } }
  tools.addEventListener("click", (event) => {
    const button=event.target.closest("button");if(!button)return;
    const action=button.dataset.action, copyType=button.dataset.copy;
    if(action==="reset-all") KPC.resetState();
    if(action==="reset-branch") KPC.writeState({branchSelection:null,laboratoryNumberEntered:null,missionCompleted:false,orderCompromised:false,finalSelectionTimestamp:null});
    if(action==="discover-proof") KPC.writeState({proof04Opened:true,phraseBlueFourShown:true,reverseScanRevealed:true});
    if(action==="clear-session") KPC.setAuthenticated(false);
    if(action==="preview-correct"||action==="preview-wrong") {
      const correct=action==="preview-correct";
      KPC.writeState({missionCompleted:correct,orderCompromised:!correct,branchSelection:correct?KPC.config.correctBranch:KPC.config.branches[0].name,laboratoryNumberEntered:correct?KPC.config.correctLab:"12",finalSelectionTimestamp:new Date().toISOString()});
      KPC.setAuthenticated(true);
      const preview=document.getElementById("result-preview"), frame=document.getElementById("preview-frame");
      preview.hidden=false; frame.src=`order.html?preview=${correct?"correct":"wrong"}#collection`;
    }
    if(copyType==="credentials") copy(`Order Number: ${KPC.config.orderNumber}\nSurname: ${KPC.config.surname}\nPIN: ${KPC.config.clientPin}`);
    if(copyType==="first-line") copy(KPC.config.harveyFirstFollowUp);
    if(copyType==="blue-four") copy(KPC.config.harveyBlueFourResponse);
    if(action){message.textContent="Mission state updated.";refresh();}
  });
}());
