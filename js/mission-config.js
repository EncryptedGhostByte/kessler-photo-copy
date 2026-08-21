/*
 * Kessler Photo & Copy mission settings
 * Edit the values below to reskin or relocate the mission. All player-facing
 * mission data is read from this single object; do not rename its keys.
 */
window.KPC_CONFIG = Object.freeze({
  storageKey: "kpc_borrowed_names_mission_v1",
  orderNumber: "771042",
  surname: "HOLLOWAY",
  clientPin: "0315",
  clientName: "Grace Holloway",
  originalClientReference: "M. VOSS",
  originalOrderDate: "March 15, 2011",
  currentRequester: "S. Vale",
  currentAccessTime: "2:13 a.m.",
  service: "Identification Portrait Set / Retained Originals",
  originalLocation: "Kessler Photo & Copy — Strawberry",
  correctLab: "24",
  correctBranch: "Little Seoul Processing Counter",
  pickupArea: "San Andreas Avenue, Little Seoul",
  pickupLandmark: "Rear service alley behind the red awning",
  lockerNumber: "C-04",
  accessCode: "2417",
  pickupPhrase: "Silver halide doesn't forget.",
  collectionWindow: "9:00 p.m.–11:00 p.m.",
  packageDescription: "One cream portrait envelope stamped ORIGINALS ENCLOSED.",
  operatorPin: "1987",
  shopPhone: "(555) 019-2404",
  shopAddress: "8121 Strawberry Avenue, Los Santos",
  businessHours: "Mon–Sat 9:00 a.m.–6:00 p.m.",
  verificationPhrase: "BLUE FOUR",
  branches: [
    { lab: "12", name: "Vespucci Archive Partner", address: "Magellan Avenue, Vespucci", status: "Limited archive collection" },
    { lab: "18", name: "Hawick Photo Service", address: "Hawick Avenue", status: "Appointment required" },
    { lab: "24", name: "Little Seoul Processing Counter", address: "San Andreas Avenue, Little Seoul", status: "Legacy originals collection" },
    { lab: "31", name: "Mirror Park Film Center", address: "West Mirror Drive", status: "Film processing only" }
  ],
  harveyFirstFollowUp: "Have you found the accepted portrait? The background color and proof number are the verification phrase.",
  harveyBlueFourResponse: "Turn the photograph over. The name is not what you need. Increase the contrast and read me the laboratory number beneath the processing stamp."
});
