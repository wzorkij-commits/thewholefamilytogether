from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 def page(w,h,m=False):
  c=b.new_context(viewport={'width':w,'height':h},has_touch=m,is_mobile=m);c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
  g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:400]));g.goto('http://localhost:8123/index.html');g.wait_for_timeout(5000);return g
 S=lambda g,n:g.screenshot(path=n,timeout=60000)
 g=page(1280,800);S(g,'w0.png');g.click('#enter');g.wait_for_timeout(1500)
 for n,(x,z) in enumerate([(4,-58),(222,-126),(-36,-150)]):
  g.evaluate(f"WORLD.tp({x},{z})");g.evaluate('WORLD.sim(4)');g.wait_for_timeout(700);S(g,f'w{n+1}.png')
 # идём к Вере с поляны
 g.evaluate("WORLD.tp(0,22);WORLD.go('ve')")
 for _ in range(40):
  g.evaluate("WORLD.sim(1)")
  if not g.evaluate("document.getElementById('card').hidden"):break
 S(g,'w4.png');print('дошли',g.evaluate('[JSON.stringify(WORLD.Pn),document.getElementById("card").innerText.slice(0,40)]'),g.inner_text('#score'))
 g.click('#card [data-to=ne]')
 for _ in range(30):
  g.evaluate("WORLD.sim(1)")
  if not g.evaluate("document.getElementById('card').hidden"):break
 print('дошли',g.inner_text('#card h3'),g.inner_text('#score'))
 g.keyboard.press('Escape');g.keyboard.down('ArrowUp');g.evaluate('WORLD.sim(1.5)');g.keyboard.up('ArrowUp');print(g.evaluate("JSON.stringify(WORLD.Pn)"))
 g.click('#bp');g.wait_for_timeout(400);g.click('[data-p=ani]');g.wait_for_timeout(3000);S(g,'w5.png')
 g.evaluate("WORLD.go('eg')");g.evaluate('WORLD.sim(25)');g.click('[data-tree]');g.wait_for_timeout(1500);print('древо',g.inner_text('#tale h3'),g.evaluate("document.querySelector('#world').className"));S(g,'w6.png')
 g=page(390,800,True);S(g,'m0.png');g.tap('#enter');g.wait_for_timeout(3000);S(g,'m1.png');g.evaluate("WORLD.go('lev')");g.evaluate('WORLD.sim(12)');g.wait_for_timeout(900);S(g,'m2.png');print(g.evaluate('document.documentElement.scrollWidth'))
 b.close()
