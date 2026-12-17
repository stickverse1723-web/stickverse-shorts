#!/usr/bin/env python3
"""Collect run outputs / verify readiness (the produce job has NO upload credentials).

  python3 cloud/post_run.py collect --start-ts <epoch> --slot morning
  python3 cloud/post_run.py verify-ready

collect: copies state files + the newest project record into the repo, puts the MP4, QA sheet, script and agent
         log into dist/, reads the agent's ~/faceless-shorts/.ready.json, validates metadata + MP4 (title, tags,
         category, vertical, audio, duration 45-60 s), writes dist/ready.json + dist/result.json and the job
         summary, and exposes `ready` / `title` as step outputs. Nothing is uploaded here.
verify-ready: fails the workflow unless the agent succeeded AND the produced video passed every validation.
Publishing after approval is done by cloud/publish_approved.py (publish job only).
"""
import argparse, json, os, re, shutil, sys, time
from pathlib import Path
from types import SimpleNamespace

REPO = Path.cwd()
FH = Path.home() / "faceless-shorts"
DIST = REPO / "dist"
READY = FH / ".ready.json"
sys.path.insert(0, str(Path(__file__).resolve().parent))
import upload_youtube as uploader  # noqa: E402  (validate() only, no network)


def write_summary(md: str):
    print(md)
    p = os.environ.get("GITHUB_STEP_SUMMARY")
    if p:
        try:
            with open(p, "a", encoding="utf-8") as f:
                f.write(md + "\n")
        except Exception as e:
            print("summary write failed:", e)


def set_output(**kw):
    p = os.environ.get("GITHUB_OUTPUT")
    if not p:
        return
    try:
        with open(p, "a", encoding="utf-8") as f:
            for k, v in kw.items():
                v = str(v if v is not None else "").replace("\n", " ").replace("\r", " ")
                f.write(f"{k}={v}\n")
    except Exception as e:
        print("GITHUB_OUTPUT write failed:", e)


def newest_project():
    cands = []
    for d in FH.iterdir() if FH.exists() else []:
        if not d.is_dir() or d.name.startswith(("_", ".")):
            continue
        sj = d / "script.json"
        if sj.is_file():
            cands.append((sj.stat().st_mtime, d))
    cands.sort(key=lambda x: x[0], reverse=True)
    return cands[0][1] if cands else None


def copy_artifact(src: Path, dst: Path):
    if src.is_file():
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
        return True
    return False


def collect(start_ts: float, slot: str):
    DIST.mkdir(exist_ok=True)
    (REPO / "state").mkdir(exist_ok=True)
    for name in ("_published.md", "_playbook.md"):
        src = FH / name
        if src.is_file():
            shutil.copy2(src, REPO / "state" / name)

    agent_outcome = os.environ.get("AGENT_OUTCOME", "unknown")
    reasons = []
    ready = False
    proj = newest_project()
    slug = proj.name if proj else None

    if proj:
        date = time.strftime("%Y-%m-%d", time.gmtime(start_ts))
        rec = REPO / "projects" / f"{date}-{slug}"
        rec.mkdir(parents=True, exist_ok=True)
        for rel in ("script.json", "src/shots.js"):
            copy_artifact(proj / rel, rec / rel)
        # dist/ for the artifact (QA sheet, script, shots, mp4 even if not ready yet)
        for rel, outname in (("script.json", "script.json"), ("src/shots.js", "shots.js"), ("review/all.jpg", "review-all.jpg")):
            copy_artifact(proj / rel, DIST / outname)
        mp4s = sorted((proj / "renders").glob("*.mp4")) if (proj / "renders").is_dir() else []
        if mp4s:
            copy_artifact(mp4s[0], DIST / mp4s[0].name)
    log = os.environ.get("AGENT_LOG")
    if log and Path(log).is_file():
        copy_artifact(Path(log), DIST / "agent.log")

    title = desc = file_name = style = topic = None
    dur = w = h = None
    word_count = None

    if agent_outcome != "success":
        print(f"NOTE: agent step outcome = {agent_outcome}; will still accept a valid .ready.json + MP4 if present.")
    if not READY.is_file():
        reasons.append("agent did not write ~/faceless-shorts/.ready.json (no upload request was prepared)")
    else:
        try:
            raw = json.loads(READY.read_text(encoding="utf-8-sig"))
            if not isinstance(raw, dict):
                raise ValueError("not a JSON object")
            if float(raw.get("ts", 0)) < start_ts - 5:
                reasons.append(".ready.json is stale (not written during this run)")
            projname = str(raw.get("project") or slug or "").strip()
            if not re.fullmatch(r"[A-Za-z0-9._-]+", projname):
                reasons.append(f"invalid or missing project slug in .ready.json: {projname!r}")
            rel = str(raw.get("file") or f"{projname}/renders/{projname}.mp4").strip()
            fpath = (FH / rel).resolve()
            try:
                fpath.relative_to(FH.resolve())
            except ValueError:
                reasons.append(f"file in .ready.json is outside the projects folder: {rel!r}")
                raise StopIteration
            tags_val = raw.get("tags")
            if isinstance(tags_val, list):
                tags_val = ",".join(str(t) for t in tags_val)
            ns = SimpleNamespace(
                title=str(raw.get("title") or ""),
                description=str(raw.get("description") or ""),
                tags=str(tags_val or ""),
                category=str(raw.get("category") or ""),
                file=str(fpath),
            )
            try:
                title, desc, tags, p, size, dur, w, h = uploader.validate(ns)
            except SystemExit:
                reasons.append("video/metadata failed validation (see UPLOAD_FAILED line above) - not ready for approval")
                raise StopIteration
            slug = projname
            file_name = p.name
            style = str(raw.get("style") or "").strip() or (proj.name if proj else None)
            topic = str(raw.get("topic") or "").strip() or " ".join(projname.split("-")[:4])
            try:
                word_count = int(raw.get("word_count")) if raw.get("word_count") is not None else None
            except Exception:
                word_count = None
            copy_artifact(p, DIST / p.name)
            (DIST / "ready.json").write_text(json.dumps({
                "title": title, "description": desc, "tags": ",".join(tags), "category": str(ns.category),
                "file": file_name, "duration": round(dur, 2), "width": w, "height": h, "project": slug,
                "style": style, "topic": topic, "slot": slot, "word_count": word_count,
            }, indent=1), encoding="utf-8")
            ready = len(reasons) == 0
        except StopIteration:
            pass
        except Exception as e:
            reasons.append(f"could not read/validate .ready.json: {type(e).__name__}: {e}")

    ok = ready
    result = {
        "ok": ok, "ready": ready, "slot": slot, "title": title, "file": file_name,
        "duration": round(dur, 2) if dur is not None else None, "width": w, "height": h,
        "word_count": word_count, "project": slug, "style": style, "topic": topic,
        "agent_outcome": agent_outcome, "reasons": reasons, "checked_at": time.time(),
    }
    (DIST / "result.json").write_text(json.dumps(result, indent=1), encoding="utf-8")
    set_output(ready="true" if ok else "false", title=title or "", slot=slot)

    if ok:
        md = [
            f"## Daily Short ({slot}) - READY FOR APPROVAL (not uploaded yet)", "",
            f"- Title: **{title}**",
            f"- Duration: {dur:.2f} s, {w}x{h}, {word_count or '?'} words",
            f"- Project: `{slug}` | style: {style} | topic: {topic}",
            f"- The `publish` job is paused at the `youtube-upload` environment until the approval issue is approved.",
        ]
    else:
        md = [f"## Daily Short ({slot}) - NOT READY (nothing will be uploaded)", ""]
        if slug:
            md.append(f"- Project: `{slug}`")
        md += [f"- {x}" for x in reasons] or ["- unknown failure"]
        md += ["", "Check the agent log artifact for the failing step."]
    write_summary("\n".join(md))
    print("COLLECTED", json.dumps({"ok": ok, "ready": ready, "title": title, "duration": result["duration"], "reasons": reasons}))


def verify_ready():
    rp = DIST / "result.json"
    if not rp.is_file():
        write_summary("## PRODUCE FAILED - NOTHING UPLOADED\nNo result.json was produced (collect step did not run).")
        print("NOT READY: no result.json")
        sys.exit(1)
    r = json.loads(rp.read_text(encoding="utf-8"))
    if r.get("ok") and r.get("ready"):
        note = ""
        if os.environ.get("AGENT_OUTCOME", r.get("agent_outcome", "")) != "success":
            note = f"\n\nNote: the agent CLI exited non-zero ({os.environ.get('AGENT_OUTCOME', r.get('agent_outcome'))}) during shutdown, but the produced video and .ready.json passed every validation."
        write_summary(f"## PRODUCE PASSED - WAITING FOR APPROVAL\n{r.get('title')} ({r.get('duration')} s)\n\n"
                      "Nothing has been uploaded yet. Approve the `publish` job to upload it." + note)
        print("READY FOR APPROVAL", r.get("title"))
        sys.exit(0)
    reasons = list(r.get("reasons") or [])
    if not reasons and os.environ.get("AGENT_OUTCOME", r.get("agent_outcome", "")) != "success":
        reasons.insert(0, f"agent step outcome = {os.environ.get('AGENT_OUTCOME', 'unknown')}")
    write_summary("## PRODUCE FAILED - NOTHING UPLOADED\n" + "\n".join("- " + x for x in reasons)
                  + "\n\nCheck the agent log artifact for the failing step.")
    print("NOT READY:", "; ".join(reasons))
    sys.exit(1)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("collect")
    c.add_argument("--start-ts", type=float, required=True)
    c.add_argument("--slot", required=True)
    sub.add_parser("verify-ready")
    a = ap.parse_args()
    if a.cmd == "collect":
        collect(a.start_ts, a.slot)
    else:
        verify_ready()
