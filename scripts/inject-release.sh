#!/usr/bin/env bash
# Yayın öncesi (CI): MYG Electrical'ın son kararlı sürümünü index.html'deki rozete yazar.
# Commit atmaz; sadece deploy edilen kopyayı günceller. API'ye ulaşılamazsa dosyalar olduğu gibi kalır.
set -euo pipefail
REPO="${RELEASE_REPO:-nicewo/MYG.Electrical}"
AUTH=()
[[ -n "${GITHUB_TOKEN:-}" ]] && AUTH=(-H "Authorization: Bearer $GITHUB_TOKEN")
if JSON="$(curl -fsS --max-time 15 "${AUTH[@]}" -H "Accept: application/vnd.github+json" "https://api.github.com/repos/$REPO/releases/latest")"; then
  TAG="$(jq -r '.tag_name // empty' <<<"$JSON")"
  DATE="$(jq -r '.published_at // .created_at // empty' <<<"$JSON")"
  if [[ "$TAG" =~ ^v?[0-9]+(\.[0-9]+){1,3}([-+.][0-9A-Za-z.-]+)?$ && "$DATE" =~ ^[0-9T:Z-]+$ ]]; then
    sed -i -E "s#(<b data-release-tag>)[^<]*(</b>)#\1$TAG\2#; s#(data-release-repo=\"$REPO\" data-release-date=\")[^\"]*\"#\1$DATE\"#" index.html
    echo "Sürüm rozeti: $TAG ($DATE)"
  else
    echo "Geçersiz release yanıtı, rozet değiştirilmedi." >&2
  fi
else
  echo "GitHub API'ye ulaşılamadı, rozet değiştirilmedi." >&2
fi
