# Bee Desktop Tool

Local browser-based desktop tool for the Bee CLI.

## Run

```bash
cd /home/tyler/Projects/bee-desktop-tool
npm start
```

Open <http://127.0.0.1:4927>.

## What It Does

- Checks Bee CLI status and server connectivity.
- Shows profile, today, now, facts, todos, conversations, and changes.
- Runs BM25 or neural Bee search.
- Runs full or targeted sync to a local folder.
- Starts a QR login flow when authentication is needed.

The tool shells out to the installed `bee` CLI. It does not store credentials itself.

See `SDK-NOTES.md` for the difference between Bee Computer CLI/proxy integration and the separate BeeAI SDK packages.
