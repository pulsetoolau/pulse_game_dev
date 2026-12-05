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

Open the folder in VS Code, install the **Live Server** extension, then right-click `index.html` → **Open with Live Server**.

Each game has a daily puzzle (same for everyone, new at midnight, one go per day) and a Practice mode with a random puzzle. Progress is saved in the browser.
