#!/usr/bin/env python3
"""Render the 4 screenshots from the real game in headless Chromium."""
import functools, http.server, pathlib, subprocess, sys, threading
ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = [
    ("1-the-pale-lane.jpg", "1"),
    ("2-pale-shade-recovery.jpg", "2"),
    ("3-glasshouse-almanac.jpg", "3"),
    ("4-unseen-grade-s.jpg", "4"),
]
def chromium():
    hits = sorted(pathlib.Path.home().glob(
        ".cache/ms-playwright/chromium_headless_shell-*/chrome-linux/headless_shell"))
    hits += sorted(pathlib.Path.home().glob(
        ".cache/ms-playwright/chromium-*/chrome-linux/chrome"))
    if not hits:
        sys.exit("no playwright chromium found")
    return str(hits[-1])
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
port = server.server_address[1]
for name, shot in SHOTS:
    url = f"http://127.0.0.1:{port}/game/index.html?shot={shot}"
    subprocess.run([chromium(), "--headless", "--disable-gpu", "--no-sandbox",
                    "--window-size=1024,640", "--hide-scrollbars",
                    f"--screenshot={ROOT / 'screenshots' / name}", url],
                   check=True, capture_output=True)
    # Headless viewport is shorter than the window; trim the page
    # background and normalise to the 1024x640 judge frame.
    from PIL import Image
    path = ROOT / "screenshots" / name
    im = Image.open(path).convert("RGB")
    bg = Image.new("RGB", im.size, (16, 35, 28))
    from PIL import ImageChops
    bbox = ImageChops.difference(im, bg).convert('L').point(lambda v: 255 if v > 12 else 0).getbbox()
    if bbox:
        im = im.crop(bbox)
    if im.size != (1024, 640):
        im = im.resize((1024, 640), Image.LANCZOS)
    im.save(path, quality=88)
    print(name, path.stat().st_size)
