# Stickverse Shorts - autonomous daily pipeline (with owner approval before upload)

This repository runs the faceless-shorts pipeline for the **Stickverse** YouTube channel on GitHub Actions (free, no laptop needed). Each run produces a fully QA'd 45-60 s vertical Short and then **waits for the channel owner's approval before uploading it to YouTube**.

## Schedule (IST)
| Slot | IST | UTC cron | Style |
|---|---|---|---|
| morning | 9:00 AM | `0 3 * * *` | stick-story for story/comedy/motivation; inside-out for science (format D) |
| evening | 5:00 PM | `30 11 * * *` | stick-story (default) |

## How a run works
1. **`produce` job** (no Google/YouTube credentials): fetch the channel RSS feed -> read `state/_playbook.md` -> pick a never-repeated topic from `state/_published.md` -> write script + shots -> voice + word timings + mix -> full frame-by-frame QA -> render MP4 -> verify **45.0-60.0 s** hard gate + title/tags/category via `upload_youtube.py --validate-only` -> write `.ready.json` metadata. Commits the project record and updates `state/_playbook.md`.
2. **Approval request**: on success the workflow opens a GitHub issue **"Approve upload: <title>"** and pauses the `publish` job on the **`youtube-upload`** environment (required reviewer: `stickverse1723-web`). The issue contains the title, duration, artifact link and approval instructions. Nothing is uploaded at this point.
3. **Approve**: open the workflow run page -> **Review deployments** -> select `youtube-upload` -> **Approve and deploy** (or **Reject**). Rejecting uploads nothing.
4. **`publish` job** (only after approval): downloads the exact artifact, uploads it **public** to YouTube via the YouTube Data API v3, appends the row to `state/_published.md`, commits it, comments the YouTube link on the issue and closes the issue. If the upload fails, nothing is logged and the issue gets a failure comment.

> If a run is never approved, nothing is uploaded. If the morning run is still waiting for approval when the evening run finishes, the evening `publish` job waits in the queue until the morning one is approved/rejected.

## Run manually
Actions tab -> **Daily Short** -> **Run workflow** -> pick `morning` or `evening` (or leave empty). Still requires approval before upload.

## Telegram notifications (notify only - approval stays on GitHub)
Optionally the pipeline pings your Telegram whenever a Short is ready for approval, gets published, or a run fails:
- **Approval needed** - title, duration, style, topic + two buttons: **Approve or reject on GitHub** (the run page) and **Details & preview artifact** (the approval issue).
- **Published** - title + **Watch on YouTube** button.
- **Failed** - stage + reason + run-log link (nothing uploaded).

Telegram is only a notification channel: approving still requires logging in to GitHub and clicking **Review deployments -> Approve and deploy**, so a forwarded message/link cannot approve anything. Messages contain no secrets - only the title, duration, public links.

Setup (one time):
1. In Telegram open **@BotFather** -> `/newbot` -> pick a name and a username ending in `bot` -> copy the HTTP API token.
2. Send `/start` to your new bot from your own Telegram account.
3. Add repo secrets (Settings -> Secrets and variables -> Actions):
   - `TELEGRAM_BOT_TOKEN` - the BotFather token.
   - `TELEGRAM_CHAT_ID` - your numeric Telegram user id (e.g. from `https://api.telegram.org/bot<TOKEN>/getUpdates` -> `message.chat.id`, or @userinfobot).
4. If these secrets are absent the notification steps print `TELEGRAM_SKIPPED` and the pipeline runs normally. If Telegram is down the upload/approval flow is unaffected (`notify_telegram.py` never fails the job).

## Files
- `.github/workflows/daily.yml` - schedule, produce job, approval-gated publish job, verification, commits, artifacts.
- `cloud/prompt.md` - the instructions the agent follows each run (45-60 s hard gate, no upload, `.ready.json`).
- `cloud/upload_youtube.py` - validates the final MP4/metadata (title, 5 tags, category 27/28, 1080x1920 vertical, audio, **45-60 s**) and uploads via the YouTube Data API v3. `--validate-only` checks without network.
- `cloud/post_run.py` - `collect` (state/project/dist, validates `.ready.json`, writes `result.json` + job summary) and `verify-ready` (fails the produce job unless the video passed every check).
- `cloud/approval_issue.py` - opens the "Approve upload" issue that asks the owner for approval.
- `cloud/publish_approved.py` - runs in the approved `publish` job: uploads the artifact, appends `state/_published.md`, writes `dist/upload.json`.
- `cloud/notify_telegram.py` - Telegram notifications (approval needed / published / failed); notify-only, no approval power, no secrets in messages.
- `skill/` - the faceless-shorts skill (scripts, styles, examples).
- `state/_published.md` - every published Short (topic/title dedupe log). `state/_playbook.md` - what wins on the channel.
- `projects/` - script.json + src/shots.js of each cloud-produced Short (history).

## Secrets (Settings -> Secrets and variables -> Actions)
- `GEMINI_API_KEY` - Google AI Studio key for the agent model (`google/gemini-3.5-flash-lite`). Passed to the `produce` job only.
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` - OAuth desktop client + refresh token with scope `https://www.googleapis.com/auth/youtube.upload`. Passed to the approval-gated `publish` job only.

No secrets are stored in this repository. Workflow logs are public (public repo); GitHub masks secret values automatically.

## Environment protection
`youtube-upload` environment: required reviewer `stickverse1723-web`. The `publish` job cannot start until the owner approves the deployment on the run page.
