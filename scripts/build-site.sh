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
printf 'Pages files assembled in %s\n' "$site_dir"
