#!/usr/bin/env python3
"""Collect run outputs / verify that a video really got published.

  python3 cloud/post_run.py collect --start-ts <epoch> --slot morning
  python3 cloud/post_run.py verify

collect: copies state files back into the repo, saves the newest project's script, shots, cover/QA sheet and MP4
         into dist/ (for the workflow artifact), writes dist/result.json, prints + writes the job summary.
verify:  fails the workflow unless the agent succeeded AND a fresh UPLOAD_OK marker from this run exists.
"""
import argparse, json, os, re, shutil, sys, time
from pathlib import Path

REPO = Path.cwd()
FH = Path.home() / "faceless-shorts"
DIST = REPO / "dist"
MARKER = FH / ".last_upload.json"


def write_summary(md: str):
    print(md)
    p = os.environ.get("GITHUB_STEP_SUMMARY")
    if p:
        try:
            with open(p, "a", encoding="utf-8") as f:
                f.write(md + "\n")
        except Exception as e:
            print("summary write failed:", e)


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


def collect(start_ts: float, slot: str):
    DIST.mkdir(exist_ok=True)
    (REPO / "state").mkdir(exist_ok=True)
    for name in ("_published.md", "_playbook.md"):
        src = FH / name
        if src.is_file():
            shutil.copy2(src, REPO / "state" / name)

    proj = newest_project()
    title = url = None
    ok = False
    marker = None
    if MARKER.is_file():
        try:
            marker = json.loads(MARKER.read_text(encoding="utf-8"))
            if float(marker.get("ts", 0)) >= start_ts - 5 and re.match(r"^https://www\.youtube\.com/watch\?v=[\w-]{6,}$", marker.get("url", "")):
                ok = True
                title, url = marker.get("title"), marker.get("url")
        except Exception as e:
            print("marker parse failed:", e)

    if proj:
        slug = proj.name
        date = time.strftime("%Y-%m-%d", time.gmtime(start_ts))
        rec = REPO / "projects" / f"{date}-{slug}"
        rec.mkdir(parents=True, exist_ok=True)
        for rel in ("script.json", "src/shots.js"):
            s = proj / rel
            if s.is_file():
                dst = rec / rel
                dst.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(s, dst)
        # dist/ for the artifact (mp4, QA sheet, script, agent log)
        for rel, outname in (("script.json", "script.json"), ("src/shots.js", "shots.js"), ("review/all.jpg", "review-all.jpg")):
            s = proj / rel
            if s.is_file():
                shutil.copy2(s, DIST / outname)
        mp4s = sorted((proj / "renders").glob("*.mp4")) if (proj / "renders").is_dir() else []
        if mp4s:
            shutil.copy2(mp4s[0], DIST / mp4s[0].name)
    log = os.environ.get("AGENT_LOG")
    if log and Path(log).is_file():
        shutil.copy2(log, DIST / "agent.log")
    else:
        for cand in (Path(os.environ.get("RUNNER_TEMP", "/tmp")) / "agent.log",):
            if cand.is_file():
                shutil.copy2(cand, DIST / "agent.log")

    result = {"ok": ok, "slot": slot, "title": title, "url": url, "project": proj.name if proj else None,
              "agent_outcome": os.environ.get("AGENT_OUTCOME", "unknown"), "checked_at": time.time()}
    (DIST / "result.json").write_text(json.dumps(result, indent=1), encoding="utf-8")

    state = "PUBLISHED" if ok else "NOT PUBLISHED"
    md = [f"## Daily Short ({slot}) - {state}", ""]
    if proj:
        md.append(f"- Project: `{proj.name}`")
    if title:
        md.append(f"- Title: **{title}**")
    if url:
        md.append(f"- Link: {url}")
    md.append(f"- Agent outcome: {result['agent_outcome']}")
    if ok and marker:
        md.append(f"- Duration: {marker.get('duration')} s, {marker.get('width')}x{marker.get('height')}, {len(marker.get('tags', []))} tags")
    md.append(f"- Artifacts: workflow run page (MP4, QA sheet, log) + `projects/` commit")
    write_summary("\n".join(md))
    print("COLLECTED", json.dumps(result))


def verify():
    rp = DIST / "result.json"
    if not rp.is_file():
        write_summary("## Verify FAILED\nNo result.json was produced (collect step did not run).")
        sys.exit(1)
    r = json.loads(rp.read_text(encoding="utf-8"))
    agent_ok = os.environ.get("AGENT_OUTCOME", r.get("agent_outcome", "")) == "success"
    if r.get("ok") and agent_ok:
        write_summary(f"## PUBLISH VERIFIED\n{ r.get('title') } - { r.get('url') }")
        print("PUBLISH VERIFIED", r.get("url"))
        sys.exit(0)
    reasons = []
    if not agent_ok:
        reasons.append(f"agent step outcome = {os.environ.get('AGENT_OUTCOME', 'unknown')}")
    if not r.get("ok"):
        reasons.append("no fresh valid .last_upload.json marker (video was not uploaded / logged)")
    write_summary("## NOT PUBLISHED\n" + "\n".join("- " + x for x in reasons) + "\n\nCheck the agent log artifact for the failing step.")
    print("NO PUBLISH:", "; ".join(reasons))
    sys.exit(1)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("collect")
    c.add_argument("--start-ts", type=float, required=True)
    c.add_argument("--slot", required=True)
    sub.add_parser("verify")
    a = ap.parse_args()
    if a.cmd == "collect":
        collect(a.start_ts, a.slot)
    else:
        verify()
