from PIL import Image, ImageDraw, ImageFilter
import os

SRC = "/mnt/user-data/uploads/IMG_2547.jpeg"
OUT = os.path.join(os.path.dirname(__file__), "..", "public")
BRAND = os.path.join(os.path.dirname(__file__), "..", "src", "assets")
os.makedirs(BRAND, exist_ok=True)

NAVY900=(21,41,74); NAVY700=(43,74,115)

def lerp(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))

def whiten_to_alpha(im, thresh=238):
    """Make near-white pixels transparent for clean placement on any bg."""
    im = im.convert("RGBA")
    px = im.getdata()
    out = []
    for r,g,b,a in px:
        if r>=thresh and g>=thresh and b>=thresh:
            out.append((r,g,b,0))
        else:
            # soft edge: partially fade light grays
            m = min(r,g,b)
            if m>210:
                out.append((r,g,b,int((255-m)/ (255-210) *255)))
            else:
                out.append((r,g,b,255))
    im.putdata(out)
    return im

def autocrop(im, pad=0):
    bbox = im.getbbox()
    if bbox:
        l,t,r,b = bbox
        l=max(0,l-pad); t=max(0,t-pad); r=min(im.width,r+pad); b=min(im.height,b+pad)
        return im.crop((l,t,r,b))
    return im

# ---- 1. Full transparent logo (wordmark + mark) ----
full = whiten_to_alpha(Image.open(SRC))
full = autocrop(full, pad=6)
full.save(os.path.join(BRAND, "logo-full.png"))
# white version for dark backgrounds (recolor dark pixels -> white, keep alpha)
def to_white(im):
    im=im.convert("RGBA"); d=im.getdata(); out=[]
    for r,g,b,a in d:
        out.append((255,255,255,a))
    im2=Image.new("RGBA",im.size); im2.putdata(out); return im2
full_white = to_white(full)
full_white.save(os.path.join(BRAND, "logo-full-white.png"))
print("full logo", full.size)

# ---- 2. Mark-only crop (just the roof house, left portion above wordmark) ----
# The roof mark sits in the upper area. Crop the icon region from the original.
base = whiten_to_alpha(Image.open(SRC))
base = autocrop(base, pad=0)
W,H = base.size
# Wordmark occupies bottom band; roof mark is the top ~62% and horizontally centered group
mark = base.crop((int(W*0.16), 0, int(W*0.84), int(H*0.60)))
mark = autocrop(mark, pad=4)
mark.save(os.path.join(BRAND, "logo-mark.png"))
mark_white = to_white(mark)
mark_white.save(os.path.join(BRAND, "logo-mark-white.png"))
print("mark", mark.size)

# ---- 3. App icons: navy rounded tile with the real mark centered ----
def make_icon(size, maskable=False, name=None):
    img = Image.new("RGBA",(size,size),(0,0,0,0))
    grad = Image.new("RGB",(size,size))
    gd = ImageDraw.Draw(grad)
    for y in range(size):
        gd.line([(0,y),(size,y)], fill=lerp(NAVY700,NAVY900,y/size))
    radius = 0 if maskable else int(size*0.225)
    msk = Image.new("L",(size,size),0)
    ImageDraw.Draw(msk).rounded_rectangle([0,0,size,size], radius=radius, fill=255)
    img.paste(grad,(0,0),msk)
    # place WHITE mark so it reads on navy
    inset = size*0.30 if maskable else size*0.20
    box = int(size - inset*2)
    m = mark_white.copy()
    ratio = min(box/m.width, box/m.height)
    m = m.resize((int(m.width*ratio), int(m.height*ratio)), Image.LANCZOS)
    img.alpha_composite(m, ((size-m.width)//2, (size-m.height)//2))
    img.save(os.path.join(OUT,name))

make_icon(192,False,"icon-192.png")
make_icon(512,False,"icon-512.png")
make_icon(512,True,"icon-maskable.png")
make_icon(180,False,"apple-touch-icon.png")
make_icon(64,False,"favicon-64.png")

# ---- 4. Splash: navy gradient + real white logo centered ----
def make_splash(w,h,name):
    img=Image.new("RGB",(w,h)); d=ImageDraw.Draw(img)
    for y in range(h): d.line([(0,y),(w,y)], fill=lerp(NAVY700,NAVY900,y/h))
    img=img.convert("RGBA")
    lw=int(w*0.62)
    lg=full_white.copy()
    ratio=lw/lg.width
    lg=lg.resize((lw,int(lg.height*ratio)), Image.LANCZOS)
    img.alpha_composite(lg, ((w-lg.width)//2,(h-lg.height)//2))
    img.convert("RGB").save(os.path.join(OUT,name))

make_splash(1170,2532,"splash.png")
print("assets done:", sorted(os.listdir(OUT)))
