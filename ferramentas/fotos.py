"""Prepara as fotos do hero da Grano.

Lê grano/imagens/{forno,partido,mesa,mesa-vertical}.(png|jpg|jpeg|webp)
e grava em grano/site/public/hero/:
  <nome>.webp    computador (até 1920 px de largura)
  <nome>-m.webp  celular (recorte vertical 9:16, sem ampliar)

Foto que ainda não chegou vira uma imagem provisória com o nome escrito,
para o hero funcionar enquanto isso. Rodar de novo sempre que chegar foto nova:
  python grano/ferramentas/fotos.py
"""
from pathlib import Path
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

RAIZ = Path(__file__).resolve().parents[1]
ORIGEM = RAIZ / "imagens"
DESTINO = RAIZ / "site" / "public" / "hero"
DESTINO.mkdir(parents=True, exist_ok=True)

EXTENSOES = (".png", ".jpg", ".jpeg", ".webp")
# onde fica o assunto na foto (0 a 1 na largura), para o recorte do celular
FOCO_X = {"forno": 0.62, "partido": 0.5, "mesa": 0.68}
# se o arquivo não tiver o nome exato, procura por palavras no nome
PALAVRAS = {
    "forno": ("forno",),
    "partido": ("partido",),
    "mesa": ("sandu", "folhagem", "mesa"),
    "mesa-vertical": ("torrada", "vertical"),
}


def achar(nome):
    for ext in EXTENSOES:
        for arq in (ORIGEM / f"{nome}{ext}", ORIGEM / f"{nome}{ext.upper()}"):
            if arq.exists():
                return arq
    import unicodedata

    def simples(t):
        return unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()

    for arq in sorted(ORIGEM.iterdir()):
        if arq.suffix.lower() in EXTENSOES and any(p in simples(arq.stem) for p in PALAVRAS[nome]):
            return arq
    return None


def provisoria(nome, tamanho=(1536, 1024)):
    """Imagem quente e desfocada, com o nome da foto que falta."""
    w, h = tamanho
    img = Image.new("RGB", (w, h), (46, 32, 26))
    d = ImageDraw.Draw(img)
    for y in range(h):  # degradê café escuro -> caramelo no centro
        t = 1 - abs(y / h - 0.55) * 1.6
        t = max(0.0, min(1.0, t))
        d.line([(0, y), (w, y)], fill=(int(46 + 58 * t), int(32 + 30 * t), int(26 + 12 * t)))
    luz = Image.new("L", (w, h), 0)
    dl = ImageDraw.Draw(luz)
    cx, cy = (int(w * FOCO_X.get(nome.split("-")[0], 0.5)), int(h * 0.55))
    dl.ellipse([cx - w * 0.17, cy - h * 0.14, cx + w * 0.17, cy + h * 0.16], fill=255)
    luz = luz.filter(ImageFilter.GaussianBlur(w * 0.05))
    dourado = Image.new("RGB", (w, h), (196, 134, 70))
    img = Image.composite(dourado, img, luz)
    img = img.filter(ImageFilter.GaussianBlur(6))
    d = ImageDraw.Draw(img)
    try:
        fonte = ImageFont.truetype("arial.ttf", int(h * 0.028))
    except OSError:
        fonte = ImageFont.load_default()
    texto = f"FOTO PROVISÓRIA · {nome}"
    caixa = d.textbbox((0, 0), texto, font=fonte)
    d.text(((w - caixa[2]) / 2, h * 0.86), texto, fill=(247, 239, 228), font=fonte)
    return img


def recorte_vertical(img, foco_x):
    w, h = img.size
    alvo = 9 / 16
    if w / h <= alvo:
        return img
    nova_w = int(h * alvo)
    x = int(foco_x * w - nova_w / 2)
    x = max(0, min(w - nova_w, x))
    return img.crop((x, 0, x + nova_w, h))


def salvar(img, arq, max_w=None, max_h=None, qualidade=80):
    img = img.convert("RGB")
    w, h = img.size
    escala = 1.0
    if max_w and w > max_w:
        escala = min(escala, max_w / w)
    if max_h and h > max_h:
        escala = min(escala, max_h / h)
    if escala < 1:
        img = img.resize((round(w * escala), round(h * escala)), Image.LANCZOS)
    img.save(arq, "WEBP", quality=qualidade, method=6)
    print(f"  {arq.name}: {img.size[0]}x{img.size[1]}, {arq.stat().st_size // 1024} KB")


def main():
    faltando = []
    fontes = {}
    for nome in ("forno", "partido", "mesa", "mesa-vertical"):
        arq = achar(nome)
        if arq:
            fontes[nome] = ImageOps.exif_transpose(Image.open(arq))
            print(f"{nome}: {arq.name} {fontes[nome].size}")
        else:
            faltando.append(nome)

    for nome in ("forno", "partido", "mesa"):
        img = fontes.get(nome) or provisoria(nome)
        salvar(img, DESTINO / f"{nome}.webp", max_w=1920, qualidade=80)
        if nome == "mesa" and "mesa-vertical" in fontes:
            vert = recorte_vertical(fontes["mesa-vertical"], 0.5)
        elif nome == "mesa" and "mesa" not in fontes:
            vert = provisoria("mesa-vertical", (1024, 1536))
        else:
            vert = recorte_vertical(img, FOCO_X[nome])
        salvar(vert, DESTINO / f"{nome}-m.webp", max_h=1600, qualidade=78)

    if faltando:
        print("Ainda faltam (provisórias no lugar):", ", ".join(faltando))
    return 0


if __name__ == "__main__":
    sys.exit(main())
