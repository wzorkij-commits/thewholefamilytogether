from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 c=b.new_context(viewport={'width':1280,'height':900});c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
 g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
 g.goto('http://localhost:8123/index.html');g.wait_for_timeout(3500)
 g.evaluate("document.getElementById('years').scrollIntoView()");g.wait_for_timeout(500)
 for y in (1902,1922,1941,1969,1991):
  g.evaluate(f"document.getElementById('ys').value={y};document.getElementById('ys').dispatchEvent(new Event('input'))");g.wait_for_timeout(300)
  print(y,'мест',g.evaluate("document.querySelectorAll('#ypanel .ycard').length"),'пинов',g.evaluate("document.querySelectorAll('.ypin').length"),'|',g.inner_text('#ypanel h3'))
 g.evaluate("document.getElementById('ys').value=1941;document.getElementById('ys').dispatchEvent(new Event('input'))");g.wait_for_timeout(300)
 g.screenshot(path='y1.png',timeout=60000)
 # клик по пину Москвы
 g.evaluate("[...document.querySelectorAll('.ypin')].find(x=>x.textContent.includes('Москва')).click()");g.wait_for_timeout(500)
 print('после города:',g.inner_text('#ypanel h3'),'| веера',g.evaluate("document.querySelectorAll('.yfan').length"),'| карточек',g.evaluate("document.querySelectorAll('#ypanel .ycard').length"))
 print('фокус',g.evaluate("document.activeElement.id"))
 g.screenshot(path='y2.png',timeout=60000)
 g.evaluate("document.querySelector('#ypanel .ycard[data-i]').click()");g.wait_for_timeout(400)
 print('человек:',g.inner_text('.yman').replace('\n',' / ')[:170])
 g.screenshot(path='y3.png',timeout=60000)
 g.evaluate("document.querySelector('.yfan').click()");g.wait_for_timeout(300);print('через веер:',g.inner_text('.yman b'))
 g.evaluate("document.querySelector('.yback').click()");g.wait_for_timeout(300);print('назад:',g.inner_text('#ypanel h3'))
 g.evaluate("document.querySelectorAll('.yback')[0].click()");g.wait_for_timeout(250);g.evaluate("document.querySelector('#ypanel .ycard[data-p]').click()");g.wait_for_timeout(300);print('место из списка:',g.inner_text('#ypanel h3'))
 g.evaluate("document.querySelector('#ypanel .ycard[data-i]').click()");g.wait_for_timeout(300)
 g.evaluate("document.querySelector('.yman [data-go]').click()");g.wait_for_timeout(900);print('древо:',g.inner_text('#tale h3'))
 # мобильный
 g2=b.new_page(viewport={'width':390,'height':780}) if 0 else None
 b.close()
