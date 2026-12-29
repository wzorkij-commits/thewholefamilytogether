from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page(viewport={'width':1280,'height':900})
 g.goto('file:///home/claude/map/v3/index.html',wait_until='domcontentloaded');g.wait_for_timeout(1500)
 bad=[]
 for i in g.evaluate("[...document.querySelectorAll('.who')].map(b=>b.dataset.i)"):
  g.evaluate("i=>document.getElementById('p-'+i).click()",i);g.wait_for_timeout(900)
  if g.evaluate("i=>{const a=document.getElementById('p-'+i).getBoundingClientRect(),q=document.getElementById('tale').getBoundingClientRect();return a.top<-2||a.bottom>q.top+2}",i):bad.append(i)
  if i=='liz':g.screenshot(path='e3.png')
 print('закрыты:',bad)
