#!/usr/bin/env bash
# Yayın öncesi (CI): ürün kartlarının son kararlı GitHub Release sürümlerini index.html'e yazar.
# Commit atmaz; yalnızca deploy edilen kopyayı günceller. API erişilemezse mevcut rozet korunur.
set -euo pipefail

update_release() {
  local REPO="$1"
  local JSON TAG DATE
  local AUTH=()
  [[ -n "${GITHUB_TOKEN:-}" ]] && AUTH=(-H "Authorization: Bearer $GITHUB_TOKEN")

  if JSON="$(curl -fsS --max-time 15 "${AUTH[@]}" -H "Accept: application/vnd.github+json" "https://api.github.com/repos/$REPO/releases/latest")"; then
    TAG="$(jq -r '.tag_name // empty' <<<"$JSON")"
    # Etiket surum biciminde degilse (or. RideR "build-35") surum yayin basligindan okunur.
    # RideR etiketleri degistirilmez: telefondaki uygulama guncellemeyi "build-" etiketinden tanir.
    if [[ ! "$TAG" =~ ^v?[0-9]+\. && "$(jq -r '.name // empty' <<<"$JSON")" =~ ([0-9]+(\.[0-9]+){2,3}) ]]; then
      TAG="v${BASH_REMATCH[1]}"
    fi
    DATE="$(jq -r '.published_at // .created_at // empty' <<<"$JSON")"
    if [[ "$TAG" =~ ^v?[0-9]+(\.[0-9]+){1,3}([-+.][0-9A-Za-z.-]+)?$ && "$DATE" =~ ^[0-9T:Z-]+$ ]]; then
      RELEASE_REPO="$REPO" RELEASE_TAG="$TAG" RELEASE_DATE="$DATE" python3 - <<'PY'
import os
import re
from pathlib import Path

path = Path("index.html")
html = path.read_text(encoding="utf-8")
repo = os.environ["RELEASE_REPO"]
tag = os.environ["RELEASE_TAG"]
date = os.environ["RELEASE_DATE"]

pattern = re.compile(
    r'(<article\b[^>]*\bdata-release-repo="' + re.escape(repo) + r'"[^>]*>)(.*?)(</article>)',
    re.DOTALL,
)
match = pattern.search(html)
if not match:
    raise SystemExit(f"Ürün kartı bulunamadı: {repo}")

opening, body, closing = match.groups()
opening, count = re.subn(r'(data-release-date=")[^"]*"', lambda m: m.group(1) + date + '"', opening, count=1)
if count != 1:
    raise SystemExit(f"Sürüm tarihi alanı bulunamadı: {repo}")
body, count = re.subn(r'(<b data-release-tag>)[^<]*(</b>)', lambda m: m.group(1) + tag + m.group(2), body, count=1)
if count != 1:
    raise SystemExit(f"Sürüm etiketi bulunamadı: {repo}")

html = html[:match.start()] + opening + body + closing + html[match.end():]
path.write_text(html, encoding="utf-8")
PY
      echo "Sürüm rozeti güncellendi: $REPO $TAG ($DATE)"
    else
      echo "Geçersiz release yanıtı: $REPO; rozet korunuyor." >&2
    fi
  else
    echo "GitHub Release okunamadı: $REPO; rozet korunuyor." >&2
  fi
}

# Depo listesi apps.json'dan gelir; yeni uygulama icin burayi degistirmek gerekmez.
REPOS="$(jq -r '.apps[] | select(.visible != false) | .repo' assets/data/apps.json)"
while read -r REPO; do
  [[ -n "$REPO" ]] && update_release "$REPO"
done <<<"$REPOS"
