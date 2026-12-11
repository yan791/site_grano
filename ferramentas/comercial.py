# Comercial da Grano feito só com as 6 fotos reais/de referência, sem IA de vídeo.
# Uma câmera só: pimenta caindo -> gema -> match cut na massa folhada -> recua -> avança ->
# lounge -> estante de pães -> letreiro -> fachada (para no fim).
#
# Uso:
#   python grano/ferramentas/comercial_prep.py          (uma vez: limpa a pimenta congelada e as fotos da loja)
#   python grano/ferramentas/comercial.py               (vídeo final em grano/video)
#   python grano/ferramentas/comercial.py --previa 0.5,2.6,4.6   (só quadros soltos, para conferir)
import os
import sys
import math
import subprocess
import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.join(AQUI, '..')
CAPA = os.path.join(RAIZ, 'imagens', 'capa')
FONTES = os.path.join(RAIZ, 'video', 'fontes')
SAIDA = os.path.join(RAIZ, 'video')
W, H, FPS = 1920, 1080, 30
# as fotos 16:9 (Firefly) têm a foto vertical original intacta no meio, deslocada em x
DX_T = 686   # torrada
DX_P = 799   # torta
DURACAO = 13.0


def ler(nome, pasta=CAPA):
    # imdecode porque o cv2.imread não abre nomes com acento no Windows
    im = cv2.imdecode(np.fromfile(os.path.join(pasta, nome), np.uint8), cv2.IMREAD_COLOR)
    assert im is not None, nome
    return im.astype(np.float32) / 255


# ---------------------------------------------------------------- curvas
def limitar(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def suave(x):
    x = limitar(x)
    return x * x * (3 - 2 * x)


CURVAS = {
    'linear': lambda x: x,
    'io': lambda x: 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2,
    'io2': lambda x: 2 * x * x if x < 0.5 else 1 - (-2 * x + 2) ** 2 / 2,
    'entra': lambda x: x * x,
    'sai': lambda x: 1 - (1 - x) ** 3,
    'sai4': lambda x: 1 - (1 - x) ** 4,
}


def camera(chaves, t):
    """chaves: [(t, cx, cy, zoom, curva_do_trecho_que_termina_aqui, paralaxe)]"""
    if t <= chaves[0][0]:
        k = chaves[0]
        return k[1], k[2], k[3], k[5]
    for a, b in zip(chaves, chaves[1:]):
        if t <= b[0]:
            p = CURVAS[b[4]]((t - a[0]) / (b[0] - a[0]))
            cx = a[1] + (b[1] - a[1]) * p
            cy = a[2] + (b[2] - a[2]) * p
            z = math.exp(math.log(a[3]) + (math.log(b[3]) - math.log(a[3])) * p)
            par = a[5] + (b[5] - a[5]) * p
            return cx, cy, z, par
    k = chaves[-1]
    return k[1], k[2], k[3], k[5]


# ---------------------------------------------------------------- lente
U = ((np.arange(W, dtype=np.float32) + 0.5) / W - 0.5)[None, :]
V = ((np.arange(H, dtype=np.float32) + 0.5) / H - 0.5)[:, None]


def recorte(src, cx, cy, z):
    h, w = src.shape[:2]
    cw = w / z
    ch = cw * H / W
    if ch > h:
        ch = h
        cw = ch * W / H
    cx = limitar(cx, cw / 2, w - cw / 2)
    cy = limitar(cy, ch / 2, h - ch / 2)
    return cx, cy, cw, ch


def filmar(src, cx, cy, z, par=0.0):
    """Câmera virtual: recorte 16:9 com zoom; 'par' dá profundidade de chão (perto cresce mais)."""
    cx, cy, cw, ch = recorte(src, cx, cy, z)
    f = 1.0 / (1.0 + par * (V + 0.5)) if par else np.ones_like(V)
    mx = (cx + U * cw * f - 0.5).astype(np.float32)
    my = (cy - ch / 2 + (V + 0.5) * ch * (f if par else 1.0) - 0.5).astype(np.float32)
    my = np.broadcast_to(my, (H, W)).astype(np.float32)
    return cv2.remap(src, mx, my, cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT), (cy, ch)


def desfocar(img, sigma):
    if sigma < 0.3:
        return img
    if sigma > 6:  # desfoque grande: reduz, desfoca e volta (mais rápido e com cara de lente)
        p = cv2.resize(img, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
        p = cv2.GaussianBlur(p, (0, 0), sigma / 4)
        return cv2.resize(p, (W, H), interpolation=cv2.INTER_CUBIC)
    return cv2.GaussianBlur(img, (0, 0), sigma)


# ---------------------------------------------------------------- cena 1: moedor e pimenta
TORRADA = ler('torrada-limpa.png', FONTES)
TH, TW = TORRADA.shape[:2]

# disco de metal dentro do moedor (gira com o eixo quando a mão torce)
M_CX, M_CY, M_RX, M_RY = 665.0 + DX_T, 311.0, 116.0, 47.0
_mx0, _mx1, _my0, _my1 = 540 + DX_T, 792 + DX_T, 258, 366
_gy, _gx = np.mgrid[_my0:_my1, _mx0:_mx1].astype(np.float32)
_dx = _gx - M_CX
_dy = (_gy - M_CY) * (M_RX / M_RY)
_dist = np.sqrt(_dx ** 2 + _dy ** 2) / M_RX
_MASCARA_DISCO = np.clip((1.0 - _dist) / 0.07, 0, 1)[..., None]


def girar_moedor(img, ang):
    c, s = math.cos(ang), math.sin(ang)
    sx = (M_CX + _dx * c - _dy * s).astype(np.float32)
    sy = (M_CY + (_dx * s + _dy * c) * (M_RY / M_RX)).astype(np.float32)
    girado = cv2.remap(TORRADA, sx, sy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    trecho = img[_my0:_my1, _mx0:_mx1]
    img[_my0:_my1, _mx0:_mx1] = trecho * (1 - _MASCARA_DISCO) + girado * _MASCARA_DISCO


def angulo_moedor(t):
    # um quarto de volta lento, como a mão girando em câmera lenta
    return math.radians(42) * CURVAS['io2'](limitar((t + 0.3) / 1.9))


def borda_moedor(x):
    return 419 - 30 * ((x - 665 - DX_T) / 170.0) ** 2


def taxa_pimenta(t):
    if t < -0.8:
        return 0.0
    return 95.0 * (1 - suave((t - 1.5) / 0.6))


class Pimenta:
    """Grãos com gravidade, arrasto do ar e leve rodopio; câmera lenta (~4x) embutida."""

    def __init__(self, semente=11):
        rng = np.random.default_rng(semente)
        nasc = []
        t = -0.8
        while t < 2.3:  # Poisson com taxa variável (afinamento)
            t += rng.exponential(1 / 100.0)
            if rng.random() < taxa_pimenta(t) / 100.0:
                nasc.append(t)
        n = len(nasc)
        self.n = n
        self.t0 = np.array(nasc)
        self.x0 = np.clip(rng.normal(662 + DX_T, 36, n), 588 + DX_T, 742 + DX_T)
        self.y0 = borda_moedor(self.x0) + rng.uniform(1, 6, n)
        self.vx0 = rng.normal(0, 22, n)
        self.vy0 = rng.uniform(35, 110, n)
        u = rng.random(n)
        self.r = 0.75 + 2.4 * u ** 2.1
        self.vt = 360 + 260 * (self.r - 0.75) / 2.4 + rng.uniform(-40, 40, n)  # grão maior cai mais rápido
        self.g = 1150.0
        self.flut_a = rng.uniform(0, 3.5, n) * (1.2 - u)
        self.flut_w = rng.uniform(5, 13, n)
        self.flut_f = rng.uniform(0, 6.28, n)
        self.asp = rng.uniform(0.5, 1.0, n)
        self.ang0 = rng.uniform(0, 3.14, n)
        self.spin = rng.uniform(-9, 9, n)
        self.pouso = rng.uniform(905, 1080, n)
        tipo = rng.random(n)
        escuro = np.array([0.09, 0.11, 0.13]) + rng.uniform(-0.03, 0.03, (n, 1))
        marrom = np.array([0.17, 0.23, 0.30]) + rng.uniform(-0.04, 0.04, (n, 1))
        claro = np.array([0.55, 0.64, 0.72]) + rng.uniform(-0.06, 0.06, (n, 1))  # BGR, casca clara do grão
        self.cor = np.where((tipo < 0.52)[:, None], escuro, np.where((tipo < 0.80)[:, None], marrom, claro))
        self.op = rng.uniform(0.82, 0.97, n)
        # tempo de queda até pousar (resolvido uma vez, numérico)
        self.t_pouso = np.array([self._tempo_ate(i) for i in range(n)])

    def _y(self, i, s):
        tau = self.vt[i] / self.g
        return self.y0[i] + self.vt[i] * s + (self.vy0[i] - self.vt[i]) * tau * (1 - math.exp(-s / tau))

    def _tempo_ate(self, i):
        a, b = 0.0, 4.0
        for _ in range(40):
            m = (a + b) / 2
            if self._y(i, m) < self.pouso[i]:
                a = m
            else:
                b = m
        return b

    def estado(self, i, s):
        tau = self.vt[i] / self.g
        e = math.exp(-s / tau)
        y = self.y0[i] + self.vt[i] * s + (self.vy0[i] - self.vt[i]) * tau * (1 - e)
        vy = self.vt[i] + (self.vy0[i] - self.vt[i]) * e
        tx = 0.28
        ex = math.exp(-s / tx)
        x = self.x0[i] + self.vx0[i] * tx * (1 - ex) + self.flut_a[i] * math.sin(self.flut_w[i] * s + self.flut_f[i])
        vx = self.vx0[i] * ex + self.flut_a[i] * self.flut_w[i] * math.cos(self.flut_w[i] * s + self.flut_f[i])
        return x, y, vx, vy

    def desenhar(self, img, t):
        for i in range(self.n):
            s = t - self.t0[i]
            if s < 0:
                continue
            if s >= self.t_pouso[i]:
                x, y, _, _ = self.estado(i, self.t_pouso[i])
                y = self.pouso[i]
                if 500 + DX_T < x < 930 + DX_T:
                    pingo(img, x, y, 0, 0, self.r[i] * 0.85, self.asp[i], self.ang0[i], self.cor[i], self.op[i] * 0.9)
                continue
            x, y, vx, vy = self.estado(i, s)
            pingo(img, x, y, vx, vy, self.r[i], self.asp[i], self.ang0[i] + self.spin[i] * s, self.cor[i], self.op[i])


def pingo(img, x, y, vx, vy, r, asp, ang, cor, op):
    """Um grão: elipse com borda suave, com rastro curto de movimento."""
    dx, dy = vx * 0.0045, vy * 0.0045
    R = r + abs(dx) + abs(dy) + 2.0
    x0, x1 = int(x - R), int(x + R) + 2
    y0, y1 = int(y - R), int(y + R) + 2
    if x1 < 0 or y1 < 0 or x0 >= TW or y0 >= TH:
        return
    x0, y0 = max(x0, 0), max(y0, 0)
    x1, y1 = min(x1, TW), min(y1, TH)
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    c, s = math.cos(ang), math.sin(ang)
    alfa = np.zeros(xx.shape, np.float32)
    for k in (0.0, 0.33, 0.66, 1.0):
        ox = xx - (x - dx * k)
        oy = yy - (y - dy * k)
        u = ox * c + oy * s
        w = (-ox * s + oy * c) / asp
        alfa = np.maximum(alfa, np.clip(r + 0.5 - np.sqrt(u * u + w * w), 0, 1))
    alfa = (alfa * op)[..., None]
    img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - alfa) + cor * alfa


PIMENTA = Pimenta()


def fonte_torrada(t):
    img = TORRADA.copy()
    girar_moedor(img, angulo_moedor(t))
    PIMENTA.desenhar(img, t)
    return img


# ---------------------------------------------------------------- roteiro
# (t, cx, cy, zoom, curva, paralaxe)   zoom 1 = largura inteira da foto
CENAS = [
    dict(nome='torrada', fonte=fonte_torrada, ini=0.0, fim=3.12, chaves=[
        (0.00, 1290, 560, 1.45, 'linear', 0),
        (0.95, 1298, 600, 1.60, 'io2', 0),
        (2.45, 1332, 1030, 5.60, 'io2', 0),
        (3.12, 1333, 1058, 17.2, 'entra', 0),
    ]),
    dict(nome='torta', fonte=ler('Firefly.png'), ini=2.95, fim=6.10, chaves=[
        (2.95, 1449, 690, 6.00, 'linear', 0),
        (3.28, 1447, 696, 6.60, 'sai', 0),
        (4.95, 1310, 700, 1.22, 'io', 0),
        (5.25, 1310, 698, 1.235, 'linear', 0),
        (6.10, 1445, 716, 2.60, 'entra', 0),
    ]),
    dict(nome='cafe', fonte=ler('Café moderno com aconchego natural.png'), ini=5.65, fim=7.55, chaves=[
        (5.65, 768, 520, 1.00, 'linear', 0.0),
        (7.55, 845, 500, 1.13, 'io2', 0.05),
    ]),
    dict(nome='salao', fonte=ler('salao.png', FONTES), ini=7.15, fim=9.05, chaves=[
        (7.15, 764, 1240, 1.00, 'linear', 0.0),
        (9.05, 890, 1450, 1.16, 'io2', 0.04),
    ]),
    dict(nome='letreiro', fonte=ler('letreiro.png', FONTES), ini=8.65, fim=10.55, chaves=[
        (8.65, 764, 870, 1.00, 'linear', 0.0),
        (10.55, 925, 955, 1.12, 'io2', 0.0),
    ]),
    dict(nome='fachada', fonte=ler('fachada.png', FONTES), ini=10.15, fim=DURACAO + 0.1, chaves=[
        (10.15, 1360, 765, 1.00, 'linear', 0.0),
        (11.0, 1339, 749, 1.055, 'sai4', 0.0),
        (DURACAO, 1337, 748, 1.058, 'linear', 0.0),
    ]),
]
# (início, fim, tipo)  'gema' = match cut gema -> massa dourada; 'foco' = desfoca uma, foca a outra
PASSAGENS = [(2.95, 3.12, 'gema'), (5.65, 6.10, 'foco'), (7.15, 7.55, 'foco'), (8.65, 9.05, 'foco'), (10.15, 10.55, 'foco')]


def deslocamento(cena, t, dt):
    a = camera(cena['chaves'], t - dt)
    b = camera(cena['chaves'], t + dt)
    src_w = cena['largura']
    cw = src_w / b[2]
    pan = math.hypot(b[0] - a[0], b[1] - a[1]) * W / cw
    zoom = abs(math.log(b[2] / a[2])) * W * 0.55
    return pan + zoom


def quadro_da_cena(cena, t):
    f = cena['fonte']
    src = f(t) if callable(f) else f
    # desfoque de movimento: várias exposições dentro do obturador (180°) quando a câmera corre
    meio = 0.25 / FPS
    desl = deslocamento(cena, t, meio)
    n = 1 if desl < 1.2 else min(14, int(math.ceil(desl / 1.0)))
    acc = None
    for k in range(n):
        tk = t + (((k + 0.5) / n) - 0.5) * 2 * meio if n > 1 else t
        cx, cy, z, par = camera(cena['chaves'], tk)
        img, _ = filmar(src, cx, cy, z, par)
        acc = img if acc is None else acc + img
    img = acc / n
    if cena['nome'] == 'torrada':
        img = foco_na_gema(img, cena, t)
    return img


def foco_na_gema(img, cena, t):
    """O foco migra do moedor para a gema enquanto a câmera desce."""
    peso = suave((t - 0.95) / 1.3)
    if peso <= 0:
        return img
    cx, cy, z, par = camera(cena['chaves'], t)
    _, cyy, cw, ch = recorte(TORRADA, cx, cy, z)
    ys = cyy - ch / 2 + (V[:, 0] + 0.5) * ch
    linha = np.array([suave((800 - y) / 260) for y in ys], np.float32)[:, None, None] * peso
    if linha.max() <= 0.01:
        return img
    borrado = desfocar(img, 3.0 + 5.0 * peso)
    return img * (1 - linha) + borrado * linha


# ---------------------------------------------------------------- acabamento (igual em todas as cenas)
_yy, _xx = np.mgrid[0:H, 0:W].astype(np.float32)
_r = np.sqrt(((_xx - W / 2) / (W / 2)) ** 2 + ((_yy - H / 2) / (H / 2)) ** 2)
VINHETA = (1 - 0.22 * np.clip((_r - 0.55) / 0.85, 0, 1) ** 1.6)[..., None].astype(np.float32)
del _yy, _xx, _r


def acabamento(img, n):
    # brilho suave nas luzes (spots, vidro, gema)
    alto = np.clip((img - 0.80) / 0.20, 0, 1) * img
    p = cv2.resize(alto, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    p = cv2.GaussianBlur(p, (0, 0), 5)
    img = img + cv2.resize(p, (W, H), interpolation=cv2.INTER_CUBIC) * 0.16
    img = img * VINHETA
    # preto levemente quente e aberto, para as fotos de celular e as de estúdio conversarem
    img = img * 0.988 + np.array([0.006, 0.009, 0.013], np.float32)
    # grão de filme bem fino
    rng = np.random.default_rng(1000 + n)
    g = rng.standard_normal((H // 2, W // 2), dtype=np.float32)
    g = cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)
    lum = img.mean(axis=2, keepdims=True)
    img = img + g[..., None] * 0.011 * (0.4 + lum * (1 - lum) * 2.4)
    return np.clip(img, 0, 1)


def quadro(t, n):
    ativas = [c for c in CENAS if c['ini'] <= t < c['fim']]
    passagem = next((p for p in PASSAGENS if p[0] <= t < p[1]), None)
    if passagem and len(ativas) >= 2:
        a, b = ativas[0], ativas[1]
        x = suave((t - passagem[0]) / (passagem[1] - passagem[0]))
        ia, ib = quadro_da_cena(a, t), quadro_da_cena(b, t)
        if passagem[2] == 'gema':
            img = ia * (1 - x) + ib * x
        else:
            ia = desfocar(ia, 11 * x)
            ib = desfocar(ib, 11 * (1 - x))
            img = (ia * (1 - x) + ib * x) * (1 + 0.04 * math.sin(math.pi * x))
    else:
        img = quadro_da_cena(ativas[-1], t)
    return acabamento(img, n)


for c in CENAS:
    f = c['fonte']
    c['largura'] = (TORRADA if callable(f) else f).shape[1]


def main():
    args = sys.argv[1:]
    if args and args[0] == '--previa':
        destino = args[2] if len(args) > 2 else SAIDA
        for s in args[1].split(','):
            t = float(s)
            img = quadro(t, int(t * FPS))
            cv2.imwrite(os.path.join(destino, f'previa-{t:05.2f}.jpg'), (img * 255 + 0.5).astype(np.uint8),
                        [cv2.IMWRITE_JPEG_QUALITY, 92])
            print('previa', t)
        return
    total = int(round(DURACAO * FPS))
    saida = os.path.join(SAIDA, 'grano-comercial.mp4')
    ff = subprocess.Popen([
        'ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS),
        '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-tune', 'film',
        '-pix_fmt', 'yuv420p', '-movflags', '+faststart', saida,
    ], stdin=subprocess.PIPE)
    for n in range(total):
        img = quadro(n / FPS, n)
        ff.stdin.write((img * 255 + 0.5).astype(np.uint8).tobytes())
        if n % 30 == 0:
            print(f'{n}/{total}', flush=True)
    ff.stdin.close()
    ff.wait()
    print('ok', saida, os.path.getsize(saida) // 1024, 'KB')


if __name__ == '__main__':
    main()
