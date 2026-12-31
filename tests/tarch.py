from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 c=b.new_context(viewport={'width':1280,'height':900});c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
 g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
 g.goto('http://localhost:8123/index.html');g.wait_for_timeout(3500)
 g.evaluate("document.getElementById('enter').click()");g.wait_for_timeout(1500)
 g.evaluate("document.getElementById('arch').click()");g.wait_for_timeout(400)
 print('пусто:',g.inner_text('#archive').replace('\n',' / ')[:120])
 g.evaluate("WORLD.finds.slice(0,3).forEach(o=>{WORLD.tp(o.x,o.z+2)});WORLD.sim(2)");g.wait_for_timeout(600)
 g.evaluate("document.getElementById('arch').click();document.getElementById('arch').click()");g.wait_for_timeout(400)
 print('после:',g.inner_text('#archive').replace('\n',' / ')[:200])
 g.screenshot(path='w_arch.png',timeout=60000)
 b.close()
