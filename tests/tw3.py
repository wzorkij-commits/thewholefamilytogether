from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 c=b.new_context(viewport={'width':1280,'height':900});c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
 g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
 g.goto('http://localhost:8123/index.html');g.wait_for_timeout(3500)
 g.evaluate("document.getElementById('enter').click()");g.wait_for_timeout(2000)
 g.evaluate("WORLD.tp(0,10)");g.evaluate("WORLD.sim(1)")
 for y in (1800,1905,1941,1975,2026):
  g.evaluate(f"WORLD.year({y})");g.evaluate("WORLD.sim(0.5)");g.wait_for_timeout(120)
  print(y, g.inner_text('#wyv'), '| видно', g.evaluate("WORLD.men.filter(o=>o.on).length"))
 g.evaluate("WORLD.year(1975);WORLD.tp(-8,14);WORLD.sim(1)");g.wait_for_timeout(400)
 print('подписи:', g.evaluate("[...document.querySelectorAll('#labs .lab:not([hidden])')].map(e=>e.textContent).slice(0,6)"))
 g.screenshot(path='w_year.png',timeout=60000)
 g.evaluate("document.getElementById('wyall').click()");g.evaluate("WORLD.sim(0.5)")
 print('все:', g.inner_text('#wyv'), g.evaluate("WORLD.men.filter(o=>o.on).length"))
 b.close()
