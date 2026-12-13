#!/usr/bin/env python3
"""Build a same-origin snapshot of GitHub release asset download counters for the admin panel."""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

REPOS = [
    "nicewo/MYG.Electrical",
    "nicewo/MyG.ComManager",
    "nicewo/MYG.HmiVncPanel",
    "nicewo/MyG.SiparisForm",
    "nicewo/MyG.MobileMonitor",
    "nicewo/MyG.Orkestra",
]

def kind_of(name):
    if re.search(r"setup\.exe$", name, re.I):
        return "Kurulum"
    if re.search(r"portable|\.zip$", name, re.I):
        return "Portable"
    if re.search(r"\.apk$", name, re.I):
        return "Android"
    if re.search(r"\.(nupkg|json|txt|sha\d*|sig|yml)$|RELEASES|delta", name, re.I):
        return "Güncelleme"
    return "Diğer"

def get_json(url, token):
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "MYG-Tech-release-stats"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=30) as response:
        return json.load(response)

def main():
    token = os.environ.get("GITHUB_TOKEN", "")
    output = {"generatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "repos": {}}
    for repo in REPOS:
        releases = []
        page = 1
        while True:
            batch = get_json(f"https://api.github.com/repos/{repo}/releases?per_page=100&page={page}", token)
            if not isinstance(batch, list):
                raise RuntimeError(f"GitHub beklenmeyen yanıt döndürdü: {repo}")
            releases.extend(batch)
            if len(batch) < 100:
                break
            page += 1

        assets = {}
        total = latest = 0
        latest_tag = ""
        visible = [r for r in releases if not r.get("draft")]
        for index, release in enumerate(visible):
            release_total = 0
            for asset in release.get("assets", []):
                kind = kind_of(asset.get("name", ""))
                count = int(asset.get("download_count") or 0)
                assets[kind] = assets.get(kind, 0) + count
                if kind != "Güncelleme":
                    total += count
                    release_total += count
            if index == 0:
                latest = release_total
                latest_tag = release.get("tag_name", "")
        output["repos"][repo] = {
            "total": total,
            "latest": latest,
            "latestTag": latest_tag,
            "assets": assets,
            "releases": len(visible),
        }
        print(f"{repo}: {total} indirme, {len(visible)} sürüm")

    path = Path("assets/data/github-downloads.json")
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_suffix(".json.tmp")
    temp.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temp.replace(path)
    print(f"Yazıldı: {path}")

if __name__ == "__main__":
    try:
        main()
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, RuntimeError, ValueError) as exc:
        print(f"GitHub indirme istatistikleri oluşturulamadı: {exc}", file=sys.stderr)
        sys.exit(1)
