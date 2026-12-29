# -*- coding: utf-8 -*-
"""Обложка: генеалогическая гравюра с именами семьи. Рисуется кодом, без копирования чужих работ."""
import math, random
R=random.Random(20261229)
W,H=1600,1100
FF='"\'Playfair Display\',Georgia,serif"'
INK='#2e2a24'; PAPER='#efe6d2'
out=[]
def add(s): out.append(s)

def bez(p0,p1,p2,p3):
    return f"M{p0[0]:.1f},{p0[1]:.1f} C{p1[0]:.1f},{p1[1]:.1f} {p2[0]:.1f},{p2[1]:.1f} {p3[0]:.1f},{p3[1]:.1f}"

def taper(x,y,ang,ln,w0,w1,curve):
    ex=x+math.cos(ang)*ln; ey=y+math.sin(ang)*ln
    nx,ny=-math.sin(ang),math.cos(ang)
    cx=(x+ex)/2+nx*curve; cy=(y+ey)/2+ny*curve
    L=f"M{x+nx*w0:.0f},{y+ny*w0:.0f} Q{cx+nx*w0*.7:.0f},{cy+ny*w0*.7:.0f} {ex+nx*w1:.0f},{ey+ny*w1:.0f}"
    L+=f" L{ex-nx*w1:.0f},{ey-ny*w1:.0f} Q{cx-nx*w0*.7:.0f},{cy-ny*w0*.7:.0f} {x-nx*w0:.0f},{y-ny*w0:.0f} Z"
    return L,(ex,ey),(cx,cy)

TREE='#3a3128'; LEAFC='#4a4034'
tips=[]
LV=[[],[]]
def leaf(x,y,ang,L):
    a=ang; ex,ey=x+math.cos(a)*L,y+math.sin(a)*L
    nx,ny=-math.sin(a),math.cos(a); wd=L*.38
    LV[0 if R.random()<.55 else 1].append(f'M{x:.0f},{y:.0f} Q{(x+ex)/2+nx*wd:.0f},{(y+ey)/2+ny*wd:.0f} {ex:.0f},{ey:.0f} Q{(x+ex)/2-nx*wd:.0f},{(y+ey)/2-ny*wd:.0f} {x:.0f},{y:.0f} Z')

def twigleaves(x,y,ang,ln,n):
    for i in range(n):
        t=R.uniform(.15,1.0)
        px,py=x+math.cos(ang)*ln*t,y+math.sin(ang)*ln*t
        side=1 if i%2 else -1
        la=ang+side*R.uniform(.55,1.15)
        leaf(px,py,la,R.uniform(9,17))

def grow(x,y,ang,ln,w,depth):
    curve=R.uniform(-.18,.18)*ln
    d,(ex,ey),_=taper(x,y,ang,ln,w,max(.6,w*.58),curve)
    add(f'<path d="{d}" fill="{TREE}"/>')
    if depth<=1: twigleaves(x,y,ang,ln,R.randint(2,4))
    if depth==0 or ln<11:
        tips.append((ex,ey,ang)); twigleaves(ex,ey,ang,ln*.5,R.randint(2,4)); return
    # главная ось и боковой побег — несимметрично, как у живого дерева
    drift=R.uniform(-.16,.16)
    grow(ex,ey,ang+drift,ln*R.uniform(.78,.88),w*.70,depth-1)
    side=1 if R.random()<.5 else -1
    grow(ex,ey,ang+side*R.uniform(.45,.85),ln*R.uniform(.55,.72),w*.56,depth-1)
    if depth>=4 and R.random()<.55:
        grow(ex,ey,ang-side*R.uniform(.5,.9),ln*R.uniform(.5,.66),w*.5,depth-1)
    if depth<=3: tips.append((ex,ey,ang))

# ---------- фон, рамка
add(f'<rect width="{W}" height="{H}" fill="{PAPER}"/>')
add(f'<rect width="{W}" height="{H}" filter="url(#mottle)" opacity=".5"/>')
add(f'<rect width="{W}" height="{H}" fill="url(#laid)"/>')
add(f'<rect width="{W}" height="{H}" filter="url(#fox)" opacity=".30"/>')
add(f'<rect width="{W}" height="{H}" fill="url(#grain)" opacity=".45"/>')
add(f'<rect x="26" y="26" width="{W-52}" height="{H-52}" fill="none" stroke="{INK}" stroke-width="2.4" opacity=".85"/>')
add(f'<rect x="36" y="36" width="{W-72}" height="{H-72}" fill="none" stroke="{INK}" stroke-width=".8" opacity=".6"/>')
# ---------- корни
for s_ in (-1,1):
    for k in range(3):
        a=math.pi/2+s_*(0.72+k*0.30)
        d,_,_=taper(800,H-170,a,R.uniform(80,165),22-k*5,2.5,R.uniform(-26,26))
        add(f'<path d="{d}" fill="{TREE}" opacity=".95"/>')
# ---------- земля
add(f'<path d="M60,{H-120} C320,{H-150} 520,{H-104} 800,{H-112} C1100,{H-120} 1320,{H-152} {W-60},{H-124} L{W-60},{H-60} L60,{H-60} Z" fill="url(#soil)" stroke="{INK}" stroke-width="1" opacity=".9"/>')
for i in range(150):
    x=R.uniform(70,W-70); y=R.uniform(H-118,H-66); l=R.uniform(5,16)
    add(f'<path d="M{x:.0f},{y:.0f} l{R.uniform(-3,3):.0f},{-l:.0f}" stroke="{INK}" stroke-width=".6" opacity="{R.uniform(.2,.55):.2f}"/>')
# ---------- ствол
add(f'<path d="M716,{H-116} C730,960 748,870 762,752 L838,752 C852,870 870,960 884,{H-116} Z" fill="{TREE}"/>')
for i in range(26):
    x=724+i*6.2
    add(f'<path d="{bez((x,H-120),(x+R.uniform(-7,7),930),(x+R.uniform(-9,9),830),(x+(800-x)*.34,756))}" fill="none" stroke="#efe6d2" stroke-width=".8" opacity="{R.uniform(.10,.26):.2f}"/>')
# ---------- крона
for a0,l0,w0 in ((-math.pi/2-1.18,142,13),(-math.pi/2-0.64,156,15),(-math.pi/2-0.20,160,15),
                 (-math.pi/2+0.20,160,15),(-math.pi/2+0.64,156,15),(-math.pi/2+1.18,142,13)):
    grow(800,758,a0,l0,w0,5)
add(f'<g fill="{LEAFC}" opacity=".88"><path d="{" ".join(LV[0])}"/></g>')
add(f'<g fill="#5a4e3e" opacity=".72"><path d="{" ".join(LV[1])}"/></g>')

print('кончиков веток:',len(tips))
open('/tmp/tips.txt','w').write(repr(tips))
open('cover_body.svg','w').write('\n'.join(out))

# ---------- медальоны с именами
NAMES={
 'z':[('Марк Зоркий','1901–1941','ma'),('Вера Васильева','1900–1959','ve'),('Андрей Зоркий','1935–2006','an'),
      ('Нея Зоркая','1924–2006','ne'),('Пётр Зоркий','1933–2005','pe')],
 'l':[('Илья Лускин','1899–1941','ily'),('Фаина Лускина','род. 1902','fai'),('Вера Лускина','род. 1922','gm'),('Лев Шульман','','lbz')],
 'gu':[('Дмитрий Гудков','ум. 1938','df'),('Лев Гудков','род. 1946','lev'),('Наталья Зоркая','','nat'),('Анна Гудкова','род. 1976','ann')],
 'k':[('Александрас Купстас','1898–1964','ak'),('Ольга Купстене','1897–1978','ol'),('Эгле Купстайте','1928–2001','eg'),
      ('Лидия Купстайте','1920–1999','li'),('Юозапас Купстас','род. 1856','jos')],
}
BR={'z':'Зоркие','l':'Лускины','gu':'Гудковы','k':'Купстасы'}
cand=[t for t in tips if 262<t[1]<660 and 175<t[0]<W-175 and ((t[0]-800)**2/230**2+(t[1]-660)**2/160**2)>1]
cand.sort(key=lambda t:(t[1], abs(t[0]-800)))
chosen=[]
for (x,y,a) in cand:
    if all(((x-cx)/158)**2+((y-cy)/98)**2>1 for cx,cy,_ in chosen): chosen.append((x,y,a))
chosen.sort(key=lambda t:t[0])
order=['z','l','gu','k']
chosen.sort(key=lambda t:t[0])
n=len(chosen)
share={}
tot=sum(len(NAMES[k]) for k in order)
left=n
for i,k in enumerate(order):
    share[k]=max(1,round(n*len(NAMES[k])/tot)) if i<len(order)-1 else max(1,left)
    left-=share[k]
plan=[];idx=0
for k in order:
    for j in range(share[k]):
        if idx<n and j<len(NAMES[k]):
            plan.append((chosen[idx],k,NAMES[k][j]));idx+=1
print('медальонов:',len(plan),'из кандидатов',n)

def medallion(x,y,nm,yr,pid='',rx=72,ry=49,big=False):
    if pid: add(f'<a href="#tree-sec" data-cov="{pid}" role="link" aria-label="{nm}" style="text-decoration:none">')
    add(f'<path d="M{x:.0f},{y-ry-58:.0f} L{x:.0f},{y-ry-6:.0f}" stroke="{INK}" stroke-width="1.5"/>')
    add(f'<path d="M{x-13:.0f},{y-ry-20:.0f} q13,10 13,16 q0,-6 13,-16 q7,-4 2,8 q-9,8 -15,8 q-6,0 -15,-8 q-5,-12 2,-8 Z" fill="url(#plate)" stroke="{INK}" stroke-width="1.2"/>')
    add(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rx}" ry="{ry}" fill="url(#plate)" stroke="{INK}" stroke-width="2"/>')
    add(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rx-6}" ry="{ry-6}" fill="none" stroke="{INK}" stroke-width=".8" opacity=".7"/>')
    for i in range(12):
        aa=i/12*2*math.pi
        add(f'<path d="M{x+math.cos(aa)*rx:.1f},{y+math.sin(aa)*ry:.1f} l{math.cos(aa)*3.2:.1f},{math.sin(aa)*3.2:.1f}" stroke="{INK}" stroke-width=".9" opacity=".55"/>')
    for i in range(7):
        t=-ry+8+i*2.2
        add(f'<path d="M{x-rx+12:.0f},{y+t:.0f} q{rx*.9:.0f},{-6-i:.0f} {2*rx-24:.0f},0" stroke="{INK}" stroke-width=".4" fill="none" opacity=".13"/>')
    words=nm.split(' ')
    if len(words)>1 and len(nm)>13:
        l1=' '.join(words[:-1]); l2=words[-1]
    else: l1,l2=nm,''
    fs=15 if len(l1)<16 else 13
    yy=y-(6 if (l2 or yr) else 0)
    add(f'<text x="{x:.0f}" y="{yy:.0f}" text-anchor="middle" font-family="\'Playfair Display\',Georgia,serif" font-size="{fs}" fill="{INK}">{l1}</text>')
    if l2: add(f'<text x="{x:.0f}" y="{yy+17:.0f}" text-anchor="middle" font-family="\'Playfair Display\',Georgia,serif" font-size="{fs}" fill="{INK}">{l2}</text>')
    if yr: add(f'<text x="{x:.0f}" y="{yy+(34 if l2 else 18):.0f}" text-anchor="middle" font-family={FF} font-size="11.5" fill="{INK}" opacity=".75" font-style="italic">{yr}</text>')
    if pid: add('</a>')

NAMEL=[]
for (pt,k,(nm,yr,pid)) in plan:
    medallion(pt[0],pt[1]+62,nm,yr,pid); NAMEL.append(nm+((', '+yr) if yr else ''))
open('cover_names.txt','w').write(' · '.join(NAMEL))

# ---------- центральный картуш
cx,cy=800,672
add(f'<g opacity=".95"><ellipse cx="{cx}" cy="{cy}" rx="118" ry="86" fill="url(#plate)" stroke="{INK}" stroke-width="2.6"/>')
add(f'<ellipse cx="{cx}" cy="{cy}" rx="106" ry="75" fill="none" stroke="{INK}" stroke-width="1"/>')
for i in range(26):
    a=i/26*2*math.pi
    add(f'<path d="M{cx+math.cos(a)*118:.1f},{cy+math.sin(a)*86:.1f} l{math.cos(a)*11:.1f},{math.sin(a)*11:.1f}" stroke="{INK}" stroke-width="1.4"/>')
add(f'<text x="{cx}" y="{cy-24}" text-anchor="middle" font-family={FF} font-size="15" fill="{INK}" letter-spacing="2" opacity=".8">ЗДЕСЬ СХОДЯТСЯ</text>')
add(f'<text x="{cx}" y="{cy+4}" text-anchor="middle" font-family={FF} font-size="27" fill="{INK}">три ветви</text>')
add(f'<text x="{cx}" y="{cy+34}" text-anchor="middle" font-family={FF} font-size="14" fill="{INK}" font-style="italic" opacity=".8">Василий и Анна</text></g>')

# ---------- нижняя табличка с литовской линией
px,py=800,788
add(f'<path d="M{px-150},{py} L{px+150},{py} L{px+150},{py+186} L{px},{py+210} L{px-150},{py+186} Z" fill="url(#plate)" stroke="{INK}" stroke-width="2"/>')
add(f'<text x="{px}" y="{py+28}" text-anchor="middle" font-family={FF} font-size="14" fill="{INK}" letter-spacing="1.6" opacity=".85">ЛИТОВСКАЯ ЛИНИЯ</text>')
line=['Кристофас, 1644','Самуэлис','Владисловас, ум. 1701','Антанас, 1757','Йонас','Йонас, 1819','Петрас Феликсас','Юозапас, 1856']
for i,t in enumerate(line):
    add(f'<text x="{px}" y="{py+54+i*17}" text-anchor="middle" font-family={FF} font-size="14.5" fill="{INK}">{t}</text>')
add(f'<path d="M{px-110},{py+40} L{px+110},{py+40}" stroke="{INK}" stroke-width=".8" opacity=".6"/>')

# ---------- лента с названием
by=104
T0,TC,B0,BC=by+6,by-32,by+86,by+48          # кромки ленты: края и середина
mid=((T0+3*TC+3*TC+T0)/8+(B0+3*BC+3*BC+B0)/8)/2   # центр ленты ровно по середине пролёта
add(f'<path d="M150,{T0} C420,{TC} 1180,{TC} 1450,{T0} L1450,{B0} C1180,{BC} 420,{BC} 150,{B0} Z" fill="url(#plate)" stroke="{INK}" stroke-width="2.2"/>')
add(f'<path d="M150,{T0+9} C420,{TC+9} 1180,{TC+9} 1450,{T0+9}" fill="none" stroke="{INK}" stroke-width=".7" opacity=".45"/>')
add(f'<path d="M150,{B0-9} C420,{BC-9} 1180,{BC-9} 1450,{B0-9}" fill="none" stroke="{INK}" stroke-width=".7" opacity=".45"/>')
for s_,xx in ((-1,150),(1,1450)):
    add(f'<path d="M{xx},{T0} l{-s_*66},{-30} l0,146 l{s_*66},{-30} Z" fill="url(#plate)" stroke="{INK}" stroke-width="2"/>')
    add(f'<path d="M{xx},{T0} l0,{B0-T0}" stroke="{INK}" stroke-width="1" opacity=".5"/>')
add(f'<text x="800" y="{mid+16:.0f}" text-anchor="middle" font-family={FF} font-size="34" fill="{INK}" letter-spacing="3">ГУДКОВЫ · ЗОРКИЕ · КУПСТАСЫ</text>')

# ---------- птицы на ленте и мелкая живность
def bird(x,y,s=1,flip=1):
    add(f'<g transform="translate({x},{y}) scale({flip*s},{s})">'
        f'<path d="M0,0 C-6,-16 -2,-30 10,-34 C22,-38 34,-30 34,-16 C34,-4 24,8 8,12 C2,14 -2,8 0,0 Z" fill="url(#bark)" stroke="{INK}" stroke-width="1.2"/>'
        f'<path d="M10,-34 C14,-44 26,-46 30,-38" fill="none" stroke="{INK}" stroke-width="1.2"/>'
        f'<path d="M30,-38 l12,4 l-11,4" fill="url(#bark)" stroke="{INK}" stroke-width="1"/>'
        f'<path d="M6,-6 C14,-18 28,-20 33,-12" fill="none" stroke="{INK}" stroke-width=".8" opacity=".7"/>'
        f'<path d="M2,6 C10,-4 22,-6 30,-2" fill="none" stroke="{INK}" stroke-width=".8" opacity=".6"/>'
        f'<circle cx="24" cy="-30" r="1.6" fill="{INK}"/></g>')
bird(196,96,1.25,1); bird(1404,96,1.25,-1)
def butterfly(x,y,s=1,rot=0):
    add(f'<g transform="translate({x},{y}) rotate({rot}) scale({s})">'
        f'<path d="M0,0 C-26,-26 -42,-10 -30,8 C-22,20 -6,14 0,2 Z" fill="url(#leaf)" stroke="{INK}" stroke-width="1"/>'
        f'<path d="M0,0 C26,-26 42,-10 30,8 C22,20 6,14 0,2 Z" fill="url(#leaf)" stroke="{INK}" stroke-width="1"/>'
        f'<path d="M0,-6 L0,10" stroke="{INK}" stroke-width="2"/>'
        f'<path d="M0,-6 l-6,-10 M0,-6 l6,-10" stroke="{INK}" stroke-width="1"/></g>')
butterfly(258,836,.95,-18); butterfly(1402,690,.8,14)
# травы по краям
for bx in (150,1450):
    for i in range(14):
        x=bx+R.uniform(-70,70); h=R.uniform(40,110)
        add(f'<path d="M{x:.0f},{H-118:.0f} C{x+R.uniform(-14,14):.0f},{H-118-h*.6:.0f} {x+R.uniform(-20,20):.0f},{H-118-h*.9:.0f} {x+R.uniform(-26,26):.0f},{H-118-h:.0f}" fill="none" stroke="{INK}" stroke-width="1" opacity="{R.uniform(.35,.8):.2f}"/>')
# подпись внизу
add(f'<text x="800" y="{H-34}" text-anchor="middle" font-family={FF} font-size="13" font-style="italic" fill="{INK}" opacity=".7">собрано по архивам, документам и рассказам семьи · MMXXVI</text>')

DEFS=f'''<defs>
<filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="4" seed="7"/><feColorMatrix type="saturate" values="0"/></filter>
<filter id="fox" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".006 .009" numOctaves="3" seed="21"/><feColorMatrix type="matrix" values="0 0 0 0 .62  0 0 0 0 .49  0 0 0 0 .28  1.1 0 0 0 -.62"/></filter>
<filter id="mottle" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0022" numOctaves="4" seed="5"/><feColorMatrix type="matrix" values="0 0 0 0 .55  0 0 0 0 .46  0 0 0 0 .3  .55 0 0 0 -.1"/></filter>
<pattern id="laid" width="4" height="26" patternUnits="userSpaceOnUse"><rect width="4" height="26" fill="none"/><path d="M0,0 L0,26" stroke="#8a7c5c" stroke-width=".5" opacity=".13"/><path d="M0,0 L4,0" stroke="#8a7c5c" stroke-width=".7" opacity=".09"/></pattern>
<radialGradient id="vig" cx=".5" cy=".48" r=".72"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#5a4a2c" stop-opacity=".22"/></radialGradient>
<pattern id="grain" width="{W}" height="{H}" patternUnits="userSpaceOnUse"><rect width="{W}" height="{H}" filter="url(#paper)" opacity=".16"/></pattern>
<linearGradient id="bark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9cdb2"/><stop offset=".45" stop-color="#efe6d2"/><stop offset="1" stop-color="#cfc2a4"/></linearGradient>
<linearGradient id="leaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7dcc3"/><stop offset="1" stop-color="#cfc3a3"/></linearGradient>
<linearGradient id="plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf6e8"/><stop offset="1" stop-color="#e3d8bd"/></linearGradient>
<linearGradient id="soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8cbac"/><stop offset="1" stop-color="#c3b48f"/></linearGradient>
</defs>'''
add(f'<rect width="{W}" height="{H}" fill="url(#vig)" pointer-events="none"/>')
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="Родословное древо семьи в виде старинной гравюры">{DEFS}'+'\n'.join(out)+'</svg>'
open('cover.svg','w').write(svg)
print('размер svg, КБ:',round(len(svg)/1024))
