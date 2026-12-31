import sys
from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 c=b.new_context(viewport={'width':1280,'height':800});c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
 g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:400]));g.on('console',lambda m:print('C',m.text[:200]) if m.type=='error' and 'ERR_FAILED' not in m.text else 0)
 g.goto('http://localhost:8123/index.html');g.wait_for_timeout(6000);g.screenshot(path='w0.png',timeout=60000)
 g.click('#enter');g.wait_for_timeout(5000);g.screenshot(path='w1.png',timeout=60000)
 print(g.evaluate("JSON.stringify([WORLD.men.length,WORLD.finds.length,FAM.ids.length,FAM.ids.filter(i=>!WORLD.men.some(m=>m.i===i)),WORLD.info()])"))
 for n,(x,z) in enumerate([(0,-66),(88,-108),(-138,82),(-152,-42)]):
  g.evaluate(f"WORLD.tp({x},{z})");g.wait_for_timeout(3500);g.screenshot(path=f'w{n+2}.png',timeout=60000)
 b.close()
