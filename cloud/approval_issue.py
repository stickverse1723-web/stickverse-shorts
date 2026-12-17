#!/usr/bin/env python3
"""Open the 'Approve upload' GitHub issue that asks the channel owner to approve publishing.

  python3 cloud/approval_issue.py --result dist/result.json --artifact short-morning-2

Env: GH_TOKEN (issues: write), GITHUB_REPOSITORY, GITHUB_SERVER_URL, GITHUB_RUN_ID, GITHUB_STEP_SUMMARY, GITHUB_OUTPUT.
Writes issue_number / issue_url to GITHUB_OUTPUT. Use --dry-run to preview the issue text without any API call.
"""
import argparse, json, os, sys, urllib.error, urllib.request


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--result", default="dist/result.json")
    ap.add_argument("--artifact", required=True)
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    with open(a.result, encoding="utf-8") as f:
        r = json.load(f)
    if not r.get("ok") or not r.get("title"):
        raise SystemExit("result.json is not ready (ok != true); refusing to open an approval issue")

    repo = os.environ.get("GITHUB_REPOSITORY", "stickverse1723-web/stickverse-shorts")
    server = os.environ.get("GITHUB_SERVER_URL", "https://github.com")
    run_id = os.environ.get("GITHUB_RUN_ID", "0")
    run_url = f"{server}/{repo}/actions/runs/{run_id}"
    title = f"Approve upload: {r['title']}"
    body = f"""## Ready to upload - needs your approval

| | |
|---|---|
| **Title** | {r['title']} |
| **Duration** | {r['duration']} s (1080x1920, {r.get('word_count') or '?'} words) |
| **Slot / style** | {r.get('slot')} / {r.get('style')} |
| **Topic** | {r.get('topic')} |
| **Project** | `{r.get('project')}` |

**Preview:** open the [workflow run]({run_url}) -> artifact `{a.artifact}` (MP4, QA contact sheet, script, shots, agent log).

### Approve or reject
Nothing has been uploaded yet. The `publish` job is paused on the `youtube-upload` environment (required reviewer: channel owner).
1. Open the [workflow run]({run_url}).
2. Click **Review deployments** -> select **youtube-upload** -> **Approve and deploy** (or **Reject**).
3. On approval, the job uploads the MP4 **public** to YouTube, appends the row to `state/_published.md`, commits, comments the link here and closes this issue. If you reject, nothing is uploaded.
"""

    if a.dry_run:
        print("TITLE:", title)
        print(body)
        return

    token = os.environ.get("GH_TOKEN")
    if not token:
        raise SystemExit("GH_TOKEN is missing")
    payload = json.dumps({"title": title, "body": body}).encode("utf-8")
    req = urllib.request.Request(
        f"https://api.github.com/repos/{repo}/issues", data=payload, method="POST",
        headers={"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json",
                 "User-Agent": "stickverse-pipeline", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = json.load(resp)
    except urllib.error.HTTPError as e:
        raise SystemExit(f"issue create HTTP {e.code}: {e.read().decode('utf-8', 'replace')[:800]}")
    issue_url, number = data["html_url"], str(data["number"])
    print(f"Approval issue: {issue_url}")
    out = os.environ.get("GITHUB_OUTPUT")
    if out:
        with open(out, "a", encoding="utf-8") as f:
            f.write(f"issue_number={number}\nissue_url={issue_url}\n")
    summ = os.environ.get("GITHUB_STEP_SUMMARY")
    if summ:
        with open(summ, "a", encoding="utf-8") as f:
            f.write(f"\n**Approval requested:** {issue_url} - approve the `publish` job on the [workflow run]({run_url}) to upload.\n")


if __name__ == "__main__":
    main()
