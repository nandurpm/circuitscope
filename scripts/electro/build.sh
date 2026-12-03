#!/usr/bin/env bash
# Usage: bash scripts/electro/build.sh /path/to/electro /path/to/kotlin-compiler-package
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
source_repo=$(cd "$1" && pwd)
kotlin=$(cd "$2" && pwd)
expected=bc4b161dad7aeeacef7ed95c31f8cdccb1a21a2f
[[ $(git -C "$source_repo" rev-parse HEAD) == "$expected" ]] || { echo "Check out ELECTRO $expected first"; exit 1; }
git -C "$source_repo" diff --quiet HEAD -- app/src/main || { echo "ELECTRO source has local changes"; exit 1; }
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cd "$work"; mkdir -p engine site/electro stage js
python3 "$here/adapt.py" "$source_repo"
python3 "$here/study.py" "$source_repo"
cp "$here/Bridge.kt" engine/
"$kotlin/bin/kotlinc-js" -Xir-produce-klib-file -ir-output-dir stage -ir-output-name electro-engine -libraries "$kotlin/lib/kotlin-stdlib-js.klib" engine/*.kt
"$kotlin/bin/kotlinc-js" -Xir-produce-js -Xir-dce -Xinclude=stage/electro-engine.klib -ir-output-dir js -ir-output-name engine -module-kind es -libraries "$kotlin/lib/kotlin-stdlib-js.klib"
npm exec --yes --package=esbuild@0.27.0 -- esbuild js/engine.mjs --minify --target=es2022 --outfile=site/electro/engine.mjs
cp site/electro/{engine.mjs,lessons.json} "$root/public/electro/"
cp "$source_repo/app/src/main/assets/registry.json" "$root/public/electro/"

mkdir -p "$root/public/electro/reference-data"
for asset in pages.json modules.json components.json component_guides.json; do
  git -C "$source_repo" show "$expected:app/src/main/assets/$asset" > "$root/public/electro/reference-data/$asset"
done
git -C "$source_repo" show "$expected:LICENSE" > "$root/public/electro/reference-data/LICENSE.txt"
