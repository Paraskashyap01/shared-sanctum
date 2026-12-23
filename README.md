<p align="center">
  <img src="docs/assets/sigil.svg" width="76" alt="The Shared Sanctum sigil">
</p>

<h1 align="center">The Shared Sanctum</h1>

<p align="center">
  <strong>An infinite whiteboard for your circle of sorcerers.</strong><br>
  Sketch together, talk across the canvas, and pick up where you left off after a disconnect.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> &nbsp; · &nbsp;
  <a href="#try-it-together">Try it together</a> &nbsp; · &nbsp;
  <a href="#how-it-works">Architecture</a> &nbsp; · &nbsp;
  <a href="#development">Development</a> &nbsp; · &nbsp;
  <a href="#shortcuts">Shortcuts</a>
</p>

![Two collaborators drawing on the same board with live, labelled cursors](docs/screenshots/live-cursors.png)

<p align="center">
  <sub>React &nbsp; / &nbsp; Canvas 2D &nbsp; / &nbsp; Yjs &nbsp; / &nbsp; Socket.IO &nbsp; / &nbsp; Express &nbsp; / &nbsp; MongoDB &nbsp; / &nbsp; WebRTC</sub>
</p>

## Inside the Sanctum

I built The Shared Sanctum so friends can sketch and talk in the same space, even when a connection drops.

Start a board, share an invite link, and watch your collaborators’ cursors move across the canvas. Everyone can pan and zoom independently. Move your avatar closer to a conversation to hear it more clearly.

| **Keep drawing offline** | **See what changed** |
| :--- | :--- |
| [![An open board in offline mode](docs/screenshots/offline.png)](docs/screenshots/offline.png) | [![Visual comparison of two revisions](docs/screenshots/visual-diff.png)](docs/screenshots/visual-diff.png) |
| Edit an open board during a disconnect. When you reconnect, the clients exchange missing changes. | Compare revisions to spot additions in green, removals in red and modifications in amber. |
| **Explore another version** | **Talk across the canvas** |
| [![Timeline showing a branch after a restore](docs/screenshots/revision-branch.png)](docs/screenshots/revision-branch.png) | [![Voice participants and their relative volume](docs/screenshots/voice.png)](docs/screenshots/voice.png) |
| Restore a revision to start a branch, or fork it into a separate board without changing the original. | Join voice chat, move your avatar and hear the volume and stereo balance change with position. |

Draw freehand, connect shapes with arrows, or double-click to add a sticky note. Use the grid and minimap to navigate large boards. Export a **PNG** or **SVG** with a dark or transparent background.

[View the dashboard](docs/screenshots/dashboard.png) &nbsp;·&nbsp; [See the mobile layout](docs/screenshots/mobile.png) &nbsp;·&nbsp; [Inspect a merged board](docs/screenshots/offline-merge.png)

## Quick start

Use **Node.js 22.13 or later in the 22.x series**, or **Node.js 24**, npm, and a running MongoDB instance. The included Docker Compose file runs MongoDB 7. Run the commands below from the repository root.

### 1. Start MongoDB and install dependencies

Skip the first command if you already have MongoDB running locally.

```sh
docker compose up -d
npm ci
```

### 2. Configure the server

For a fresh checkout, this command copies the [server template](server/.env.example) and replaces the sample signing secret with a random value. It works in PowerShell and Bash and refuses to overwrite an existing file.

```sh
node -e "const fs = require('node:fs'); const secret = require('node:crypto').randomBytes(48).toString('hex'); const env = fs.readFileSync('server/.env.example', 'utf8'); fs.writeFileSync('server/.env', env.replace(/^JWT_SECRET=.*/m, 'JWT_SECRET=' + secret), { flag: 'wx' })"
```

Already have `server/.env`? Keep it and check `MONGO_URI` and `JWT_SECRET`. The default client setup works without a `client/.env` file.

### 3. Open your first board

```sh
npm run dev
```

Open **[localhost:5173](http://localhost:5173)**, register an account and create a board. Use **Share** to invite a second account.

If the page opens but sign-in fails, check [the API health endpoint](http://localhost:5000/api/health). Look for `status: "ok"` and `db: "up"` inside `data`.

## Try it together

Use two browser profiles so Alice and Bob have separate sign-in cookies. You can use your own accounts or load the sample board below.

<details>
<summary><strong>Optional demo · The Grand Grimoire</strong></summary>

> [!WARNING]
> Use a disposable development database. Rerunning the seed script deletes the three demo users, their owned boards and those boards’ snapshots before recreating the demo.

```sh
npm run seed
```

Sign in with `alice@sanctum.dev` and `bob@sanctum.dev`. A third account, `carol@sanctum.dev`, is available for mobile testing. All three use the local demo password `sanctum123`. Open **The Grand Grimoire** in each profile.

</details>

| Step | Try this | Look for |
| :---: | --- | --- |
| **01** | Alice draws a rectangle. Bob zooms in. | The shape stays in the same place on the board while each person controls their own view. |
| **02** | Take Bob offline in browser developer tools. Keep his board open. Bob adds a note while Alice draws an arrow. | Each sees their own edit immediately. |
| **03** | Bring Bob back online. | The note and arrow appear in both windows. |
| **04** | Alice presses `Ctrl+Z`. | Her arrow disappears. Bob’s note stays. |
| **05** | Save a revision with `Ctrl+S`, move the note, then open the timeline with `T`. | Compare the saved version with the live board to find the moved note. |

## How it works

The app uses HTTP for accounts and board management, Socket.IO for shared edits and presence, and WebRTC for voice. Follow a rectangle from Alice’s browser to Bob’s in the diagram below.

```mermaid
flowchart TB
    subgraph Alice["Alice · browser"]
        UI["React + Canvas 2D"] <--> Doc["Yjs document"]
        Doc <--> Local[("IndexedDB")]
    end
    subgraph Node["Node.js server"]
        API["Express API"]
        Room["Socket.IO + live Yjs room"]
        Store["Document manager"]
        Room -->|Scheduled save| Store
    end
    subgraph Bob["Bob · browser"]
        Peer["Yjs document"] <--> View["React + Canvas 2D"]
    end
    UI <-->|HTTP| API
    Doc <-->|Edits| Room
    Room <-->|Edits| Peer
    API <-->|Mongoose| DB[("MongoDB")]
    Store --> DB
    UI <-->|WebRTC voice| View
    classDef browser fill:#e4f6f1,stroke:#287969,color:#143d36
    classDef server fill:#eee9ff,stroke:#7353ad,color:#34215d
    classDef storage fill:#fff1d6,stroke:#b8791f,color:#623e0b
    class UI,Doc,Peer,View browser
    class API,Room,Store server
    class DB,Local storage
```

1. **Draw locally.** The [canvas engine](client/src/lib/CanvasEngine.js) converts pointer positions into board coordinates. The [element store](client/src/lib/ElementStore.js) writes shapes by ID into a Yjs map and keeps their stacking order in a separate array.
2. **Share the edit.** The [socket provider](client/src/lib/SocketYjsProvider.js) sends an update to the board’s room. The [server](server/src/sockets/createRealtimeServer.js) forwards it to the other participants. Cursor positions travel separately as temporary presence data.
3. **Save the board.** The [document manager](server/src/services/docManager.js) groups rapid changes into fewer MongoDB writes. Bob can see Alice’s rectangle before the database write finishes.
4. **Catch up after a disconnect.** Each browser keeps edits in IndexedDB. On reconnect, the browser and server exchange summaries of the changes they know about, called *state vectors*. Each sends the other what it missed.

> [!NOTE]
> Yjs reconciles independent shapes. Each shape is stored as a whole object, so simultaneous edits to the **same sticky note** can resolve to one version. Its text does not merge character by character.

<details>
<summary><strong>Data model · users, boards and revisions</strong></summary>

| Model | What it keeps |
| --- | --- |
| [User](server/src/models/User.js) | Display name, email, password hash and cursor color |
| [Board](server/src/models/Board.js) | Owner, collaborators, invite token, encoded canvas, element count and current revision |
| [Snapshot](server/src/models/Snapshot.js) | Saved state, board ID, parent revision, kind, label and optional author |

**Undo** tracks local transactions. **Restore** changes the shared board and creates a child of the selected revision. **Fork** copies a snapshot into a new board.

```text
A ── B ── C       Earlier work remains available
     └── R ── D   Restore B, then save a new revision
```

</details>

<details>
<summary><strong>Access, voice and scaling limits</strong></summary>

- **Access** — The server issues an HTTP-only JWT cookie after login. It checks board membership when a socket joins. Owners can regenerate invite links.
- **Voice** — [VoiceMesh](client/src/lib/VoiceMesh.js) uses Socket.IO to exchange connection details. WebRTC carries audio. Web Audio controls volume and stereo position. Four participants need six peer connections, so test larger groups on representative devices.
- **Offline use** — An already-open board can keep accepting edits. A cold start still depends on loading the app and fetching board metadata.
- **Scaling** — The live document manager keeps rooms in process memory. Multiple server instances would need coordinated room state and save ordering.

</details>

## Development

| Task | Command |
| --- | --- |
| Start the Vite client and API together | `npm run dev` |
| Run server tests | `npm test` |
| Lint both workspaces | `npm run lint` |
| Format source files in place | `npm run format` |
| Build the client into `client/dist` | `npm run build` |
| Start the server | `npm start` |

### Test collaboration

The [server suite](server/test/sync.test.js) covers socket authentication, concurrent changes, offline merges, presence cleanup and persistence. One test gives Alice and Bob 50 distinct keys each and one contested key. Both copies must finish with **101 keys** and identical contents.

For the following checks, use the seeded development database and keep `npm run dev` running in another terminal.

| Check | Command | What it exercises |
| --- | --- | --- |
| [Concurrent clients](server/scripts/concurrency-test.js) | `npm run concurrency -w server` | Real sessions against the running API and MongoDB |
| [Browser walkthrough](e2e/multi-tab.mjs) | `npm run e2e` | Drawing, reconnecting, voice and revisions across browser contexts |

The walkthrough needs Chromium. Set `CHROME_PATH` to a compatible executable or install the browser with `npx playwright install chromium`. It uses simulated media devices and writes captures to `e2e/screenshots/`. Check real microphone audio separately.

<details>
<summary><strong>Configuration reference</strong></summary>

#### Server · <code>server/.env</code>

| Variable | Default or requirement |
| --- | --- |
| `NODE_ENV` / `PORT` | `development` / `5000` |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/sanctum` |
| `JWT_SECRET` | Required, at least 32 characters. Keep private. |
| `JWT_EXPIRES_IN` / `COOKIE_NAME` | `7d` / `sanctum_token` |
| `CLIENT_ORIGIN` | `http://localhost:5173` or a comma-separated list of allowed browser origins |
| `SAVE_DEBOUNCE_MS` / `SAVE_MAX_WAIT_MS` | Wait 1,500 ms after an edit, with an 8,000 ms maximum scheduling delay |
| `SNAPSHOT_INTERVAL_MS` | 60,000 ms minimum interval for automatic snapshots of changed boards |

#### Client · <code>client/.env</code>

Start from the [client template](client/.env.example) if needed. Vite exposes these values to the browser.

| Variable | Purpose |
| --- | --- |
| `VITE_DEV_API_TARGET` | Development proxy for `/api` and `/socket.io`, defaulting to `http://localhost:5000` |
| `VITE_API_URL` | Optional separate backend origin. Leave empty for same-origin hosting. |
| `VITE_ICE_SERVERS` | JSON array of WebRTC connection servers. The default uses Google STUN. Configure TURN for networks that require a relay. |

</details>

<details>
<summary><strong>Production build and deployment</strong></summary>

Run `npm run build` and set `NODE_ENV=production` in the server environment before running `npm start`. Express serves the built client from `client/dist` when present.

Configure the production database, signing secret and allowed client origin. Serve the app over HTTPS and forward both `/api` and `/socket.io` through the reverse proxy. Verify login, a direct board URL, two-client editing and a fresh session after a server restart.

</details>

<details>
<summary><strong>Repository guide</strong></summary>

| Start here | Follow it to |
| --- | --- |
| [App.jsx](client/src/App.jsx) | Page routing and sign-in guards |
| [Board.jsx](client/src/pages/Board.jsx) | Canvas, collaboration, history and voice hooks |
| [useYjs.js](client/src/hooks/useYjs.js) | Browser storage and socket synchronization |
| [server.js](server/src/server.js) | Database connection, HTTP server and shutdown |
| [API routes](server/src/routes/index.js) | Authentication and board endpoints |
| [Socket handlers](server/src/sockets/) | Board membership, shared changes and voice signaling |
| [Snapshot controller](server/src/controllers/snapshot.controller.js) | Save, restore and fork operations |

</details>

## Shortcuts

| Draw | Navigate | Collaborate |
| --- | --- | --- |
| `V` Select · `H` Hand | `Space` + drag to pan | `T` Timeline |
| `N` Note · `B` Brush | `+` / `-` Zoom | `Ctrl+S` Save revision |
| `R` Rectangle · `O` Ellipse | `0` Reset zoom · `1` Fit board | `M` Mute or unmute |
| `L` Line · `A` Arrow | `G` Grid · `Shift+S` Snap | `Ctrl+Z` Undo your edit |
| `E` Eraser | `Shift+M` Minimap | `Ctrl+Shift+Z` Redo |

Press **`?`** on the board for the complete shortcut list. On touch screens, use two fingers to pan and pinch to zoom.

---

<details>
<summary>Fonts and dependencies</summary>

The interface uses Cinzel, Inter and Caveat. See the [client](client/package.json) and [server](server/package.json) manifests for dependencies.

</details>
