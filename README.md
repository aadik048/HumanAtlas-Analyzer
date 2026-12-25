# HumanAtlas Analyzer — Interactive 3D Human Anatomy Explorer

ATLAS is a browser-based 3D anatomy explorer with separate male and female
anatomical models. Switch bodies from the top tab, peel skin → muscle → skeleton
→ organs continuously, and zoom in toward the mouse pointer (up to 320%) to
study small structures with glowing, clickable labels. As you zoom close to an
organ, its named sections appear one layer at a time as glowing dots with names
and descriptions; selecting a section highlights the matching part in focus
view. The registry has 82 curated entries: all 81 items
from the anatomy checklist plus the bonus Brainstem. 73 entries are visible on
the male body and 75 on the female body. 44 male entries and 50 female entries
show 3D models; the rest open detailed notes, sourced facts and a guide. Six
core organs have live physiology simulators, the heart and lungs pump slowly in
the full-body view, and every structure has its own AI tutor with a separate
saved chat.

> Simplified educational model. Values are illustrative and are not medical advice.

## Run the website on your device (step by step)

You do not need to pay for anything or get an API key. The app runs on your own
computer. With no key, the AI tutor answers with the built-in offline guide.

**1. Install Node.js**

- Go to <https://nodejs.org> and download the **LTS** version (Node 18 or newer).
- Run the installer and keep the default options.
- Check that it works: open a terminal (Command Prompt or PowerShell on Windows,
  Terminal on macOS and Linux) and run:
  ```bash
  node --version
  ```
  You should see a version number such as `v20.x.x`.

**2. Get the project files**

- On the GitHub page of this repository, click the green **Code** button, then
  click **Download ZIP**.
- Unzip the folder somewhere easy to find, for example your Desktop.
- Or, with Git installed, clone it instead:
  ```bash
  git clone https://github.com/aadik048/HumanAtlas-Analyzer.git
  ```

**3. Open a terminal in the project folder**

- Windows: open the unzipped folder, click the address bar, type `cmd` and press
  Enter.
- macOS: right-click the unzipped folder, then **Services → New Terminal at
  Folder**.
- Linux: right-click the folder and choose **Open in Terminal**.
- Confirm you are in the right place. You should see `package.json`:
  ```bash
  ls
  ```

**4. Install the project packages (once)**

```bash
npm install
```

This downloads the libraries the app needs into a `node_modules` folder. It can
take a minute or two.

**5. Start the website**

```bash
npm run dev
```

Wait until the terminal shows `Local: http://localhost:3000/`.

**6. Open the website in your browser**

- Go to <http://localhost:3000> in Chrome, Edge, Firefox or Safari.
- Use a browser with **WebGL 2** (all recent browsers have it).
- The first load downloads the 3D body model (about 7–8 MB), so give it a few
  seconds.
- Keep the terminal window open while you use the app. Press `Ctrl + C` in the
  terminal to stop the server.

**7. (Optional) Turn on the real AI tutor**

- Copy `.env.example` to a new file named `.env.local` in the project folder.
- Add one API key from baseten.co or openai.com inside `.env.local`, as shown
  in the comments in `.env.example`.
- Stop the server (`Ctrl + C`) and run `npm run dev` again. The AI tutor badge
  changes from “Offline guide” to the live model.
- Without this step, the app still works. The tutor just uses the offline guide.

**8. (Optional) Make a production build**

```bash
npm run build
npm run preview
```

This builds the site into `dist/` and serves it at <http://localhost:3000>.

The same `dist/` folder is what you upload to a web host (for example Vercel,
Netlify or GitHub Pages) to put the site online.

**Common problems**

| Problem | Fix |
| --- | --- |
| `npm` is not recognised | Node.js is not installed, or you did not open a new terminal after installing it. Redo step 1 and open a new terminal. |
| `Cannot find module` on start | Run `npm install` again in the project folder. |
| Port 3000 is already in use | Close the other app that uses port 3000, or run `npm run dev -- --port 3001` and open <http://localhost:3001>. |
| Blank 3D view | Turn on hardware acceleration in the browser, or use a recent Chrome, Edge or Firefox. |
| The app is slow | Choose **Low** or **Medium** in the Quality menu in the top bar. |

## Quick start (short version)

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on `0.0.0.0:3000` with the local `/api/chat` adapter. |
| `npm run build` | TypeScript check (`tsc --noEmit`) + production bundle in `dist/`. |
| `npm run preview` | Serves `dist/` on `0.0.0.0:3000` with the same `/api/chat` adapter. |
| `npm run typecheck` | TypeScript check only. |
| `npm run manifest` | Prints mesh bounds and triangle counts for the male body GLB. Add `-- female` or `--write` to refresh `src/data/body-mesh-bounds-{male,female}.json`. |

Requirements: Node 18+, a modern browser with WebGL 2. The first load fetches
the active body model (male 7.6 MB, female 8.1 MB); that body's bytes are cached
in memory for later switches. Detail models load lazily on focus.

## Using the app

- **Choose a body** — use the Male / Female tab in the top bar. Each body has
  its own GLB, its own featured list and its own sex-specific structures.
  Female-only: mammary glands, ovaries, fallopian tubes, uterus, cervix,
  vagina, vulva, clitoris, placenta. Male-only: prostate, bulbourethral glands,
  penis, scrotum, testes, seminal vesicles, vas deferens. Switching bodies leaves
  focus mode immediately and is remembered in `localStorage` under
  `atlas:body-sex:v1`.
- **Peel layers and zoom in** — scroll/pinch, drag the Depth rail (desktop),
  tap a layer stop (mobile), or use the zoom buttons. Depth 0–100% peels skin,
  muscle, skeleton and organs (camera 4.7 m → 2.3 m). From 100% to 320% the
  camera keeps moving in (2.3 m → 0.5 m) so small organs such as the gallbladder
  fill the view. Opacity blends continuously; the four named layers are
  checkpoints, not hard switches.
- **Zoom toward the pointer** — in the full-body view the mouse wheel zooms in
  or out around the point under the cursor: put the pointer on the brain and
  the camera moves in on the brain. The aim point follows the pointer inside
  the body volume (numbers stay clamped to the body), and the zoom buttons and
  layer stops keep the current aim. The focus view also zooms toward the
  pointer.
- **Find small parts and sections at deep zoom** — glowing dot labels name each
  organ near the camera. Featured structures appear from the organ layer (zoom
  58%). Smaller structures join in tiers: large intestine at 115%, gallbladder,
  pancreas and spleen at 120%, small intestine and adrenal glands at 130%,
  bladder, ureters, thymus and fallopian tubes at 135%, appendix, bronchi and
  vagina at 145%, mammary glands at 160%, eyes, tongue, pharynx, larynx and
  salivary glands at 190%, and the pituitary gland at 220%. Labels stay inside
  the free stage area, avoid the side panels and spread apart automatically.
- **Reveal an organ’s sections** — first you see the organ as a whole with its
  organ label. When the camera gets close enough, that label hands over to
  glowing section markers for the organ’s named parts. Big organs reveal
  earlier (lungs at about 135%, brain at about 200% zoom on the male body) and
  small organs at deep zoom. Sections appear in up to three layers (major
  regions first, then finer regions, then deepest detail). For example the
  brain shows the cerebrum, cerebellum and brainstem first, then the thalamus,
  hypothalamus, lobes, corpus callosum, basal ganglia, hippocampus, amygdala,
  midbrain, pons and medulla, then the insula and ventricles. Click a section
  marker to open the section card: description, source link, previous/next
  buttons, and **Open guide** to enter focus with that section kept. `Esc`,
  the close button or a background click closes the card. In focus view the
  info panel lists every section as a chip; selecting one shows its description
  and makes the matching part of a multi-part detail model glow. 66 entries
  have named sections (505 in total). Organs shown only as notes (for example
  thyroid, ears or mouth) and whole-body layers list their sections only in the
  info panel.
- **Move the camera** — drag to orbit, wheel/pinch to zoom toward the pointer
  (which also peels), right-drag or Shift + drag to pan in the body view, `Esc`
  or the background tap to leave an organ. Focus view supports orbit, pointer
  zoom and Reset view.
- **Explore structures** — the desktop Explore panel lists every structure for
  the active body (73 male, 75 female) in a scrollable list; click any entry to
  focus it. On phones, use the featured chips and the **All N** chip to open the
  library. You can also click a highlighted organ mesh in the body at organ
  depth, a glowing label, or **Browse all structures** to search the library by
  name, system, sex or 3D availability. Enter/exit uses a 1.2 s / 1.08 s camera
  transition. Entries with a mesh open in 3D: whole-body layers such as
  skeleton, skin, arteries or veins are isolated as layers; many organs now use
  their own Human Reference Atlas detail model (brain, eyes, spinal cord,
  ovaries, thymus, lymph node, trachea, main bronchi, larynx, pancreas, spleen,
  urinary bladder, ureters, uterus and cervix, fallopian tubes, prostate, large
  and small intestine, knee joints, heart, lungs, liver, kidneys, tonsils,
  placenta, adipose tissue). Other
  entries use their body mesh or share a related model (Colon uses the large
  intestine model, Bones uses the skeleton mesh). Entries without a separate
  mesh show a detailed stage note, sourced facts, curated questions and a link
  to the nearest related 3D model when one exists.
- **Watch the heart and lungs** — in the full-body view the heart squeezes and
  the lungs expand slowly with the current simulator values. In focus view the
  motion follows the heart-rate and breathing sliders more closely.
- **Simulate** — six core organs have sliders that update derived values
  immediately: heart rate 40–200 bpm (72) and stroke volume 40–120 mL (70) →
  cardiac output; respiratory rate 8–40/min (14) and tidal volume 300–1000 mL
  (500) → minute ventilation; brain activity 0–100% (50); hepatic blood flow /
  bile output; renal blood flow; gastric activity. The same values drive the
  procedural organ motion. All other structures show a static “No adjustable
  simulator” card with a link-aware note.
- **Ask** — every organ and structure has its own tutor, stored under
  `localStorage` key `chat:<organ>` (for example `chat:heart` or
  `chat:clitoris`). Chats survive reloads, Clear Chat removes that entry's
  history, and a send is ignored while a reply is pending.
- **Quality** — Auto adapts at runtime and starts from a device guess; High,
  Medium and Low can be forced in the top bar. Low disables bloom, shadows and
  optional vessel/nerve overlays.

On phones the overview uses a layer strip, a featured chip bar (with an “All N”
library chip), and a vertical camera pill; organ focus opens a bottom sheet with
Overview, Simulate and Ask tabs and shifts the 3D view upward. Structure notes
sit in the free stage area above the collapsed sheet.

## AI tutor and environment

The browser only calls `POST /api/chat`. API keys are read server-side from
`process.env` and are never sent to the client or included in the Vite bundle.

Copy `.env.example` to `.env.local` (or set the variables in your host) and add
one of:

```dotenv
# Baseten (recommended; OpenAI-compatible Chat Completions)
LLM_API_KEY=...
LLM_API_URL=https://inference.baseten.co/v1/chat/completions
LLM_MODEL=openai/gpt-oss-120b

# Or Baseten shortcut variables (endpoint + model default automatically)
BASETEN_API_KEY=...
BASETEN_MODEL_ID=openai/gpt-oss-120b

# Or OpenAI
LLM_API_KEY=...
LLM_API_URL=https://api.openai.com/v1/chat/completions
LLM_MODEL=gpt-4o-mini
```

`vite.config.ts` copies only the server keys listed in `SERVER_ENV_KEYS` from
`.env*` into `process.env` for the local adapter. None of them use the `VITE_`
prefix. **Restart the dev server after changing keys** — the dev adapter loads
`api/chat.ts` through Vite's SSR loader and keeps the module cached per server.

With no key, `/api/chat` streams a clearly labelled **offline guide**
(`X-Atlas-Mode: offline-guide`) built from the curated data in
`src/data/organs.ts` and `src/data/extraOrgans*.ts`. The UI shows an “Offline
guide” badge and explains why. Structures without a simulator get an answer
from their description, facts and detail note instead of slider values.

### Endpoint contract

`api/chat.ts` is a Vercel Edge Function (`export const config = { runtime: 'edge' }`).
The same handler is served locally by a Vite plugin in dev and preview.

Request body (JSON, max 60 KB):

```json
{
  "organId": "heart",
  "message": "What is cardiac output?",
  "parameters": { "heartRate": 72, "strokeVolume": 70 },
  "history": [{ "role": "user", "content": "..." }],
  "systemPrompt": "(optional; ignored — the server rebuilds it)"
}
```

- `organId` must be an id from the structure library (82 entries, for example
  `heart`, `pancreas`, `uterus`, `clitoris`, `subcutaneous_tissue`); `message`
  is 1–1000 characters; `history` is limited to the last 12 user/assistant text
  items. Sex-only entries are rejected in the client for the other body; the
  server validates the id against the merged registry.
- The system prompt is rebuilt on the server from the trusted organ registry;
  the client copy is never forwarded.
- Responses are normalized SSE (`text/event-stream`): `data: {"delta": "..."}`
  chunks ending with `data: [DONE]`, or a friendly JSON error
  (`{ "error", "code" }`) with status 400/413/429/502. Upstream provider errors
  are mapped to friendly messages and raw provider text is never forwarded.
- `X-Atlas-Mode` is `model` or `offline-guide`.

## Architecture

```
api/chat.ts                     Vercel Edge handler: validation, prompt, streaming, offline guide
scripts/extract-manifest.mjs    Asset manifest builder
public/models/
  body/anatomy-male.glb         Male body (meshopt + quantization, 128 meshes, ~1.03M tris)
  body/anatomy-female.glb       Female body (133 meshes, ~1.17M tris, sex-specific organs)
  organs/*.glb                  Lazy detail models: brain, eyes, spinal cord, ovaries, heart, lungs,
                                liver, kidneys, stomach, thymus, lymph node, trachea, bronchi,
                                larynx, pancreas, spleen, bladder, ureters, fallopian tubes,
                                uterus (also cervix), prostate, large and small intestine, knee
                                joints, placenta, tonsils, adipose
  draco/                        Draco decoders
  ATTRIBUTION.md, LICENSE-MODELS.md, organs/README.md
src/
  components/scene/
    SceneCanvas.tsx             Canvas, quality tuning, post effects, background-click exit
    HumanBody.tsx               Prepares and mounts body + selectable organ meshes
    AnatomicalLayer.tsx         Named scene-graph layer wrapper (body / organs)
    LayerController.tsx         Continuous layer opacity, hover highlight, organ motion hookup
    OrganMesh.tsx               Hover / click handlers for selectable organ meshes
    OrganFocus.tsx              Isolated organ with fallback → detail swap, transitions and
                                selected-section highlight material
    OrganAnimation.tsx          Applies sampled procedural motion and glow per frame
    OrganMarkers.tsx            DOM overlay layer with a small React root: tiered organ and
                                section labels, projection culling, panel/card avoidance,
                                and collision spread (no React re-renders per frame)
    VitalStructures.tsx         Slow heart squeeze and lung expansion in the overview
    SceneLighting.tsx           Studio rig, environment, focus accent rim lights, shadows
    CameraController.tsx        Overview/focus OrbitControls, transitions, zoom, reset, pan
    SceneStage.tsx              Floor gantry, focus halo, High-quality shadow catcher
    PostEffects.tsx             High-quality bloom + ACES tone mapping
    PerformanceMonitor.tsx      FPS sampling and auto quality adaptation
  components/ui/                Navigation, OrganInfoPanel, ParameterPanel, ChatPanel,
                                LayerIndicator, LoadingScreen, Onboarding, CameraControls,
                                OrganIndexPanel, OrganTooltip, SectionCard, MobileSheet,
                                CreditsModal, StructureLibrary, FocusStageNote, organIcons,
                                DebugPanel, ErrorBoundary, MarkdownLite, BrandMark
  data/
    organs.ts                   Core six organs, merged registry, mesh ownership, sex filters,
                                derived metrics, offline guide, server prompt, attribution
    extraOrgansA..E.ts          76 extra structures: descriptions, 3 sourced facts, questions,
                                tutor focus, sex, system, 3D availability, detail GLB paths
    sectionsA..H.ts             Named sections (name, description, anchor, tier, side,
                                source, focus-model match patterns) for 66 entries
    subregions.ts               Merged section registry, per-sex lookup, default sources,
                                reveal/tier zoom curves, marker exclusion list
    structureHelpers.ts         Shared systems, verified source URLs and builder
    prompt.ts                   Shared tutor rules and system-prompt builder
    anatomy.ts                  Layer curves, zoom distances, focus distance, timings
    modelManifest.ts            Asset manifest for both bodies and all detail GLBs
    body-mesh-bounds-male.json  Mesh bounds + triangle counts for the male body GLB
    body-mesh-bounds-female.json Mesh bounds + triangle counts for the female body GLB
    anatomy-catalog.json        Catalog of body meshes (key, label, system, colour)
  hooks/
    useCameraZoom.ts            Zoom helpers + focus camera bridge
    useOrganAnimation.ts        Pure procedural motion sampler for the six simulator organs
    useChat.ts                  Per-organ runtime store, SSE reader, retry, clear, duplicate guard
    useBodyModel.ts             GLB loading, progress, retry
    useMediaQuery.ts            Compact layout detection
  store/anatomyStore.ts         Zustand single source of truth + localStorage persistence
  styles/                       Custom CSS layers (base, layout, panels, chat, modals, library, responsive)
  types/anatomy.ts              Shared types
  utils/                        animations, geometry, materials, performance, modelRegistry,
                                organAvailability, organDetailLoader, assetLoader, logger
```

### State machine

`src/store/anatomyStore.ts` is the single Zustand store. Modes are `overview`,
`transitioning` and `organ_focus`.

- `selectOrgan(id)` / `exitOrganFocus()` start a transition with a transition id;
  completion is accepted only when the id, direction, mode and selected organ
  still match the active transition. A stale timeout therefore cannot complete
  an exit that began afterwards or overwrite a newer selection.
- Entering another organ while in focus, or a delayed detail-asset load for an
  organ that is no longer selected, is ignored (`OrganFocus` removes the previous
  organ immediately on `organId` change).
- Every transition start/complete/cancel is logged to the console with a
  timestamp, transition id and previous/next state.
- Chat histories are keyed per organ and persisted to `chat:<organ>`; each organ
  also has an independent runtime stream, so replies cannot land in the wrong
  conversation. Settings (params, layer, quality preference, overlays) also
  persist locally.
- On completion of a transition, the camera restores the saved overview pose
  exactly.

## Assets and attribution

- **Bodies:** open-anatomy-3d models, CC BY 4.0 — `anatomy-male.glb` (adapted
  from BodyParts3D © DBCLS, CC BY 4.0) and `anatomy-female.glb` (MakeHuman CC0
  base with fitted BodyParts3D anatomy and Human Reference Atlas united-female
  v1.10 organs). See `public/models/ATTRIBUTION.md`.
- **Detail models (CC BY 4.0):**
  - Heart, liver, kidneys — Human Reference Atlas 3D Reference Organs (HuBMAP),
    male versions.
  - Lungs — Human Reference Atlas 3D Reference Organs, lung male v1.4
    (Kristen Browne; Heidi Schlehlein), shared by both bodies.
  - Brain (male and female, v1.4; built from Allen Brain Atlas region
    models), spinal cord (male and female, v1.1), eyes (male and female,
    v1.3, left/right) and ovaries (female, v1.3, left/right) — Human Reference
    Atlas 3D Reference Organs (HuBMAP), CC BY 4.0.
  - Thymus (v1.3), lymph node (v1.4), trachea (v1.1), main bronchus (v1.1),
    larynx (v1.1), pancreas (v1.3), spleen (v1.3), urinary bladder (v1.2),
    ureters (v1.2, left/right), large intestine (v1.3) and small intestine
    (v1.2) — Human Reference Atlas 3D Reference Organs, male and female
    versions. The lymph node file shows one reference node; the ureter files
    include the renal pelvis and calyces.
  - Uterus (female, v1.2; also used for the Cervix view), fallopian tubes
    (female, v1.2, left/right), prostate (male, v1.2; includes the seminal
    vesicles, vas deferens and prostatic urethra), knee joints (male v1.2,
    female v1.3, left/right), palatine tonsils (v1.2, male/female, left/right),
    full-term placenta (female only, v1.1) and adipose tissue (v1.0,
    male/female, used for Subcutaneous tissue) — Human Reference Atlas 3D
    Reference Organs (HuBMAP), CC BY 4.0.
- **Stomach:** “Realistic Stomach”, NIH 3D entry 3DPX-021124, credited to
  Nevit Dilmen, CC BY. See `public/models/organs/README.md`.
- **Shared / layer focus views:** cerebellum, brainstem, skeleton, bones,
  skeletal muscles, skin, diaphragm, teeth, arteries, veins, nerves,
  gallbladder, appendix, esophagus, genitalia and most other organs are
  isolated from the active body GLB or share a related model (Colon uses the
  large intestine detail model, Genitalia on the male body shares the penis
  and scrotum notes). No separate detail asset is needed for these.
- **Notes-only structures:** 29 male entries and 25 female entries have no
  separate mesh in either body. On both bodies: anus, bone marrow, capillaries,
  ears, hair follicles, hypothalamus, interstitium, ligaments, lymphatic
  vessels, mesentery, mouth, nails, nasal cavity, nose, olfactory epithelium,
  parathyroid glands, pineal gland, rectum, tendons, thoracic duct, thyroid,
  urethra and vestibular system. Male-only: bulbourethral glands, penis,
  scrotum, seminal vesicles, testes and vas deferens. Female-only: clitoris and
  vulva. They open a stage note with facts, questions, chat and, where useful, a
  link to a related 3D model.

All isolated views are normalized at load time (bounding sphere centred at the
origin, radius 1) and re-materialized with procedural tissue colours. If a
detail GLB is missing or fails to load, the app logs a warning and falls back
to the matching body meshes.

Medical facts are summarized from NIH institutes (NHLBI, NIDDK, NINDS, NIAMS,
NCI), MedlinePlus, NCBI Bookshelf / InformedHealth.org, BrainFacts.org,
Cleveland Clinic, the American Lung Association, Scientific Reports and The
Lancet Gastroenterology & Hepatology; each fact card links its source URL.

## Debugging

- In development, a **Debug** button (bottom-left on desktop, top-left under the
  layer strip on mobile) opens a diagnostics panel: mode, body sex, selected
  structure, whether it has a 3D view, active layer, zoom, camera distance,
  transition %, hovered structure, FPS, loaded assets (body + detail models),
  quality tier, frameloop and non-empty chat counts. It is excluded from
  production builds.
- Transition logs and body/organ load events are printed to the browser console
  with timestamps (`logEvent` / `logWarn` in `src/utils/logger.ts`).
- Chat requests/responses can be inspected in the Network tab; the
  `X-Atlas-Mode` response header tells you whether the model or offline guide
  answered.
- Common issues:
  - **`/api/chat` returns 404 or the offline answer never updates after editing
    `api/chat.ts`:** restart `npm run dev`; the adapter caches the SSR module.
  - **Blank 3D view:** check WebGL 2 support / hardware acceleration; the app
    shows a dedicated fallback screen when WebGL is unavailable.
  - **Low FPS on a laptop or in a VM:** set Quality to Medium or Low; Low drops
    bloom, shadows, antialiasing and optional overlays.
  - **Custom host blocked by Vite:** set
    `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS=host1,host2` when starting the
    server. `vite.config.ts` passes those hosts to `server.allowedHosts` and
    `preview.allowedHosts`.

## Verification notes and limitations

What was exercised in the build environment (data audit; headless Chromium
with software WebGL at 1440×900, 390×844, 432×659 and 375×667):

- **Checklist coverage (automated audit of `src/data/organs.ts`):** every one
  of the 81 checklist items resolves to a registry id; the only extra entry is
  the bonus Brainstem (82 total). 73 entries apply to the male body and 75 to
  the female body (44 and 50 with 3D, 29 and 25 notes-only). Every detail GLB
  path exists in `public/models/organs/`, and every entry has at least three
  sourced facts and three suggested questions.
- **Desktop overview and Explore list (1440×900):** male shows 73 rows and
  female 75 rows in the scrollable Explore list with sex badges and updated
  stats/triangles; the overview panel fits without clipping; no console errors.
- **Pointer zoom:** in the desktop overview, wheeling over the brain label
  raised zoom from 84% to 92% while the point under the pointer (719.2, 176.8)
  stayed fixed. More wheel steps reached 238% over the brain and 275% over the
  heart, with the organ staying near the pointer. Zoom buttons, layer stops
  and Reset keep or restore the body aim.
- **Sections in the full-body view:** at 238% over the brain, 17 section
  markers showed (Cerebrum, Cerebellum, Brainstem, Thalamus, Hypothalamus,
  Pituitary gland and others). On the heart at 275%, all 17 heart sections
  showed (chambers, septum, great vessels and four valves). Clicking
  Cerebellum opened the section card (BRAIN 02 / 21, description, NINDS source
  link, Open Brain guide); clicking Mitral valve opened its card (HEART 09 /
  17, NHLBI source). Previous/Next moved between sections (05 → 06 → 04 of
  21), Esc, the close button and the background click closed the card, and no
  marker overlapped the card. A data audit lists 505 sections across 66
  entries, and every focus-model match pattern was checked against GLB mesh
  names with zero misses.
- **Sections in focus view:** **Open Brain guide** loaded `brain-male.glb`
  (283 meshes, 656,268 triangles); all 21 brain chips showed, and choosing
  Cerebellum made 14 cerebellum meshes glow, choosing Frontal lobe made 30
  frontal meshes glow. Choosing Mitral valve in the heart made 14 meshes glow
  (`VH_M_mitral_valve`). On the female body, Uterus → Fundus of uterus glowed
  11 meshes, Spinal cord loaded `spinal-cord-female.glb` (29 meshes) and 8
  cervical segments glowed, Eyes loaded two eye GLBs (46 meshes) and both
  corneas glowed. Ovaries loaded both ovary GLBs (2 meshes, 9 chips).
- **Phones (390×844):** at the organs layer the compact layout shows the
  layer strip, the bottom chip bar and 8 organ labels with no horizontal
  overflow. Wheel zoom over the brain revealed its section markers; markers
  stayed below the layer strip and above the bottom bar. Tapping Hypothalamus
  opened the bottom section card (370 px wide, bottom edge 8 px above the
  organ bar) with no marker under the card, and the camera pill hid while the
  card was open.
- **Focus views:** clicking a glowing label opens focus (Gallbladder uses the
  body mesh and shows its stage note; Pancreas loads the HRA detail GLB,
  reported as `body + 1 detail`). Every detail GLB path was confirmed on disk;
  the Pancreas and Gallbladder focus views were opened in the browser with no
  404 response or console error.
- **Heart and lungs:** two clipped frames of the chest at the organs layer
  (84%, about 1.1 s apart) differ clearly, showing the slow overview pumping
  animation running. Focus-mode heart and lung motion follows the simulator
  waveforms.
- **On phones (390×844):** compact layout with layer strip, Explore chip bar
  (All 73 + featured chips) and the All 73 library (73 items). At the organs
  layer all 8 featured labels show with no overlap and no horizontal scroll.
- **Earlier rounds:** loading, onboarding, layer rail drag/keyboard, reset,
  orbit and pan, library search/filter, notes-only entries (clitoris, penis,
  thyroid), offline chat streaming, heart sliders, and `/api/chat` validation
  errors. The live Baseten/OpenAI provider path was not exercised against a
  real API key; it is covered only by handler logic and earlier mocked
  stream/error tests.
- **Not checked:** focus view for every one of the new detail models was not
  opened one by one in the browser; each GLB was inspected for node names and
  triangle counts, and all paths were confirmed on disk and in the manifest.
  Section highlight was observed in the browser for the brain, heart, uterus,
  spinal cord and eyes; for the other organs it rests on the name-pattern
  audit against GLB mesh names.

Known limitations:

- The bodies are generalised public anatomical datasets, not patient scans and
  not diagnostic tools. The female body is shorter (1.62 m vs 1.72 m), so focus
  snapshots, camera aim and marker offsets are computed per body and per sex.
- 29 male entries and 25 female entries have no separate mesh and open notes:
  anus, bone marrow, capillaries, ears, hair follicles, hypothalamus,
  interstitium, ligaments, lymphatic vessels, mesentery, mouth, nails, nasal
  cavity, nose, olfactory epithelium, parathyroid glands, pineal gland,
  rectum, tendons, thoracic duct, thyroid, urethra, vestibular system (both
  bodies); bulbourethral glands, penis, scrotum, seminal vesicles, testes, vas
  deferens (male only); clitoris, vulva (female only).
- Some focus models show a reference sample: Lymph nodes shows one lymph node,
  Joints shows the knee joints, ureters include the renal pelvis and calyces,
  the prostate model includes the seminal vesicles and vas deferens, and the
  Cervix view uses the whole uterus model. Gallbladder, Appendix, Esophagus,
  Colon (shares the large intestine detail model) and body-wide layers use
  body meshes or a related model.
- Section markers are placed on the organ’s outline (normalised to its
  bounding sphere), not on the exact surface of each tiny part. A selected
  section glows in focus only when the model has separately named parts for
  it; single-mesh models such as the stomach, and notes-only entries, show the
  section description without a glow. Section anchors for notes-only organs
  and whole-body layers appear in the info panel only, not as markers on the
  body.
- The brain, eye and spinal cord detail models are large (about 12–28 MB per
  file) and load only when that organ opens in focus; until then the body mesh
  stays visible, and Low quality settings can make the swap slower on weak
  devices.
- The lung detail model is the male HRA reference lung and is shared by both
  bodies. The placenta is an HRA full-term reference model shown for the female
  body only, outside pregnancy context; it is not a model of a developing
  fetus.
- The heart/lung/brain/abdomen simulations are simplified teaching models.
  Brain activity and gastric activity are visual dials, not measurements. Only
  the heart, lungs, brain, liver, kidneys and stomach have adjustable
  simulators.
- Organ motion amplitudes are deliberately subtle; heart and breathing are
  procedural deformations, not biomechanical simulations.
- Frame rate was not measured on real GPU hardware; the software renderer used
  for verification runs slowly at deep zoom.
- Chat history and settings live only in this browser's localStorage; there is
  no account, sync or server-side history. No real LLM key is configured by
  default, so the shipped chat experience is the offline guide until a key is
  added.
