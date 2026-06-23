from PIL import Image, ImageDraw
import os

SRC = "/mnt/user-data/uploads/IMG_2547.jpeg"
OUT = os.path.join(os.path.dirname(__file__), "..", "public")
ASSET = os.path.join(os.path.dirname(__file__), "..", "src", "assets")
os.makedirs(OUT, exist_ok=True); os.makedirs(ASSET, exist_ok=True)
NAVY900=(21,41,74); NAVY700=(43,74,115)
def lerp(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))

im = Image.open(SRC).convert("RGBA"); px = im.load(); w,h = im.size
for y in range(h):
    for x in range(w):
        r,g,b,a = px[x,y]; m = min(r,g,b)
        if r>238 and g>238 and b>238: px[x,y]=(r,g,b,0)
        elif m>225: px[x,y]=(r,g,b,max(0,255-int((m-225)/30*255)))
im = im.crop(im.getbbox())
im.save(os.path.join(OUT,"logo-full.png")); im.save(os.path.join(ASSET,"logo-full.png"))
print("full:",im.size)

W,H = im.size
mark = im.crop((0,0,W,int(H*0.60))); mark = mark.crop(mark.getbbox())
ms = max(mark.size); sq = Image.new("RGBA",(ms,ms),(0,0,0,0))
sq.paste(mark,((ms-mark.size[0])//2,(ms-mark.size[1])//2),mark)
sq.save(os.path.join(OUT,"logo-mark.png")); sq.save(os.path.join(ASSET,"logo-mark.png"))
print("mark:",sq.size)

def tint_white(img):
    out=img.copy(); p=out.load()
    for y in range(out.size[1]):
        for x in range(out.size[0]):
            r,g,b,a=p[x,y]
            if a>0: p[x,y]=(255,255,255,a)
    return out
wmark = tint_white(sq); wmark.save(os.path.join(OUT,"logo-mark-white.png")); wmark.save(os.path.join(ASSET,"logo-mark-white.png"))
wfull = tint_white(im); wfull.save(os.path.join(OUT,"logo-full-white.png")); wfull.save(os.path.join(ASSET,"logo-full-white.png"))

def make_icon(size,maskable,name):
    img=Image.new("RGBA",(size,size),(0,0,0,0))
    grad=Image.new("RGB",(size,size)); gd=ImageDraw.Draw(grad)
    for y in range(size): gd.line([(0,y),(size,y)],fill=lerp(NAVY700,NAVY900,y/size))
    radius=0 if maskable else int(size*0.225)
    mask=Image.new("L",(size,size),0); ImageDraw.Draw(mask).rounded_rectangle([0,0,size,size],radius=radius,fill=255)
    img.paste(grad,(0,0),mask)
    inset=size*0.30 if maskable else size*0.20; box=int(size-inset*2)
    m=wmark.resize((box,box),Image.LANCZOS); img.alpha_composite(m,(int(inset),int((size-box)/2)))
    img.save(os.path.join(OUT,name))
for s,mk,n in [(192,False,"icon-192.png"),(512,False,"icon-512.png"),(512,True,"icon-maskable.png"),(180,False,"apple-touch-icon.png"),(64,False,"favicon-64.png")]:
    make_icon(s,mk,n)

def make_splash(W,H,name):
    img=Image.new("RGB",(W,H)); d=ImageDraw.Draw(img)
    for y in range(H): d.line([(0,y),(W,y)],fill=lerp(NAVY700,NAVY900,y/H))
    s=int(min(W,H)*0.30); m=wmark.resize((s,s),Image.LANCZOS)
    img.paste(m,((W-s)//2,(H-s)//2-int(s*0.35)),m)
    wm=wfull.crop((0,int(wfull.size[1]*0.62),wfull.size[0],wfull.size[1])); wm=wm.crop(wm.getbbox())
    tw=int(W*0.62); th=int(tw*wm.size[1]/wm.size[0]); wm=wm.resize((tw,th),Image.LANCZOS)
    img.paste(wm,((W-tw)//2,(H-s)//2+int(s*0.62)),wm)
    img.save(os.path.join(OUT,name))
make_splash(1170,2532,"splash.png")
print("done:",sorted(os.listdir(OUT)))
