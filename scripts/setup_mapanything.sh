#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TOOLS_DIR="$ROOT/tools"
REPO_DIR="$TOOLS_DIR/map-anything"

mkdir -p "$TOOLS_DIR"
if [ ! -d "$REPO_DIR" ]; then
  echo "Cloning facebookresearch/map-anything into $REPO_DIR ..."
  git clone https://github.com/facebookresearch/map-anything.git "$REPO_DIR"
else
  echo "Repository already present at $REPO_DIR"
fi

python3 -m pip install --upgrade pip
python3 -m pip install -e "$REPO_DIR"
python3 -m pip install open3d trimesh pygltflib opencv-python pillow huggingface_hub

export PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True
echo "Setup complete! Next steps:"
echo "  1. python3 scripts/extract_frames.py --target all --fps 1.5"
echo "  2. PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True python3 scripts/build_3d_assets.py --target all"
