"""Gera as versões leves usadas pelo site a partir de assets/projects.

Uso:  python tools/otimizar-midia.py
Requer Python 3 com Pillow (pip install pillow) e ffmpeg no PATH.

Para cada assets/projects/<slug>/<nn>.jpg|mp4 cria em assets/w/<slug>/:
  <nn>-s.webp  miniatura (760 px)      <nn>-l.webp  peça ampliada (1700 px)
  <nn>.mp4     vídeo completo leve     <nn>-p.mp4   trecho mudo para a grade
e atualiza js/media.js com as proporções. Arquivos já gerados são mantidos;
os originais nunca são alterados.
"""
import json
import subprocess
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets/projects"
OUT = ROOT / "assets/w"

# Pastas que existem em assets/projects mas não aparecem no site.
SKIP = {"id-logo-matheus-ribeiro", "lojas-ancora", "social-media-playcity", "pascoa-caca-aos-mimos"}
SKIP_FILES = {"samba-no-baixo-painel-led/02"}

# Momento da capa do vídeo, de 0 a 1 (padrão 0.35).
POSTER_AT = {"vinheta-copa-do-mundo/01": 0.8, "vinheta-uff-med/01": 0.85, "mapa-animado-rj/01": 0.6}
# Vídeos longos com muita textura aceitam compressão maior.
CRF = {"clinicou-brasao/01": 30, "ufrj-ia/01": 30, "estacio-ia/01": 30}


def run(*args):
    subprocess.run([str(a) for a in args], check=True)


def probe(path):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         "stream=width,height:format=duration", "-of", "json", str(path)])
    data = json.loads(out)
    stream = data["streams"][0]
    return stream["width"], stream["height"], float(data["format"]["duration"])


def save_sizes(image, base, large, quality):
    for tag, limit, q in (("s", 760, 76), ("l", large, quality)):
        copy = image.copy()
        copy.thumbnail((limit, limit), Image.LANCZOS)
        copy.save(f"{base}-{tag}.webp", quality=q, method=4)


def fit(limit):
    return f"scale='if(gt(iw,ih),min({limit},iw),-2)':'if(gt(iw,ih),-2,min({limit},ih))'"


def main():
    media = {}
    for path in sorted(p for p in SRC.glob("*/*") if p.suffix in (".jpg", ".mp4")):
        key = f"{path.parent.name}/{path.stem}"
        if path.parent.name in SKIP or key in SKIP_FILES:
            continue
        base = OUT / key
        base.parent.mkdir(parents=True, exist_ok=True)
        thumb = Path(f"{base}-s.webp")
        if path.suffix == ".jpg":
            with Image.open(path) as im:
                width, height = im.size
                if not thumb.exists():
                    save_sizes(im.convert("RGB"), base, 1700, 82)
            media[key] = [width, height]
            continue

        width, height, duration = probe(path)
        full, preview = Path(f"{base}.mp4"), Path(f"{base}-p.mp4")
        at = duration * POSTER_AT.get(key, 0.35)
        h264 = ["-c:v", "libx264", "-preset", "fast", "-pix_fmt", "yuv420p", "-movflags", "+faststart"]
        if not full.exists():
            run("ffmpeg", "-v", "error", "-y", "-i", path, "-vf", fit(1280) + ",fps=30", *h264,
                "-crf", CRF.get(key, 27), "-c:a", "aac", "-b:a", "96k", full)
        if not preview.exists():
            start = max(0, min(duration * 0.35, duration - 6))
            run("ffmpeg", "-v", "error", "-y", "-ss", start, "-t", 6, "-i", path, "-an",
                "-vf", fit(640) + ",fps=24", *h264, "-crf", 30, preview)
        if not thumb.exists():
            frame = Path(f"{base}-frame.png")
            run("ffmpeg", "-v", "error", "-y", "-ss", at, "-i", path, "-frames:v", 1, frame)
            with Image.open(frame) as im:
                save_sizes(im.convert("RGB"), base, 1400, 78)
            frame.unlink()
        media[key] = [width, height, 1]

    lines = ",\n".join(f"  {json.dumps(k)}: {json.dumps(v)}" for k, v in media.items())
    (ROOT / "js/media.js").write_text(
        "// Gerado por tools/otimizar-midia.py. [largura, altura, 1 se for vídeo]\n"
        f"window.MR_MEDIA = {{\n{lines}\n}};\n", encoding="utf-8")
    print(f"{len(media)} peças")


if __name__ == "__main__":
    main()
