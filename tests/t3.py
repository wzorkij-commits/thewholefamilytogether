from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
 for w,h in((1280,900),(375,800)):
  g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',e))
  g.goto('file:///home/claude/map/v3/index.html',wait_until='domcontentloaded');g.wait_for_timeout(2500)
  if w==1280:g.locator('section').nth(0).screenshot(path='e0.png')
  ids=g.evaluate("[...document.querySelectorAll('.who')].map(b=>b.dataset.i)");out=[]
  for i in ids:
   g.evaluate("i=>document.getElementById('p-'+i).click()",i);out.append(i+': '+' > '.join(g.locator('#tale .way').last.locator('button').all_inner_texts()) if i!='you' else 'you')
  if w==1280:print(len(ids));print('\n'.join(out))
  g.keyboard.press('Escape');print('hidden',g.evaluate("document.getElementById('tale').hidden"))
  g.evaluate("scrollTo(0,0)");g.wait_for_timeout(500);g.locator('#p-ve').scroll_into_view_if_needed();g.click('#p-ve');g.wait_for_timeout(1200);g.screenshot(path=f'e1_{w}.png')
  g.click('[data-ev]');g.wait_for_timeout(1800);g.screenshot(path=f'e2_{w}.png');print(g.inner_text('#say h3'),g.locator('#line button').count(),g.evaluate('document.documentElement.scrollWidth'))
  g.locator('#say [data-p]').first.click();g.wait_for_timeout(500);print(g.inner_text('#tale h3'))
