#!/usr/bin/env python3
"""Upload one finished Short to the Stickverse YouTube channel (direct YouTube Data API v3).

Run from the GitHub Actions runner with env:
  GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN   (OAuth desktop client, scope youtube.upload)

  python3 upload_youtube.py --file renders/name.mp4 --title "Title #shorts" \
      --description "1-2 sentences #shorts" --tags "shorts,stickman,story,animation,motivation" --category 27

Validates everything first (title, tags, category, video file with ffprobe, duration 45-60 s, full ffmpeg
decode-integrity check so a corrupt/truncated MP4 is rejected), then does a
resumable upload, prints UPLOAD_OK <url>, and writes ~/faceless-shorts/.last_upload.json. Add --validate-only
to check a video/title/tags without any network call or upload. Exits non-zero on any problem.
"""
import argparse, json, os, re, subprocess, sys, time, http.client, urllib.error, urllib.parse, urllib.request
from pathlib import Path

HOME = Path.home()
DEFAULT_MARKER = HOME / "faceless-shorts" / ".last_upload.json"
FORBIDDEN_TITLE = re.compile(r'[?:*"<>|/]')


def fail(msg):
    print("UPLOAD_FAILED " + msg, flush=True)
    sys.exit(1)


def probe_video(path: Path):
    try:
        out = subprocess.run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(path)],
                             capture_output=True, text=True, check=True).stdout
    except Exception as e:
        fail(f"ffprobe could not read {path}: {e}")
    info = json.loads(out)
    streams = info.get("streams", [])
    v = next((s for s in streams if s.get("codec_type") == "video"), None)
    a = next((s for s in streams if s.get("codec_type") == "audio"), None)
    if not v:
        fail("file has no video stream")
    if not a:
        fail("file has no audio stream (narration/music missing) - refusing to publish a silent video")
    dur = float(info.get("format", {}).get("duration") or 0)
    w, h = int(v.get("width") or 0), int(v.get("height") or 0)
    if dur < 45.0 or dur > 60.0:
        fail(f"duration {dur:.2f}s is outside the required 45-60s range (hard gate)")
    if h <= w:
        fail(f"video is {w}x{h}, not vertical")
    if w < 720 or h < 1280:
        fail(f"video is only {w}x{h}, too small")
    return dur, w, h, a.get("codec_name", "?")


def verify_decodes(path: Path, timeout=600):
    """Decode the whole file (video + audio) with ffmpeg and fail on ANY decoder error or non-zero exit.
    Catches corrupt, truncated or partially-written MP4s that ffprobe metadata checks alone miss."""
    try:
        r = subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-nostdin", "-i", str(path),
                            "-map", "0:v:0", "-map", "0:a:0", "-f", "null", "-"],
                           capture_output=True, text=True, timeout=timeout)
    except subprocess.TimeoutExpired:
        fail(f"full decode check timed out after {timeout}s: {path}")
    except Exception as e:
        fail(f"full decode check could not run ffmpeg on {path}: {e}")
    err = (r.stderr or "").strip()
    if r.returncode != 0 or err:
        first = err.splitlines()[0][:300] if err else f"exit {r.returncode}"
        fail(f"video is corrupt or does not decode cleanly (ffmpeg exit {r.returncode}: {first}) - refusing to publish")


def validate(a):
    title = a.title.strip()
    desc = a.description.strip()
    # --- title ---
    if not title.endswith("#shorts"):
        fail("title must end with ' #shorts' (lowercase #shorts)")
    if len(title) > 60:
        fail(f"title is {len(title)} chars, must be 60 or fewer: {title!r}")
    m = FORBIDDEN_TITLE.search(title)
    if m:
        fail(f"title contains forbidden character {m.group(0)!r}: {title!r}")
    if len(title) <= 20:
        fail(f"title too short: {title!r}")
    # --- category ---
    if str(a.category) not in ("27", "28"):
        fail("category must be 27 (Education) or 28 (Science & Technology), never 23/24")
    # --- tags ---
    tags = [t.strip().lstrip("#").strip() for t in re.split(r"[,\n]", a.tags or "") if t.strip()]
    if len(tags) != 5:
        fail(f"need exactly 5 tags (comma separated, no #), got {len(tags)}: {tags}")
    if any(len(t) > 40 or len(t) < 2 for t in tags):
        fail(f"tag length out of range: {tags}")
    # --- description ---
    if not desc:
        fail("description is empty")
    if len(desc) > 4900:
        fail(f"description too long ({len(desc)} chars)")
    if "#shorts" not in desc.lower():
        fail("description must contain #shorts")
    # --- file ---
    p = Path(a.file).expanduser().resolve()
    if not p.is_file():
        fail(f"video file not found: {p}")
    size = p.stat().st_size
    if size < 200_000:
        fail(f"video file is suspiciously small ({size} bytes): {p}")
    if size > 300 * 1024 * 1024:
        fail(f"video file is too large for a Short ({size/1e6:.1f} MB): {p}")
    dur, w, h, acodec = probe_video(p)
    verify_decodes(p)
    return title, desc, tags, p, size, dur, w, h


def get_access_token():
    cid, csec, rt = os.environ.get("GOOGLE_CLIENT_ID"), os.environ.get("GOOGLE_CLIENT_SECRET"), os.environ.get("GOOGLE_REFRESH_TOKEN")
    if not (cid and csec and rt):
        fail("missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REFRESH_TOKEN env vars")
    body = urllib.parse.urlencode({"grant_type": "refresh_token", "client_id": cid, "client_secret": csec, "refresh_token": rt}).encode()
    req = urllib.request.Request("https://oauth2.googleapis.com/token", data=body, method="POST",
                                 headers={"Content-Type": "application/x-www-form-urlencoded"})
    try:
        tok = json.loads(urllib.request.urlopen(req, timeout=60).read())
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", "replace")[:800]
        fail(f"token refresh HTTP {e.code}: {detail}")
    except Exception as e:
        fail(f"token refresh error: {e}")
    if "access_token" not in tok:
        fail(f"no access_token in token response: {list(tok.keys())}")
    return tok["access_token"]


def start_upload(token, title, desc, tags, category, size):
    meta = {
        "snippet": {"title": title, "description": desc, "tags": tags, "categoryId": str(category),
                    "defaultLanguage": "en", "defaultAudioLanguage": "en"},
        "status": {"privacyStatus": "public", "madeForKids": False, "selfDeclaredMadeForKids": False,
                   "embeddable": True, "license": "youtube"},
    }
    url = "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status"
    req = urllib.request.Request(url, data=json.dumps(meta).encode("utf-8"), method="POST", headers={
        "Authorization": "Bearer " + token, "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size),
    })
    try:
        r = urllib.request.urlopen(req, timeout=90)
        loc = r.headers.get("Location")
        r.read()
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", "replace")[:1000]
        fail(f"resumable init HTTP {e.code}: {detail}")
    except Exception as e:
        fail(f"resumable init error: {e}")
    if not loc:
        fail("resumable init returned no Location header")
    return loc


def upload_bytes(loc, token, path: Path, size: int):
    u = urllib.parse.urlparse(loc)
    conn = http.client.HTTPSConnection(u.hostname, u.port or 443, timeout=600)
    target = u.path + ("?" + u.query if u.query else "")
    conn.putrequest("PUT", target)
    conn.putheader("Authorization", "Bearer " + token)
    conn.putheader("Content-Type", "video/mp4")
    conn.putheader("Content-Length", str(size))
    conn.endheaders()
    with open(path, "rb") as f:
        while True:
            chunk = f.read(2 * 1024 * 1024)
            if not chunk:
                break
            conn.send(chunk)
    resp = conn.getresponse()
    body = resp.read().decode("utf-8", "replace")
    conn.close()
    if resp.status not in (200, 201):
        fail(f"upload PUT HTTP {resp.status}: {body[:1000]}")
    try:
        data = json.loads(body)
    except Exception:
        fail(f"upload response not JSON: {body[:400]}")
    if not data.get("id"):
        fail(f"upload response has no video id: {body[:400]}")
    return data


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--file", required=True)
    ap.add_argument("--title", required=True)
    ap.add_argument("--description", required=True)
    ap.add_argument("--tags", required=True)
    ap.add_argument("--category", required=True)
    ap.add_argument("--marker", default=str(DEFAULT_MARKER))
    ap.add_argument("--validate-only", action="store_true", help="validate metadata + MP4 duration 45-60 s, no network")
    a = ap.parse_args()

    title, desc, tags, p, size, dur, w, h = validate(a)
    if a.validate_only:
        print(f"VALIDATION_OK {title!r} ({dur:.2f}s, {w}x{h}, {len(tags)} tags, category {a.category}, {size} bytes)")
        return
    token = get_access_token()
    loc = start_upload(token, title, desc, tags, a.category, size)
    data = upload_bytes(loc, token, p, size)
    vid = data["id"]
    url = f"https://www.youtube.com/watch?v={vid}"
    marker = Path(a.marker).expanduser()
    marker.parent.mkdir(parents=True, exist_ok=True)
    marker.write_text(json.dumps({
        "ts": time.time(), "video_id": vid, "url": url, "title": title, "description": desc,
        "tags": tags, "category": str(a.category), "file": str(p), "duration": round(dur, 2),
        "size": size, "width": w, "height": h, "privacy": "public",
    }, indent=1), encoding="utf-8")
    print(f"UPLOAD_OK {url}  ({dur:.1f}s, {w}x{h}, {len(tags)} tags, category {a.category})", flush=True)


if __name__ == "__main__":
    main()
