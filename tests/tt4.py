from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 c=b.new_context(viewport={'width':1280,'height':900});c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
 g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
 g.goto('http://localhost:8123/index.html');g.wait_for_timeout(3000)
 g.evaluate("document.getElementById('tree-sec').scrollIntoView()");g.wait_for_timeout(500)
 for y in (1905,1941,2026):
  g.evaluate(f"document.getElementById('tys').value={y};document.getElementById('tys').dispatchEvent(new Event('input'))");g.wait_for_timeout(200)
  print(y,g.inner_text('#tyv'),'| погашено',g.evaluate("document.querySelectorAll('.who.off').length"),'| возрастов',g.evaluate("document.querySelectorAll('.who em').length"))
 g.evaluate("document.getElementById('wood').scrollLeft=1100");g.wait_for_timeout(300)
 g.screenshot(path='t_year.png',timeout=60000)
 g.evaluate("document.getElementById('tyall').click()");g.wait_for_timeout(200);print('все:',g.inner_text('#tyv'),g.evaluate("document.querySelectorAll('.who.off').length"))
 b.close()
