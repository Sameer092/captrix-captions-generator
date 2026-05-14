#!/usr/bin/env bash
#
# setup-fonts.sh — copy bundled @expo-google-fonts TTFs from the mobile
# app's node_modules into backend/fonts/ so libass can use the SAME face
# the user picked in the app.
#
# Newer versions of @expo-google-fonts store TTFs in nested directories,
# so we just find every *.ttf under each package and copy them all over,
# preserving the file's stem name (which libass matches against the
# font's `name` table inside the file).
#
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MOBILE_NM="$(cd "$ROOT/../mobile/node_modules" 2>/dev/null && pwd)" || {
  echo "❌ mobile/node_modules not found. Run 'npm install' in mobile/ first."
  exit 1
}

OUT_DIR="$ROOT/fonts"
mkdir -p "$OUT_DIR"

PACKAGES=(
  "@expo-google-fonts/inter"
  "@expo-google-fonts/poppins"
  "@expo-google-fonts/bebas-neue"
  "@expo-google-fonts/permanent-marker"
  "@expo-google-fonts/pacifico"
)

total=0
for pkg in "${PACKAGES[@]}"; do
  pkg_path="$MOBILE_NM/$pkg"
  if [ ! -d "$pkg_path" ]; then
    echo "⚠️  not installed: $pkg"
    continue
  fi
  count=0
  while IFS= read -r ttf; do
    cp "$ttf" "$OUT_DIR/"
    count=$((count + 1))
    total=$((total + 1))
  done < <(find "$pkg_path" -type f -name '*.ttf')
  if [ "$count" -gt 0 ]; then
    echo "✓ $pkg → $count font(s)"
  else
    echo "⚠️  no .ttf files inside $pkg"
  fi
done

echo ""
echo "Copied $total font file(s) to: $OUT_DIR"
ls "$OUT_DIR" | head
echo ""
echo "ffmpeg will pick them up automatically on the next export."
