# Prepara as fontes do comercial:
#  - tira a pimenta congelada no ar da torrada (ela é animada no vídeo)
#  - limpa os blocos de JPEG das fotos da loja ampliadas, sem mexer em luz nem cor
import os, cv2, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__))
CAPA = os.path.join(AQUI, '..', 'imagens', 'capa')
FONTES = os.path.join(AQUI, '..', 'video', 'fontes')
os.makedirs(FONTES, exist_ok=True)

# a foto 16:9 (Firefly) tem a foto vertical original intacta no meio, deslocada em x
DX_TORRADA = 686


def ler(nome):
    im = cv2.imdecode(np.fromfile(os.path.join(CAPA, nome), np.uint8), cv2.IMREAD_COLOR)
    assert im is not None, nome
    return im


def gravar(nome, img):
    ok, buf = cv2.imencode('.png', img)
    buf.tofile(os.path.join(FONTES, nome))


# ---------------------------------------------------------------- pimenta congelada
t = ler('Firefly_multi-edit.png')
fundo = cv2.medianBlur(t, 15).astype(np.float32)
dif = np.abs(t.astype(np.float32) - fundo).max(axis=2)
area = np.zeros(t.shape[:2], np.uint8)
# faixa entre a boca do moedor e a borda do prato (a borda do moedor é uma elipse)
xs = np.arange(t.shape[1])
borda_moedor = 419 - 30 * ((xs - (665 + DX_TORRADA)) / 170.0) ** 2
for x in range(500 + DX_TORRADA, 820 + DX_TORRADA):
    y0 = int(max(borda_moedor[x], 380)) + 5
    area[y0:832, x] = 1
mask = ((dif > 14) & (area > 0)).astype(np.uint8)
mask = cv2.dilate(mask, np.ones((3, 3), np.uint8), iterations=2)
limpo = cv2.inpaint(t, mask * 255, 5, cv2.INPAINT_TELEA)
suave = cv2.GaussianBlur(limpo, (0, 0), 2.2)
m = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 3)[..., None]
m = np.clip(m * 2.5, 0, 1) * (area[..., None] > 0)
limpo = (limpo * (1 - m) + suave * m).astype(np.uint8)
gravar('torrada-limpa.png', limpo)
print('pimenta removida, pixels:', int(mask.sum()))


# ---------------------------------------------------------------- fotos da loja
def limpar_blocos(img, forca):
    """Alisa só as áreas lisas (parede, chão, teto), onde os blocos de JPEG aparecem.
    Bordas e letras ficam como estão."""
    f = img.astype(np.float32) / 255
    liso = cv2.fastNlMeansDenoisingColored(img, None, forca, forca, 7, 21).astype(np.float32) / 255
    cinza = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    gx = cv2.Sobel(cinza, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(cinza, cv2.CV_32F, 0, 1, ksize=3)
    borda = cv2.GaussianBlur(np.sqrt(gx * gx + gy * gy), (0, 0), 2.5)
    k = np.clip((borda - 0.02) / 0.10, 0, 1)
    k = (k * k * (3 - 2 * k))[..., None]  # 1 = borda (mantém), 0 = área lisa (alisa)
    out = liso * (1 - k) + f * k
    return (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)


for origem, destino, forca in [
    ('padaria_upscaled_4x.png', 'salao.png', 5),
    ('grano_padaria_upscaled_4x.png', 'letreiro.png', 5),
    ('grano_fachada_upscaled_4x.png', 'fachada.png', 4),
]:
    gravar(destino, limpar_blocos(ler(origem), forca))
    print('limpa:', destino)
