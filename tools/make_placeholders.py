"""Generates tonal PLACEHOLDER images (not photographs). Replace each with a real photo of the same filename."""
from PIL import Image, ImageFilter
import numpy as np, os
OUT=os.path.join(os.path.dirname(__file__),'..','assets','images')
def make(name,w,h,seed,angle=0.6,glow=(0.7,0.35)):
    r=np.random.default_rng(seed)
    def noise(s):
        n=r.random((max(2,h//s),max(2,w//s)))
        return np.asarray(Image.fromarray((n*255).astype('uint8')).resize((w,h),Image.BICUBIC),float)/255
    f=0.5*noise(300)+0.3*noise(120)+0.2*noise(40)
    y,x=np.mgrid[0:h,0:w];x=x/w;y=y/h
    d=np.sqrt(((x-glow[0])*1.3)**2+(y-glow[1])**2)
    beam=np.exp(-((x*np.cos(angle)+y*np.sin(angle)-0.55)**2)/0.012)
    L=0.10+0.55*np.exp(-d*3.2)+0.25*beam*f+0.22*f**2
    L=np.clip(L*(1-0.55*(((x-.5)**2+(y-.5)**2)*2))+r.normal(0,0.012,(h,w)),0,1)
    stops=[(0,(24,23,21)),(0.25,(40,35,27)),(0.55,(110,88,42)),(0.85,(201,162,76)),(1,(226,200,140))]
    o=np.zeros((h,w,3))
    for (a,ca),(b,cb) in zip(stops,stops[1:]):
        m=(L>=a)&(L<=b);t=((L-a)/(b-a))[m]
        for i in range(3): o[...,i][m]=ca[i]+(cb[i]-ca[i])*t
    Image.fromarray(o.astype('uint8')).filter(ImageFilter.GaussianBlur(1)).save(os.path.join(OUT,name+'.jpg'),quality=74,optimize=True,progressive=True)
if __name__=='__main__':
    for i,(n,w,h) in enumerate([('page-about',1920,900),('page-what-we-do',1920,900),('page-where-we-operate',1920,900),('page-gold-in-ghana',1920,900),('page-compliance',1920,900),('page-contact',1920,900),
        ('about-overview',1200,1400),('where-ghana',1200,1400),('ghana-regions',1400,1000),('ghana-mining-process',1400,1000)]):
        make(n,w,h,40+i,0.3+0.12*i,(0.25+0.07*i%0.6,0.3+0.05*i%0.5))
