#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
if ! xcrun --find swiftc >/dev/null 2>&1; then
  echo "Install Apple Command Line Tools with xcode-select --install, then try again."
  exit 1
fi
dir="${ILM_DEST:-$HOME/Applications}"
target="$dir/Ilm madari.app"
mkdir -p "$dir"
stage=$(mktemp -d "$dir/.ilm-build.XXXXXXXX")
trap 'if [[ -d "$stage" && "$stage" == "$dir"/.ilm-build.* ]]; then /bin/rm -r "$stage"; fi' EXIT
app="$stage/Ilm madari.app"
res="$app/Contents/Resources"
mkdir -p "$app/Contents/MacOS" "$res/Library"
echo "Ilm madari • Building for $(uname -m)"
if [[ -f mac/checksums.sha256 ]]; then shasum -a 256 --check --quiet mac/checksums.sha256;fi
xcrun swiftc -O -target "$(uname -m)-apple-macosx13.0" mac/main.swift -o "$app/Contents/MacOS/IlmMadari"
cp mac/Info.plist "$app/Contents/"
cp mac/Ilm.icns "$res/"
export COPYFILE_DISABLE=1
for item in index.html Tarmoq.html app.js sky.js tools.js install.js art.js extras.js network.js explore.js travel.js explore.css library.js style.css manifest.webmanifest belgi.svg mushaf.svg data fonts space icons lessons MANBALAR.md; do
 /usr/bin/ditto --norsrc --noextattr "$item" "$res/Library/$item"
done
/usr/bin/codesign --force --sign - --timestamp=none "$app"
/usr/bin/codesign --verify --strict "$app"
"$app/Contents/MacOS/IlmMadari" --self-test
if [[ -e "$target" || -L "$target" ]]; then
 [[ ! -L "$target" && "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$target/Contents/Info.plist")" == 'io.github.nbeast19.IlmMadari' ]] || { echo "Existing app has a different identifier.";exit 1; }
 backup="$HOME/Library/Application Support/Ilm madari/Backups/$(date +%Y%m%d-%H%M%S)"
 mkdir -p "$backup"
 mv "$target" "$backup/"
fi
if ! mv "$app" "$target"; then
 if [[ -n "${backup:-}" ]];then mv "$backup/Ilm madari.app" "$target";fi
 exit 1
fi
echo "Installed • $target"
if [[ "${ILM_OPEN:-yes}" == yes ]];then open "$target";fi
