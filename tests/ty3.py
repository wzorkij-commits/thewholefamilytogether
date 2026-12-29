from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for w,h,tag in ((1280,900,'d'),(390,780,'m')):
  c=b.new_context(viewport={'width':w,'height':h});c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
  g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:200]))
  g.goto('http://localhost:8123/index.html');g.wait_for_timeout(3000)
  g.evaluate("document.getElementById('years').scrollIntoView()");g.wait_for_timeout(500)
  g.screenshot(path=f'p0{tag}.png',timeout=60000)
  g.evaluate("[...document.querySelectorAll('.ypin')].find(x=>x.textContent.includes('Москва')).click()");g.wait_for_timeout(900)
  g.screenshot(path=f'p1{tag}.png',timeout=60000)
  g.evaluate("document.querySelector('#ypanel .ycard[data-i]').click()");g.wait_for_timeout(900)
  g.screenshot(path=f'p2{tag}.png',timeout=60000)
  print(tag,'ширина документа',g.evaluate("document.documentElement.scrollWidth"),'окно',w)
  c.close()
 b.close()
