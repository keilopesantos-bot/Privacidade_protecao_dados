"""
Gera os gráficos (PNG) e os sons (WAV) ORIGINAIS do jogo PrivaGuard.
Uso:  python tools/gerar_assets.py
Requer: Pillow (pip install pillow). Os sons usam apenas a biblioteca standard.
"""
import math, random, struct, wave, os
from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(RAIZ, "assets", "img")
AUD = os.path.join(RAIZ, "assets", "audio")
os.makedirs(IMG, exist_ok=True); os.makedirs(AUD, exist_ok=True)

NAVY=(11,16,38); PANEL=(20,27,61); CYAN=(0,229,255); MAG=(255,46,147); YEL=(255,214,0); WHITE=(255,255,255)

# Procura uma fonte instalada no computador (Linux/Windows) para escrever texto nas imagens
def fonte(tam, bold=True):
    for f in ["DejaVuSans-Bold.ttf","arialbd.ttf","Arial Bold.ttf","DejaVuSans.ttf","arial.ttf"]:
        try: return ImageFont.truetype(f, tam)
        except Exception: pass
    return ImageFont.load_default()

# Supersampling: desenha-se 4x maior e reduz-se no fim, o que suaviza as bordas (anti-aliasing)
SS = 4

# Cria uma imagem transparente (RGBA) já ampliada SS vezes
def nova(w,h):
    return Image.new("RGBA",(w*SS,h*SS),(0,0,0,0))

# Reduz a imagem ao tamanho final (w x h) com boa qualidade
def fim(im,w,h):
    return im.resize((w,h),Image.LANCZOS)

# ---------------- Guardião (48x48, 4 direções x 4 frames) ----------------
# Desenha UM frame do Guardião (48x48). direcao = 'baixo','esq','dir','cima'; f = frame 0..3 da animação
def guardiao_frame(direcao, f):
    im=nova(48,48); d=ImageDraw.Draw(im); s=SS
    bob=[0,-2,0,-2][f]            # sobe e desce ao andar
    cx,cy=24*s,(21+bob)*s
    # pés alternados: em cada frame um pé fica um pouco levantado
    altura_pes={0:(37,40),1:(40,40),2:(40,37),3:(40,40)}[f]
    for px,py in ((cx-8*s,altura_pes[0]*s),(cx+8*s,altura_pes[1]*s)):
        d.ellipse((px-5*s,py-3*s,px+5*s,py+3*s),fill=CYAN+(255,))
    # brilho
    d.ellipse((cx-19*s,cy-19*s,cx+19*s,cy+19*s),fill=CYAN+(60,))
    # capuz
    d.ellipse((cx-16*s,cy-16*s,cx+16*s,cy+16*s),fill=CYAN+(255,))
    if direcao=="baixo":
        d.ellipse((cx-11*s,cy-9*s,cx+11*s,cy+10*s),fill=NAVY+(255,))
        for ex in (-5,5): d.ellipse((cx+ex*s-2*s,cy-2*s,cx+ex*s+2*s,cy+3*s),fill=WHITE+(255,))
    elif direcao=="cima":
        d.ellipse((cx-8*s,cy-10*s,cx+8*s,cy+4*s),fill=(0,170,200,255))
        d.line((cx,cy-12*s,cx,cy+8*s),fill=(0,140,170,255),width=2*s)
    else:
        k=-1 if direcao=="esq" else 1
        d.ellipse((cx+k*4*s-9*s,cy-9*s,cx+k*4*s+9*s,cy+10*s),fill=NAVY+(255,))
        d.ellipse((cx+k*8*s-2*s,cy-2*s,cx+k*8*s+2*s,cy+3*s),fill=WHITE+(255,))
    return fim(im,48,48)

# Junta os 16 frames numa spritesheet 4x4 (cada linha = uma direção) e grava guardiao.png
def guardiao():
    folha=Image.new("RGBA",(48*4,48*4),(0,0,0,0))
    for r,dr in enumerate(["baixo","esq","dir","cima"]):
        for f in range(4): folha.paste(guardiao_frame(dr,f),(f*48,r*48))
    folha.save(os.path.join(IMG,"guardiao.png"))

# ---------------- Tracker-cookie (48x48, 4 frames) ----------------
# Desenha UM frame do Tracker-cookie (48x48): o corpo "esmaga e estica" e os olhos mexem-se
def tracker_frame(f):
    im=nova(48,48); d=ImageDraw.Draw(im); s=SS
    sq=[0,1.5,0,-1.5][f]                       # esmaga / estica
    cx,cy=24*s,24*s
    rx,ry=(18+sq)*s,(18-sq)*s
    d.ellipse((cx-rx-3*s,cy-ry-3*s,cx+rx+3*s,cy+ry+3*s),fill=MAG+(70,))
    d.ellipse((cx-rx,cy-ry,cx+rx,cy+ry),fill=MAG+(255,))
    for dx,dy in [(-9,-12),(11,-9),(-12,9),(10,12),(1,16),(14,2)]:
        d.ellipse((cx+dx*s-2*s,cy+dy*s-2*s,cx+dx*s+2*s,cy+dy*s+2*s),fill=(120,10,60,255))
    for ex in (-7,7):
        d.ellipse((cx+ex*s-5*s,cy-5*s,cx+ex*s+5*s,cy+5*s),fill=WHITE+(255,))
        px=[0,1,0,-1][f]
        d.ellipse((cx+(ex+px)*s-2*s,cy-3*s,cx+(ex+px)*s+2*s,cy+3*s),fill=NAVY+(255,))
    d.line((cx-13*s,cy-10*s,cx-3*s,cy-6*s),fill=NAVY+(255,),width=2*s)   # sobrancelhas zangadas
    d.line((cx+13*s,cy-10*s,cx+3*s,cy-6*s),fill=NAVY+(255,),width=2*s)
    d.arc((cx-6*s,cy+5*s,cx+6*s,cy+14*s),200,340,fill=NAVY+(255,),width=2*s)
    return fim(im,48,48)

# Junta os 4 frames numa spritesheet 1x4 e grava tracker.png
def tracker():
    folha=Image.new("RGBA",(48*4,48),(0,0,0,0))
    for f in range(4): folha.paste(tracker_frame(f),(f*48,0))
    folha.save(os.path.join(IMG,"tracker.png"))

# ---------------- Dados (chips), estações, power-ups ----------------
# Retângulo arredondado que serve de "dado" (chip_normal e chip_cifrado)
def chip(nome,fundo,borda):
    w,h=130,38; im=nova(w,h); d=ImageDraw.Draw(im); s=SS
    d.rounded_rectangle((2*s,2*s,(w-2)*s,(h-2)*s),radius=9*s,fill=fundo+(255,),outline=borda+(255,),width=3*s)
    fim(im,w,h).save(os.path.join(IMG,nome))

# Painel das estações (Encriptador = ciano, Entregar = amarelo)
def estacao(nome,cor):
    w,h=150,84; im=nova(w,h); d=ImageDraw.Draw(im); s=SS
    d.rounded_rectangle((0,0,w*s-1,h*s-1),radius=14*s,fill=cor+(40,))
    d.rounded_rectangle((3*s,3*s,(w-3)*s,(h-3)*s),radius=12*s,fill=PANEL+(235,),outline=cor+(255,),width=4*s)
    fim(im,w,h).save(os.path.join(IMG,nome))

# Ícone redondo dos power-ups (VPN e Firewall)
def powerup(nome,texto,cor):
    w=h=44; im=nova(w,h); d=ImageDraw.Draw(im); s=SS
    d.ellipse((0,0,w*s-1,h*s-1),fill=cor+(60,))
    d.ellipse((4*s,4*s,(w-4)*s,(h-4)*s),fill=NAVY+(255,),outline=cor+(255,),width=3*s)
    f=fonte(13*s); d.text((w*s//2,h*s//2),texto,font=f,fill=cor+(255,),anchor="mm")
    fim(im,w,h).save(os.path.join(IMG,nome))

# Fundo do jogo: grelha neon e contorno da arena (x 20..940, y 120..520), mais o fundo dos menus
def fundo():
    W,H=960,540
    im=Image.new("RGB",(W,H),(8,12,30)); d=ImageDraw.Draw(im)
    for x in range(0,W,40): d.line((x,0,x,H),fill=(16,22,52))
    for y in range(0,H,40): d.line((0,y,W,y),fill=(16,22,52))
    d.rounded_rectangle((20,120,940,520),radius=14,fill=(11,16,38),outline=CYAN,width=3)
    for x in range(20,940,40):
        d.line((x,121,x,519),fill=(18,26,60))
    for y in range(120,520,40):
        d.line((21,y,939,y),fill=(18,26,60))
    d.rounded_rectangle((20,120,940,520),radius=14,outline=CYAN,width=3)
    im.save(os.path.join(IMG,"fundo.png"))
    # fundo do menu: só a grelha
    m=Image.new("RGB",(W,H),(8,12,30)); dm=ImageDraw.Draw(m)
    for x in range(0,W,40): dm.line((x,0,x,H),fill=(16,22,52))
    for y in range(0,H,40): dm.line((0,y,W,y),fill=(16,22,52))
    m.save(os.path.join(IMG,"fundo_menu.png"))

# Pequeno círculo branco usado como partícula nos efeitos
def faisca():
    im=Image.new("RGBA",(8,8),(0,0,0,0)); ImageDraw.Draw(im).ellipse((0,0,7,7),fill=WHITE+(255,)); im.save(os.path.join(IMG,"faisca.png"))

# ---------------- Sons (WAV 22050 Hz, mono, 16 bit) ----------------
# --- Sons: ondas sonoras geradas por matemática (sem ficheiros de terceiros) ---
SR=22050   # taxa de amostragem (amostras por segundo)
# Valor da onda (-1 a 1) para um dado tipo: seno, quadrada, triangular ou dente de serra
def onda(tipo,fase):
    if tipo=="sin": return math.sin(fase)
    if tipo=="quad": return 1.0 if math.sin(fase)>=0 else -1.0
    if tipo=="tri": return 2/math.pi*math.asin(math.sin(fase))
    if tipo=="saw": return 2*((fase/(2*math.pi))%1)-1
# Gera uma nota: frequência (Hz), duração (s), volume, tipo de onda.
# Se f2 for dado, a frequência desliza de freq até f2 (efeito de "sweep").
def nota(freq,dur,vol=0.5,tipo="quad",f2=None,ataque=0.005):
    n=int(SR*dur); out=[]; fase=0.0
    for i in range(n):
        t=i/n; fr=freq if f2 is None else freq+(f2-freq)*t
        fase+=2*math.pi*fr/SR
        env=min(1,i/(SR*ataque))*(1-t)**1.5
        out.append(onda(tipo,fase)*vol*env)
    return out
# Silêncio de dur segundos
def silencio(dur): return [0.0]*int(SR*dur)
# Grava as amostras num ficheiro WAV (mono, 16 bits)
def guardar(nome,amostras):
    with wave.open(os.path.join(AUD,nome),"w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h",int(max(-1,min(1,a))*32000)) for a in amostras))
# Junta vários sons um a seguir ao outro
def seq(*partes):
    r=[]
    for p in partes: r+=p
    return r
# Converte uma nota MIDI (ex.: 69 = Lá 440 Hz) na sua frequência em Hz
def freq(n): return 440*2**((n-69)/12)   # n = nota MIDI

# Cria todos os efeitos sonoros e a música de fundo
def sons():
    guardar("recolher.wav",seq(nota(660,0.06,0.4),nota(880,0.09,0.4)))
    guardar("encriptar.wav",seq(*[nota(freq(m),0.09,0.35,"tri") for m in (72,76,79,84)]))
    guardar("entregar.wav",seq(nota(freq(79),0.1,0.4,"sin"),nota(freq(86),0.22,0.4,"sin")))
    guardar("roubo.wav",nota(300,0.35,0.5,"saw",f2=70))
    guardar("erro.wav",seq(nota(180,0.12,0.45),silencio(0.04),nota(150,0.18,0.45)))
    guardar("apagar.wav",nota(700,0.18,0.4,"tri",f2=150))   # som de "apagar": desce de tom
    guardar("clique.wav",nota(900,0.04,0.3,"quad"))
    guardar("pedido.wav",seq(*[nota(freq(m),0.08,0.35,"quad") for m in (67,71,74,79,83)]))
    guardar("vitoria.wav",seq(*[nota(freq(m),0.14,0.4,"tri") for m in (72,76,79,84,88)],nota(freq(91),0.4,0.4,"tri")))
    guardar("derrota.wav",seq(*[nota(freq(m),0.2,0.4,"tri") for m in (67,64,60,55)],nota(freq(48),0.5,0.4,"saw")))
    # música de fundo: 8 s, loop (Lá menor), baixo + arpejo
    BPM_PASSO=0.25; passos=32; total=int(SR*BPM_PASSO*passos); mus=[0.0]*total
    baixos=[45,45,41,43]  # A2 A2 F2 G2 (cada um dura 8 passos)
    arp=[0,3,7,12,7,3,0,3]  # intervalos do arpejo
    for p in range(passos):
        b=baixos[p//8]; base=int(SR*BPM_PASSO*p)
        for i,a in enumerate(nota(freq(b),BPM_PASSO,0.22,"tri")): mus[base+i]+=a
        m=b+24+arp[p%8]
        for i,a in enumerate(nota(freq(m),BPM_PASSO*0.8,0.10,"quad")): mus[base+i]+=a
    guardar("musica.wav",mus)

# Ponto de entrada: gera tudo quando o script é executado
if __name__=="__main__":
    guardiao(); tracker()
    chip("chip_normal.png",PANEL,WHITE); chip("chip_cifrado.png",CYAN,WHITE)
    estacao("estacao_encriptar.png",CYAN); estacao("estacao_entregar.png",YEL); estacao("estacao_apagar.png",MAG)
    powerup("powerup_vpn.png","VPN",YEL); powerup("powerup_firewall.png","FW",YEL)
    fundo(); faisca(); sons()
    print("Assets gerados em", os.path.join(RAIZ,"assets"))
