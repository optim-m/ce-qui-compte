# Construit les polices « Veille » (dérivées d'Averia Serif Libre, licence OFL, renommées) :
# sous-ensemble français, chiffres à chasse fixe, espace fine insécable.
import sys, base64, copy
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
CH = "".join(chr(c) for c in range(0x20,0x7f)) + "\u00a0«»·°±×÷½¼²³¹ÀÂÄÇÉÈÊËÎÏÔÖÙÛÜàâäçéèêëîïôöùûüŒœÆæ‘’“”–—…−€•"
out = []
for w, name in (("Light",300),("Regular",400),("Bold",700)):
    f = TTFont(f"fonts/AveriaSerifLibre-{w}.ttf")
    o = subset.Options(); o.layout_features = ["kern","liga"]; o.name_IDs=[0,1,2,3,4,5,6,13,14]; o.hinting=False
    s = subset.Subsetter(o); s.populate(text=CH); s.subset(f)
    cmap = f.getBestCmap(); g = f["glyf"]; h = f["hmtx"]
    digits = [cmap[ord(c)] for c in "0123456789"]
    W = max(h[d][0] for d in digits)
    for d in digits:
        adv, lsb = h[d]; dx = (W-adv)//2
        gl = g[d]
        if gl.isComposite():
            for c in gl.components: c.x += dx
        else:
            gl.coordinates.translate((dx,0))
        gl.recalcBounds(g); h[d] = (W, lsb+dx)
    # espace fine insécable (U+202F) et espace fine (U+2009)
    sp = cmap[0x20]
    order = f.getGlyphOrder(); f.setGlyphOrder(order+["thin"]); g.glyphs["thin"]=copy.deepcopy(g[sp]); g.glyphOrder=f.getGlyphOrder()
    h.metrics["thin"]=(int(h[sp][0]*0.62),0)
    for t in f["cmap"].tables:
        if t.isUnicode(): t.cmap[0x202f]="thin"; t.cmap[0x2009]="thin"
    # le crénage ne doit pas toucher les chiffres : on retire GPOS des chiffres en supprimant GPOS (texte court)
    if "GPOS" in f: del f["GPOS"]
    for n in f["name"].names:
        if n.nameID in (1,3,4,6): n.string = n.toUnicode().replace("Averia Serif Libre","Veille").replace("AveriaSerifLibre","Veille")
    f.flavor="woff2"; p=f"build/veille-{name}.woff2"; f.save(p)
    b=base64.b64encode(open(p,"rb").read()).decode()
    out.append(f"@font-face{{font-family:Veille;font-weight:{name};font-display:block;src:url(data:font/woff2;base64,{b}) format('woff2')}}")
    print(p,len(b))
open("src/fonts.css","w").write("\n".join(out)+"\n")
