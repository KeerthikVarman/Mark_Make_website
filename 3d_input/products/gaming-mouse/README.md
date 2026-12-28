# Gaming Mouse Input (`./3d_input/products/gaming-mouse/`)

Output model: `../../public/models/gaming-mouse.glb` (target `< 3 MB`)
Output poster: `../../public/images/product-gaming-mouse.webp`

## Capture Tips
- Use matte lighting to prevent harsh specular reflections on curved mouse plastic.
- Capture 16–24 close, sharp photos circling 360° plus one top-down shot covering the scroll wheel and DPI switch.

## Run
```powershell
python scripts/extract_frames.py --target gaming-mouse --fps 1.5 --max-frames 24
python scripts/build_3d_assets.py --target gaming-mouse
```
