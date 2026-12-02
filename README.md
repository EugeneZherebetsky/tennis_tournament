# Table tennis mini-tournament

A dependency-free web app for running a round-robin table
tennis tournament in English or Russian. Confirm match results to update the rankings.
Official tournaments are stored in Cloudflare D1. A local draft remains available
for offline use or for importing results from the older app.

- **Tournament setup**: 2–24 players and 1–12 tables. The schedule assigns each
  pair one match and keeps rounds within the table limit. An optional venue
  address appears on the player page and in the results report and CSV. Google
  Maps venue links open in Google Maps and show a small preview when the link
  identifies a map location.
- **Match formats**: one game to 11, one game to 21, or best of three games to
  11. In the series format, enter each game's score as it finishes. A match
  counts in the standings once either player wins two games.
- **Duration**: enter a total in minutes or leave it blank for automatic timing.
  The automatic match period is 8 minutes for a single game to 11, 12 minutes
  for a single game to 21, or 24 minutes for a best-of-three match. Each setup
  includes a 5-minute warm-up, 2 minutes after play in each round, and 5 minutes
  for results. Custom totals allow at least one minute of play per round.
- **Round timer**: sticky panel, warm-up → rounds (play + changeover) → results;
  beep and vibration 1 min before the end and at each phase change; keeps the
  screen on (Wake Lock); survives page reloads.
- **Works offline** once opened (service worker) and can be added to the home
  screen (installable web app).
- Ranking: wins → head-to-head among tied players → point difference → points scored.
- **Player view**: choose a name to see the current assignment, next opponent,
  and personal schedule. The round, personal matches, and standings have quick links.
- **Tournament codes**: players enter the 12-character code or open its link
  to see read-only, automatically updated results and the timer. Organizers
  enter the same code plus a separate key to resume editing from any browser.
  After creating a tournament, a card asks the organizer to copy or share the key.
  Unfinished tournaments are removed 180 days after their last change; finished
  tournaments are kept until the organizer removes them. Each client (hashed IP
  address) can create 10 tournaments per hour.
- **Match report**: open the report from the standings to print or save to PDF.
  CSV export includes the standings and all match scores. Finish a completed
  tournament to archive and lock the final report. Reopening for corrections
  preserves earlier reports.
- **Score sync**: each organizer result is saved to a local queue before the
  server receives it. Pending scores survive reloads. A conflicting edit is
  marked for review. The server remains authoritative for standings.
- **Layout**: three tabs at the bottom of the screen: Game (timer, my matches,
  schedule), Standings (table, reports, rules) and Settings (organizer only:
  setup, players, sharing). Tap a match card to enter its score. Single-game
  matches have one-tap winner buttons. Dark mode follows the device setting.
- **Event access**: organize named tournaments, show a player QR code, and
  rotate the organizer key. Recent tournaments and the language preference
  are remembered in the current browser. The EN/RU switch preserves the
  tournament code in a player link.

## Files
`index.html` (page) · `styles.css` · `tournament.js` (schedule and timing) · `app.js` · `sw.js` (offline cache) ·
`manifest.webmanifest` + icons.

**When you change any file, bump `VERSION` in `sw.js`**, otherwise visitors
keep getting the cached copy. Offline mode only works over http(s), not when
opening the file from disk.

## Deployment

Cloudflare Pages deploys `main` to `tennis.ezherebetskii.com`. The project
uses the repository root as its output directory and runs `exit 0` for its build.
Deployments with sharing need the `TENNIS_DB` D1 binding to the database created
with `database/boards.sql`, followed once by `database/tournament-codes.sql`
then `database/tournament-lifecycle.sql`, and then `database/creation-limits.sql`.
**Run each new migration before the code that needs it is deployed**, for example
`wrangler d1 execute <database-name> --remote --file=database/creation-limits.sql`.
The `/api/boards` endpoint reports whether the database is available. Static
hosting, including GitHub Pages, supports an explicitly selected local draft.

Run the scheduling, scoring, and scoreboard API checks with Node 22.5+
using `npm test`. GitHub Actions runs them on every pull request and push to
`main`, and fails a pull request that changes an offline-cached file without
bumping `VERSION` in `sw.js`. Merge changes through pull requests so these checks
run before Cloudflare deploys `main`.

See [IMPROVEMENTS.md](IMPROVEMENTS.md) for the analysis and roadmap.
