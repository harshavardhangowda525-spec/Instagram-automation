"""Trims each cut-out picture and saves it to public/people. Run from the repository: python daily/people/trim.py <folder>"""
from PIL import Image,ImageFilter
import glob,os,sys
P='public/people/'
for f in glob.glob(sys.argv[1]+'/*.png'):
    o=P+os.path.basename(f)[:-3]+'webp'
    if os.path.exists(o): continue
    i=Image.open(f).convert('RGBA'); a=i.split()[3].filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.6)); i.putalpha(a)
    b=a.point(lambda v:255 if v>40 else 0).getbbox(); c=i.width//2; h=max(c-b[0],b[2]-c)
    i.crop((c-h,max(0,b[1]-6),c+h,b[3])).save(o,quality=92); print(os.path.basename(o),b,i.size)
