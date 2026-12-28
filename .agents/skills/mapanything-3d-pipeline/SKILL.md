---
name: mapanything-3d-pipeline
description: Convert shop walkthrough videos and product photos into lightweight, web-ready metric 3D assets (.glb / COLMAP) and WebP poster images using Meta's Apache 2.0 MapAnything model (`facebook/map-anything-apache`). Use when reconstructing Mark Make Computers' Dharmapuri showroom or hardware products for `<model-viewer>`.
---

# MapAnything 3D Reconstruction Pipeline

Reusable workflow for converting videos and high-resolution photographs inside `./3d_input/` into mobile-optimized 3D assets inside `./public/models/` and fallback poster images inside `./public/images/`.

## Licensing & Model Selection
- **Repository:** `https://github.com/facebookresearch/map-anything` (cloned to `./tools/map-anything`)
- **Model Weights:** `facebook/map-anything-apache` (**Apache 2.0** — commercial-friendly; never substitute the CC-BY-NC research checkpoint).
- **Hardware:** NVIDIA CUDA GPU recommended (`>= 12 GB VRAM` for 20–40 store views, `>= 8 GB VRAM` for 10–20 product views). Always set:
  ```bash
  export PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True
  ```

## Directory Layout
```text
3d_input/
  store/                         # Showroom walkthrough video (.mp4/.mov) & shop photos
  products/
    gaming-laptop/               # 360° orbit video/photos of gaming laptop
    mechanical-keyboard/         # 360° orbit video/photos of mechanical keyboard
    gaming-mouse/                # 360° orbit video/photos of gaming mouse
    cctv-camera/                 # Dome/bullet CCTV camera kit video/photos
public/
  models/                        # Final web-optimized .glb assets
  images/                        # Auto-generated WebP poster fallbacks
tools/
  map-anything/                  # Cloned upstream repo (editable install)
```

## Size & Performance Budgets
| Asset | Target Output | Max File Size |
| --- | --- | --- |
| Store 3D Tour | `public/models/mark-make-store.glb` | `< 15 MB` |
| Gaming Laptop | `public/models/gaming-laptop.glb` | `< 5 MB` |
| Mechanical Keyboard | `public/models/mechanical-keyboard.glb` | `< 4 MB` |
| Gaming Mouse | `public/models/gaming-mouse.glb` | `< 3 MB` |
| CCTV Security Kit | `public/models/cctv-camera.glb` | `< 4 MB` |

## Step-by-Step Execution

### 1. One-Time Setup (Windows PowerShell or Bash)
```powershell
.\scripts\setup_mapanything.ps1
```
```bash
bash scripts/setup_mapanything.sh
```
This clones `https://github.com/facebookresearch/map-anything` into `./tools/map-anything` (if not present) and installs dependencies with `pip install -e "."` plus `open3d`, `trimesh`, `pygltflib`, `opencv-python`, `pillow`, and `huggingface_hub`.

### 2. Capture & Drop Media
- **Store walkthrough:** Shoot in even daylight/LED lighting, walk slowly down the center aisle and across the counter, laptops, printers, and CCTV wall. Avoid fast whip-pans. Drop `.mp4`/`.mov` and `.jpg`/`.png` files into `./3d_input/store/`.
- **Products:** Place each item on a matte neutral surface with soft even lighting. Walk a steady 360° orbit (eye-level + slightly elevated angle, 15–30 sharp views). Drop into `./3d_input/products/<slug>/`.

### 3. Extract Sharp Keyframes & Merge Hi-Res Photos
```bash
# Process all targets (store + 4 products)
python scripts/extract_frames.py --target all --fps 1.5 --min-laplacian 90 --max-frames 36

# Or process one target
python scripts/extract_frames.py --target store --fps 1.5 --min-laplacian 80 --max-frames 48
```
What it does:
- Extracts 1–2 fps frames from every video in the input folder.
- Filters out motion-blurred frames using Laplacian variance (`cv2.Laplacian(...).var()`).
- Deduplicates nearly identical frames using downsampled perceptual MSE.
- Copies sharp keyframes and uploaded hi-res photos into `./3d_input/<target>/processed/` (resized safely to max 1280px long edge with preserved EXIF orientation) and writes `manifest.json`.

### 4. Reconstruct Metric 3D Geometry & Compress for Web
```bash
# Set allocator flag (PowerShell)
$env:PYTORCH_CUDA_ALLOC_CONF="expandable_segments:True"

# Run full build for all targets
python scripts/build_3d_assets.py --target all

# Optional: export COLMAP sparse/dense workspace for 3D Gaussian Splatting (.splat)
python scripts/build_3d_assets.py --target store --export-colmap

# Optional: force CPU (slow; recommended only for tiny smoke tests)
python scripts/build_3d_assets.py --target gaming-mouse --device cpu --max-views 8
```
Pipeline internals (`scripts/build_3d_assets.py`):
1. Loads `MapAnything.from_pretrained("facebook/map-anything-apache").to(device)`.
2. Preprocesses `./3d_input/<target>/processed/` via `mapanything.utils.image.load_images(...)`.
3. Runs `model.infer(views, memory_efficient_inference=True, use_amp=True, amp_dtype="bf16")` (auto-falls back to `fp16` on older GPUs or `fp32` on CPU).
4. Fuses masked `pts3d` + `img_no_norm` RGB colors using `mask` and `conf` percentile filtering.
5. Voxel-downsamples points and reconstructs a clean mesh via Open3D Poisson / Ball-Pivoting (or exports clean vertex-colored point cloud mesh fallback if sparse) and decimates to fit the exact web budget (store `< 15 MB`, products `< 3–5 MB`).
6. Optionally applies Draco/quantized compression via `gltf-transform` if installed in `PATH`.
7. Auto-generates a clean WebP poster image (`public/images/<poster-name>.webp`) by rendering a framed preview of the reconstructed geometry (or picking the sharpest front-facing input frame if Open3D offscreen rendering is headless-unavailable).

### 5. Post-Build Verification Checklist
- Confirm every `.glb` file in `./public/models/` is under its MB target.
- Verify corresponding poster `.webp` files exist in `./public/images/`.
- Rebuild website (`npm run build`) so pre-rendered HTML and JSON-LD `3DModel` URLs reflect the latest assets.
- Test orbit, pinch-to-zoom, and hotspot alignment on mobile before deploying.
