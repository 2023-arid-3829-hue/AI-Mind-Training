# Frontend

React + Vite frontend for AI Mind Training. The home page, game setup, gameplay,
and results are React components.

## Start the frontend

Start the backend in another terminal first; see `../backend/README.md`.

```powershell
cd frontend
npm install
npm run dev
```

Vite forwards `/api` requests to `http://localhost:5000`. To change the backend
address, set `VITE_BACKEND_PROXY_TARGET`, or set `VITE_API_BASE_URL` to the full
backend URL, such as `http://localhost:5000`.

The home page still shows games if the database is unavailable. If it shows the
local catalog instead of the live one, check `http://localhost:5000/api/health`
and the backend terminal.

## Routes

- `/` — games list
- `/games/stroop/setup`, `/games/stroop/gameplay`, `/games/stroop/results`
- `/games/memory-match/setup`, `/games/memory-match/gameplay`, `/games/memory-match/results`
- `/games/word-hunt/setup`, `/games/word-hunt/gameplay`, `/games/word-hunt/results`
- `/games/quick-math/setup`, `/games/quick-math/gameplay`, `/games/quick-math/results`
- `/games/ball-tracker/setup`, `/games/ball-tracker/gameplay`, `/games/ball-tracker/results`

## Where to find code

- `src/App.jsx` reads the URL and selects the page.
- `src/pages/HomePage.jsx` loads the game list and shows game cards.
- `src/games/` keeps each game's code and information in its own folder.
- `src/games/index.js` lists the games and lets the app look them up by ID.
- `src/components/shared/` contains layouts used by every game: setup, gameplay,
  results, and the component that connects those screens.
- `src/components/AppHeader.jsx` contains the shared game navigation.
- `src/lib/gameStorage.js` contains shared browser-storage and game helpers.
- `src/lib/api.js` loads the game list from the backend.
- `src/data/fallbackGames.js` builds a local game list from the game folders.
- `src/styles.css` contains the app's shared styles and responsive layouts.

### Inside a game folder

For example, `src/games/memory-match/` contains:

- `game.js` — the title, setup choices, board, score rules, and result text for
  Memory Match.
- `MemoryMatchBoard.jsx` — the playable game board.
- `SetupInfo.jsx` — the example shown on the setup screen.
- `HomeIcon.jsx` — the small illustration shown on the home page.

Other game folders use the same idea. Their board files are named for the game
or the board type, such as `WordHuntBoard.jsx` and `QuestionBoard.jsx`.

## How a game runs

1. The home page requests `GET /api/games`. If that request fails, it uses the
   local catalog generated from each game's information.
2. A game card opens that game's setup route.
3. The shared setup layout reads the options listed in that game's `game.js`.
4. Starting the game saves its settings in `localStorage` and opens its gameplay
   route.
5. The game's board sends answers and points to the shared gameplay screen.
6. The shared gameplay screen tracks score and time. The game definition supplies
   its own board rules and score details.
7. When play ends, the result and best score are saved in `localStorage`, then
   the results route opens.

The backend provides the home-page catalog. The games and their settings run in
the frontend, and saved settings and scores stay in the current browser.

## Add or update a game

1. Create a folder under `src/games/`, for example `src/games/my-game/`.
2. Add `game.js` with the game ID, title, settings, board, setup information,
   home icon, and game-specific score/result functions.
3. Add the board component, `SetupInfo.jsx`, and `HomeIcon.jsx` in that folder.
4. Add the game to the list in `src/games/index.js`.
5. If the backend uses a different game key, add that key to the game's `apiKeys`
   list in `game.js`.

The shared screens use the game definition, so game-specific setup and result
branches do not need to be added to them. Shared layouts belong in
`src/components/shared/`; a single game's rules belong in its own folder.
