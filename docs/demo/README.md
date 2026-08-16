# Demo assets

- `create-rn-foundation-demo.mp4` — LinkedIn / release video (~37s, 1920×1080)
- `create-rn-foundation-demo.gif` — README preview
- `build_demo.py` — rebuild from Simulator/emulator screenshots

Rebuild:

```bash
cd docs/demo
python3 -m venv .venv
.venv/bin/pip install pillow
# capture frames into frames/ (see script expectations), then:
.venv/bin/python build_demo.py
```
