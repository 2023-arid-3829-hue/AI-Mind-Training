# Frontend

React + Vite frontend for the AI Brain Training project. Home, setup, gameplay, and results screens are native React components; games do not use embedded HTML pages.

## Start

Start the backend in a second terminal first, following `../backend/README.md`. The frontend requests its game list from that backend.

```powershell
cd frontend
npm install
npm run dev
```

The Vite development server forwards `/api` requests to `http://localhost:5000`. To use another backend address, set `VITE_BACKEND_PROXY_TARGET` before starting Vite, or set `VITE_API_BASE_URL` to the backend root URL (for example, `http://localhost:5000`).

If the built-in game catalog appears, the frontend is using its local fallback. To restore the live catalog, check `http://localhost:5000/api/health`; it should say `"database":"connected"`. Otherwise check the backend terminal and Atlas network/database settings.

## Routes

- `/` — games listing
- `/games/stroop/{setup|gameplay|results}`
- `/games/memory-match/{setup|gameplay|results}`
- `/games/word-hunt/{setup|gameplay|results}`
- `/games/quick-math/{setup|gameplay|results}`
- `/games/ball-tracker/{setup|gameplay|results}`

Game screens and mechanics live in `src/games`, `src/components/boards`, and shared React components. Shared styling is in `src/styles.css`. The home page uses the backend catalog when available and falls back to built-in records when it is not.

## How the app is organized

- `src/main.jsx` starts React and loads the shared stylesheet.
- `src/App.jsx` reads the URL and displays the matching page.
- `src/pages/HomePage.jsx` loads and displays the game catalog.
- `src/games/` contains one small entry component for each game. Each entry passes its game name to the shared game flow.
- `src/components/GameExperience.jsx` connects setup, gameplay, and results for every game.
- `src/components/SetupScreen.jsx`, `GamePlayScreen.jsx`, and `ResultsScreen.jsx` are shared screens.
- `src/components/boards/` contains each game's interactive board.
- `src/data/gameData.js` holds titles, instructions, defaults, and display text for all games.
- `src/lib/gameStorage.js` contains browser storage helpers and small shared functions.
- `src/lib/api.js` makes the request used to load the catalog from the backend.
- `src/styles.css` contains the styles shared by the app.
- `src/AddClass.jsx` is a standalone class and section component. It is not connected to the current app routes.

## What happens when someone plays

1. The home page requests the game catalog from `GET /api/games`.
2. Selecting a game opens its setup URL, for example `/games/word-hunt/setup`.
3. The shared setup screen reads that game's settings from `gameData.js` and browser storage.
4. Starting the game saves its settings and opens the gameplay URL.
5. A board reports answers and points to `GamePlayScreen`, which keeps the shared score and timer.
6. When the board finishes, the game result and best score are saved in browser storage and the results URL opens.

The home page uses the backend game catalog when it is available. If the API is unreachable or the database has no game records, it shows the built-in catalog in `src/data/fallbackGames.js` instead. Game settings and scores are saved in the browser's `localStorage`, so they stay on that device. The games themselves do not need a database connection once the page is open.

## Beginner-friendly code notes

- Keep game-specific rules in that game's board component; keep shared score, timer, and screen behavior in the shared components.
- Add a new game's title, instructions, and setup choices to `gameData.js` so display text stays in one place.
- Use descriptive names for state and functions. Add comments to explain why logic is needed, especially for timers and game rules.
- Components use `.jsx`; plain data and helper functions use `.js`.
- A new game also needs a route in `App.jsx`, a catalog key in `HomePage.jsx`, a small entry file in `src/games/`, and a board choice in `GamePlayScreen.jsx`.
