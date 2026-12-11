# Imagens do site novo (modelo da rolagem do Pinterest):
#  - capa: a fachada à noite (foto da capa enviada pelo cliente)
#  - pratos: as duas fotos de comida (torrada e torta), sem mexer na cena
#  - a mesa escura (textura que repete sem emenda) e dois respingos de farinha
# Uso: python grano/ferramentas/site_imagens.py
import os
import numpy as np
import cv2
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.join(AQUI, '..')
CAPA = os.path.join(RAIZ, 'imagens', 'capa')
FONTES = os.path.join(RAIZ, 'video', 'fontes')
PUB = os.path.join(RAIZ, 'site', 'public')


def ler(caminho):
    im = cv2.imdecode(np.fromfile(caminho, np.uint8), cv2.IMREAD_COLOR)
    assert im is not None, caminho
    return Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB))


def salvar(im, pasta, nome, largura, q=84, recorte=None):
    os.makedirs(os.path.join(PUB, pasta), exist_ok=True)
    if recorte:
        im = im.crop(recorte)
    if im.width > largura:
        im = im.resize((largura, round(im.height * largura / im.width)), Image.LANCZOS)
    destino = os.path.join(PUB, pasta, nome)
    im.save(destino, 'WEBP', quality=q, method=6)
    print(nome, im.size, os.path.getsize(destino) // 1024, 'KB')


# ---------------------------------------------------------------- fotos
fachada = ler(os.path.join(FONTES, 'fachada.png'))  # 2720x1532, já sem os blocos de JPEG
salvar(fachada, 'capa', 'fachada.webp', 2400)
# celular: retrato em volta da porta e do letreiro de cima
salvar(fachada, 'capa', 'fachada-m.webp', 1000, recorte=(1020, 0, 1020 + 1060, 1532))

torrada = ler(os.path.join(CAPA, 'Firefly_multi-edit.png'))  # 2585x1454
torta = ler(os.path.join(CAPA, 'Firefly.png'))


# ---------------------------------------------------------------- ruído periódico (repete sem emenda)
def ruido(n, beta, semente):
    rng = np.random.default_rng(semente)
    f = np.fft.fftfreq(n)
    fx, fy = np.meshgrid(f, f)
    r = np.sqrt(fx * fx + fy * fy)
    r[0, 0] = 1
    espectro = np.fft.fft2(rng.standard_normal((n, n))) / r ** (beta / 2)
    espectro[0, 0] = 0
    out = np.real(np.fft.ifft2(espectro))
    return (out - out.mean()) / out.std()


# ---------------------------------------------------------------- mesa escura
N = 640
manchas = ruido(N, 2.6, 1)          # manchas grandes e suaves, como pedra
veio = ruido(N, 1.6, 2)             # variação média
grao = np.random.default_rng(3).standard_normal((N, N))
base = np.array([22, 17, 15], np.float32)  # RGB quase preto puxado para o marrom-café
lum = 1 + 0.07 * manchas + 0.035 * veio + 0.045 * grao
cor = np.clip(base[None, None, :] * lum[..., None], 0, 255).astype(np.uint8)
os.makedirs(os.path.join(PUB, 'textura'), exist_ok=True)
Image.fromarray(cor).save(os.path.join(PUB, 'textura', 'mesa.webp'), 'WEBP', quality=88, method=6)
print('mesa.webp', cor.reshape(-1, 3).mean(axis=0).round(1))


# ---------------------------------------------------------------- respingos de farinha
def farinha(nome, w, h, semente, braco):
    rng = np.random.default_rng(semente)
    S = 2  # desenha em dobro e reduz (bordas suaves)
    W2, H2 = w * S, h * S
    yy, xx = np.mgrid[0:H2, 0:W2].astype(np.float32)
    dens = np.zeros((H2, W2), np.float32)
    # um rastro de nuvens elípticas ao longo de uma curva leve
    for k in range(9):
        t = k / 8
        cx = W2 * (0.18 + 0.64 * t)
        cy = H2 * (0.55 + braco * np.sin(t * 3.1) * 0.18)
        sx = W2 * rng.uniform(0.08, 0.16)
        sy = H2 * rng.uniform(0.10, 0.20)
        a = rng.uniform(0.5, 1.0) * (1 - 0.55 * abs(t - 0.45))
        dens += a * np.exp(-(((xx - cx) / sx) ** 2 + ((yy - cy) / sy) ** 2))
    n = ruido(1024, 2.2, semente + 7)
    n = cv2.resize(n.astype(np.float32), (W2, H2), interpolation=cv2.INTER_CUBIC)
    dens = np.clip(dens * (0.75 + 0.45 * n), 0, None)
    dens /= dens.max()
    # borda sempre some (nada de corte reto)
    bx = np.minimum(xx, W2 - xx) / (W2 * 0.12)
    by = np.minimum(yy, H2 - yy) / (H2 * 0.14)
    dens *= np.clip(np.minimum(bx, by), 0, 1) ** 1.5

    alfa = np.zeros((H2, W2), np.float32)
    # pó fino
    p = (dens ** 1.6).ravel()
    p /= p.sum()
    idx = rng.choice(p.size, 26000, p=p)
    ys, xs = np.divmod(idx, W2)
    xs = xs + rng.uniform(-1, 1, xs.size)
    ys = ys + rng.uniform(-1, 1, ys.size)
    for x, y, r, a in zip(xs, ys, rng.uniform(0.5, 1.6, xs.size) * S, rng.uniform(0.25, 0.85, xs.size)):
        cv2.circle(alfa, (int(x * 4), int(y * 4)), max(1, int(r * 4)), float(a), -1, cv2.LINE_AA, 2)
    # grãos maiores, onde a farinha caiu mais
    p2 = (dens ** 3).ravel()
    p2 /= p2.sum()
    idx = rng.choice(p2.size, 520, p=p2)
    ys, xs = np.divmod(idx, W2)
    for x, y in zip(xs, ys):
        r = rng.uniform(1.6, 4.2) * S
        ax = (int(r * 4), int(r * rng.uniform(0.55, 1.0) * 4))
        cv2.ellipse(alfa, (int(x * 4), int(y * 4)), ax, rng.uniform(0, 180), 0, 360, float(rng.uniform(0.55, 0.95)), -1, cv2.LINE_AA, 2)
    # véu bem leve por baixo
    veu = cv2.GaussianBlur(dens, (0, 0), 18 * S) * 0.16
    alfa = np.clip(np.maximum(alfa, 0) + veu, 0, 1)
    alfa = cv2.resize(alfa, (w, h), interpolation=cv2.INTER_AREA)
    rgba = np.zeros((h, w, 4), np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = 242, 233, 219  # creme da farinha
    rgba[..., 3] = (alfa * 255).astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').save(os.path.join(PUB, 'textura', nome), 'WEBP', quality=86, method=6)
    print(nome, (w, h), os.path.getsize(os.path.join(PUB, 'textura', nome)) // 1024, 'KB')


farinha('farinha-1.webp', 1200, 800, 21, 1.0)
farinha('farinha-2.webp', 1100, 760, 34, -1.0)


# ---------------------------------------------------------------- fotos em pé (pares das seções creme, 2:3)
def em_pe(im, centro_x, nome, cy=None):
    h = im.height
    w = round(h * 2 / 3)
    x0 = int(min(max(centro_x - w / 2, 0), im.width - w))
    salvar(im, 'pares', nome, 900, recorte=(x0, 0, x0 + w, h))


em_pe(torrada, 1320, 'torrada.webp')
em_pe(torta, 1345, 'torta.webp')
salao = ler(os.path.join(FONTES, 'salao.png'))        # 1528x2040, já sem os blocos de JPEG
letreiro = ler(os.path.join(FONTES, 'letreiro.png'))
em_pe(salao, 800, 'salao.webp')
em_pe(letreiro, 950, 'letreiro.webp')
cafe = ler(os.path.join(CAPA, 'Café moderno com aconchego natural.png'))
salvar(cafe, 'faixa', 'lounge.webp', 1600)
