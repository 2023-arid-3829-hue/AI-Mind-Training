# AI-Based Puzzle & Brain Training Game – Backend

A beginner-friendly Node.js, Express.js, MongoDB, and Mongoose REST API.

## 1. Install

```powershell
cd backend
npm install
```

## 2. Configure MongoDB Atlas

1. Create a free MongoDB Atlas cluster.
2. Create a database user.
3. Add your IP address in Atlas Network Access.
4. Copy the connection string.
5. Copy `.env.example` to `.env`.
6. Replace `MONGODB_URI` with the Atlas connection string.
7. Replace `JWT_SECRET` with a long random value.

In Atlas, add the public IP address of the computer running this backend under **Security → Network Access → IP Access List**. Atlas will reject connections from addresses that are not on this list. Use the Atlas database user's username and password in `MONGODB_URI`; URL-encode reserved characters in either value.

## 3. Run

```powershell
npm run dev
```

Or:

```powershell
npm start
```

The API starts only after MongoDB connects. If MongoDB is unreachable, startup exits with an error instead of reporting that the API is running. Check that the Atlas cluster is active, the current public IP is allowed, and the database username/password are correct. Avoid allowing `0.0.0.0/0` for routine development; add only trusted IP addresses.

## Guest scores and offline play

Players do not need to register or log in to save scores. The frontend makes a
random installation ID once and keeps it in browser storage. When the browser
has an internet connection, it sends that ID to `POST /api/auth/guest`. The API
creates or finds the matching guest profile and returns a JWT for score requests.

Finishing a game always saves its result on the device first. If the browser is
offline, the result waits in the local score outbox and no score request is sent
to this API. The frontend retries the outbox when the connection returns and
also retries after an API failure. The API stores only the highest score for a
guest and game. Difficulty, mode, and theme do not create separate records.
For each game, the API also keeps the guest's latest five plays. The personal
leaderboard shows those five scores sorted from highest to lowest. It never
returns other players' scores.

The guest ID and unsynced scores live in that browser's local storage. Clearing
site data or switching devices loses the connection to that guest profile; an
account recovery flow would be needed to move guest progress between devices.
These scores come from the browser and are suitable for a casual leaderboard,
not a tamper-proof competition. The API keeps one maximum-score row per guest
and game; retrying a queued result cannot add another leaderboard row.

### Score API

All score and leaderboard calls require `Authorization: Bearer YOUR_TOKEN`.
Get the token from the guest endpoint:

```http
POST /api/auth/guest
Content-Type: application/json

{"installationId":"a-random-browser-installation-id"}
```

Sync up to 100 locally queued results:

```http
POST /api/scores/sync
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{"scores":[{"sessionId":"unique-result-id","gameKey":"stroop","score":120,"accuracy":80,"duration":42,"playedAt":"2026-12-12T12:00:00.000Z"}]}
```

Supported `gameKey` values are `stroop`, `memory-match`, `word-hunt`,
`quick-math`, and `ball-tracker`. `sessionId` identifies a local result during
retries; applying a result more than once does not create another leaderboard
entry.

Read the current guest's latest five scores for one game, sorted by score:

```http
GET /api/scores/leaderboard?gameKey=stroop
Authorization: Bearer YOUR_TOKEN
```

Supported `gameKey` values are the five keys listed above. The response contains
`data.playerName`, `data.gameTitle`, and `data.entries`. Each entry has the score,
play date, and its rank among the selected game's latest five plays. Guests are
shown as `Guest-XXXX`. The endpoint only queries scores belonging to the token
owner and selected game.

### Database collections

- `users`: guest profiles use a unique installation ID and a private placeholder
  email to keep compatibility with the existing required unique email index.
  Normal registered users still use the existing register/login flow.
- `bestscores`: one record per user and game, protected by a unique compound
  index. It stores the all-time best plus up to five recent plays for the
  personal leaderboard.
- `games`, `gamesessions`, and `userprogress`: existing catalog and progress
  collections remain available; guest best-score sync does not need a MongoDB
  game ObjectId for each local result.

## Existing API Endpoints

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/games`
- `GET /api/games/:id`
- `POST /api/sessions`
- `GET /api/sessions/user/:userId`
- `GET /api/progress/:userId`

Register and login return a JWT. Send it to protected APIs later using:

```text
Authorization: Bearer YOUR_TOKEN
```

## Testing With Postman

1. Start the server.
2. Open `http://localhost:5000/api/health`.
3. Register: `POST http://localhost:5000/api/auth/register`
4. Use JSON such as `{"name":"Test User","email":"test@example.com","password":"123456"}`.
5. Login using the same email and password.

React Native and Flutter should use `http://YOUR_COMPUTER_IP:5000/api/...` while running on a physical device. Android Emulator commonly uses `http://10.0.2.2:5000/api/...` instead of `localhost`.
