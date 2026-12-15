# pulse_game_dev

Pulse Play daily mini-games, as a static website.

| Game | Folder |
|---|---|
| Guess the Player | [guess-the-player/](guess-the-player/) |
| Guess the Team | [guess-the-team/](guess-the-team/) |
| Guess the National Team | [guess-the-national-team/](guess-the-national-team/) |
| Pick the Answer | [pick-the-answer/](pick-the-answer/) |

`shared/` holds the stylesheet, helpers and page runner used by all four games. `index.html` is the home page.

## Run locally

Open the `Pulse` folder in VS Code, install the **Live Server** extension, then click **Go Live** in the status bar or right-click any `index.html` → **Open with Live Server**. The top-level `index.html` forwards to `Pulse Play/index.html`.

Each game has a daily puzzle (same for everyone, new at midnight, one go per day). Progress is saved in the browser.

Pulse Player training (`pulse-squad/games.js`): 20 skill games, 5 for each player stat (FIN Finishing, VIS Vision, SPD Speed, PHY Physicality: tackling and defending; stored as `tkl` so older saves still count). Each day one game per stat is in the lineup, so 4 training games a day, one go each. Each stat's 5 games rotate in a shuffled 5-day cycle. Every stat starts at 50; a finished training game adds up to +0.4 / +0.65 / +0.9 (Easy / Medium / Hard), scaled by how well it went, up to 99. They are played on the all-games page (`index.html#freekick` and so on).

### Bonuses

- **Daily bonus**: finish all 4 daily mini-games on the same day to earn **+1 Volt**. The Volt total is shown in the top bar and on the daily section's bonus card.
- **Training bonus**: finish all 4 Pulse Player training games on the same day to earn **+0.1 to every stat** (still capped at 99).

Both are worked out from the saved daily records (`shared/hub.js` and `squadStats()` in `pulse-squad/games.js`), so nothing extra is stored.

### Three layouts to compare

The same games and bonuses in three layouts that keep the daily mini-games and the training games as two separate sections:

| Layout | Page | Idea |
|---|---|---|
| A | `index.html` | Sidebar with the two sections stacked, game on the right |
| B | `ui-b.html` | Home page with the two sections side by side; a game opens full-page |
| C | `ui-c.html` | Two tabs in the top bar, one per section |

They share `shared/hub.js` and `shared/hub.css`. Once one is chosen, the other two pages can be deleted.

Every page loads `shared/sport.css` last. It gives the site the PulseSport look (the main website): near-black background with a faint network of lines (`shared/net.svg`), flat charcoal panels, small corners, grey tabs and spaced-out uppercase labels. Remove that one link to go back to the old look.

### Question and club databases

- `pick-the-answer/questions.js`: about 1,480 multiple-choice questions. Easy is for anyone who watches football, Medium for fans with decent knowledge, Hard for die-hard fans. Only settled facts: no records that are likely to be broken, and nothing that depends on a result still to come.
- `guess-the-team/clubs.js`: 746 clubs from 64 leagues, grouped by league. Easy is well-known clubs (mostly European), Medium is clubs from the major leagues, Hard is every other league. **League membership is for the 2025–26 season**, so promotions and relegations need updating each summer.
- `pulse-squad/blitz-questions.js`: 561 true/false statements from the old Blitz game (now replaced by Dribble Dash). No game uses them at the moment.

Practice mode (random puzzles, unlimited plays) is a developer tool and is not part of the launched game. It switches on automatically when the site runs locally (Live Server, localhost) and off everywhere else. To force it on or off, set `PRACTICE_SETTING` at the top of `shared/core.js` to `true` or `false`.

## Guess the Player data

- `guess-the-player/players.js`: every guessable player (about 118,000 footballers, men and women, current and past, from every country). Each player has a nation, a club (current club if still playing, otherwise the club they played most games for), the club's league, a position and a birth year.
- `guess-the-player/daily.js`: the daily answers, 366 per difficulty (one per day of the year, no player used twice):
  - **Easy**: famous players everyone knows.
  - **Medium**: players from the big, popular clubs.
  - **Hard**: players from popular leagues outside the top 5 (Eredivisie, Primeira Liga, MLS, Saudi Pro League and others).
  - **Impossible**: retired deep cuts from leagues like Japan's J.League.

  The club lists and league lists behind each tier are at the top of `tools/5-pick-daily.ps1`.

The data comes from [Wikidata](https://www.wikidata.org) (CC0). Fame is measured by English Wikipedia page views over the last 60 days. Current clubs come from English Wikipedia where it has them. The scripts in `tools/` rebuild the data. They need PowerShell 7 and write their downloads to `tools/cache/`, which is not committed.

1. `1-fetch-ids.ps1`: list every association football player with an article in 5 or more Wikipedia languages.
2. `2-fetch-details.ps1`: fetch birth dates, nationalities, positions and club careers.
3. `3-fetch-entities.ps1`: fetch club names, leagues and national-team flags.
4. `4-build.ps1`: write `players.js` and the ranked candidate list.
5. `4b-fetch-occupations.ps1`: fetch occupations so that managers and people famous outside football are not picked as answers.
6. `4c-fetch-wikipedia.ps1`: read each player's English Wikipedia page: page views over the last 60 days (the fame ranking for the difficulties) and the infobox (current club, still playing or retired, position). Wikipedia is updated much faster than Wikidata after transfers.
7. `5-pick-daily.ps1`: write `daily.js`, plus `tools/review-easy.txt`, `review-medium.txt` and `review-hard.txt` to check the picks.

To change the answers, add a player's Wikidata id to:
- `tools/exclude.txt` to stop them being picked.
- `tools/keep.txt` to allow a manager without caps.
- `tools/overrides.tsv` to fix a player's club, league, position or retired status by hand.

Then run step 6 again.

## Credits

- Flags in `shared/flags/` are from [flag-icons](https://github.com/lipis/flag-icons) (MIT licence, see `shared/flags/LICENSE.txt`).
- Player data is from [Wikidata](https://www.wikidata.org) (CC0) and English Wikipedia.

## Top bar and Pulse Wagers

Every page (Pulse Play and Pulse Wagers) draws the PulseSport top bar from `shared/topnav.js`: Dashboard, Analysis, PLAY, Wagers and Squads (soon), then XP, Pulse Points, Volts, friends and your avatar. **PLAY** opens Pulse Play and **Wagers** opens Pulse Wagers (`../Pulse Wagers/index.html`). Dashboard and Analysis live on the main PulseSport site: set `MAIN_SITE` at the top of `topnav.js` to link them. Click the avatar to set your name.

**Pulse Wagers** (`Pulse Wagers/` next to this folder) puts Pulse Points on the line against a friend or a random player: Dice, Coin flip, Quiz duel (Easy, Medium or Hard, the same 7 questions for both players) or a full game of Chess with 5-minute clocks. Your rank sets the most you can stake (10 up to 500), perks give points back on lost wagers, and cosmetics from your locker can be staked against friends (achievement and rank-up items never can). There are daily and hourly limits, a 24-hour break button and an 18+ check. Volts can't be wagered unless switched on in the Playtest controls (they need legal sign-off). Opponents, friends and challenges are simulated for now. Pulse Points are not real money; your balance is shared with the top bar (`pulse-wagers` in localStorage).
