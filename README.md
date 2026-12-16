# Stickverse Shorts — autonomous daily pipeline

This repository runs the faceless-shorts pipeline for the **Stickverse** YouTube channel on GitHub Actions (free, no laptop needed).

## Schedule (IST)
| Slot | IST | UTC cron | Style |
|---|---|---|---|
| morning | 8:00 AM | `30 2 * * *` | stick-story for story/comedy/motivation; inside-out for science (format D) |
| evening | 5:00 PM | `30 11 * * *` | stick-story (default) |

Each run: fetch the channel RSS feed → read `state/_playbook.md` (analysis of the channel's own clips) → pick a never-repeated topic from `state/_published.md` → write script + shots → voice + word timings + mix → full frame-by-frame QA → render MP4 → **publish public directly to YouTube** → append to `state/_published.md` → commit state + project script back to this repo.

## Run manually
Actions tab → **Daily Short** → **Run workflow** → pick `morning` or `evening` (or leave empty). The run page summary shows the published title + link; the **dist** artifact contains the MP4, QA contact sheet, script, shots and full agent log.

## Files
- `.github/workflows/daily.yml` — schedule, environment setup, agent run, verification, commit, artifact.
- `cloud/prompt.md` — the instructions the agent follows each run.
- `cloud/upload_youtube.py` — validates the final MP4/metadata and uploads it to YouTube via the YouTube Data API v3 (env: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`).
- `cloud/post_run.py` — collects state, verifies a real upload happened, writes the job summary.
- `skill/` — the faceless-shorts skill (scripts, styles, examples).
- `state/_published.md` — every published Short (topic/title dedupe log). `state/_playbook.md` — what wins on the channel.
- `projects/` — script.json + src/shots.js of each cloud-produced Short (history).

## Secrets (Settings → Secrets and variables → Actions)
- `GEMINI_API_KEY` — Google AI Studio key for the agent model (`google/gemini-3-flash-preview`).
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` — OAuth desktop client + refresh token with scope `https://www.googleapis.com/auth/youtube.upload`.

No secrets are stored in this repository. Workflow logs are public (public repo); GitHub masks secret values automatically.
