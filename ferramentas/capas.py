# Amplia e trata as 3 fotos reais da Grano para capa do site, sem mudar o cenário.
# Entrada: grano/imagens/capa/originais/{salao,letreiro,fachada}.png
# Saída:   grano/imagens/capa/grano-{nome}.jpg (qualidade máxima)
# Uso:     python grano/ferramentas/capas.py
#
# Tudo é suave de propósito: nitidez só nas bordas (não no ruído), sem contraste local forte,
# cor e luz só corrigidas, nunca trocadas. A primeira versão com nitidez pesada criou listras no tijolo.
import os
import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
PASTA = os.path.join(AQUI, '..', 'imagens', 'capa')

FOTOS = {
    # a luz original é mantida (o clima da foto é o cenário); só um toque de cor e contraste
    'salao':    dict(escala=4, ruido=3, meio=0.0, sombras=0.0, vivo=0.10, nitidez=0.60, contraste=0.05),
    'letreiro': dict(escala=4, ruido=3, meio=0.0, sombras=0.0, vivo=0.06, nitidez=0.50, contraste=0.04),
    'fachada':  dict(escala=3, ruido=3, meio=0.0, sombras=0.0, vivo=0.08, nitidez=0.55, contraste=0.05),
}


def suave(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ampliar(img, escala):
    """Lanczos em passos de até 2x, com um toque de nitidez só na luz entre os passos."""
    h0, w0 = img.shape[:2]
    alvoW, alvoH = w0 * escala, h0 * escala
    atual = img
    while atual.shape[1] < alvoW:
        passo = min(2.0, alvoW / atual.shape[1])
        W = alvoW if passo < 2.0 or round(atual.shape[1] * 2) >= alvoW else round(atual.shape[1] * 2)
        H = alvoH if W == alvoW else round(atual.shape[0] * 2)
        atual = cv2.resize(atual, (W, H), interpolation=cv2.INTER_LANCZOS4)
        if W != alvoW:
            atual = nitidez_bordas(atual, 0.8, 0.18)
    return np.clip(atual, 0, 1)


def nitidez_bordas(bgr, sigma, forca):
    """Realça só as bordas de verdade; áreas lisas (parede, céu, ruído) ficam como estão."""
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB)
    L = lab[..., 0] / 100
    detalhe = L - cv2.GaussianBlur(L, (0, 0), sigma)
    borda = cv2.GaussianBlur(np.abs(detalhe), (0, 0), sigma * 1.5)
    peso = suave(0.006, 0.03, borda)
    # limita o pico para não criar auréola em volta das letras
    lab[..., 0] = np.clip(L + np.clip(detalhe * forca * peso, -0.06, 0.06), 0, 1) * 100
    return np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2BGR), 0, 1)


def tratar(nome, cfg):
    bgr = cv2.imread(os.path.join(PASTA, 'originais', f'{nome}.png'))
    # 1) tira ruído e blocos de compressão antes de ampliar
    limpo = cv2.fastNlMeansDenoisingColored(bgr, None, cfg['ruido'], cfg['ruido'], 5, 15)
    img = limpo.astype(np.float32) / 255

    # 2) amplia e firma as bordas
    img = ampliar(img, cfg['escala'])
    img = nitidez_bordas(img, 1.3, cfg['nitidez'])

    # 3) luz e cor (corrige, não troca o ambiente)
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
    L = lab[..., 0] / 100
    # curva S bem leve em torno do meio-tom da própria foto (não muda a exposição)
    m = float(np.median(L))
    L = L + cfg['contraste'] * (L - m) * (1 - np.abs(2 * L - 1))
    L = L + cfg['meio'] * np.sin(np.pi * L)              # clareia o meio-tom
    L = L + cfg['sombras'] * L * (1 - L) ** 3 * 3        # abre as sombras sem lavar o preto
    lab[..., 0] = np.clip(L, 0, 1) * 100
    a, b = lab[..., 1], lab[..., 2]
    sat = np.sqrt(a * a + b * b)
    ganho = 1 + cfg['vivo'] * (1 - np.clip(sat / 45, 0, 1))
    lab[..., 1] = a * ganho
    lab[..., 2] = b * ganho
    img = np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2BGR), 0, 1)

    # 4) grão finíssimo para a ampliação não parecer plástico
    rng = np.random.default_rng(7)
    grao = cv2.GaussianBlur(rng.normal(0, 1, img.shape[:2]).astype(np.float32), (0, 0), 0.7)
    img = np.clip(img + grao[..., None] * (1.0 / 255), 0, 1)

    saida = os.path.join(PASTA, f'grano-{nome}.jpg')
    cv2.imwrite(saida, (img * 255 + 0.5).astype(np.uint8),
                [cv2.IMWRITE_JPEG_QUALITY, 96, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
    h, w = img.shape[:2]
    print(f'{os.path.basename(saida)}  {w}x{h}  {os.path.getsize(saida) // 1024} KB')


if __name__ == '__main__':
    for nome, cfg in FOTOS.items():
        tratar(nome, cfg)
