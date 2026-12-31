from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 c=b.new_context(viewport={'width':1280,'height':900});c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
 g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:200]))
 g.goto('http://localhost:8123/index.html');g.wait_for_timeout(4500);g.click('#enter');g.wait_for_timeout(700)
 g.evaluate("WORLD.go('mis')");g.evaluate("WORLD.sim(14)");g.wait_for_timeout(800)
 # что лежит в центре карточки сверху
 print(g.evaluate("""()=>{const c=document.getElementById('card').getBoundingClientRect();const el=document.elementFromPoint(c.x+c.width/2,c.y+40);return [el.tagName,el.className,el.textContent.slice(0,30)]}"""))
 g.screenshot(path='z1.png',timeout=60000)
 b.close()
