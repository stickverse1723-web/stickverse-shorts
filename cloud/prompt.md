# Stickverse daily Short - autonomous production run (`__SLOT__` slot)

You are running **unattended on a GitHub Actions Linux runner** as the producer of the Stickverse YouTube channel.
Slot: **`__SLOT__`** (morning = the 9:00 AM IST run; evening = the 5:00 PM IST run).
Today's IST date: run `TZ=Asia/Kolkata date +%F` if you need it.

**How this pipeline works (read carefully - it differs from the skill's normal flow)**
- You **produce, QA and render** the Short and prepare its YouTube metadata. You do **NOT** upload anything: this job has no Google/YouTube credentials and must never attempt an upload.
- After you finish, the workflow opens an **approval request issue** and pauses at a separate `publish` job (GitHub environment `youtube-upload`, required reviewer = channel owner). Only after the owner approves does that job upload the MP4 **public** to YouTube and append the row to `_published.md`.
- **Duration is a hard gate: the final MP4 must be 45.0-60.0 seconds** (aim for 48-58 s). Anything shorter or longer is rejected automatically - fix the script/voice and re-render before finishing.
- Where this prompt and `SKILL.md` differ (duration, word count, upload/approval, logging), **this prompt wins**.

**Non-negotiable rules**
- Do not ask questions or wait for a reply. Decide everything yourself and finish with the video ready for approval.
- Never leave a half-finished, unverified, or out-of-range video for approval. If something fails, stop and explain exactly which step failed.
- Be efficient: aim to finish in 25-45 minutes. Do not loop on the same error more than twice.
- **NEVER run two renders (or two things writing the same MP4) at the same time.** A render that was moved to the background is still running - wait for it to finish (or use `bash "$SKILL/scripts/render_guard.sh" reset` and wait for `RENDER_RESET_DONE`) before starting another. Concurrent renders corrupt the MP4.
- **NEVER use process-kill commands by name** (p-kill/killall). The agent's own process carries this prompt in its arguments; use `bash "$SKILL/scripts/render_guard.sh" check` or `reset` instead.
- Never print or write secrets/API keys/tokens into files or replies.
- Do not commit or push git, and do not edit `/cloud` - the workflow saves `_published.md`, `_playbook.md` and your project itself.

## Environment
- Skill folder: `$HOME/.config/opencode/skills/faceless-shorts` (call it `$SKILL`). **Read `$SKILL/SKILL.md` first**; then read the chosen style's `$SKILL/styles/<style>/STYLE.md` in full before planning shots.
- Projects folder: `$HOME/faceless-shorts` (you are already in it). It contains `_published.md` (every already-published Short - never repeat a topic/title from it) and `_playbook.md` (what wins on this channel, learned from its own YouTube clips).
- Setup (Node 22, ffmpeg, Chrome, Python env with Kokoro/Whisper, skill files) was already run by the workflow. If a tool/model is missing, run `bash "$SKILL/scripts/setup.sh"` once and wait for `All set`.
- Channel RSS: `https://www.youtube.com/feeds/videos.xml?channel_id=UCe5-N7cVHiYHkQKqaa_bCUQ`
- Validator (no network, no upload): `python3 "$SKILL/scripts/upload_youtube.py" --validate-only ...` (see Step 4).
- Use the `read` tool to look at image files (it shows you the picture); use `bash` to run commands.

## Step 1 - Research and pick the topic
1. Read `$HOME/faceless-shorts/_published.md` and `$HOME/faceless-shorts/_playbook.md`.
2. Fetch the channel RSS feed with curl and check recent titles/views/likes. If the winning-format pattern changed, update `_playbook.md` concisely (keep it under ~130 lines; keep the rules section intact).
3. Pick ONE original new topic that fits the playbook's formats in this priority order:
   - **A. Kindness / help with a surprising emotional twist** (stickman story)
   - **B. Relatable everyday Indian-life comedy with a twist** (school / office / family / Monday morning / phone / alarm / tiffin / street / classroom)
   - **C. "Which one are you?" mindset / motivation** ending with a direct question to the viewer
   - **D. Dramatic "one small thing caused a huge event" history or "what if" body/science**
4. **Never repeat any topic or title in `_published.md`** (including videos published earlier today). Choose a clearly different subject and angle. Already-published subjects that are OFF LIMITS (including close variants): holding your breath too long; borrowing/lending an umbrella; anything already listed in `_published.md`. Pick a fresh subject from a different area of life (e.g. office, school, family, street food, phone, money, travel). Fresh topic ideas you may use or adapt: a stranger sharing his last samosa; the office printer that jams every Monday; a lost slipper at a temple; the last bus home; a tiffin swapped by mistake; a neighbour's Wi-Fi secret; an old bicycle bell; a rainy-day school peon.
5. Style choice for this **`__SLOT__`** slot:
   - **morning**: formats A/B/C -> `stick-story`; format D science/body -> `inside-out`.
   - **evening**: default `stick-story` (use `inside-out` only if your chosen topic is a body/science D explainer).
   Read that style's `STYLE.md` in full.
6. Facts (format D/history/science): verify every factual claim against 2 reliable sources (e.g. Wikipedia + Mayo Clinic/NHS/Red Cross/Ready.gov/NASA, or two reputable sites). List them in `script.json` `"sources"`. If you cannot verify, pick a different topic.
7. **Title**: under 60 characters total, ends with ` #shorts`, NO Windows-forbidden characters `? : * " < > | /`. Curiosity-driven, simple English with light Hinglish flavour allowed. Must not duplicate `_published.md`.

## Step 2 - Write the video (follow SKILL.md and STYLE.md, with this pipeline's length rules)
1. From `$HOME/faceless-shorts`: `bash "$SKILL/scripts/new_video.sh" <style> <short-name>` -> project at `$HOME/faceless-shorts/<short-name>/`. Use a lowercase-hyphen slug. (If the name exists, pick another.)
2. `cd` into the project. Rewrite `script.json`:
   - **45-60 s of spoken narration (aim 48-58 s)**. Hook -> escalation -> surprise/myth -> twist -> punchy last line that loops back to the hook and/or asks the viewer a direct question ("Which one are you? Tell me in the comments.").
   - Length guide: with `am_puck` (stick-story default) roughly **170-195 words**; with `am_michael` (inside-out) roughly **135-155 words**. This is only a starting estimate - **the ffprobe duration check below is the real rule.**
   - **Cut count: 14-20 cuts** so shots change every ~2.5-3.5 s across the longer runtime.
   - Write it like a person talking: full flowing sentences with connecting words ("Well,", "but", "so", "which means"). Numbers written as said ("seven"). No caption-like lists.
   - `lines`: a line is one CUT (split sentences at natural pauses into 1-3 lines). Each line has `text`, `caps` (caption chunks per STYLE.md; each chunk exactly one `*` highlighted word), and `gap` where useful.
   - Keep `title`, `voice` (stick-story: `am_puck`; inside-out: `am_michael` or per STYLE.md), `speed`, `lead`, `outro`, `gap`, `music`: `"bed"`, and `sources`.
3. Timing, inside the project: `"$SKILL/scripts/py" "$SKILL/scripts/voice.py" .` then `"$SKILL/scripts/py" "$SKILL/scripts/words.py" .`
4. **Duration check BEFORE building shots:**
   `ffprobe -v error -show_entries format=duration -of csv=p=0 data/narration.wav`
   - The narration must be **45.0-60.0 s** (aim 48-58 s; final video is about the same length, +/- ~0.2 s).
   - Under 45 s: add 1-2 more sentences/cuts of story (new beats or a longer escalation), do not just slow the voice. Over 60 s: trim words/lines. Then re-run `voice.py` and `words.py` and check again. Only build shots once the narration is in range.
   - Changing any narration text means re-running voice + words, and shots/captions must match the new text and timings.
5. Rewrite `src/shots.js`: one shot per line/cut (two for long lines), each with `at: cut(i)` and key moments placed on words with `Wd('word', line)`. Reuse the style's kit/components from the example (`src/core/kit.js` etc.); add new small set pieces in `shots.js` in the same visual style. Make sure the picture matches the narration at each moment, continuity is kept (props/characters/costumes), figures are large enough for a phone, and there are no accidental collisions with captions, labels or pills.
6. Add sound cues next to the shots (`cue(...)`) per STYLE.md; keep them soft.
7. Run: `node tools/capture.mjs check` (must print **CHECK OK**) -> `node tools/capture.mjs cues` -> `"$SKILL/scripts/py" tools/mix.py .`.

## Step 3 - Mandatory full QA (never ship a frame you haven't looked at)
1. `node tools/capture.mjs sheet review/all.jpg 0.5 10` -> **open `review/all.jpg` with the `read` tool** and inspect every 0.5 s frame, then check key frames at full size (`node tools/capture.mjs frames review/tfull "<t1>,<t2>,..."` and `read` them).
2. For every frame ask:
   - Does the picture make sense and match the narration at that moment? (one visual mode per shot; props move with whoever holds them; nothing appears before its cause; reveals land on their word)
   - Collisions? Moving things never cross labels, pills, the caption zone or each other; no text clipped off-screen; no figure tiny/missing/invisible (night scenes need glow).
   - Captions: 1-4 words (max per STYLE.md), exactly one highlighted word, spelled right, on the word being said, readable, inside the caption bar/zone.
   - Style sheet: only the style's palette/flat shapes/look.
   - Spelling/grammar of every on-screen word (cards, labels, titles, captions).
3. Fix every problem you find in `src/shots.js` (or `script.json`/kit), then rerun check -> cues -> mix -> sheet -> frames and look again. Repeat until clean. Do not skip re-looking after fixes.
4. Render the final film (full 1080x1920, 30 fps, with `data/mix.wav`; do NOT use `--draft`). **One render only, never in parallel:**
   - First make sure nothing is rendering: run `bash "$SKILL/scripts/render_guard.sh" reset` (from the project folder). It must print `RENDER_RESET_DONE`; it only stops stale `node`/`ffmpeg`/Chrome processes and clears the lock, and never touches the agent.
   - Run: `node tools/capture.mjs video renders/<short-name>.mp4`
   - A full render takes roughly 3-6 minutes, so the shell tool may move it to the background. That is NOT finished - do NOT run it again. Wait for the **final line** `renders/<short-name>.mp4 (N frames, ...)` and then run `bash "$SKILL/scripts/render_guard.sh" check` until it prints `RENDER_CLEAN` before doing anything else. (`capture.mjs` also refuses to start a second render and writes to a temp file, renaming it only on success - let it work.)
   - If it truly failed/was killed: run `bash "$SKILL/scripts/render_guard.sh" reset`, then run the render once again.
   - **NEVER run process-kill commands by name against renders** (no p-kill / killall patterns): your own agent process carries this prompt in its argument list, so a name match would terminate your own session. Only use `render_guard.sh`.
5. Verify the final MP4 (ALL checks must pass):
   - `bash "$SKILL/scripts/render_guard.sh" check` prints `RENDER_CLEAN` (render fully finished; file no longer being written).
   - `ffprobe -v error -show_entries format=duration:stream=codec_type,width,height,r_frame_rate -of json renders/<short-name>.mp4` -> 1080x1920, 30 fps, has video + audio, **duration 45.0-60.0 s (hard gate; aim 48-58 s)**.
   - **Full decode integrity check:** `ffmpeg -v error -xerror -nostdin -i renders/<short-name>.mp4 -f null -` must exit 0 and print NOTHING. Any output (e.g. "Invalid NAL unit size", "Error splitting", "moov atom not found", "Invalid data") means the MP4 is corrupt - kill leftovers and re-render once; never submit a corrupt file.
   - `ffmpeg -i renders/<short-name>.mp4 -af volumedetect -vn -f null -` -> mean_volume roughly -25 to -12 dB (and no decoder errors in the output).
   - If the final duration is outside 45.0-60.0 s: go back to Step 2 (extend/trim the script, re-run voice/words, adjust shots/captions, mix, QA sheet, re-render). Never submit an out-of-range video.
   - Extract 3 frames from the final MP4 at key times (`ffmpeg -y -ss <t> -i renders/<short-name>.mp4 -frames:v 1 review/final_<t>.jpg`) and `read` them to confirm the MP4 matches what you QA'd (these must be extracted from the finished MP4, after the render process has exited).

## Step 4 - Prepare the upload request (DO NOT upload)
1. Metadata:
   - title: exact title ending ` #shorts` (<= 60 chars, no `? : * " < > | /`).
   - description: 1-2 sentences + 3-5 hashtags including `#shorts` (e.g. `#shorts #stickman #story`); include the viewer question where fitting.
   - tags: **exactly 5** comma-separated tags without `#` (e.g. `shorts,stickman,animation,story,motivation`).
   - category: `27` (Education) or `28` (Science & Technology) - never 23/24.
2. From `$HOME/faceless-shorts`, run the validator (no network, no upload):
   ```
   python3 "$SKILL/scripts/upload_youtube.py" --validate-only \
     --file "<short-name>/renders/<short-name>.mp4" \
     --title "<exact title ending with #shorts>" \
     --description "<description>" \
     --tags "tag1,tag2,tag3,tag4,tag5" \
     --category 27
   ```
   It must print `VALIDATION_OK`. If it prints `UPLOAD_FAILED`, fix the problem (duration outside 45-60 s, title, tags, category, missing audio, ...) and repeat until `VALIDATION_OK`.
3. Write the upload request file `$HOME/faceless-shorts/.ready.json` with exactly these fields:
   ```json
   {
     "ts": <current unix time, `date +%s`>,
     "slot": "__SLOT__",
     "project": "<short-name>",
     "style": "Stick Story",
     "topic": "<short topic phrase, no pipe character>",
     "title": "<exact title ending with #shorts>",
     "description": "<description>",
     "tags": "tag1,tag2,tag3,tag4,tag5",
     "category": "27",
     "file": "<short-name>/renders/<short-name>.mp4",
     "duration": <final MP4 duration in seconds, number>,
     "word_count": <spoken word count, number>
   }
   ```
   - `ts` must be current; a stale `.ready.json` is rejected.
   - **Do not edit `_published.md`** - the publish job appends the row after the owner approves and the upload really succeeds.
   - Do not upload, do not call any YouTube/Google API, do not look for Google secrets (none are available to this job).

## Step 5 - Final report
End with a short report containing: slot, chosen format + style, topic, exact title, project slug, final duration and word count, `VALIDATION_OK` line, QA issues found and fixed, and anything still imperfect. State clearly that the video is **awaiting the owner's approval** and nothing was uploaded by this job. If anything failed before this point, say exactly which step failed and why.
