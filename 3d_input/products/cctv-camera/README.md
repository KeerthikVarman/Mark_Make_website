# CCTV Camera Kit Input (`./3d_input/products/cctv-camera/`)

Output model: `../../public/models/cctv-camera.glb` (target `< 4 MB`)
Output poster: `../../public/images/product-cctv-kit.webp`

## Capture Tips
- Stage one CP PLUS / Hikvision / Dahua dome or bullet camera (or pair) upright on a neutral matte white surface.
- Capture 16–24 sharp photos circling 360° plus an elevated angle showing the IR lens ring and mounting bracket.

## Run
```powershell
python scripts/extract_frames.py --target cctv-camera --fps 1.5 --max-frames 24
python scripts/build_3d_assets.py --target cctv-camera
```
