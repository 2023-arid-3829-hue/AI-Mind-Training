# Game folders

Each game keeps its own screens and information together:

- `game.js` holds the game's title, setup choices, rules, and result text.
- `SetupInfo.jsx` shows the example on the setup screen.
- `HomeIcon.jsx` draws the small picture on the games list.
- The board file contains the playable game.

Shared page layouts live in `../components/shared/`. They read the selected game's
settings and components, so they do not need a separate code branch for every game.

To add a game, create its folder and `game.js`, then register the game in
`index.js`. Add the board, setup example, and home icon beside that file.
