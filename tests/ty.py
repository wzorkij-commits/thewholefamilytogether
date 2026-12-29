from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 c=b.new_context(viewport={'width':1280,'height':900});c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
 g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
 g.goto('http://localhost:8123/index.html');g.wait_for_timeout(4000)
 g.evaluate("document.getElementById('years').scrollIntoView()");g.wait_for_timeout(600);g.screenshot(path='y1.png',timeout=60000)
 for y in (1902,1922,1938,1969,1991):
  g.evaluate(f"document.querySelector('#years [data-y]').click()")
  g.evaluate(f"document.getElementById('ys').value={y};document.getElementById('ys').dispatchEvent(new Event('input'))");g.wait_for_timeout(400)
  print(y,g.evaluate("document.querySelectorAll('#ylist .ygr li').length"),'|',g.inner_text('#ylist').replace('\n',' ')[:150])
 g.evaluate("document.getElementById('ys').value=1941;document.getElementById('ys').dispatchEvent(new Event('input'))");g.wait_for_timeout(500);g.screenshot(path='y2.png',timeout=60000)
 g.evaluate("document.querySelector('#ylist [data-go]').click()");g.wait_for_timeout(900);print('древо',g.inner_text('#tale h3'))
 b.close()
