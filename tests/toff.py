from playwright.sync_api import sync_playwright as P
import urllib.parse,os
u='file://'+urllib.parse.quote(os.path.abspath('offline/Карта семьи.html'))
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 c=b.new_context(viewport={'width':1280,'height':800});c.route('**/*',lambda r:r.abort() if r.request.url.startswith('http') else r.continue_())  # отрезаем интернет
 g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
 g.goto(u);g.wait_for_timeout(6000)
 print('мир',g.evaluate("typeof WORLD"),'древо',g.evaluate("FAM.ids.length"))
 g.click('#enter');g.wait_for_timeout(1200);g.evaluate("WORLD.go('fai')");g.evaluate("WORLD.sim(22)");g.wait_for_timeout(1000)
 print('карточка',g.inner_text('#card h3'))
 g.evaluate("document.querySelector('#card [data-img]').click()");g.wait_for_timeout(1500);g.screenshot(path='off1.png',timeout=60000)
 print('документ',g.evaluate("document.querySelector('#big img').naturalWidth"))
 g.keyboard.press('Escape');g.click('#out');g.wait_for_timeout(500);g.evaluate("FAM.showTree('ily')");g.wait_for_timeout(1000)
 print('древо',g.inner_text('#tale h3'));g.screenshot(path='off2.png',timeout=60000)
 b.close()
