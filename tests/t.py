from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
 for w,h,sch in((1280,860,'light'),(740,900,'dark'),(375,800,'light')):
  g=b.new_page(viewport={'width':w,'height':h},color_scheme=sch);g.on('pageerror',lambda e:print('ERR',e))
  g.goto('file:///home/claude/map/v2/index.html',wait_until='domcontentloaded');g.wait_for_timeout(2500)
  g.click('#p-ma');g.wait_for_timeout(600);g.screenshot(path=f'a{w}.png')
  g.keyboard.press('ArrowRight');print(w,g.inner_text('#tale h3'),g.evaluate('document.documentElement.scrollWidth'))
  for n in (range(12) if w==1280 else range(7) if w==740 else range(9)):g.click('#next')
  g.wait_for_timeout(1500);g.locator('section').nth(1).screenshot(path=f'b{w}.png');print(g.inner_text('#say h3'))
  g.click('[data-f=gu]');print(g.locator('#line button').count(),g.evaluate("Math.min(...[...document.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height))"))
  g.click('#play');print(g.inner_text('#play'));g.click('#play')
  g.click('[data-f=""]');g.click('#line button:last-child');g.wait_for_timeout(1500);g.locator('section').nth(1).screenshot(path=f'd{w}.png')
  if w==1280:g.locator('section').nth(2).screenshot(path='c.png')
