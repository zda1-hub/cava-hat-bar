"""Extract original embedded catalog PNGs; numbering matches printed catalog pages 3–6."""
from pathlib import Path
from pypdf import PdfReader
from PIL import Image
pdf=PdfReader('public/cava-individual-catalog.pdf')
Path('public/catalog-accessories').mkdir(parents=True, exist_ok=True)
sets=[(2,'charm',1,[12,10,14,16,20,18,22,24,28,26,30,32,36,34,38,40]),(3,'charm',17,[12,10,14,16,20,18,22,24,28,26,30,32,36,34,38,40]),(4,'pin',1,[9,6,11,13,17,15,19,21,25,23,27,29,33,31,35,33]),(5,'pin',17,[12,10,14,16,20,18,22])]
for page,kind,start,objects in sets:
 images={im.name.split('.')[0]:im.image for im in pdf.pages[page].images}
 for num,obj in enumerate(objects,start):
  im=images[f'X{obj}'].convert('RGBA');bbox=im.getchannel('A').getbbox()
  if not bbox:raise ValueError('Empty image')
  cropped=im.crop(bbox);side=max(cropped.size)+16
  canvas=Image.new('RGBA',(side,side));canvas.alpha_composite(cropped,((side-cropped.width)//2,(side-cropped.height)//2))
  canvas.save(Path('public/catalog-accessories')/f'{kind}-{num:02}.png',optimize=True)
print('Extracted 32 charms and 23 pins; pins 13 and 16 intentionally share their source image.')
