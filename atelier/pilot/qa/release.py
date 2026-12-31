"""Build the runtime-only pilot archive for the shared host. No data or credentials."""

from pathlib import Path
import io, sys, os, re, hashlib, subprocess, tarfile, tempfile

base = Path(__file__).resolve().parents[1]
os.chdir(base)
assert (
    len(sys.argv) == 2 and Path(sys.argv[1]).is_absolute()
), "Pass an absolute output directory"
out = Path(sys.argv[1]).resolve()
assert out != base and base not in out.parents
out.mkdir(mode=0o700, parents=True, exist_ok=True)
os.umask(0o077)
sha = subprocess.check_output(
    ["git", "rev-parse", "--short=12", "HEAD"], text=True
).strip()
assert re.fullmatch("[0-9a-f]{12}", sha)
assert not subprocess.check_output(
    [
        "git",
        "status",
        "--porcelain",
        "--",
        ".",
        "../static",
        "../../erlebnis",
        "../../werkstatt/dialog.py",
    ]
)
subprocess.run(["node", "build.mjs"], check=True)
paths = [
    *(
        "pilot/" + name
        for name in [
            "pilot.py",
            "circle.py",
            "conversation.py",
            "teamwork.py",
            "build/dialog_core.py",
            "compose.qwen.yaml",
            "pilot.js",
            "pilot.css",
            "themes.js",
            "index.html",
            "datenschutz.html",
            "impressum.html",
            "compose.shared.yaml",
            "requirements.txt",
            "Dockerfile",
            "Dockerfile.dockerignore",
            "nginx-pilot.conf.template",
        ]
    ),
    *(
        "static/" + name
        for name in [
            "icons.js",
            "common.js",
            "language.js",
            "style.css",
            "stream.css",
            "mark.svg",
            "faden.webp",
            "klein.webp",
        ]
    ),
    *(
        "pilot/dist/" + name
        for name in [
            "mesh.js",
            "mesh.css",
            "coast.webp",
            "days.webp",
            "serif.woff2",
            "archivo-latin-standard-normal.woff2",
            "mark.svg",
            "licenses.txt",
        ]
    ),
]


def add(file, name, data):
    f = tarfile.TarInfo(name)
    f.mode = 0o644
    f.size = len(data)
    file.addfile(f, io.BytesIO(data))


archive = out / ("mesh-" + sha + ".tar")
with tarfile.open(archive, mode="w", format=tarfile.USTAR_FORMAT) as tar:
    hashes = []
    for rel in paths:
        f = base.parent / rel
        assert f.is_file() and not f.is_symlink() and f.resolve() == f
        blob = f.read_bytes()
        assert 12 < len(blob) < 1_000_000 and not re.search(
            rb"#(?:beitritt|zugang)/[A-Za-z0-9_-]{32,}|BEGIN .*PRIVATE KEY|SQLite format 3\x00",
            blob,
        )
        if rel == "pilot/dist/mesh.js":
            assert not any(
                w in blob
                for w in [
                    b"PRIVATNURHIER",
                    b"Hanna Schmidt",
                    b"Michael Berger",
                    b"Testfrage",
                    b"Morgen erleben",
                    b"Ollama",
                ]
            )
        hashes.append(hashlib.sha256(blob).hexdigest() + "  " + rel)
        add(tar, rel, blob)
    add(tar, "SHA256SUMS", ("\n".join(hashes) + "\n").encode())
    add(tar, "VERSION", (sha + "\n").encode())
print(
    sha, len(paths), "runtime files", hashlib.sha256(archive.read_bytes()).hexdigest()
)
