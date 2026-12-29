from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome');c=b.new_context(viewport={'width':1280,'height':900});c.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file') else r.abort())
 g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('file:///home/claude/map/v3/index.html');g.wait_for_timeout(1800)
 g.locator('section').nth(0).screenshot(path='e0.png')
 bad=[]
 for i in g.evaluate("[...document.querySelectorAll('.who')].map(b=>b.dataset.i)"):
  g.evaluate("i=>document.getElementById('p-'+i).click()",i);g.wait_for_timeout(700)
  if g.evaluate("i=>{const a=document.getElementById('p-'+i).getBoundingClientRect(),q=document.getElementById('tale').getBoundingClientRect();return a.top<-2||a.bottom>q.top+2}",i):bad.append(i)
  if i in('jur','mr2','liz','eg2'):print(i,' > '.join(g.locator('#tale .way').last.locator('button').all_inner_texts()))
  if i=='jur':g.screenshot(path='e3.png')
 print('закрыты',bad,g.evaluate('document.documentElement.scrollWidth'))
 b.close()
