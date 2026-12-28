"""Original Retro Rockets mission and rank insignia. Rendered with Pillow.
50s: limited spot inks, bold lithographic space-book shapes.
80s: dark phosphor silhouettes, wireframe contours, amber signals.
90s: hand-shaped 48px sprites, hard pixels and limited arcade palette.
No external insignia, logos or copyrighted designs.
"""
from pathlib import Path
from PIL import Image, ImageDraw
import math, random
ROOT=Path(__file__).resolve().parents[1]/"dist"/"patches"
PALETTES={
"50s":dict(ink="#172d3a",navy="#173b4c",shade="#24505b",light="#eee0bf",white="#fff0cf",gold="#eab75e",red="#c64d3b",teal="#6ca6a0",blue="#397c89",muted="#9eab9b"),
"80s":dict(ink="#010e08",navy="#031d10",shade="#0a3720",light="#7affad",white="#bcffce",gold="#ffc04d",red="#ff7758",teal="#4dca8b",blue="#1d975d",muted="#237b4d"),
"90s":dict(ink="#122333",navy="#1a3b54",shade="#315f7b",light="#bed9e7",white="#fff1ce",gold="#ffcb64",red="#e9774c",teal="#73e4c3",blue="#48a5c5",muted="#7395aa")}
def points(cx,cy,r,n,rot=-90):
    return [(cx+r*math.cos(math.radians(rot+360*i/n)),cy+r*math.sin(math.radians(rot+360*i/n))) for i in range(n)]
def star(cx,cy,r,inner=None,n=5,rot=-90):
    inner=inner or r*.43
    return [(cx+(r if i%2==0 else inner)*math.cos(math.radians(rot+180*i/n)),cy+(r if i%2==0 else inner)*math.sin(math.radians(rot+180*i/n))) for i in range(n*2)]
def scaled(ps,k,cx=48,cy=48): return [(cx+(x-cx)*k,cy+(y-cy)*k) for x,y in ps]
SHAPES={
"circle":points(48,48,44,48),
"hex":[(48,3),(87,24),(87,72),(48,93),(9,72),(9,24)],
"shield":[(12,9),(84,9),(87,48),(78,69),(48,92),(18,69),(9,48)],
"delta":[(48,3),(89,73),(75,88),(21,88),(7,73)],
"oct":[(26,5),(70,5),(91,26),(91,70),(70,91),(26,91),(5,70),(5,26)],
"diamond":[(48,3),(91,38),(91,62),(48,93),(5,62),(5,38)],
"rock":[(35,5),(65,5),(88,24),(92,57),(74,87),(38,92),(10,73),(4,40),(18,17)],
"wings":[(5,25),(30,25),(48,8),(66,25),(91,25),(91,51),(76,67),(48,91),(20,67),(5,51)],
"star":[(48,3),(61,22),(82,15),(80,38),(94,48),(80,58),(82,81),(61,74),(48,93),(35,74),(14,81),(16,58),(2,48),(16,38),(14,15),(35,22)]}
SPEC={
"first":("circle","gold"),"tower":("hex","teal"),"sea":("circle","blue"),"moon":("circle","light"),"mars":("delta","red"),"station":("diamond","teal"),"asteroid":("rock","light"),
"precision":("oct","gold"),"fumes":("delta","gold"),"all":("hex","teal"),"qualified":("wings","light"),"career":("shield","gold"),"flawless":("shield","teal"),"ace":("star","gold"),
"ds1":("circle","blue"),"cargo":("hex","gold"),"untouchable":("shield","teal"),"ds5":("diamond","gold")}
SPEC.update({'second-chance': ('circle', 'teal'), 'booster-specialist': ('hex', 'light'), 'orbiter-specialist': ('hex', 'blue'), 'solo': ('diamond', 'teal'), 'double-trouble': ('wings', 'gold'), 'test-pilot': ('shield', 'blue'), 'chopstick': ('hex', 'gold'), 'perfect-storm': ('oct', 'blue'), 'small-step': ('circle', 'light'), 'red-veteran': ('delta', 'red'), 'orbital-mechanic': ('diamond', 'gold'), 'cosmic-cowboy': ('rock', 'gold'), 'feather': ('circle', 'teal'), 'on-target': ('oct', 'red'), 'fuel-miser': ('shield', 'teal'), 'clock': ('oct', 'gold'), 'golden-pair': ('wings', 'gold'), 'cool-pressure': ('shield', 'blue'), 'never-give-up': ('shield', 'red'), 'golden-career': ('star', 'gold'), 'odds': ('star', 'red'), 'race-clock': ('diamond', 'gold'), 'double-qualification': ('wings', 'teal'), 'distinguished': ('star', 'light'), 'ds3': ('diamond', 'teal'), 'ds10': ('star', 'blue'), 'courier': ('hex', 'gold'), 'haulier': ('shield', 'gold'), 'freight-master': ('star', 'gold'), 'pristine': ('diamond', 'light'), 'gravity-defier': ('circle', 'teal'), 'wormhole-wrangler': ('hex', 'blue'), 'close-encounters': ('oct', 'red'), 'rift-rider': ('diamond', 'teal'), 'laser-ace': ('delta', 'red'), 'force-nature': ('circle', 'teal'), 'frequent-flyer': ('shield', 'teal'), 'space-veteran': ('hex', 'light'), 'centurion': ('star', 'gold'), 'flight-hours': ('circle', 'blue'), 'living-legend': ('star', 'teal'), 'master-flight': ('star', 'gold')})
RARITY={'first': 'bronze', 'tower': 'bronze', 'sea': 'bronze', 'moon': 'bronze', 'mars': 'bronze', 'station': 'bronze', 'asteroid': 'bronze', 'precision': 'silver', 'fumes': 'silver', 'all': 'silver', 'qualified': 'gold', 'career': 'silver', 'flawless': 'gold', 'ace': 'platinum', 'ds1': 'bronze', 'cargo': 'silver', 'untouchable': 'silver', 'ds5': 'gold', 'second-chance': 'bronze', 'booster-specialist': 'silver', 'orbiter-specialist': 'silver', 'solo': 'silver', 'double-trouble': 'bronze', 'test-pilot': 'bronze', 'chopstick': 'gold', 'perfect-storm': 'gold', 'small-step': 'silver', 'red-veteran': 'silver', 'orbital-mechanic': 'gold', 'cosmic-cowboy': 'silver', 'feather': 'bronze', 'on-target': 'silver', 'fuel-miser': 'silver', 'clock': 'silver', 'golden-pair': 'gold', 'cool-pressure': 'gold', 'never-give-up': 'silver', 'golden-career': 'gold', 'odds': 'platinum', 'race-clock': 'gold', 'double-qualification': 'gold', 'distinguished': 'platinum', 'ds3': 'silver', 'ds10': 'platinum', 'courier': 'silver', 'haulier': 'gold', 'freight-master': 'platinum', 'pristine': 'gold', 'gravity-defier': 'bronze', 'wormhole-wrangler': 'gold', 'close-encounters': 'silver', 'rift-rider': 'silver', 'laser-ace': 'gold', 'force-nature': 'gold', 'frequent-flyer': 'bronze', 'space-veteran': 'silver', 'centurion': 'gold', 'flight-hours': 'silver', 'living-legend': 'platinum', 'master-flight': 'platinum'}
SPEC["school-graduate"]=("wings","gold")
RARITY["school-graduate"]="silver"
RANKS=["recruit","flight-officer","lieutenant","captain","commander","flight-director"]
class Art:
    def __init__(self,skin):
        self.skin=skin;self.p=dict(PALETTES[skin]);self.rarity=None;self.k=.5 if skin=="90s" else 3
        self.n=int(96*self.k);self.im=Image.new("RGBA",(self.n,self.n));self.d=ImageDraw.Draw(self.im)
    def c(self,c): return self.p.get(c,c) if c else None
    def xy(self,p): return tuple(round(v*self.k) for v in p)
    def poly(self,ps,f=None,s=None,w=1.5):
        ps=[self.xy(p) for p in ps];self.d.polygon(ps,fill=self.c(f))
        if s:self.d.line(ps+[ps[0]],fill=self.c(s),width=max(1,round(w*self.k)),joint="curve" if self.skin!="90s" else None)
    def line(self,ps,c="light",w=2):
        self.d.line([self.xy(p) for p in ps],fill=self.c(c),width=max(1,round(w*self.k)),joint="curve" if self.skin!="90s" else None)
    def ellipse(self,box,f=None,s=None,w=1.5):
        self.d.ellipse(self.xy(box),fill=self.c(f),outline=self.c(s),width=max(1,round(w*self.k)))
    def rect(self,box,f=None,s=None,w=1.5):
        self.d.rectangle(self.xy(box),fill=self.c(f),outline=self.c(s),width=max(1,round(w*self.k)))
    def shape(self,ps,f,s="light",w=1.6):
        # The 80s departs from solid ink and sprite shading: it is line art on the CRT.
        self.poly(ps,"navy" if self.skin=="80s" else f,s if self.skin=="80s" else "ink",w)
    def disk(self,x,y,r,f,s="light",w=1.8):
        self.ellipse((x-r,y-r,x+r,y+r),"navy" if self.skin=="80s" else f,s if self.skin=="80s" else "ink",w)
    def spark(self,x,y,r=3,col="gold"):
        self.poly(star(x,y,r,r*.27,4),col)
    def badge(self,kind,col):
        ps=SHAPES[kind]
        if self.rarity:
            rims={"50s":{"bronze":"#b77d56","silver":"#b6c4bd","gold":"#eab75e","platinum":"#75bac6"},"80s":{"bronze":"#43b878","silver":"#9dffd0","gold":"#ffc04d","platinum":"#74eeef"},"90s":{"bronze":"#d18b63","silver":"#bed9e7","gold":"#ffcb64","platinum":"#7eece8"}}
            self.p["rim"]=rims[self.skin][self.rarity];col="rim"
        if self.skin=="90s":
            self.poly([(x+1,y+2) for x,y in ps],"ink")
            self.poly(ps,"ink","muted",2.4)
            self.poly(scaled(ps,.91),col)
            self.poly(scaled(ps,.82),"navy")
            # Deliberately hard-edged highlights give the border the feel of a game cartridge medal.
            for a,b in zip(ps,ps[1:]+ps[:1]):
                if (a[1]+b[1])/2<33:self.line([(a[0]*.91+4.32,a[1]*.91+4.32),(b[0]*.91+4.32,b[1]*.91+4.32)],"white",2.2)
        elif self.skin=="80s":
            self.poly(ps,"ink",col,2)
            self.poly(scaled(ps,.91),"navy","muted",1)
            for x,y in [(48,15),(48,81)]:self.rect((x-1,y-1,x+1,y+1),col)
        else:
            self.poly(ps,"ink","ink",2.2)
            self.poly(scaled(ps,.96),col,"ink",1.3)
            self.poly(scaled(ps,.82),"navy","light",1.1)
            # Fine radial stitching/printed dash around the rim, not a borrowed NASA patch.
            for i in range(len(ps)):
                if kind=="circle" and i%2:continue
                a,b=ps[i],ps[(i+1)%len(ps)]
                if kind=="circle":
                    x,y=48+(a[0]-48)*.89,48+(a[1]-48)*.89
                    self.ellipse((x-.65,y-.65,x+.65,y+.65),"light")
    def rocket(self,x,y,scale=1,angle=0,flame=True):
        a=math.radians(angle)
        def T(ps):return [(x+scale*(u*math.cos(a)-v*math.sin(a)),y+scale*(u*math.sin(a)+v*math.cos(a))) for u,v in ps]
        if flame:
            self.poly(T([(-5,17),(0,32),(5,17),(0,20)]),"red")
            self.poly(T([(-2.5,17),(0,26),(2.5,17)]),"gold")
        self.shape(T([(-5,8),(-12,18),(-5,17),(5,17),(12,18),(5,8)]),"red","light",1.4)
        self.shape(T([(0,-24),(-6,-14),(-6,17),(6,17),(6,-14)]),"light","white",1.8)
        if self.skin!="80s":self.poly(T([(1,-13),(5,-9),(5,15),(1,15)]),"muted")
        self.line(T([(-5,7),(5,7)]),"red",2.8)
        self.shape(T([(-4,-11),(4,-11),(4,-5),(-4,-5)]),"blue","teal",1.3)
        self.line(T([(-4,17),(4,17)]),"gold",2)
    def planet(self,x,y,r,kind="moon"):
        f="light" if kind=="moon" else "red" if kind=="mars" else "blue"
        self.disk(x,y,r,f,"light",1.7)
        if kind=="moon":
            for dx,dy,cr in [(-.42,-.31,.21),(.35,-.3,.14),(.17,.28,.25),(-.54,.34,.11)]:self.ellipse((x+r*(dx-cr),y+r*(dy-cr),x+r*(dx+cr),y+r*(dy+cr)),"muted" if self.skin!="80s" else "navy","muted",1)
        elif kind=="mars":
            self.shape([(x-r*.72,y-r*.05),(x-r*.43,y-r*.43),(x+r*.1,y-r*.34),(x+r*.53,y-r*.04),(x+r*.57,y+r*.25),(x-.04*r,y+r*.05)],"gold","gold",1.3)
            self.line([(x-r*.52,y+r*.49),(x+r*.05,y+r*.59),(x+r*.49,y+r*.36)],"muted",1.7)
        else:
            self.shape([(x-r*.64,y-r*.5),(x-r*.2,y-r*.72),(x+r*.1,y-r*.3),(x-r*.04,y+r*.09),(x-r*.47,y+r*.3)],"teal","teal",1.3)
            self.shape([(x+r*.18,y+r*.19),(x+r*.7,y+r*.03),(x+r*.47,y+r*.53),(x+r*.12,y+r*.7)],"teal","teal",1.3)
    def orbit(self,x,y,rx,ry,angle=-26,col="gold"):
        a=math.radians(angle)
        pts=[(x+rx*math.cos(t)*math.cos(a)-ry*math.sin(t)*math.sin(a),y+rx*math.cos(t)*math.sin(a)+ry*math.sin(t)*math.cos(a)) for t in [i*math.pi/40 for i in range(81)]]
        self.line(pts,col,1.8)
    def wings(self,cx,cy,scale=1,col="light"):
        for direction in [-1,1]:
            def T(ps):return [(cx+direction*x*scale,cy+y*scale) for x,y in ps]
            self.shape(T([(8,-7),(30,-10),(26,-1),(15,5),(8,5)]),col,col,1.4)
            self.line(T([(12,-1),(24,-4)]),"muted",1.4)
            self.line(T([(12,4),(20,1)]),"muted",1.4)
    def station(self,x,y,scale=1):
        def T(ps):return [(x+u*scale,y+v*scale) for u,v in ps]
        self.line(T([(-28,0),(28,0)]),"gold",3)
        for cx in [-20,20]:
            self.shape(T([(cx-8,-13),(cx+8,-13),(cx+8,13),(cx-8,13)]),"blue","teal",1.5)
            for dy in [-7,0,7]:self.line(T([(cx-7,dy),(cx+7,dy)]),"light",1.2)
            self.line(T([(cx,-13),(cx,13)]),"muted",1.3)
        self.shape(T([(-6,-9),(6,-9),(9,-5),(9,7),(-9,7),(-9,-5)]),"light","white",1.5)
        self.shape(T([(-3,-16),(3,-16),(3,-9),(-3,-9)]),"gold","gold",1.3)
    def tower(self):
        self.shape([(58,24),(68,24),(68,76),(58,76)],"light","teal",1.7)
        self.line([(63,24),(63,17)],"gold",2)
        for y in range(26,69,10):self.line([(59,y),(67,y+9),(59,y+9)],"muted",1.3)
        for y in [34,48]:
            self.shape([(32,y),(58,y),(58,y+6),(35,y+4)],"red","gold",1.5)
        self.rocket(42,49,.62,0,False)
        self.line([(23,76),(75,76)],"light",2)
        self.spark(25,27,4)
    def rank(self,i):
        # Six distinctive ranks use growing ribbons, chevrons, stars and wings.
        frame=["shield","shield","hex","wings","shield","star"][i]
        border=["muted","teal","light","gold","red","gold"][i]
        self.badge(frame,border)
        if i==0:
            self.shape([(28,39),(48,53),(68,39),(68,48),(48,65),(28,48)],"light","teal",2)
            self.spark(48,29,5,"teal")
        if i==1:
            for y in [32,46]:self.shape([(27,y),(48,y+13),(69,y),(69,y+7),(48,y+21),(27,y+7)],"teal","light",1.6)
            self.spark(48,23,4)
        if i==2:
            for y in [29,41,53]: self.shape([(25,y),(48,y+11),(71,y),(71,y+6),(48,y+17),(25,y+6)],"light","teal",1.6)
        if i==3:
            self.wings(48,48,1.01,"light");self.disk(48,48,15,"gold","gold",1.6);self.poly(star(48,48,11),"ink" if self.skin!="80s" else "gold")
        if i==4:
            self.wings(48,48,.94,"gold");self.shape([(48,30),(62,36),(60,55),(48,65),(36,55),(34,36)],"red","gold",1.9);self.poly(star(48,46,9),"gold")
            self.spark(48,21,5)
        if i==5:
            self.wings(48,47,.98,"gold");self.disk(48,47,20,"teal","gold",2);self.poly(star(48,47,16),"gold","ink" if self.skin!="80s" else "light",1.2)
            self.spark(48,72,5);self.spark(25,28,4);self.spark(71,28,4)
    def patch(self,id):
        form,col=SPEC[id];self.rarity=RARITY[id];self.badge(form,col)
        if id=="school-graduate":
            self.wings(48,50,.92,"gold");self.disk(48,49,22,"teal","light",2);self.rocket(48,46,.65,0,False);self.spark(48,20,5);self.line([(36,70),(48,77),(60,70)],"gold",2.5)
        elif id=="first":
            self.disk(48,65,21,"blue","teal");self.rocket(49,43,.9,24);self.spark(24,28,5);self.spark(70,23,3)
        elif id=="tower":self.tower()
        elif id=="sea":
            self.spark(64,27,5);self.ellipse((25,29,38,42),"light");self.ellipse((29,27,41,39),"navy")
            self.shape([(26,59),(70,59),(63,70),(35,70)],"red","light",1.7)
            self.line([(35,56),(61,56)],"gold",3)
            for y in [73,78]:
                self.line([(26,y),(35,y+2),(44,y),(53,y+2),(62,y),(70,y+2)],"blue",2.4)
            self.rocket(48,41,.63,0,True)
        elif id=="moon":
            self.planet(47,57,25);self.rocket(51,34,.55,-12,False);self.spark(71,26,4)
        elif id=="mars":
            self.disk(48,59,23,"red","gold",1.6)
            self.shape([(28,65),(35,51),(43,44),(54,44),(60,49),(67,65)],"gold","gold",1.6)
            self.line([(25,67),(39,64),(48,68),(59,64),(71,68)],"muted",1.6)
            self.rocket(48,35,.58,0,False)
        elif id=="station":
            self.orbit(48,48,31,11,-39,"muted");self.station(48,49,.95)
            self.spark(48,23,4);self.spark(48,73,3)
        elif id=="asteroid":
            self.shape([(19,57),(27,43),(48,36),(67,42),(79,56),(72,72),(50,80),(29,73)],"muted","light",1.8)
            self.ellipse((28,56,39,63),"navy","light",1.3);self.ellipse((59,64,69,72),"shade","light",1.3)
            self.line([(42,40),(59,39)],"gold",4);self.rocket(50,27,.56,12,False)
            self.spark(22,31,3)
        elif id=="precision":
            for r in [29,21,12]:self.ellipse((48-r,48-r,48+r,48+r),None,"muted" if r==29 else "teal",2)
            self.line([(48,18),(48,35)],"light",2);self.line([(48,61),(48,78)],"light",2)
            self.line([(18,48),(34,48)],"light",2);self.line([(62,48),(78,48)],"light",2)
            self.poly(star(48,48,11),"gold");self.spark(70,24,4)
        elif id=="fumes":
            self.shape([(35,31),(61,31),(65,36),(65,68),(31,68),(31,36)],"shade","light",2)
            self.rect((36,63,60,67),"red")
            self.rect((42,27,54,31),"light","light",1.5)
            self.poly([(49,37),(41,51),(49,51),(45,60),(57,45),(49,45)],"gold")
            self.line([(27,74),(69,74)],"red",2.8)
        elif id=="all":
            for i,(x,y) in enumerate(points(48,48,25,6)):
                self.disk(x,y,6,["gold","teal","red","light","blue","gold"][i],"teal",1.3)
            self.poly(star(48,48,14),"gold")
            self.orbit(48,48,25,25,0,"muted")
        elif id=="qualified":
            self.wings(48,45,1.06,"light");self.rocket(48,40,.75,0,False)
            self.poly(star(48,72,7),"gold")
        elif id=="career":
            self.shape([(48,23),(66,40),(60,62),(48,74),(36,62),(30,40)],"red","gold",2)
            self.rocket(48,47,.77,0,False);self.spark(25,50,5);self.spark(71,50,5)
        elif id=="flawless":
            self.wings(48,46,.86,"teal")
            self.poly(star(48,43,17),"gold")
            for x in [32,48,64]:self.poly(star(x,65,5),"light")
        elif id=="ace":
            self.disk(48,48,25,"red","gold",2)
            self.wings(48,47,.75,"light")
            self.poly(star(48,48,19),"gold","ink" if self.skin!="80s" else "gold",1.3)
            self.spark(48,20,4);self.spark(48,76,4)
        elif id=="ds1":
            self.planet(38,63,16,"earth");self.orbit(48,47,29,14,-38,"gold")
            self.station(60,37,.67);self.spark(31,24,5);self.spark(71,63,3)
        elif id=="cargo":
            self.shape([(31,35),(65,35),(65,65),(61,70),(35,70),(31,65)],"gold","gold",1.8)
            self.ellipse((31,30,65,41),"gold" if self.skin!="80s" else "navy","light",1.8)
            self.line([(32,43),(41,46),(55,46),(64,43)],"red",4.4)
            for a in [-90,30,150]:
                ps=[(48,56)]+[(48+8*math.cos(math.radians(a+t)),56+8*math.sin(math.radians(a+t))) for t in [-24,-12,0,12,24]]
                self.poly(ps,"red")
            self.ellipse((46,54,50,58),"ink")
            self.spark(23,36,4);self.spark(73,57,3)
        elif id=="untouchable":
            self.shape([(48,23),(70,33),(66,56),(48,75),(30,56),(26,33)],"teal","teal",2.2)
            self.shape([(48,30),(62,37),(59,53),(48,64),(37,53),(34,37)],"navy","light",1.6)
            self.rocket(48,47,.64,0,False);self.spark(23,28,5);self.spark(73,28,5)
        elif id=="ds5":
            self.orbit(48,48,32,14,-38,"teal");self.disk(48,48,14,"red","gold",1.7)
            self.poly(star(48,48,19,4,4),"gold")
            for x,y,r in [(27,24,4),(69,33,3),(73,62,4),(26,68,3),(48,80,3)]:self.spark(x,y,r,"light")
        else:self.extra_patch(id)
    def clockface(self,cx,cy,r):
        self.disk(cx,cy,r,"shade","light",2)
        for i in range(12):
            a=math.pi*i/6
            self.line([(cx+math.sin(a)*r*.77,cy-math.cos(a)*r*.77),(cx+math.sin(a)*r*.91,cy-math.cos(a)*r*.91)],"light",1.3)
        self.line([(cx,cy-r*.58),(cx,cy),(cx+r*.45,cy+r*.2)],"gold",2.5)
        self.ellipse((cx-2,cy-2,cx+2,cy+2),"gold")
    def digits(self,txt,x,y,unit=2,col="gold"):
        glyphs={"0":["111","101","101","101","111"],"1":["010","110","010","010","111"],"2":["111","001","111","100","111"],"3":["111","001","111","001","111"],"4":["101","101","111","001","001"],"5":["111","100","111","001","111"],"6":["111","100","111","101","111"],"7":["111","001","010","010","010"],"8":["111","101","111","101","111"],"9":["111","101","111","001","111"]}
        x-=((len(txt)*4-1)*unit)/2
        for ch in txt:
            for j,row in enumerate(glyphs[ch]):
                for i,v in enumerate(row):
                    if v=="1":self.rect((x+i*unit,y+j*unit,x+(i+1)*unit-.2,y+(j+1)*unit-.2),col)
            x+=unit*4
    def miniCargo(self,x,y,k=1):
        def T(ps):return [(x+u*k,y+v*k) for u,v in ps]
        self.shape(T([(-10,-11),(10,-11),(10,10),(7,13),(-7,13),(-10,10)]),"gold","gold",1.7)
        self.ellipse((x-10*k,y-14*k,x+10*k,y-7*k),"navy" if self.skin=="80s" else "gold","light",1.4)
        self.line(T([(-10,-4),(0,-2),(10,-4)]),"red",2.6)
        for a in [-90,30,150]:
            ps=[(x,y+5*k)]+[(x+6*k*math.cos(math.radians(a+t)),y+5*k+6*k*math.sin(math.radians(a+t))) for t in [-24,0,24]]
            self.poly(ps,"red")
    def spiral(self,x,y,r,arms=2):
        for i in range(arms):
            ps=[]
            for j in range(40):
                t=j/39;ang=t*math.pi*2.1+i*math.pi*2/arms
                ps.append((x+r*t*math.cos(ang),y+r*t*.72*math.sin(ang)))
            self.line(ps,"teal" if i%2==0 else "gold",2.4)
        self.disk(x,y,3,"white","gold",1)
    def extra_patch(self,id):
        if id=="second-chance":
            self.orbit(48,48,29,25,-20,"teal");self.rocket(48,43,.77,0);self.poly([(22,42),(18,28),(32,30)],"gold")
        elif id in ("booster-specialist","orbiter-specialist","test-pilot"):
            a={"booster-specialist":0,"orbiter-specialist":-23,"test-pilot":18}[id]
            if id=="orbiter-specialist":
                self.shape([(48,20),(39,34),(39,61),(27,73),(45,67),(51,67),(69,73),(57,61),(57,34)],"light","teal",2)
                self.shape([(44,34),(52,34),(53,41),(43,41)],"blue","gold",1.6);self.line([(41,58),(55,58)],"red",3)
            else:
                self.rocket(48,43,.92,a,False)
            for x in [28,48,68]:self.spark(x,73,4,"gold" if id!="test-pilot" else "teal")
        elif id=="solo":
            self.rocket(48,46,1.05,0,False);self.line([(23,64),(31,64)],"muted",2);self.line([(65,64),(73,64)],"muted",2);self.spark(48,18,4)
        elif id=="double-trouble":
            self.rocket(34,46,.7,-9,False);self.rocket(62,46,.7,9,False);self.poly(star(48,72,8),"gold")
        elif id=="chopstick":
            self.tower();self.poly(star(31,20,7),"gold")
        elif id=="perfect-storm":
            self.shape([(23,50),(73,50),(61,63),(35,63)],"red","light",1.8);self.rocket(48,35,.65,-7,False)
            for y in [67,73,79]:self.line([(20,y),(34,y-5),(47,y),(61,y-5),(76,y)],"blue",3)
            self.poly([(26,23),(34,21),(29,32),(36,32),(22,46),(26,34),(20,34)],"gold")
        elif id=="small-step":
            self.planet(48,59,25);self.line([(42,40),(54,40)],"gold",4);self.rocket(48,28,.54,0,False);self.spark(23,27,6)
        elif id=="red-veteran":
            self.planet(48,59,23,"mars");self.line([(42,39),(54,39)],"gold",4);self.rocket(48,29,.54,0,False);self.spark(69,35,5)
        elif id=="orbital-mechanic":
            self.station(48,43,.88);self.poly(star(48,71,9),"gold");self.orbit(48,43,29,10,30,"muted")
        elif id=="cosmic-cowboy":
            self.shape([(20,61),(33,43),(48,41),(61,45),(79,64),(64,78),(30,77)],"muted","light",2);self.line([(43,42),(53,43)],"gold",4);self.rocket(48,31,.6,10,False);self.spark(72,29,7)
        elif id=="feather":
            self.shape([(26,70),(31,42),(55,23),(73,22),(65,45),(47,60)],"light","light",2);self.line([(24,75),(61,32)],"teal",2);self.line([(35,63),(33,51)],"muted",2);self.line([(43,54),(58,53)],"muted",2)
        elif id=="on-target":
            for r in [29,21,11]:self.ellipse((48-r,48-r,48+r,48+r),None,"light",2)
            self.line([(48,18),(48,78)],"teal",1.5);self.line([(18,48),(78,48)],"teal",1.5);self.disk(48,48,6,"red","gold",2)
        elif id=="fuel-miser":
            self.shape([(30,26),(61,26),(66,33),(66,70),(30,70)],"shade","light",2)
            self.rect((36,49,60,65),"teal");self.line([(36,43),(60,43)],"gold",2);self.rect((39,20,52,26),"light")
        elif id=="clock":
            self.clockface(48,50,27);self.poly([(15,26),(28,26),(23,34)],"gold")
        elif id=="golden-pair":
            self.wings(48,49,.95,"gold");self.poly(star(34,45,17),"gold","ink",1.5);self.poly(star(62,45,17),"gold","ink",1.5);self.spark(48,73,6)
        elif id=="cool-pressure":
            for x in [31,48,65]:self.disk(x,38,7,"teal","teal",2)
            self.line([(24,57),(37,57),(43,49),(49,65),(55,57),(72,57)],"teal",3);self.spark(48,74,5)
        elif id=="never-give-up":
            self.poly([(48,25),(57,33),(68,36),(66,57),(48,72),(30,57),(28,36),(39,33)],"red","gold",2);self.rocket(48,47,.70,0,False);self.spark(48,79,4)
        elif id=="golden-career":
            self.poly(star(48,44,21),"gold","ink",1.5)
            for x,y in points(48,48,31,6):self.spark(x,y,4,"light")
        elif id=="odds":
            self.rocket(48,43,.84,0,False);self.poly(star(48,67,13),"red","gold",2);self.spark(23,32,4);self.spark(73,32,4)
        elif id=="race-clock":
            self.clockface(51,48,23);self.line([(18,34),(32,34)],"gold",3);self.line([(14,44),(28,44)],"gold",3);self.line([(20,54),(31,54)],"gold",3)
        elif id=="double-qualification":
            self.wings(48,48,1,"teal");self.shape([(27,33),(43,33),(43,63),(35,70),(27,63)],"light","gold",1.6);self.shape([(53,33),(69,33),(69,63),(61,70),(53,63)],"gold","gold",1.6);self.spark(48,25,5)
        elif id=="distinguished":
            self.wings(48,40,.87,"light");self.poly(star(48,42,19),"gold");self.digits("5",48,65,2.4,"light")
        elif id in ("ds3","ds10"):
            self.station(48,36,.85);self.orbit(48,40,30,12,-32,"teal");self.digits("3" if id=="ds3" else "10",48,60,2.5)
        elif id in ("courier","haulier","freight-master"):
            if id=="courier":self.miniCargo(48,43,1.55)
            elif id=="haulier":self.miniCargo(34,45,1.06);self.miniCargo(62,45,1.06)
            else:self.miniCargo(33,46,.85);self.miniCargo(63,46,.85);self.miniCargo(48,36,1)
            self.digits({"courier":"5","haulier":"25","freight-master":"100"}[id],48,67,2.2)
        elif id=="pristine":
            for i,y in enumerate([28,48,68]):
                self.poly([(35,y),(43,y+7),(59,y-8),(63,y-4),(43,y+13),(31,y+4)],"teal","light",1.2)
        elif id=="gravity-defier":
            self.spiral(43,49,26);self.rocket(61,34,.64,42,True)
        elif id=="wormhole-wrangler":
            self.spiral(33,34,15);self.spiral(64,34,15);self.spiral(48,62,18)
        elif id=="close-encounters":
            self.shape([(25,39),(35,31),(61,31),(71,39),(63,46),(33,46)],"teal","gold",1.8)
            self.ellipse((40,24,56,39),"blue","light",1.4)
            self.line([(33,48),(46,65)],"red",3);self.line([(63,48),(51,65)],"red",3);self.rocket(68,62,.45,-18,False)
        elif id=="rift-rider":
            for i in range(3):self.line([(30+i*3,20),(46+i*3,36),(39+i*3,43),(58+i*3,58),(50+i*3,77)],"teal" if i!=1 else "white",2.2)
            self.rocket(61,47,.57,45,False);self.spark(27,52,5)
        elif id=="laser-ace":
            self.rocket(48,64,.55,0,False);self.line([(48,22),(48,47)],"red",4);self.line([(48,22),(48,47)],"gold",1.4)
            for x,y in [(38,36),(58,28),(48,20)]:self.poly(star(x,y,5),"gold")
        elif id=="force-nature":
            self.disk(48,48,24,"shade","teal",2.5);self.rocket(48,47,.60,0,False)
            for x,y in points(48,48,31,5):
                self.spark(x,y,5);self.line([(48+(x-48)*.7,48+(y-48)*.7),(x,y)],"gold",1.6)
        elif id in ("frequent-flyer","space-veteran","centurion"):
            self.wings(48,39,.95,"light");self.poly(star(48,38,12),"gold");self.digits({"frequent-flyer":"10","space-veteran":"50","centurion":"100"}[id],48,62,2.6)
        elif id in ("flight-hours","living-legend"):
            self.clockface(48,43,24);self.digits("1" if id=="flight-hours" else "10",48,72,2.3)
        elif id=="master-flight":
            self.wings(48,45,1,"gold");self.rocket(40,42,.58,-14,False);self.rocket(56,42,.58,14,False)
            for x,y in points(48,48,32,6):self.spark(x,y,4,"gold")
            self.poly(star(48,69,9),"gold")
    def finish(self):
        if self.skin=="50s":
            # Very restrained printing grain, only on the ink, not the transparent edges.
            rng=random.Random(274);pix=self.im.load()
            for y in range(self.n):
                for x in range(self.n):
                    r,g,b,a=pix[x,y]
                    if a==255 and rng.random()<.14:
                        delta=rng.choice([-10,-7,7,10]);pix[x,y]=(max(0,min(255,r+delta)),max(0,min(255,g+delta)),max(0,min(255,b+delta)),a)
        if self.skin=="90s":return self.im  # native 48x48, never antialias
        return self.im.resize((192,192),Image.Resampling.LANCZOS)
def main():
    for skin in PALETTES:
        folder=ROOT/skin;folder.mkdir(parents=True,exist_ok=True)
        for id in SPEC:
            a=Art(skin);a.patch(id);a.finish().save(folder/f"{id}.png",optimize=True)
        for i,id in enumerate(RANKS):
            a=Art(skin);a.rank(i);a.finish().save(folder/f"rank-{id}.png",optimize=True)
if __name__=="__main__":main()
