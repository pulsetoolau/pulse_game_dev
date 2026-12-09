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

Pulse Squad training (`pulse-squad/games.js`): 20 skill games, 5 for each player stat (FIN Finishing, VIS Vision, SPD Speed, TKL Tackling). Each day one game per stat is in the lineup, so 4 training games a day, one go each. Each stat's 5 games rotate in a shuffled 5-day cycle. Every stat starts at 50; a finished training game adds up to +0.4 / +0.65 / +0.9 (Easy / Medium / Hard), scaled by how well it went, up to 99. They are played on the all-games page (`index.html#freekick` and so on).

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
