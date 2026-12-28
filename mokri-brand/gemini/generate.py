"""Generate the MOKRI mockups with Gemini, using the real logo files as references.

Needs a Gemini API key on a project with billing enabled (image models have a free-tier limit of 0).
Usage:  GEMINI_API_KEY=... python3 generate.py            # all scenes
        GEMINI_API_KEY=... python3 generate.py a3 c5      # only scenes starting with a3 / c5
Output goes to ./out. Check every image: the lettering must match the reference exactly.
"""
import base64, concurrent.futures as cf, json, os, pathlib, sys, urllib.error, urllib.request

HERE = pathlib.Path(__file__).resolve().parent
MODEL = os.environ.get("GEMINI_IMAGE_MODEL", "gemini-3-pro-image")
KEY = os.environ.get("GEMINI_API_KEY", "")
RULES = (" The supplied image is the brand logo. Reproduce it exactly: same letter shapes, spacing and proportions, "
         "spelled MOKRI. Do not redraw it, add letters, or add any other text or brand. Let it follow the surface "
         "naturally, as real print, embroidery or foil would. Photorealistic product photography.")

def run(item):
    name, s = item
    ref = base64.b64encode((HERE.parent / "logos" / s["logo"]).read_bytes()).decode()
    body = {"contents": [{"parts": [{"inlineData": {"mimeType": "image/png", "data": ref}}, {"text": s["prompt"] + RULES}]}],
            "generationConfig": {"responseModalities": ["TEXT", "IMAGE"], "imageConfig": {"aspectRatio": s["ratio"], "imageSize": "2K"}}}
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
                                 json.dumps(body).encode(), {"Content-Type": "application/json", "x-goog-api-key": KEY})
    try:
        data = json.load(urllib.request.urlopen(req, timeout=240))
    except urllib.error.HTTPError as e:
        return name, f"failed: HTTP {e.code} {json.loads(e.read())['error']['message'][:160]}"
    for c in data.get("candidates", []):
        for p in c.get("content", {}).get("parts", []):
            if "inlineData" in p and not p.get("thought"):
                (HERE / "out").mkdir(exist_ok=True)
                (HERE / "out" / f"{name}.png").write_bytes(base64.b64decode(p["inlineData"]["data"]))
                return name, "ok"
    return name, "failed: no image returned"

scenes = json.loads((HERE / "prompts.json").read_text())
picked = {k: v for k, v in scenes.items() if len(sys.argv) < 2 or k.startswith(tuple(sys.argv[1:]))}
with cf.ThreadPoolExecutor(4) as ex:
    for name, status in ex.map(run, picked.items()):
        print(name, status)
