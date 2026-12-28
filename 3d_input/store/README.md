# Store Walkthrough Input (`./3d_input/store/`)

Output model: `../../public/models/mark-make-store.glb` (target `< 15 MB`)
Output poster: `../../public/images/store-3d-poster.webp`

## Capture Tips
- Walk slowly from the entrance down the center counter toward the **Mark Make** wall, panning smoothly left (Epson/Canon printers) and right (Lenovo/Dell/ASUS laptops, components, CCTV wall).
- Aim for **24–48 sharp overlapping views** or a **45–90 second** 1080p/4K video at steady exposure (avoid sudden bright window glare).
- Existing showroom photos from `d:\Mark_make\photos\` have already been copied here. Add a walkthrough `.mp4` for even denser metric geometry.

## Run
```powershell
python scripts/extract_frames.py --target store --fps 1.5 --max-frames 48
$env:PYTORCH_CUDA_ALLOC_CONF="expandable_segments:True"
python scripts/build_3d_assets.py --target store
```
