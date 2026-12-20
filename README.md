# Aurora Birth Tracker

A shared contraction timer. Open it at https://cocossurvey.github.io/aurora-birth-tracker/

- **Timer**: start and stop each contraction; shows count, average length and average gap for the last hour.
- **Graphs**: current frequency, total count, average duration and interval, with charts.
- **Alerts**: tells you when the pattern reaches the point Australian guidance suggests ringing the midwife or birth suite (first baby defaults, adjustable).
- **Sharing**: send the invite link from "Share & settings"; every phone with the same family code sees the same data.

## Files

- `index.html` is the whole app.
- `config.js` holds the sync URL.
- `sync-Code.gs` is the Google Apps Script behind the sync. It is bound to a Google Sheet and deployed as a web app (execute as me, access anyone). Paste its `/exec` URL into `config.js`.

This is a guide only and not medical advice.
