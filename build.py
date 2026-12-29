import re,base64,io
from PIL import Image
V='v6/'
three=open(V+'three.module.min.js').read()
i=three.rindex('export{');j=three.index('}',i)
body=three[:i]+three[j+1:];NS='THR3'
pairs=[(p.split(' as ')[1].strip(),p.split(' as ')[0].strip()) if ' as ' in p else (p.strip(),p.strip()) for p in three[i+7:j].split(',') if p.strip()]
Tmap=f';const {NS}={{'+','.join(f'{b}:{a}' for b,a in pairs)+'};'
world=re.sub(r"^import \* as T from [^\n]+\n",'',open(V+'world.js').read(),count=1,flags=re.M)
world=re.sub(r'\bT\.',NS+'.',world).replace('${o.img}.jpg','${IMG[o.img]}')
IMG={}
for n,w,q in [('svadba',820,74),('feiga',1000,74),('ilya',1200,74),('vera',760,74),('anketa',840,70)]:
    im=Image.open(V+n+'.jpg')
    if im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    b=io.BytesIO();im.save(b,'JPEG',quality=q,optimize=True);IMG[n]='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
h=open(V+'index.html').read().replace('${f}.jpg','${IMG[f]}').replace('a.dataset.img+".jpg"','IMG[a.dataset.img]')
h=h.replace('<script src="geo.js"></script>','<script>window.IMG='+repr(IMG).replace("'",'"')+';</script>\n<script>'+open(V+'geo.js').read()+'</script>')
h=h.replace('<script type="module" src="world.js"></script>','<script type="module">\n'+body+'\n'+Tmap+'\n{\n'+world+'\n}\n</script>')
h=h.replace('<title>Карта семьи</title>','<title>Карта семьи: Гудковы, Зоркие, Купстасы</title>')
assert 'src="world.js"' not in h and 'src="geo.js"' not in h
open('offline/Карта семьи.html','w').write(h);print('один файл',len(h)//1024,'КБ')
