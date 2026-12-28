# Gaming Laptop Input (`./3d_input/products/gaming-laptop/`)

Output model: `../../public/models/gaming-laptop.glb` (target `< 5 MB`)
Output poster: `../../public/images/product-gaming-laptop.webp`

## Capture Tips
- Open the laptop at ~110° on a clean, matte, non-reflective turntable or neutral table.
- Capture a slow 360° orbit (eye-level + 30° elevated pass, 16–30 sharp photos or 20–30s video).
- Disable screen glare and keep RGB backlight subtle so textures stay crisp.

## Run
```powershell
python scripts/extract_frames.py --target gaming-laptop --fps 1.5 --max-frames 28
python scripts/build_3d_assets.py --target gaming-laptop
```
