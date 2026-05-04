#!/usr/bin/env bash
#
# setup-whisper.sh — clone & build whisper.cpp with Apple Metal acceleration,
# then download a base model. Re-running is safe; it skips work that's done.
#
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v cmake >/dev/null 2>&1; then
  echo "❌ cmake not found. Install with: brew install cmake"
  exit 1
fi

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "⚠️  ffmpeg not found on PATH. Install with: brew install ffmpeg"
fi

if [ ! -d "whisper.cpp" ]; then
  echo "📥 Cloning whisper.cpp…"
  git clone https://github.com/ggerganov/whisper.cpp.git
else
  echo "✓ whisper.cpp already cloned"
fi

cd whisper.cpp
git pull --ff-only || true

# Detect architecture for friendly logging only — Metal is enabled regardless
# on macOS.
ARCH="$(uname -m)"
echo "🛠  Building whisper.cpp on macOS ${ARCH} with Metal acceleration…"

# Modern whisper.cpp builds via cmake; Metal is on by default on macOS.
cmake -B build -DGGML_METAL=ON >/dev/null
cmake --build build -j --config Release

BIN_PATH=""
for candidate in build/bin/whisper-cli build/bin/main bin/main main; do
  if [ -x "$candidate" ]; then
    BIN_PATH="$(pwd)/$candidate"
    break
  fi
done

if [ -z "$BIN_PATH" ]; then
  echo "❌ Could not locate the whisper binary after build."
  exit 1
fi
echo "✓ Built whisper binary: $BIN_PATH"

# Default model: base.en is small (~150MB) and runs fast on M1.
# Override with: SETUP_MODEL=medium ./scripts/setup-whisper.sh
MODEL="${SETUP_MODEL:-base.en}"
if [ ! -f "models/ggml-${MODEL}.bin" ]; then
  echo "📥 Downloading model: ${MODEL}…"
  bash ./models/download-ggml-model.sh "${MODEL}"
else
  echo "✓ Model already present: ggml-${MODEL}.bin"
fi

cat <<EOF

✅ whisper.cpp ready.

Update backend/.env to point at:
  WHISPER_BIN=${BIN_PATH#$ROOT/}
  WHISPER_MODEL=whisper.cpp/models/ggml-${MODEL}.bin

Then start the server:
  cd $(basename "$ROOT") && npm run dev
EOF
