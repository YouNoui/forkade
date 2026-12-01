"""Compose original geometric Sky Hop store art; never writes the normal site.

Usage: python tools/build_portal_covers.py OUTPUT_DIRECTORY
Pillow is already a project generator dependency.
"""
import math, pathlib, sys
from PIL import Image, ImageDraw, ImageFont

def build(folder):
    folder=pathlib.Path(folder);folder.mkdir(parents=True,exist_ok=True)
    for name,w,h in [('landscape',1920,1080),('portrait',800,1200),('square',800,800)]:
        scale=2;im=Image.new('RGB',(w*scale,h*scale));d=ImageDraw.Draw(im)
        def box(xy,fill,r=0,outline=None,width=1):
            d.rounded_rectangle(tuple(round(v*scale) for v in xy),radius=r*scale,fill=fill,outline=outline,width=width*scale)
        for y in range(h*scale):
            t=y/(h*scale);d.line((0,y,w*scale,y),fill=(10+int(8*t),12+int(12*t),28+int(22*t)))
        # Original cloud silhouettes and sparks echo the game's procedural sky.
        for cx,cy,r in [(w*.05,h*.55,w*.16),(w*.93,h*.34,w*.17),(w*.44,h*.96,w*.22)]:
            for dx,dy,rr in [(-.7,0,.65),(0,-.25,.85),(.8,.05,.6)]:
                x,y=cx+dx*r,cy+dy*r
                d.ellipse(((x-rr*r)*scale,(y-rr*r*.55)*scale,(x+rr*r)*scale,(y+rr*r*.55)*scale),fill='#123143')
        unit=min(w,h);title_size=int(w*.15 if w<=h else w*.105)
        fontpath=next(p for p in [pathlib.Path('C:/Windows/Fonts/consolab.ttf'),pathlib.Path('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')] if p.exists())
        font=ImageFont.truetype(str(fontpath),title_size*scale)
        title='Sky Hop';tw=d.textlength(title,font=font);d.text(((w*scale-tw)/2,h*.10*scale),title,font=font,fill='#eafaff',stroke_width=scale,stroke_fill='#22e1ff')
        # Rising islands, a dashed echo and the actual simple Sky Hop character.
        left=w*.06;right=w*.64;ground=h*.84;upper=h*.57;pw=w*.29
        for x,y in [(left,ground),(right,upper)]:
            box((x,y,x+pw,y+unit*.055),'#143944',unit*.012, '#22e1ff',3)
            box((x,y,x+pw,y+unit*.008),'#9af7ff',unit*.004)
            for i in range(3):box((x+pw*.18+i*pw*.22,y+unit*.07,x+pw*.25+i*pw*.22,y+unit*.075),'#24525a',2)
        def person(cx,cy,size,echo=False):
            col='#a99ae9' if echo else '#22e1ff';ink='#17243e'
            d.line((cx*scale,(cy-size)*scale,cx*scale,(cy-size*1.22)*scale),fill=col,width=4*scale)
            rr=size*.055;d.ellipse(((cx-rr)*scale,(cy-size*1.22-rr)*scale,(cx+rr)*scale,(cy-size*1.22+rr)*scale),fill='#ff3ea5')
            box((cx-size*.5,cy-size,cx+size*.5,cy),col,size*.18)
            box((cx-size*.34,cy-size*.66,cx+size*.34,cy-size*.34),ink,size*.09)
            box((cx+size*.13,cy-size*.58,cx+size*.23,cy-size*.47),'#ffffff',size*.04)
        ex,ey=w*.47,h*.68;size=unit*.16
        person(ex,ey,size,True)
        for i in range(8):box((ex-size*.65+i*size*.18,ey+size*.07,ex-size*.55+i*size*.18,ey+size*.095),'#b4a0f4',2)
        person(w*.70,h*.47,size*1.12)
        # Broad, quiet motion arcs make the mechanic legible at thumbnail size.
        for i in range(8):
            t=i/8;x=w*.24+(w*.35)*t;y=ground-unit*.10-unit*.32*math.sin(t*math.pi*.75)
            d.ellipse(((x-3)*scale,(y-3)*scale,(x+3)*scale,(y+3)*scale),fill='#7c7caf')
        im.resize((w,h),Image.Resampling.LANCZOS).save(folder/f'cover-{name}.png',optimize=True)

if __name__=='__main__':build(sys.argv[1])
