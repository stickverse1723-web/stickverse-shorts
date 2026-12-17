#!/usr/bin/env python3
"""Publish a produced Short AFTER the workflow's approval gate (publish job, environment youtube-upload).

  python3 cloud/publish_approved.py --dist dist --state state/_published.md --marker "$RUNNER_TEMP/.last_upload.json"

Reads dist/ready.json + dist/<mp4>, uploads via upload_youtube.py (validates everything again), appends the
published row to state/_published.md (IST date), writes dist/upload.json and the job summary. On any failure it
exits non-zero WITHOUT touching state/_published.md, so the workflow never logs an unpublished video.
"""
import argparse, json, os, re, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent


def write_summary(md: str):
    print(md)
    p = os.environ.get("GITHUB_STEP_SUMMARY")
    if p:
        try:
            with open(p, "a", encoding="utf-8") as f:
                f.write(md + "\n")
        except Exception as e:
            print("summary write failed:", e)


def clean_cell(s, fallback=""):
    s = re.sub(r"\s+", " ", str(s or "")).strip().replace("|", "/")
    return s or fallback


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dist", default="dist")
    ap.add_argument("--state", default="state/_published.md")
    ap.add_argument("--marker", default=str(Path.home() / ".last_upload.json"))
    a = ap.parse_args()
    dist = Path(a.dist).resolve()

    try:
        ready = json.loads((dist / "ready.json").read_text(encoding="utf-8-sig"))
        mp4 = dist / ready["file"]
        if not mp4.is_file():
            raise FileNotFoundError(f"MP4 missing from artifact: {mp4}")
        for k in ("title", "description", "tags", "category", "file"):
            if not ready.get(k):
                raise ValueError(f"ready.json missing {k}")
    except Exception as e:
        write_summary(f"## APPROVED BUT NOT PUBLISHED\n- bad/missing dist/ready.json: {type(e).__name__}: {e}")
        print("PUBLISH_FAILED bad ready.json:", e)
        sys.exit(1)

    cmd = [sys.executable, str(HERE / "upload_youtube.py"),
           "--file", str(mp4), "--title", ready["title"], "--description", ready["description"],
           "--tags", ready["tags"], "--category", str(ready["category"]), "--marker", a.marker]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.stdout:
        sys.stdout.write(r.stdout)
    if r.stderr:
        sys.stderr.write(r.stderr)
    m = re.search(r"UPLOAD_OK (https://www\.youtube\.com/watch\?v=[\w-]+)", r.stdout or "")
    if r.returncode != 0 or not m:
        write_summary("## APPROVED BUT UPLOAD FAILED - NOT PUBLISHED\n"
                      f"- upload_youtube.py exited {r.returncode}; `state/_published.md` was not changed.\n"
                      "- Check the step log above for the `UPLOAD_FAILED` reason.")
        print("PUBLISH_FAILED upload did not return UPLOAD_OK")
        sys.exit(1)

    url = m.group(1)
    vid = url.rsplit("=", 1)[1]
    state = Path(a.state)
    text = state.read_text(encoding="utf-8") if state.is_file() else "# Published shorts\n\nDate | Topic | Style | Title | Link\n---|---|---|---|---\n"
    if url not in text:
        if not text.endswith("\n"):
            text += "\n"
        date = time.strftime("%Y-%m-%d", time.gmtime(time.time() + 5.5 * 3600))  # IST date
        topic = clean_cell(ready.get("topic"), clean_cell(ready.get("project"), "Short"))
        style = clean_cell(ready.get("style"), "Stick Story")
        text += f"{date} | {topic} | {style} | {ready['title']} | {url}\n"
        state.parent.mkdir(parents=True, exist_ok=True)
        state.write_text(text, encoding="utf-8")
    else:
        print("already logged in state/_published.md:", url)

    out = {"ok": True, "url": url, "video_id": vid, "title": ready["title"], "duration": ready.get("duration"),
           "project": ready.get("project"), "topic": topic, "style": style, "published_at": time.time()}
    (dist / "upload.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
    write_summary(f"## APPROVED & PUBLISHED\n- Title: **{ready['title']}**\n- Link: {url}\n"
                  f"- Duration: {ready.get('duration')} s\n- Logged in `state/_published.md`")
    print("PUBLISH_OK", url, flush=True)


if __name__ == "__main__":
    main()
