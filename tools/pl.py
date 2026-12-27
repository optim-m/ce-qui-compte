import sys
from PIL import Image
o,n,*f=sys.argv[1:];n=int(n);im=[Image.open(x).convert('RGB') for x in f];w=max(i.width for i in im);h=max(i.height for i in im);r=(len(im)+n-1)//n;O=Image.new('RGB',(w*n,h*r),(90,0,90))
for k,i in enumerate(im):O.paste(i,((k%n)*w,(k//n)*h))
O.save(o)
