from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 c=b.new_context(viewport={'width':1280,'height':900});c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
 g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:200]))
 g.goto('http://localhost:8123/index.html');g.wait_for_timeout(3500)
 g.screenshot(path='v_start.png',timeout=60000)
 g.evaluate("document.getElementById('enter').click()");g.wait_for_timeout(2500)
 g.evaluate("WORLD.go('ne')");g.wait_for_timeout(2500);g.screenshot(path='v_world.png',timeout=60000)
 g.evaluate("document.getElementById('tree-sec').scrollIntoView()");g.wait_for_timeout(700)
 g.evaluate("FAM.showTree('ma')");g.wait_for_timeout(900);g.screenshot(path='v_tree.png',timeout=60000)
 b.close()
