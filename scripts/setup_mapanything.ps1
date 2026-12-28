# One-time setup for MapAnything 3D Reconstruction Pipeline (Apache 2.0)
$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$ToolsDir = Join-Path $Root "tools"
$RepoDir = Join-Path $ToolsDir "map-anything"

if (-not (Test-Path $ToolsDir)) {
    New-Item -ItemType Directory -Force -Path $ToolsDir | Out-Null
}

if (-not (Test-Path $RepoDir)) {
    Write-Host "Cloning facebookresearch/map-anything into $RepoDir ..." -ForegroundColor Green
    git clone https://github.com/facebookresearch/map-anything.git $RepoDir
} else {
    Write-Host "Repository already present at $RepoDir" -ForegroundColor Yellow
}

Write-Host "Installing MapAnything in editable mode + 3D web-export tools..." -ForegroundColor Green
python -m pip install --upgrade pip
python -m pip install -e $RepoDir
python -m pip install open3d trimesh pygltflib opencv-python pillow huggingface_hub

$env:PYTORCH_CUDA_ALLOC_CONF = "expandable_segments:True"
Write-Host "`nSetup complete! Next steps:" -ForegroundColor Green
Write-Host "  1. python scripts/extract_frames.py --target all --fps 1.5"
Write-Host "  2. `$env:PYTORCH_CUDA_ALLOC_CONF='expandable_segments:True'"
Write-Host "  3. python scripts/build_3d_assets.py --target all"
