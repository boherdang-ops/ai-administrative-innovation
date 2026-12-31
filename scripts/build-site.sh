#!/usr/bin/env bash
# Assemble Pages files without changing the source tree or building practice-src.
# .pagesignore uses GNU tar --exclude rules (not gitignore/rsync syntax).
set -euo pipefail

repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)"
site_dir="$repo_root/_site"
cd -- "$repo_root"

if ! tar --version | grep -q 'GNU tar'; then
  echo 'GNU tar is required (available on the GitHub Actions Ubuntu runner).' >&2
  exit 1
fi
if [[ ! -f .pagesignore ]]; then
  echo 'Missing .pagesignore; refusing to publish an unfiltered tree.' >&2
  exit 1
fi
# Only remove this fixed generated directory. Never follow an output symlink.
if [[ "$repo_root" == / || -L "$site_dir" || ( -e "$site_dir" && ! -d "$site_dir" ) ]]; then
  echo 'Unsafe _site output path; nothing was removed.' >&2
  exit 1
fi

# Always exclude the output and Git metadata, even if the list is later edited.
excludes=(--exclude=./_site --exclude=.git --exclude=.github --exclude=./.pagesignore)
while IFS= read -r pattern || [[ -n "$pattern" ]]; do
  pattern="${pattern%$'\r'}"
  [[ "$pattern" =~ ^[[:space:]]*$ || "$pattern" =~ ^[[:space:]]*# ]] && continue
  excludes+=("--exclude=$pattern")
done < .pagesignore

rm -rf -- "$site_dir"
mkdir -- "$site_dir"
tar --create --file=- "${excludes[@]}" . |
  tar --extract --file=- --directory="$site_dir"
# 방문 집계 코드를 공개 페이지에 넣습니다. (관리자 하위 폴더는 제외)
# 원본 HTML은 바꾸지 않으므로 실무지원처럼 빌드 결과를 덮어쓰는 사이트도 빠지지 않습니다.
for section in courses diagnosis learning practice; do
  for page in "$site_dir/$section"/*.html; do
    if grep -q '</body>' "$page"; then
      sed -i 's#</body>#<script defer src="../js/visit-count.js?v=1"></script></body>#' "$page"
    else
      echo "Warning: no </body>, visit counter skipped: $page" >&2
    fi
  done
done
# Shared navigation also survives future prebuilt service updates.
for section in courses consulting diagnosis learning practice; do
  for page in "$site_dir/$section"/*.html; do
    [[ "$(basename "$page")" == admin.html ]] && continue
    if ! grep -q 'js/site-menu/menu.js' "$page" && grep -q '</body>' "$page"; then
      sed -i 's#</body>#<script type="module" src="../js/site-menu/menu.js?v=compact-services-1"></script></body>#' "$page"
    fi
  done
done
printf 'Pages files assembled in %s\n' "$site_dir"
