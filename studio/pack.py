"""Package the Claude guidance, reference PNGs and optional Desktop tools."""
import io
import sys
import zipfile
from pathlib import Path

base = Path(__file__).resolve().parent
guide = base / "everbloom-director"
docs = ("SKILL.md", "ART.md", "ROADMAP.md", "CONNECTIONS.md",
        "references/path.png", "references/motion.png")
desktop = ("manifest.json", "server.cjs", "preview.cjs", "compose.lua")

def bundle(filename, entries):
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, "w") as z:
        for name, src in entries:
            info = zipfile.ZipInfo(name, (2026, 12, 27, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            data = src.read_bytes()
            z.writestr(info, data if src.suffix == ".png" else data.replace(b"\r\n", b"\n"))
    out = base / filename
    if "--check" in sys.argv:
        if out.read_bytes() != stream.getvalue():
            raise SystemExit("Rebuild " + filename)
    else:
        out.write_bytes(stream.getvalue())
    with zipfile.ZipFile(out) as z:
        if z.testzip() is not None:
            raise SystemExit("Corrupt bundle " + filename)
        print(filename, len(z.namelist()), "files OK")

if __name__ == "__main__":
    bundle("EverBloom-Director.zip", [("everbloom-director/" + n, guide / n) for n in docs])
    bundle("EverBloom-Studio.mcpb", [(n, base / "desktop" / n) for n in desktop] +
           [("guide/" + n, guide / n) for n in docs])
