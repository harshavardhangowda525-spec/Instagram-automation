# Five designs for the analytics board

Analyst, Executive, Command, Cohort file and Timeline. Cohort analysis is at the centre of each. One is to be picked; the others then go.

- `engine.js`: cohorts and facts from the readings. Growth is always measured on the same reels, and an empty cell says why it is empty.
- `parts.js`: the cohort table, growth lines, ranked cohorts, figures and the day slider.
- `app.js`: which parts each board shows and where. `style.css`: how each looks.

The boards read `board.json`, made with `node designs/pro/data.ts <data.json> <growth.json>`. It holds real numbers and stays out of this repository.
