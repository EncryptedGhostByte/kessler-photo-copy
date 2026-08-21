# Borrowed Names: The Original Negative

A complete static website for the Kessler Photo & Copy archive mission. The player-facing pages remain entirely in-universe. No database, analytics, cookies, external assets, or build process are required.

## Setup

From this folder, start a local server:

```bash
python -m http.server 8080
```

Open `http://localhost:8080/` in a browser. Do not open the pages directly with a `file://` address: browser storage, redirects, and module security rules can behave differently outside an HTTP server.

Player credentials:

- Order Number: `771042`
- Client Surname: `HOLLOWAY`
- Client PIN: `0315`

The unlinked organizer utility is at `http://localhost:8080/operator.html`. Its default PIN is `1987`. This is a convenience gate for a roleplay organizer, not secure authentication. Its state controls only the browser and device where it is opened.

## Deployment

### GitHub Pages

Commit the folder contents to a repository, open **Settings → Pages**, select **Deploy from a branch**, and choose the branch and root folder. All asset links are relative.

### Netlify

Drag this project folder into Netlify Drop, or connect the repository. Use the project root as the publish directory. No build command is needed.

### cPanel

Upload the contents of this folder to `public_html` (or a subfolder inside it). Keep the `css`, `js`, `assets`, and `printable` folders intact.

## Editing the Mission

All editable mission values are in `js/mission-config.js`. Change values only; keep the property names intact.

- Credentials: `orderNumber`, `surname`, `clientPin`
- Correct answer: `correctLab`, `correctBranch`, and the matching entry in `branches`
- Final pickup: `pickupArea`, `pickupLandmark`, `lockerNumber`, `accessCode`
- Pickup dialogue: `pickupPhrase`, `collectionWindow`
- Shop details: `shopPhone`, `shopAddress`, `businessHours`
- Organizer access: `operatorPin`

The final in-game location is controlled by `pickupArea` and `pickupLandmark`, so it can be replaced without editing any HTML.

## Mission Run Order

1. Call the players as Harvey.
2. Give them the website URL.
3. Send order number `771042`.
4. Send surname `HOLLOWAY`.
5. Send PIN `0315`.
6. Let them inspect the order history.
7. Wait for them to locate the blue portrait.
8. When they call with `BLUE FOUR`, use Harvey's checkpoint dialogue below.
9. Let them reveal Lab 24.
10. Let them identify Little Seoul in the directory.
11. Let them confirm the branch.
12. Place the physical envelope at the configured pickup location.
13. Meet them later as Harvey after they retrieve it.
14. Use the `M. VOSS` reference to begin the larger Borrowed Names storyline.

### Harvey Call Checkpoint

When players say:

> Blue Four.

Harvey responds:

> Turn the photograph over. The name is not what you need. Increase the contrast and read me the laboratory number beneath the processing stamp.

If they report `M. VOSS`, Harvey pauses and says:

> That is an old internal reference. Do not use that name when you reach the collection point.

If they press him:

> Grace Holloway is the person you are protecting. Whatever else the archive says can wait until the envelope is recovered.

If they report `Lab 24`:

> Then find which branch handled Laboratory 24. Confirm it once. Do not guess.

## Emergency Recovery

Open `operator.html`, enter the operator PIN, and use **Reset branch attempt** after a bug, browser problem, or accidental click. **Reset entire mission** also clears all local progress and the authenticated session. Because this is static browser storage, the utility cannot reset another player's device remotely.

## Printable Props

- `printable/collection-ticket.html` reproduces the authorized transfer ticket.
- `printable/envelope-label.html` prints the cream-envelope label.

Suggested contents for the physical cream envelope:

1. A printed copy of the blue-background portrait.
2. A signature-practice card containing `Mara Voss`, `Grace Holloway`, and several attempts at the Grace Holloway signature.
3. A faded document reading: Original client reference: Mara Voss; Replacement client record: Grace Holloway; Processing clerk: C. Voss.
4. A small photograph of a younger man labeled `Caleb Voss`.
5. A handwritten note: “Use the name she answers to. The rest can wait.”
6. A second empty file tab marked `FILE 01 — KESSLER, HARVEY`.

## SPOILERS — ORGANIZER ONLY

Do not share this section with players.

- Accepted portrait: Proof 04, blue background
- Verification phrase: `BLUE FOUR`
- Reverse processing stamp: `KPC RETAKE LAB 24 / NEGATIVE BOX B / SHEET 17 / CLIENT REF: M. VOSS`
- Correct branch: Little Seoul Processing Counter
- Pickup area: San Andreas Avenue, Little Seoul
- Landmark: Rear service alley behind the red awning
- Locker: C-04
- Access code: 2417
- Phrase: “Silver halide doesn't forget.”
- Grace Holloway was Mara Voss.
- Harvey Kessler was Caleb Voss, Mara's older brother.

The wrong branch result is fictional and sends no message or webhook.

## Browser State

Mission progress uses the local-storage key `kpc_borrowed_names_mission_v1`. Authentication uses session storage and lasts through refreshes in the same tab. No personal information is collected or transmitted.
