# Netflix Clone

A Netflix style streaming interface on the MERN stack: a landing page, sign up and sign in, browsable rows of movies and series, search with genre and sort filters, a personal list, and trailer playback on hover and in full screen. The catalog comes from the project's own MongoDB database, not from an external API.

| | |
| --- | --- |
| Live app | https://netflix-frontend-weld.vercel.app/ |
| API | https://netflix-backend-nine.vercel.app |
| Original fork | https://github.com/Muslerr/NetflixCopy |

Sign up with any email on the live app to see the catalog. Every content and list route is behind the token, so the landing page is all you see until then.

## What it does

- **Landing page.** The Netflix style hero with an email field and a Get Started button that leads to sign up, plus a language selector.
- **Sign up and sign in.** Passwords are hashed with bcrypt, the API returns a JWT valid for 7 days, and the frontend keeps the user in `localStorage`. The navbar shows the username and a logout option.
- **Browse.** Five entry points, each asking the API for a different set of rows: Home, Movies, TV Shows, New & Popular and My List. Rows scroll sideways with arrow buttons, and each row is a horizontally sliding strip.
- **Hover preview.** Holding the pointer over a card for 500 ms swaps the poster for an embedded YouTube trailer (react-youtube, autoplay, no controls) with the duration, an age badge, the year and a two line description. A play icon opens the trailer full screen at `/fullscreen/:videoId`.
- **Search.** A dedicated page loads all content and the genre list once, then filters and sorts in the browser: free text on the title, a genre dropdown, and sort by year or title A to Z / Z to A.
- **My List.** The plus icon on a hover card adds the title to the signed in user's `myList` array, the check icon removes it, and `/myList` renders the same hover cards for everything saved.
- **Featured header.** Each browse page picks a random list and a random title from it for the large featured panel at the top.

## Data

`backend/data.js` holds 29 titles (15 movies, 14 series) with description, four image fields, a YouTube trailer and movie URL, duration, year, age limit, genre and an `isSeries` flag. The genres are Action, Comedy, Fantasy, Detective, Horror and Animation.

Lists are not hand written. The local seed script (`backend/scripts/seed.js`) builds them: 6 movie lists and 6 series lists named in `data.js` (Top picks for Movie, Action Movies, Classic Movies, Top Series, Crime Series and so on), each filled with 7 randomly shuffled titles from the matching kind, plus "New movies" and "New series" sorted by year. That gives 14 lists, and re-running the script reshuffles them.

Images and trailers point at public URLs, so a poster that disappears upstream shows as a broken image.

## API

| Method | Path | Auth | What it does |
| --- | --- | --- | --- |
| GET | `/api/v1/content` | token | All content |
| GET | `/api/v1/content/genres` | token | Distinct genres |
| GET | `/api/v1/content/search` | token | Paged search: `query`, `genre`, `order`, `page`, `pageSize` |
| GET | `/api/v1/content/token/:token` | token | One title by `token` |
| GET | `/api/v1/content/:id` | token | One title by Mongo id |
| GET | `/api/v1/lists` | token | Every list, with content populated |
| GET | `/api/v1/lists/movies` | token | Movie lists |
| GET | `/api/v1/lists/series` | token | Series lists |
| GET | `/api/v1/lists/newandpopular` | token | New movies, new series, top picks, top series |
| POST | `/api/v1/users/signup` | none | Create a user, returns a JWT |
| POST | `/api/v1/users/signin` | none | Check credentials, returns a JWT |
| POST | `/api/v1/users/addtolist/:id` | token | Add a title to `myList` |
| POST | `/api/v1/users/removefromlist/:id` | token | Remove a title from `myList` |
| GET | `/api/v1/users/getMyList/:id` | token | The signed in user's list, populated |

Auth is a bearer token checked by `isAuth` in `backend/utils.js`. There is no seed endpoint; catalog seeding is a local-only script (see below).

## Project layout

```
Netflix/
├── backend/
│   ├── controllers/    content, lists, users
│   ├── models/         Content, List, User
│   ├── routes/         contentRouter, listsRouter, usersRouter
│   ├── data.js         catalog, genre and list names
│   ├── utils.js        JWT sign and isAuth middleware
│   ├── index.js        Express app, Mongo connection
│   └── vercel.json     serverless entry
└── frontend/
    ├── src/
    │   ├── components/shared/   navbar, featured, list, listItem, fullScreenVideo, loading, messageBox, title, footer
    │   ├── contexts/            UserContext (localStorage), ContentContext (lists, myList, requests)
    │   ├── pages/               frontPage, contentPage, searchPage, myListPage, SignIn, SignUp
    │   └── main.jsx             axios base URL per environment
    └── vite.config.js
```

## Run it locally

You need Node.js 18 or newer and a MongoDB database (local or Atlas).

```bash
cd backend
npm install
# create backend/.env, see below
npm run dev
```

Then run the local-only seed script once to fill the database with the catalog and the 14 lists from `data.js`. It creates no user accounts; sign up through the app instead.

```bash
cd backend
node scripts/seed.js
```

```bash
cd frontend
npm install
npm run dev
```

`src/main.jsx` sets `axios.defaults.baseURL` to `http://localhost:8080` in development and to the deployed API in a production build.

## Environment variables

`backend/.env`:

```env
PORT=8080
MONGO_CONNECTION_STRING=mongodb+srv://<user>:<password>@<cluster>/Netflix
JWT_PW=replace_with_a_long_random_string
```

The code reads `MONGO_CONNECTION_STRING` and `JWT_PW`.

## Frontend stack

React 18 with Vite, React Router, MUI icons, SCSS per component, react-youtube for trailers, and React context for the user and the catalog. Styling follows the Netflix look: dark background, red accents, and the Netflix Sans font committed under `src/fonts`.

## Deployment

The frontend is a static Vite build on Vercel, with `frontend/vercel.json` rewriting every path to `index.html`. The backend is a second Vercel project built from `backend/vercel.json` with `@vercel/node`, and it allows every origin through `cors()`.

## Contributors

- Bar Musler ([@Muslerr](https://github.com/Muslerr)), original repository
- Aviel Shaar ([@avielshaar](https://github.com/avielshaar))
- Ori Bennett ([@OriBennett](https://github.com/OriBennett))
