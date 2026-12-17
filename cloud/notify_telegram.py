#!/usr/bin/env python3
"""Telegram notifications for the Stickverse pipeline (Option 1: notify only; approval always stays on GitHub).

Modes:
  approval  - a Short was produced and is waiting for the owner's approval (buttons: run page + approval issue)
  published - the approved Short was uploaded to YouTube (button: watch on YouTube)
  failed    - produce or publish failed; nothing was uploaded / logged (button: run log)

Env: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (GitHub Secrets). If either is missing the script prints SKIPPED and
exits 0, so missing notification config never breaks the pipeline. With --strict a failed send exits 1.
The bot token is never printed (scrubbed from any error message). Use --dry-run to preview without network.
"""
import argparse, html, json, os, sys, time, urllib.error, urllib.parse, urllib.request


def esc(s):
    return html.escape(str(s if s is not None else ""), quote=False)


def load_json(path):
    try:
        with open(path, encoding="utf-8-sig") as f:
            d = json.load(f)
        return d if isinstance(d, dict) else {}
    except Exception:
        return {}


def build(mode, result, upload, issue_url, run_url, stage):
    title = result.get("title") or "Untitled Short"
    dur = result.get("duration")
    wc = result.get("word_count")
    style = result.get("style") or "-"
    topic = result.get("topic") or "-"
    slot = result.get("slot") or "-"
    try:
        dur_txt = f"{float(dur):.1f} s"
    except Exception:
        dur_txt = "? s"
    buttons = []
    if mode == "test":
        text = (
            "✅ <b>Stickverse notifications connected</b>\n\n"
            "This chat will now get: <b>approval requests</b> (with an Approve/reject on GitHub button), "
            "<b>published</b> links, and <b>failure</b> alerts.\n"
            "Nothing is uploaded without your approval on GitHub."
        )
        if run_url:
            buttons.append([{"text": "⚙️ Open GitHub Actions", "url": run_url}])
    elif mode == "approval":
        text = (
            "🎬 <b>New Short ready for approval</b>\n\n"
            f"<b>{esc(title)}</b>\n"
            f"⏱ {dur_txt} · 1080x1920 · {esc(wc if wc is not None else '?')} words\n"
            f"🎨 {esc(style)} · {esc(topic)}\n"
            f"🕘 Slot: {esc(slot)}\n\n"
            "<b>Nothing is uploaded yet.</b> Open the run page → <b>Review deployments</b> → "
            "<b>youtube-upload</b> → <b>Approve and deploy</b> (or Reject)."
        )
        if run_url:
            buttons.append([{"text": "✅ Approve or reject on GitHub", "url": run_url}])
        if issue_url:
            buttons.append([{"text": "📄 Details & preview artifact", "url": issue_url}])
    elif mode == "published":
        url = upload.get("url") or result.get("url") or ""
        text = (
            "✅ <b>Published on YouTube</b>\n\n"
            f"<b>{esc(title)}</b>\n"
            f"⏱ {dur_txt} · logged in state/_published.md\n\n"
            f"{esc(url)}"
        )
        if url:
            buttons.append([{"text": "▶️ Watch on YouTube", "url": url}])
    else:  # failed - nothing was uploaded
        reasons = result.get("reasons") or []
        lines = "\n".join("• " + esc(r) for r in reasons[:6])
        text = (
            "⚠️ <b>Daily Short failed – nothing uploaded</b>\n\n"
            f"Stage: {esc(stage or 'unknown')}"
            + (f" · slot: {esc(result.get('slot'))}" if result.get("slot") else "")
            + (f"\n\n{lines}" if lines else "")
            + (f"\n\nRun log: {esc(run_url)}" if run_url else "")
        )
        if run_url:
            buttons.append([{"text": "🔎 Open run log", "url": run_url}])
    return text, buttons


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass
    ap = argparse.ArgumentParser()
    ap.add_argument("mode", choices=("approval", "published", "failed", "test"))
    ap.add_argument("--result", default="dist/result.json")
    ap.add_argument("--upload", default="dist/upload.json")
    ap.add_argument("--issue-url", default="")
    ap.add_argument("--run-url", default="")
    ap.add_argument("--stage", default="")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--strict", action="store_true")
    a = ap.parse_args()

    result = load_json(a.result)
    upload = load_json(a.upload)
    text, buttons = build(a.mode, result, upload, a.issue_url, a.run_url, a.stage)
    if a.dry_run:
        print(text)
        print("BUTTONS:", json.dumps(buttons))
        return

    token = (os.environ.get("TELEGRAM_BOT_TOKEN") or "").strip()
    chat = (os.environ.get("TELEGRAM_CHAT_ID") or "").strip()
    if not token or not chat:
        print("TELEGRAM_SKIPPED (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID not set)")
        return
    params = {"chat_id": chat, "text": text, "parse_mode": "HTML", "disable_web_page_preview": "true"}
    if buttons:
        params["reply_markup"] = json.dumps({"inline_keyboard": buttons})
    data = urllib.parse.urlencode(params).encode("utf-8")

    err = None
    for attempt in range(1, 4):
        try:
            req = urllib.request.Request(f"https://api.telegram.org/bot{token}/sendMessage", data=data, method="POST")
            with urllib.request.urlopen(req, timeout=30) as r:
                resp = json.load(r)
            if resp.get("ok"):
                print(f"TELEGRAM_OK {a.mode} -> chat {chat}")
                return
            err = "telegram API not ok: " + json.dumps(resp, ensure_ascii=False)[:300]
            break
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", "replace")[:400]
            err = f"HTTP {e.code}: {body}"
            if e.code in (400, 401, 403, 404):
                break
        except Exception as e:
            err = f"{type(e).__name__}: {e}"
        time.sleep(2 * attempt)

    err = str(err).replace(token, "***")
    print("TELEGRAM_FAILED " + err)
    if a.strict:
        sys.exit(1)


if __name__ == "__main__":
    main()
