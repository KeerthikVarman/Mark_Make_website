# Mechanical Keyboard Input (`./3d_input/products/mechanical-keyboard/`)

Output model: `../../public/models/mechanical-keyboard.glb` (target `< 4 MB`)
Output poster: `../../public/images/product-mechanical-keyboard.webp`

## Capture Tips
- Place keyboard flat on a neutral matte desk with even diffused light.
- Shoot 16–24 overlapping views circling 360° at ~25–45° elevation so keycap legends and side bevels reconstruct cleanly.

## Run
```powershell
python scripts/extract_frames.py --target mechanical-keyboard --fps 1.5 --max-frames 24
python scripts/build_3d_assets.py --target mechanical-keyboard
```
