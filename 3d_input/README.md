# 3D Input Staging Folder — Mark Make Computers

Drop raw walkthrough videos (`.mp4`, `.mov`, `.mkv`, `.webm`) and high-resolution photographs (`.jpg`, `.jpeg`, `.png`, `.webp`) into the matching subfolders below before running the **MapAnything 3D Reconstruction Pipeline**.

## Folder Structure
- `./3d_input/store/` — Full Dharmapuri showroom walkthrough video & interior/exterior photos (target: `public/models/mark-make-store.glb`, `< 15 MB`). *Pre-populated with your current showroom photos from `d:\Mark_make\photos\`!*
- `./3d_input/products/gaming-laptop/` — 360° orbit photos/video of a featured gaming laptop (target: `public/models/gaming-laptop.glb`, `< 5 MB`).
- `./3d_input/products/mechanical-keyboard/` — 360° orbit photos/video of a mechanical gaming keyboard (target: `public/models/mechanical-keyboard.glb`, `< 4 MB`).
- `./3d_input/products/gaming-mouse/` — 360° orbit photos/video of a gaming mouse (target: `public/models/gaming-mouse.glb`, `< 3 MB`).
- `./3d_input/products/cctv-camera/` — 360° orbit photos/video of a CP PLUS / Hikvision / Dahua CCTV dome & bullet camera kit (target: `public/models/cctv-camera.glb`, `< 4 MB`).

## Quick Commands
```powershell
# 1. One-time install (clone facebookresearch/map-anything into ./tools/map-anything)
.\scripts\setup_mapanything.ps1

# 2. Extract sharp frames & merge hi-res photos
python scripts/extract_frames.py --target all --fps 1.5

# 3. Reconstruct & compress 3D assets (uses Apache 2.0 facebook/map-anything-apache)
$env:PYTORCH_CUDA_ALLOC_CONF="expandable_segments:True"
python scripts/build_3d_assets.py --target all
```

See `.agents/skills/mapanything-3d-pipeline/SKILL.md` for full flags including `--export-colmap` for Gaussian Splatting (`.splat`).
