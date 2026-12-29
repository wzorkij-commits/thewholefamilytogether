from playwright.sync_api import sync_playwright as P
with P() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 c=b.new_context(viewport={'width':300,'height':600});c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
 g=c.new_page();g.goto('http://localhost:8123/index.html');g.wait_for_timeout(3000)
 print(g.evaluate("""()=>{WORLD.enter();const slow=[],bad=[];for(const o of WORLD.men){WORLD.go(o.i);let n=0;while(n++<60){WORLD.sim(1);const c=document.getElementById('card');if(!c.hidden&&c.querySelector('h3').textContent.length&&Math.hypot(o.x-WORLD.Pn.x,o.z-WORLD.Pn.z)<4)break}if(n>=60)bad.push(o.i);else if(n>25)slow.push(o.i+n)}
 const f=[];for(const o of WORLD.finds){WORLD.tp(o.x+1,o.z+1);WORLD.sim(.2);f.push(+(document.querySelector('#card h3').textContent===o.n))}return JSON.stringify({bad,slow,f:f.join(''),s:document.getElementById('score').textContent})}"""))
