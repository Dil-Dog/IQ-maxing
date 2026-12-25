"""Builds IQ Maxing from the files in src/ into the finished pages.

    python3 build.py              build both copies
    python3 build.py --check      build, then confirm nothing changed (handy after moving code around)

What it makes:
  dist/iq-maxing.html   the page published as the Claude artifact
  index.html, sw.js     the Home Screen app served by GitHub Pages (with chess.js, fonts/, sf/, icons)

How it works (no magic):
  1. Read src/app.html, the skeleton of the page.
  2. Replace every line "@include some/file.js" with that file, minus its ABOUT THIS FILE note.
     A file can list its own parts the same way (the chess engine, Chess Coach and the online code do).
  3. Replace {{base64 ...}}, {{svg-url ...}}, {{svg-url-plain ...}} and {{json-string ...}} with the
     picture or font from src/assets/, written the way a web page can carry it inline.
  4. Write out the :is(...) lists in the style rules, so browsers find the right rules faster (fast_css.py).
  5. For the Home Screen copy, swap the online fonts and chess.js for the local copies and add src/home-app/.
"""
import base64, hashlib, json, os, re, sys, urllib.parse

import fast_css

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")


def read(path, mode="r"):
    with open(os.path.join(SRC, path), mode, **({} if "b" in mode else {"encoding": "utf8"})) as f:
        return f.read()


def strip_about(path, text):
    """Each source file starts with a short ABOUT THIS FILE note for people. It is left out of the page."""
    if path.endswith(".html"):
        start, end = "<!-- ABOUT THIS FILE\n", "\n-->\n"
    else:
        start, end = "/* ABOUT THIS FILE\n", "\n*/\n"
    if not text.startswith(start):
        sys.exit(f"{path}: must start with an ABOUT THIS FILE note")
    return text[text.index(end) + len(end):]


def asset(match):
    kind, path = match.group(1), match.group(2)
    if kind == "base64":
        return base64.b64encode(read(path, "rb")).decode()
    if kind == "svg-url":
        return urllib.parse.quote(read(path))
    if kind == "svg-url-plain":  # one older picture was written keeping : and = as they are
        return urllib.parse.quote(read(path), safe="/:=")
    if kind == "json-string":
        return json.dumps(read(path))
    sys.exit(f"unknown asset kind {kind}")


def include(match):
    path = match.group(1)
    text = strip_about(path, read(path))
    # a file may itself be made of parts: its own @include lines are filled in the same way
    text = re.sub(r"^@include (\S+)\n", include, text, flags=re.M)
    return re.sub(r"\{\{([a-z0-9-]+) ([^ }]+)\}\}", asset, text)


def build_page():
    page = re.sub(r"^@include (\S+)\n", include, strip_about("app.html", read("app.html")), flags=re.M)
    if re.search(r"^@include ", page, flags=re.M) or "{{" in page:
        sys.exit("an @include or {{asset}} was left unreplaced")
    return fast_css.fast_page(page)


def home_copy(page):
    """The Home Screen app: same page, but works offline with local fonts and chess.js."""
    swaps = [
        ('src="https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js"', 'src="chess.js"'),
        ('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap">',
         '<link rel="stylesheet" href="fonts/fonts.css">'),
        ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin>', ""),
        ('<meta name="claude:viewport-fit-sides" content="cover">', ""),
        ("<head>", "<head>" + strip_about("home-app/head.html", read("home-app/head.html"))),
        ("<body>\n<title>IQ Maxing</title>", "<body>"),
    ]
    for old, new in swaps:
        if page.count(old) != 1:
            sys.exit(f"home copy: expected exactly one {old[:60]!r}")
        page = page.replace(old, new)
    tail = ("<style>\n" + strip_about("home-app/update-bar.css", read("home-app/update-bar.css")) + "</style>\n<script>\n"
            + strip_about("home-app/home-app.js", read("home-app/home-app.js")) + "</script>\n")
    i = page.rindex("</body>")
    return page[:i] + tail + page[i:]


# files the offline worker saves on the phone (besides the page itself)
HOME_FILES = ["chess.js", "fonts/Archivo-400.woff2", "fonts/IBMPlexMono-400.woff2", "fonts/IBMPlexMono-500.woff2",
              "fonts/IBMPlexMono-600.woff2", "fonts/IBMPlexMono-700.woff2", "fonts/fonts.css", "icon-180.png",
              "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest", "sf/stockfish.wasm", "sf/stockfish.wasm.js"]


def service_worker():
    blobs = [open(os.path.join(ROOT, f), "rb").read() for f in HOME_FILES]
    worker = (read("home-app/sw.js") + read("home-app/sw-push.js")).encode()
    ver = hashlib.sha1(b"".join(blobs) + worker).hexdigest()[:10]  # changes whenever any file, or the worker itself, changes
    fp = lambda b: hashlib.sha1(b).hexdigest()[:12]  # each file's fingerprint: the worker checks what it downloads
    # the page is saved once, as "./" (the worker answers index.html with it too)
    core = [["./" if f == "index.html" else f, len(b), fp(b)] for f, b in zip(HOME_FILES, blobs)]
    voice = re.search(r'VOICE_INDEX = "voice/([^"]+)"', read("components/voice/voice-files.js")).group(1)
    hm = re.search(r'HM1_FILE = "hm/([^"]+)"', read("pages/games/chess-coach/human-net/hm-files.js")).group(1)
    sw = strip_about("home-app/sw.js", read("home-app/sw.js")).replace("%VERSION%", ver).replace("%CORE%", json.dumps(core))
    sw = sw.replace("%VOICE%", voice).replace("%HM%", hm)
    return sw + strip_about("home-app/sw-push.js", read("home-app/sw-push.js"))  # evening reminder


def write(path, text):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    old = open(full, encoding="utf8").read() if os.path.exists(full) else None
    with open(full, "w", encoding="utf8") as f:
        f.write(text)
    return old != text


def check_rules():
    """Dylan's rules, checked on every build: no file over 300 lines, every file says what it does, nothing left unused."""
    used = {"app.html"}
    problems = []
    for folder, _, names in os.walk(SRC):
        for name in names:
            if name.endswith((".html", ".js", ".css")):
                rel = os.path.relpath(os.path.join(folder, name), SRC).replace(os.sep, "/")
                used |= set(re.findall(r"^@include (\S+)$", read(rel), flags=re.M))
    for folder, _, names in os.walk(SRC):
        for name in names:
            path = os.path.relpath(os.path.join(folder, name), SRC).replace(os.sep, "/")
            if path.startswith("assets/"):
                continue
            text = read(path)
            lines = text.count("\n") + (0 if text.endswith("\n") else 1)
            if lines > 300:
                problems.append(f"{path} has {lines} lines (the limit is 300): split it into smaller files")
            if "ABOUT THIS FILE" not in text[:40]:
                problems.append(f"{path} has no ABOUT THIS FILE note at the top")
            if not path.startswith("home-app/") and path not in used:
                problems.append(f"{path} is not used: add an @include line for it in src/app.html, or delete it")
    # a color or size name registered with @property belongs to the whole page: no other screen may use the same name for something else
    texts = {p: re.sub(r"/\*.*?\*/", "", read(p), flags=re.S) for p in used if p.endswith((".css", ".js"))}
    for path, text in texts.items():
        for name in re.findall(r"@property (--[\w-]+)", text):
            others = [p for p, t in texts.items() if p != path and re.search(rf"@property {name}\b(?!-)", t)]
            setters = [p for p, t in texts.items() if os.path.dirname(p) != os.path.dirname(path) and re.search(rf"{name}\s*:", t)]
            if others or setters:
                problems.append(f"{name} from {path} is also set in {', '.join(others + setters)}: give one of them another name")
    if problems:
        sys.exit("\n".join(problems))


def main():
    check_rules()
    page = build_page()
    changed = [p for p, t in [("dist/iq-maxing.html", page), ("index.html", home_copy(page))] if write(p, t)]
    if write("sw.js", service_worker()):
        changed.append("sw.js")
    ver = re.search(r"window\.IQM_VERSION = (\d+);", page).group(1)
    print(f"Built version {ver}: dist/iq-maxing.html ({len(page):,} characters) and the Home Screen app.")
    print("Changed:", ", ".join(changed) if changed else "nothing")
    if "--check" in sys.argv and changed:
        sys.exit("--check: the build changed these files")


if __name__ == "__main__":
    main()
