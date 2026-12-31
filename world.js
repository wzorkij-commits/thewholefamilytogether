// Мир семьи: места, люди и находки. Правьте PL (места), WHO (кто где стоит), FIND (находки).
import * as T from './three.module.min.js';
const $=i=>document.getElementById(i),F=window.FAM,{P}=F,W=$('world'),cv=$('cv'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
// id: имя, x, z, радиус, цвет земли, цвет неба, деревья, подпись
const PL={
gl:['Поляна у древа',0,0,27,'#9ccc62','#a9d8ee','round','Здесь собрались ныне живущие и самые младшие'],
mos:['Москва',0,-82,42,'#c8bd84','#f1d9b4','birch','Город, где встретились все три ветви'],
vya:['Вязьма',-78,-66,17,'#8e9a72','#c3c9c4','birch','Октябрь 1941 года'],
one:['Онежское озеро',-46,-172,24,'#7fae7c','#b5dcec','pine','Любимое место Петра'],
nej:['Кологрив',88,-122,23,'#5f9d4f','#bfe0c8','pine','Лесной край, где выросла Вера'],
kaz:['Казань',132,-52,18,'#e3d9d3','#efd9e0','birch','Эвакуация, 1941–1942'],
kol:['Колыма',222,-148,22,'#edf3f8','#c7d6e6','none','Сюда в 1937 году отправили Дмитрия Фроловича'],
ani:['Аникщяй',-152,-58,20,'#b2d66c','#b9e2f2','round','Литва. Здесь Эгле провела детство'],
ved:['Ведерай',-126,6,17,'#a6cf5c','#b9e2f2','round','Литва. Деревня Купстасов'],
kau:['Каунас',-182,16,18,'#c4c878','#bfe0f0','round','Литва. Город театра'],
vil:['Вильнюс',-138,66,22,'#cfc07c','#f0d9bd','round','Литва. Сцена Лидии'],
zhi:['Житомир',-60,82,19,'#cdb75d','#f6dfae','round','1901 год, здесь родился Марк'],
gru:['Грузины, старая Москва',82,-4,40,'#d6c79a','#f6d9c4','birch','Лускины, Капланы, Шульманы и Свердлины'],
kam:['Каменск',68,92,20,'#e8c95a','#fbe3a2','none','Донская степь, родина Ольги']};
const ROAD=['gl mos','gl gru','gru mos','gru kaz','gl zhi','gl kam','gl ved','mos vya','vya ani','mos nej','mos kaz','kaz kol','mos one','ved kau','ved vil','ved ani','zhi vil'];
const WHO={// место, dx, dz
mos:{ma:[-25,-15],pe:[-17,-12],ve:[2,-24],zhd:[17,-13],mar:[24,-12],ne:[-30,10],an:[30,13],dd:[27,-3],gm:[22,1],df:[37,-7],dw:[40,-2],ls:[35,1],fr:[-13,35]},
gru:{ldv:[-39,-12],gec:[-39,0],abr:[-33,-18],etk:[-27,-20],hir:[-37,10],han:[-31,14],gda:[-27,20],rak:[-21,23],kdv:[-25,2],sim:[-20,-2],isa:[-21,-18],sar:[-16,-18],ent:[-25,-10],wol:[-20,-10],aya:[-18,10],din:[-14,14],rah:[-10,18],ily:[-4,4],fai:[2,6],nik:[10,6],yak:[4,-14],hei:[10,-14],lbz:[8,-6],sos:[14,-6],elz:[20,-14],fed:[25,-12],ann2:[18,10],sis:[23,14]},
zhi:{so:[-4,2],lea:[1,4]},nej:{ya:[-6,3],eli:[1,5],nin:[6,1]},kam:{op:[2,4]},ved:{ak:[3,4]},ani:{ol:[5,3],eg:[-8,8]},kau:{al:[-3,6],van:[2,8],avn:[8,5]},vil:{li:[-3,5],dro:[2,8],rim:[8,6],pog:[-10,7]}};
const RING=[['mis',-9,9],['ann',-13,8],['vio',-17,5],['lev',-13,2],['nat',-13,-4],['ver',-9,-10],['any2',-14,-10],['liz',-18,-7],['vol',-5,-15],['al2',1,-14],['gof',6,-14],['man',2,-19],['nad',7,-19],['gri',11,-16],['sas',14,-12],['dm',4,-23],['dn',9,-23],['var',15,-17],['sof',-17,12],['lz2',-13,14],['aly',-9,17],['dal',15,-5],['rut',18,-1],['rth',21,2],['tom',14,2],['mr2',16,6],['urt',21,7],['eg2',18,11],['mat',14,13],['teo',10,15],['jur',23,11],['kri',6,17],['jus',2,20],['ale',-3,19]];
WHO.gl={};for(const[i,x,z]of RING)WHO.gl[i]=[x,z];
// место, dx, dz, название, текст, о ком
const FIND=[
['gru',8,16,'Приглашение на свадьбу','23 октября 1897 года, 7 часов вечера, Большая Грузинская улица. Хейля Шульман и Свердлины зовут на венчание и бал Льва и Софьи.','lbz','svadba'],
['gru',34,6,'Фартук мясника','В семье было большое мясное дело. Осталась фотография: вся родня в лавке, в фартуках и с ножами.','elz'],
['gru',29,21,'Украшения в пелёнках','Семейная легенда: в тридцатые годы одна из сестёр завернула драгоценности в пелёнки младенца и вышла с ним из квартиры. На это потом жили.','sis'],
['gru',-6,14,'Анкета о розыске','1 октября 1946 года Фаина подала Илью в розыск. Последняя весть от него была 10 ноября 1941 года.','fai','anketa'],
['mos',38,-6,'Очерк Шаламова','Шаламов сидел с Дмитрием Фроловичем в Бутырке и написал о нём. Десятилетия спустя Лев Дмитриевич прочёл очерк и узнал своего деда.','df'],
['mos',29,-10,'Альбом с речами Троцкого','Дмитрий Фролович хранил дома пластинки с речами Троцкого. В 1937 году из-за них его арестовали.','df'],
['mos',27,-1,'«По ком звонит колокол»','Роман запретили и напечатали крошечным тиражом для начальства. Один экземпляр Дмитрий Дмитриевич принёс сыну.','dd'],
['mos',-3,-24,'Записка для Димитрова','Вера работала референтом Георгия Димитрова в Коминтерне. Когда их разгоняли, её, по семейному рассказу, спас знаменитый востоковед.','ve'],
['mos',7,-27,'Письмо от Хо Ши Мина','Будущий президент Вьетнама был аспирантом Веры под именем Лин и часто бывал у неё дома. Последнее письмо от него пришло в 1959 году.','ve'],
['mos',-33,5,'Билет в Детский театр','Зоркие жили на Тверской, прямо над театром Наталии Сац. Потом они переехали на Арбат.','ne'],
['mos',-31,14,'Метрика на имя Энергия','Так в 1924 году назвали дочь родители-коммунисты. Дома её звали Неей, как мамину реку.','ne'],
['mos',22,16,'Чашка чая у Раневской','Андрей просил об интервью, а Раневская звала его просто попить чаю. Он записал часть её рассказов.','an'],
['mos',32,16,'Старое пианино','Андрей играл на нём и пел. Ещё он прекрасно готовил и писал об этом.','an'],
['mos',-25,-20,'Сценарий «Карл Маркс»','Марк Зоркий консультировал Козинцева и Трауберга. Работали в доме отдыха, и школьницу Нею брали туда на выходные.','ma'],
['mos',24,-16,'Каталог Ленинской библиотеки','Лев Гудков изучал здесь, что и как читают люди. Позже к группе присоединилась Наталья Зоркая.','lev'],
['nej',14,-3,'Билет на поезд','Около 1920 года Вера ехала на съезд и разговорилась в вагоне с молодым историком. Это был Марк.','ve'],
['nej',-2,9,'Размоченные груши','Елизавета, мать Веры, всю Страстную неделю не ела ничего, кроме груш прошлого урожая.','eli'],
['kaz',4,3,'Матрас в актовом зале','Вера с детьми жила в эвакуации в казанской школе. В 1942 году Нея сбежала отсюда в Москву, и мать её отпустила.','ne'],
['vya',0,3,'Свеча для Марка','Он ушёл добровольцем тяжело больным. В октябре 1941 года пропал без вести где-то здесь.','ma'],
['kol',0,3,'Свеча для Дмитрия Фроловича','Он умер в лагере весной 1938 года. Копию его дела Анна получила из ФСБ.','df'],
['one',8,-2,'Вымпел лодки «Табити»','В 1969 году Пётр был здесь капитаном. Онегу он любил до конца жизни.','pe'],
['zhi',7,-3,'Свадебный бокал','Соломон Липшиц из местечка Озёры женился в Житомире на Лее Гринштейн. В 1901 году у них родился Марк.','so'],
['kam',-6,4,'Гимназический диплом','Ольга окончила гимназию в Каменске в 1919 году и уехала учиться к Станиславскому. Её родителей расстреляли.','ol'],
['ved',-6,3,'Аптечный пузырёк','Александрас вернулся из Москвы дипломированным фармацевтом, но выбрал сцену.','ak'],
['ani',-4,-6,'Шлем лётчицы','Сёстры Эгле стали актрисами, а она авиатором. Где она летала, пока неизвестно.','eg'],
['kau',-9,2,'Общий камень','Александрас и Ольга развелись, но на надгробии в Каунасе стоят оба имени.','ol'],
['vil',-14,1,'Обгоревшая кукла','Ольга полгода руководила театром кукол в Вильнюсе. После пожара её уволили.','ol'],
['vil',13,2,'Радиомикрофон','После войны Лидия одной из первых читала новости по радио из Вильнюса.','li'],
['mos',-29,-22,'Поэма с подписью','В 1924 году поэт Безыменский подарил Марку «Комсомолию» и написал: «Муньке Зоркому, дружищу из дружищ».','ma'],
['mos',-6,-30,'Гонорар товарища Лина','Перед отъездом товарищ Лин просил Веру отдать его гонорар в фонд помощи Испании. Вероятно, это был Хо Ши Мин.','ve']];
const wx=(p,d)=>PL[p][1]+d,wz=(p,d)=>PL[p][2]+d,LAKE=[-66,-190,25];
let ren;try{ren=new T.WebGLRenderer({canvas:cv,antialias:!touch,powerPreference:'high-performance'})}catch(e){$('enter').hidden=true;$('start').querySelector('p').textContent='Этот браузер не показывает трёхмерную графику. Все люди и истории есть в древе ниже.';W.style.height='auto';W.style.minHeight='300px';window.WORLD={go(){}};throw e}
ren.setPixelRatio(Math.min(devicePixelRatio,touch?1.5:2));ren.shadowMap.enabled=!touch;ren.shadowMap.type=T.PCFSoftShadowMap;
const sc=new T.Scene,cam=new T.PerspectiveCamera(46,1,.5,900),C=h=>new T.Color(h);sc.background=C('#a9d8ee');sc.fog=new T.Fog('#a9d8ee',70,210);
const hemi=new T.HemisphereLight('#ffffff','#8a7a55',1.7);sc.add(hemi);const sun=new T.DirectionalLight('#fff0cf',2.5);sun.castShadow=!touch;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,far:200});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;sc.add(sun,sun.target);
let seed=11;const R=()=>(seed=seed*16807%2147483647)/2147483647,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},D=Math.hypot;
const pl=Object.entries(PL).map(([id,p])=>({id,n:p[0],x:p[1],z:p[2],r:p[3],g:C(p[4]),s:C(p[5]),t:p[6],d:p[7]}));
function H(x,z){let d=99;for(const p of pl)d=Math.min(d,D(x-p.x,z-p.z)-p.r);const l=D(x-LAKE[0],z-LAKE[1]);return(Math.sin(x*.05)+Math.cos(z*.06)+Math.sin((x+z)*.031)+1.2)*1.5*sm(0,26,d)*sm(LAKE[2],LAKE[2]+18,l)-2.4*(1-sm(LAKE[2]-5,LAKE[2]+1,l))}
const mix=(x,z,k)=>{const c=C(0);let s=0;for(const p of pl){const w=1/(D(x-p.x,z-p.z)/p.r+.25)**4;s+=w;c.r+=p[k].r*w;c.g+=p[k].g*w;c.b+=p[k].b*w}return c.multiplyScalar(1/s)};
// дороги
const way=[],near=(x,z,d)=>way.some(q=>Math.abs(q[0]-x)<d&&Math.abs(q[1]-z)<d);
// сборщик неподвижной сцены: всё в одной сетке
const M=new T.Matrix4,E=new T.Euler,Q=new T.Quaternion,V=(x,y,z)=>new T.Vector3(x,y,z);
class Build{constructor(){this.p=[];this.n=[];this.c=[];this.b=new T.Matrix4}
at(x,z,ry=0,y=H(x,z)){this.b.compose(V(x,y,z),Q.setFromEuler(E.set(0,ry,0)),V(1,1,1));return this}
add(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){g=(g.index?g.toNonIndexed():g.clone());M.compose(V(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),V(sx,sy,sz)).premultiply(this.b);g.applyMatrix4(M);const k=C(c),a=g.attributes.position.array;for(const v of a)this.p.push(v);for(const v of g.attributes.normal.array)this.n.push(v);for(let i=0;i<a.length;i+=3)this.c.push(k.r,k.g,k.b);return this}
geo(){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));return g}}
const mat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true}),glow=new T.MeshBasicMaterial({vertexColors:true});
const box=new T.BoxGeometry(1,1,1),cone4=new T.ConeGeometry(.7071,1,4).rotateY(Math.PI/4),cyl=new T.CylinderGeometry(1,1,1,10),cone=new T.ConeGeometry(1,1,8),ico=new T.IcosahedronGeometry(1,1),ball=new T.SphereGeometry(1,12,9),prism=(()=>{const s=new T.Shape([new T.Vector2(-.5,0),new T.Vector2(.5,0),new T.Vector2(0,1)]);return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).translate(0,0,-.5)})();
const S=new Build,L=new Build,hit=[],signs=[];// S - предметы, L - светящиеся окна
const put=(x,z,ry=0)=>{S.at(x,z,ry);L.at(x,z,ry)};
// земля
{const g=new T.PlaneGeometry(540,400,touch?150:216,touch?112:160).rotateX(-Math.PI/2).translate(22,0,-38),a=g.attributes.position,c=[];for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);a.setY(i,H(x,z));const k=mix(x,z,'g'),v=.94+.12*R();c.push(k.r*v,k.g*v,k.b*v)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=new T.Mesh(g,mat);m.receiveShadow=true;sc.add(m)}
function ribbon(pts,w,col,dy){const p=[],n=[],c=[],k=C(col);for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],e=pts[Math.min(i+2,pts.length-1)],o=(u,v)=>{const l=D(v[0]-u[0],v[1]-u[1])||1;return[-(v[1]-u[1])/l*w/2,(v[0]-u[0])/l*w/2]},q=o(a,b),r=i<pts.length-2?o(b,e):q,P4=[[a[0]+q[0],a[1]+q[1]],[b[0]+r[0],b[1]+r[1]],[b[0]-r[0],b[1]-r[1]],[a[0]-q[0],a[1]-q[1]]].map(([x,z])=>[x,H(x,z)+dy,z]);for(const j of[0,1,2,0,2,3]){p.push(...P4[j]);n.push(0,1,0);c.push(k.r,k.g,k.b)}}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.receiveShadow=true;sc.add(m)}
for(const r of ROAD){const[a,b]=r.split(' ').map(i=>PL[i]),l=D(a[1]-b[1],a[2]-b[2]),k=Math.ceil(l/2),nx=-(b[2]-a[2])/l,nz=(b[1]-a[1])/l,amp=6+R()*6,pts=[];for(let i=0;i<=k;i++){const t=i/k,o=Math.sin(t*Math.PI*2)*amp*Math.sin(t*Math.PI);pts.push([a[1]+(b[1]-a[1])*t+nx*o,a[2]+(b[2]-a[2])*t+nz*o])}way.push(...pts);ribbon(pts,3.4,'#efdcb2',.14)}
const river=new T.CatmullRomCurve3([V(52,0,-172),V(66,0,-150),V(84,0,-142),V(104,0,-146),V(126,0,-138),V(150,0,-160)]).getPoints(70).map(p=>[p.x,p.z]);ribbon(river,8,'#58a9cf',.2);way.push(...river.map(p=>[p[0],p[1]]));
{const w=new T.Mesh(new T.CircleGeometry(LAKE[2],48).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:'#3f97c4'}));w.position.set(LAKE[0],-.25,LAKE[1]);sc.add(w)}
// постройки
function windows(w,h,d,nx,ny,y0=1.1){for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=-w/2+(i+.5)*w/nx,y=y0+(h-y0-.4)*(j+.5)/ny;L.add(box,(i*7+j*3)%4?'#ffe9a8':'#8fb7c9',x,y,d/2+.03,0,0,0,w/nx*.45,Math.min(1.2,(h-y0)/ny*.55),.08)}}
function house(x,z,ry,w,d,h,wall,roof,rh=2){put(x,z,ry);S.add(box,wall,0,h/2,0,0,0,0,w,h,d).add(prism,roof,0,h,0,0,0,0,w+.8,rh,d+.8).add(box,'#6b4a33',w*.32,.9,d/2+.04,0,0,0,.9,1.8,.1).add(box,'#8d6a52',-w*.25,h+rh*.8,0,0,0,0,.6,1.4,.6);windows(w*.6,h,d,2,1,.9);hit.push([x,z,Math.max(w,d)*.62])}
function block(x,z,ry,w,d,h,wall,nx,ny,top){put(x,z,ry);S.add(box,wall,0,h/2,0,0,0,0,w,h,d).add(box,top,0,h+.25,0,0,0,0,w+.7,.5,d+.7).add(box,top,0,h*.36,0,0,0,0,w+.25,.22,d+.25);windows(w,h,d,nx,ny);hit.push([x,z,Math.max(w,d)*.56])}
function temple(x,z,ry,w,d,h,wall,col,roof){put(x,z,ry);S.add(box,'#d9d2c2',0,.3,1,0,0,0,w+2,.6,d+3).add(box,wall,0,h/2+.6,0,0,0,0,w,h,d).add(prism,roof,0,h+1,1,0,0,0,w+1,2.4,d+3).add(box,col,0,h+.8,1,0,0,0,w+.8,.5,d+2.8);const k=Math.round(w/2.2);for(let i=0;i<=k;i++)S.add(cyl,col,-w/2+i*w/k,h/2+.6,d/2+1.8,0,0,0,.33,h,.33);windows(w,h,d,k,1,1.4);hit.push([x,z,Math.max(w,d)*.58])}
const sign=(p,dx,dz,y,t)=>signs.push([wx(p,dx),y,wz(p,dz),t]);
// Москва
temple(wx('mos',-22),wz('mos',-24),0,15,8,6,'#e7b765','#fff6df','#7c8a6a');sign('mos',-22,-20,10,'Исторический факультет МГУ');
temple(wx('mos',22),wz('mos',-24),0,16,8,8,'#d9cdb6','#f7f1e2','#8d8a80');sign('mos',22,-20,12,'Ленинская библиотека');
block(wx('mos',2),wz('mos',-32),0,16,7,12,'#a9a79e',7,4,'#7f7d76');sign('mos',2,-28,14,'Коминтерн');
block(wx('mos',-35),wz('mos',-3),.9,12,7,11,'#e89a7c',5,4,'#b86247');put(wx('mos',-35),wz('mos',-3),.9);S.add(box,'#c8413b',0,2.9,3.9,0,0,0,9,.8,1.2);for(let i=0;i<5;i++)S.add(box,i%2?'#ffd15c':'#fff',-3.6+i*1.8,3.7,4.4,0,0,0,1.2,1,.12);sign('mos',-33,0,14,'Дом на Тверской и Детский театр');
block(wx('mos',-36),wz('mos',20),1.9,12,7,9,'#efd9a0',5,3,'#c0a25d');sign('mos',-34,20,12,'Арбат');
block(wx('mos',37),wz('mos',20),-1.2,11,7,7,'#9db8b0',4,2,'#5f7f78');put(wx('mos',30),wz('mos',24),-2.5);S.add(box,'#2c2f33',0,3.2,0,0,0,0,8,4.6,.3).add(box,'#2c2f33',-3,.5,0,0,0,0,.3,2,.3).add(box,'#2c2f33',3,.5,0,0,0,0,.3,2,.3);L.add(box,'#fff7e0',0,3.2,.18,0,0,0,7.4,4,.1);sign('mos',36,20,10,'Киностудия и журнал «Советский экран»');
block(wx('mos',26),wz('mos',-8),0,9,5,7,'#d6d0c4',4,3,'#9a8f7a');sign('mos',26,-6,10,'Агентство печати «Новости»');
put(wx('mos',0),wz('mos',-4));S.add(cyl,'#cfc4ae',0,.35,0,0,0,0,4,.7,4).add(cyl,'#58a9cf',0,.72,0,0,0,0,3.5,.05,3.5).add(cyl,'#cfc4ae',0,1.2,0,0,0,0,.5,2,.5).add(ball,'#e8dfca',0,2.4,0,0,0,0,.7,.7,.7);hit.push([wx('mos',0),wz('mos',-4),4.4]);
for(let i=0;i<10;i++){const a=i/10*6.283;put(wx('mos',Math.cos(a)*11),wz('mos',-4+Math.sin(a)*11));S.add(cyl,'#38443f',0,1.8,0,0,0,0,.09,3.6,.09);L.add(ball,'#fff0b8',0,3.8,0,0,0,0,.35,.35,.35)}
// станция и рельсы
const track=new T.CatmullRomCurve3([V(44,0,-86),V(60,0,-104),V(78,0,-108),V(104,0,-108),V(116,0,-94),V(104,0,-78),V(76,0,-70),V(52,0,-72)],true),tp=track.getSpacedPoints(180);for(const p of tp)way.push([p.x,p.z]);
for(let i=0;i<180;i++){const a=tp[i],b=tp[i+1],ry=Math.atan2(b.x-a.x,b.z-a.z);S.at(a.x,a.z,ry);S.add(box,'#7a5a3e',0,.14,0,0,0,0,2.6,.14,.5).add(box,'#666e72',-.8,.27,.6,0,0,0,.14,.14,a.distanceTo(b)+.1).add(box,'#666e72',.8,.27,.6,0,0,0,.14,.14,a.distanceTo(b)+.1)}
house(wx('mos',37),wz('mos',-12),-1.57,8,5,3.6,'#f0c9a0','#7a4b3a');sign('mos',36,-12,7,'Станция');
// Грузины
block(wx('gru',14),wz('gru',-26),0,13,6,8,'#e0a58c',5,3,'#8c4a3f');sign('gru',14,-23,11,'Дом Иванова: здесь играли свадьбу');house(wx('gru',-16),wz('gru',-28),.15,8,5,4,'#d9c48f','#7a4b3a');sign('gru',-16,-25,8,'Дом Лускиных');house(wx('gru',36),wz('gru',-6),-1.1,7,5,4,'#f3e9d8','#a5283a');sign('gru',35,-5,8,'Мясная лавка');house(wx('gru',34),wz('gru',26),-2.2,5,4,4,'#a9c4c9','#3f5f6b');sign('gru',33,25,8,'Ювелир');house(wx('gru',-38),wz('gru',22),1.2,6,5,3.6,'#c98f63','#5d4431');sign('gru',-36,22,7,'Дом Капланов');
for(let i=0;i<7;i++){const a=i/7*3.14;S.at(wx('gru',7+Math.cos(a)*16),wz('gru',22+Math.sin(a)*7)).add(cyl,'#38443f',0,1.6,0,0,0,0,.08,3.2,.08);L.at(wx('gru',7+Math.cos(a)*16),wz('gru',22+Math.sin(a)*7)).add(ball,'#ffd9a0',0,3.3,0,0,0,0,.3,.3,.3)}
// Кологрив
[[-13,-4,.6],[-8,-11,.2],[2,-12,0],[11,-9,-.4],[-15,6,1.3]].forEach(([x,z,a],i)=>house(wx('nej',x),wz('nej',z),a,5.5,5,3,['#a8784c','#96683f','#b58554'][i%3],'#5d4431',2.6));sign('nej',2,-16,3,'Река Нея');
// Вязьма и Колыма: камень и свеча
for(const p of['vya','kol']){put(wx(p,0),wz(p,0));S.add(box,'#6f7674',0,.2,0,0,0,0,4,.4,2.4).add(box,'#8b9391',0,1.6,-.4,0,0,0,1.8,2.6,.6).add(cyl,'#f5ead0',0,.75,.7,0,0,0,.16,.7,.16);L.add(cone,'#ffc44d',0,1.32,.7,0,0,0,.13,.45,.13);hit.push([wx(p,0),wz(p,-.3),2.1])}
for(let i=0;i<9;i++){S.at(wx('kol',-20+i*2.2),wz('kol',12));S.add(box,'#7a5a3e',0,.12,0,0,0,0,.5,.14,2.6)}S.at(wx('kol',-11),wz('kol',12)).add(box,'#666e72',0,.25,-.8,0,0,0,20,.14,.14).add(box,'#666e72',0,.25,.8,0,0,0,20,.14,.14);sign('kol',-3,12,1.5,'Здесь рельсы кончаются');
for(let i=0;i<16;i++){const a=i/16*6.283+.2,r=26+R()*12;S.at(wx('kol',Math.cos(a)*r),wz('kol',Math.sin(a)*r)).add(new T.ConeGeometry(1,1,5),i%2?'#b9c8d6':'#d5e0ea',0,5,0,0,R()*3,0,8+R()*5,11+R()*9,8+R()*5)}
// Казань
block(wx('kaz',0),wz('kaz',-7),0,15,7,7,'#f3e7d0',6,2,'#4f8f86');sign('kaz',0,-4,10,'Школа для эвакуированных');put(wx('kaz',-13),wz('kaz',2));S.add(cyl,'#f3e7d0',0,4,0,0,0,0,1.5,8,1.5).add(cone,'#4f8f86',0,10,0,0,0,0,2,4.5,2);hit.push([wx('kaz',-13),wz('kaz',2),2]);
// Онега: причал и палатка
put(LAKE[0]+21,LAKE[1]+13,-2.1,0);S.at(LAKE[0]+20,LAKE[1]+12,-2.1,.2);S.add(box,'#a8784c',0,.2,-2,0,0,0,2,.2,9);S.at(wx('one',9),wz('one',3)).add(prism,'#e5794d',0,0,0,0,0,0,3.4,2.4,4);hit.push([wx('one',9),wz('one',3),2.4]);S.at(wx('one',4),wz('one',5));for(let i=0;i<5;i++)S.add(cyl,'#6b4a33',0,.3,0,1.2,i*1.25,0,.12,1.4,.12);L.at(wx('one',4),wz('one',5)).add(cone,'#ff9b3d',0,.8,0,0,0,0,.45,1.3,.45);
// Литва
[[-8,-6,.5],[8,-7,-.5]].forEach(([x,z,a])=>house(wx('ved',x),wz('ved',z),a,7,5,3,'#d9a35c','#7f6a3a',3));put(wx('ved',0),wz('ved',-11));S.add(box,'#b5744a',0,2.4,0,0,0,0,8,4.8,5).add(prism,'#6d3f2c',0,4.8,0,0,0,0,9,2.8,6);hit.push([wx('ved',0),wz('ved',-11),5]);sign('ved',0,-10,9,'Усадьба Купстасов');
house(wx('ani',6),wz('ani',-8),-.2,10,6,4,'#f2efe2','#b5533c',3);sign('ani',6,-7,8.5,'Школа, где работала Ольга');put(wx('ani',-12),wz('ani',-2),.5);S.add(box,'#c9c4b4',0,2,0,0,0,0,8,4,7).add(cyl,'#8c99a0',0,3.6,0,1.571,0,0,4,7.2,2);hit.push([wx('ani',-12),wz('ani',-2),5]);
function theatre(x,z,wall,cur,n,p,dx,dz){temple(x,z,0,14,8,7,wall,'#fffaf0','#8a4a3c');S.at(x,z).add(box,cur,-2,3,4.2,0,0,0,2.4,4.6,.2).add(box,cur,2,3,4.2,0,0,0,2.4,4.6,.2);sign(p,dx,dz,11.5,n)}
theatre(wx('kau',0),wz('kau',-6),'#f0d38c','#a5283a','Государственный театр','kau',0,-2);house(wx('kau',13),wz('kau',-4),-.7,6,5,4.5,'#d98f6b','#7a3b2e');S.at(wx('kau',-11),wz('kau',3)).add(box,'#d59c93',0,1.3,0,0,.4,0,1.6,2.6,.5);hit.push([wx('kau',-11),wz('kau',3),1.3]);
theatre(wx('vil',0),wz('vil',-7),'#e7e2d2','#7b2743','Литовский драматический театр','vil',0,-3);block(wx('vil',15),wz('vil',-5),-.6,8,6,7,'#eab98a',3,2,'#b5653f');sign('vil',14,-3,9.5,'Радио');put(wx('vil',-16),wz('vil',-5),.6);S.add(box,'#c7748b',0,2.2,0,0,0,0,6,4.4,5).add(cone4,'#5f3a5c',0,6,0,0,0,0,7,3.4,6);hit.push([wx('vil',-16),wz('vil',-5),4.2]);sign('vil',-15,-3,9,'Театр кукол');put(wx('vil',18),wz('vil',9));S.add(cyl,'#c4663e',0,4.5,0,0,0,0,2.6,9,2.6).add(cone,'#8b3d28',0,10.4,0,0,0,0,3.1,3,3.1);hit.push([wx('vil',18),wz('vil',9),3]);
// Житомир
[[-11,-6,.7,'#d8c39a'],[-3,-10,.15,'#c98f63'],[6,-10,-.2,'#e0b97c'],[12,-4,-.9,'#b9cbb2'],[-13,5,1.4,'#d79a83']].forEach(([x,z,a,c])=>house(wx('zhi',x),wz('zhi',z),a,5,5,4,c,'#6d4c3a',2.4));sign('zhi',-3,-9,8,'Дом Липшицев');put(wx('zhi',9),wz('zhi',6));S.add(cyl,'#a8967c',0,.6,0,0,0,0,1.3,1.2,1.3).add(cone4,'#6d4c3a',0,3.2,0,0,0,0,3.4,1.2,3.4).add(cyl,'#6b4a33',-1.1,1.7,0,0,0,0,.1,2.4,.1).add(cyl,'#6b4a33',1.1,1.7,0,0,0,0,.1,2.4,.1);hit.push([wx('zhi',9),wz('zhi',6),1.7]);
// Каменск
temple(wx('kam',1),wz('kam',-8),0,13,7,5,'#f4ead2','#ffffff','#a4633f');sign('kam',1,-4,9.5,'Гимназия');put(wx('kam',14),wz('kam',2));S.add(new T.CylinderGeometry(1.4,2.2,1,8),'#d9c8a0',0,3.5,0,0,0,0,1,7,1).add(cone,'#8a6a45',0,8,0,0,0,0,2,2,2);hit.push([wx('kam',14),wz('kam',2),2.6]);
// большое древо
{S.at(0,0).add(new T.CylinderGeometry(1.5,3,1,10),'#8a6442',0,5,0,0,0,0,1,10,1);hit.push([0,0,3.6]);const col=[F.col.gu,F.col.l,F.col.z,F.col.k];for(let i=0;i<9;i++){const a=i/9*6.283,b=.75;S.add(new T.CylinderGeometry(.35,.9,1,7),'#8a6442',Math.sin(a)*3.4,11.5,Math.cos(a)*3.4,b,a,0,1,9,1)}for(let i=0;i<96;i++){const a=R()*6.283,q=Math.sqrt(R()),y=12+R()*8,r=q*(10-(y-12)*.72),s=1.1+R()*1.5,t=Math.floor(((a+.4)%6.283)/6.283*4);S.add(ico,R()<.3?'#5fa35a':col[t],Math.cos(a)*r,y,Math.sin(a)*r,R(),R(),0,s,s*.85,s)}for(let i=0;i<22;i++){const a=i*2.4,r=3+i%6*1.15;L.at(0,0).add(ball,'#fff3b0',Math.cos(a)*r,9.4-(i%4)*.7,Math.sin(a)*r,0,0,0,.28,.36,.28)}}
const spots=[];for(const[p,a]of Object.entries(WHO))for(const[dx,dz]of Object.values(a))spots.push([wx(p,dx),wz(p,dz)+2,5]);for(const f of FIND)spots.push([wx(f[0],f[1]),wz(f[0],f[2])+2,5]);for(const p of pl)spots.push([p.x,p.z+p.r*.72,7]);
// деревья, трава, цветы
{const pine=new Build().add(cyl,'#6b4a33',0,.7,0,0,0,0,.22,1.4,.22).add(cone,'#2f6b45',0,2.6,0,0,0,0,1.5,2.8,1.5).add(cone,'#3a7d50',0,4.2,0,0,0,0,1.1,2.4,1.1).add(cone,'#468f5c',0,5.5,0,0,0,0,.7,1.8,.7).geo(),round=new Build().add(cyl,'#7a5638',0,1,0,0,0,0,.24,2,.24).add(ico,'#6fae4c',0,3,0,0,0,0,1.6,1.5,1.6).add(ico,'#83c05a',.8,3.8,.3,0,0,0,1.1,1,1.1).add(ico,'#5f9e44',-.8,3.5,-.3,0,0,0,1.1,1,1.1).geo(),birch=new Build().add(cyl,'#f2efe6',0,1.6,0,0,0,0,.16,3.2,.16).add(box,'#3a3a38',.1,1.3,.1,0,0,0,.14,.12,.14).add(box,'#3a3a38',-.1,2.1,.1,0,0,0,.14,.1,.14).add(ico,'#e9b63c',0,4,0,0,0,0,1.2,1.7,1.2).add(ico,'#f0c95a',.5,4.9,.2,0,0,0,.8,1,.8).geo(),tuft=new Build().add(new T.ConeGeometry(.09,.7,4),'#ffffff',0,.3,0,0,0,.2).add(new T.ConeGeometry(.09,.6,4),'#ffffff',.14,.25,.08,0,0,-.35).geo(),flower=new Build().add(cyl,'#5d9a48',0,.25,0,0,0,0,.03,.5,.03).add(ball,'#ffffff',0,.55,0,0,0,0,.16,.12,.16).geo();
const g={pine:[],round:[],birch:[]},gr=[],fl=[];for(let i=0;i<(touch?1500:2600);i++){const x=-225+R()*480,z=-215+R()*345;let b=pl[0],m=1e9;for(const p of pl){const d=D(x-p.x,z-p.z)/p.r;if(d<m){m=d;b=p}}if(m<.55||m<1.12&&(R()<.55||[...hit.map(h=>[h[0],h[1],h[2]+3.5]),...spots].some(h=>D(x-h[0],z-h[1])<h[2]))||b.t==='none'&&m<3.2||D(x-LAKE[0],z-LAKE[1])<LAKE[2]+3||near(x,z,4.4))continue;g[R()<.8?b.t==='none'?'round':b.t:'pine'].push([x,z,.75+R()*.8])}
for(let i=0;i<(touch?2200:5000);i++){const x=-225+R()*480,z=-215+R()*345;if(near(x,z,2.2)||D(x-LAKE[0],z-LAKE[1])<LAKE[2]+1||hit.some(h=>D(x-h[0],z-h[1])<h[2])||D(x-222,z+148)<40)continue;(i%5?gr:fl).push([x,z,.8+R()*.7])}
const O=new T.Object3D;const inst=(geo,a,sh,color)=>{const m=new T.InstancedMesh(geo,mat,a.length);a.forEach(([x,z,s],i)=>{O.position.set(x,H(x,z),z);O.rotation.y=R()*6.283;O.scale.setScalar(s);O.updateMatrix();m.setMatrixAt(i,O.matrix);if(color)m.setColorAt(i,color(x,z,i))});m.castShadow=sh;m.frustumCulled=false;sc.add(m)};
inst(pine,g.pine,true);inst(round,g.round,true);inst(birch,g.birch,true);inst(tuft,gr,false,(x,z)=>mix(x,z,'g').multiplyScalar(.82));inst(flower,fl,false,(x,z,i)=>C(['#fff','#ff8f70','#ffd15c','#c9a5f0'][i%4]))}
{const m=new T.Mesh(S.geo(),mat);m.castShadow=m.receiveShadow=true;sc.add(m,new T.Mesh(L.geo(),glow))}
// люди
const coat={gu:'#4f9fe0',z:'#ef6f4d',k:'#f0b429',l:'#9a6ad1',s:'#9fb0a6',u:'#c94f7c'},pg={};
function figure(c,ghost,hair='#5a4030'){const k=c+ghost+hair;if(!pg[k]){const b=new Build,w=ghost?'#ffffff':coat[c];b.add(new T.CylinderGeometry(.36,.78,1.7,9),w,0,1,0).add(ball,ghost?'#fff':'#f0c9a4',0,2.25,0,0,0,0,.44,.46,.44).add(ball,ghost?'#fff':hair,0,2.4,-.08,0,0,0,.47,.4,.45).add(new T.TorusGeometry(.38,.13,6,12),ghost?'#e8eef0':'#fff3da',0,1.86,0,1.571).add(cyl,w,-.62,1.25,.1,.2,0,-.35,.15,.95,.15).add(cyl,w,.62,1.25,.1,.2,0,.35,.15,.95,.15);if(!ghost)b.add(ball,'#2b2b2b',-.15,2.26,.41,0,0,0,.05,.06,.05).add(ball,'#2b2b2b',.15,2.26,.41,0,0,0,.05,.06,.05);pg[k]=b.geo()}return new T.Mesh(pg[k],ghost?new T.MeshLambertMaterial({color:'#dfe9ee',transparent:true,opacity:.72}):mat)}
const kids=new Set(['mis','var','jur','dm','dn']),ghost=new Set(['fr','ya','op','dw','dm','dn','yak','sis']),men=[],at={};
for(const[p,a]of Object.entries(WHO))for(const[i,[dx,dz]]of Object.entries(a)){const m=figure(P[i][0],ghost.has(i),P[i][2]<400?'#d9dcdc':P[i][2]<610?'#a9a49c':['#5a4030','#c98f45','#2f2926','#8a4b2a','#e0b865'][(i.charCodeAt(0)+i.charCodeAt(i.length-1)*3)%5]),x=wx(p,dx),z=wz(p,dz),s=kids.has(i)?.66:1;m.position.set(x,H(x,z),z);m.scale.setScalar(s);m.castShadow=true;m.rotation.y=Math.atan2(PL[p][1]-x,PL[p][2]+6-z);sc.add(m);const o={i,x,z,m,s,k:'p',n:F.short(P[i][5]),h:3.4*s};men.push(o);at[i]=o}
const gem=new T.OctahedronGeometry(.55),gm1=new T.MeshBasicMaterial({color:'#fff2a0'}),gm2=new T.MeshLambertMaterial({color:'#b9c4bd'}),halo=new T.MeshBasicMaterial({color:'#ffe97a',transparent:true,opacity:.28,depthWrite:false}),hg=new T.RingGeometry(.9,1.35,24).rotateX(-Math.PI/2);
const finds=FIND.map((f,n)=>{const x=wx(f[0],f[1]),z=wz(f[0],f[2]),m=new T.Mesh(gem,gm1),r=new T.Mesh(hg,halo);m.position.set(x,H(x,z)+1.2,z);r.position.set(x,H(x,z)+.22,z);sc.add(m,r);return{k:'f',i:'f'+n,n:f[3],t:f[4],who:f[5],img:f[6],pl:f[0],x,z,m,r,y:m.position.y}});
// игрок
const me=figure('u',false),Pn={x:0,z:22,a:Math.PI,v:0};sc.add(me);me.castShadow=true;{const h=new T.Mesh(new Build().add(cone,'#ffd15c',0,3.7,0,3.1416,0,0,.42,.75,.42).geo(),mat);me.add(h)}
// поезд, самолёт, лодка
const cars=[0,1,2,3].map(i=>{const b=new Build;if(i)b.add(box,['','#3f7f5f','#c8553d','#3f7f5f'][i],0,1.55,0,0,0,0,2.2,2,5).add(cyl,'#e8dfca',0,2.6,0,1.571,0,0,1.15,5.2,.35);else b.add(cyl,'#2f3b40',0,1.6,.6,1.571,0,0,1,4,1).add(box,'#c8413b',0,1.8,-1.9,0,0,0,2.2,2.6,1.8).add(cyl,'#2f3b40',0,3,1.7,0,0,0,.3,1.3,.3).add(box,'#c8413b',0,.6,2.6,0,0,0,2.2,.6,.6);for(const z of[-1.6,0,1.6])for(const x of[-1,1])b.add(cyl,'#222',x,.55,z,0,0,1.571,.42,.2,.42);const m=new T.Mesh(b.geo(),mat);m.castShadow=true;sc.add(m);return m});
const puffs=[...Array(7)].map(()=>{const m=new T.Mesh(ball,new T.MeshLambertMaterial({color:'#fff',transparent:true,opacity:.7}));sc.add(m);return m});
const plane=new T.Mesh(new Build().add(cyl,'#e5533d',0,0,0,1.571,0,0,.7,6,.7).add(box,'#fff3da',0,.9,.8,0,0,0,9,.18,1.6).add(box,'#e5533d',0,-.5,.8,0,0,0,8,.18,1.5).add(box,'#e5533d',0,.2,-2.8,0,0,0,3,.15,.9).add(box,'#fff3da',0,.8,-2.9,0,0,0,.15,1.5,.9).add(box,'#6b4a33',0,0,3.1,0,0,.5,.25,2.8,.1).add(ball,'#f0c9a4',0,.9,-.6,0,0,0,.4,.4,.4).geo(),mat);plane.castShadow=true;sc.add(plane);
const boat=new T.Mesh(new Build().add(new T.CylinderGeometry(.9,.3,.8,8),'#b5653f',0,.2,0,0,0,0,1,1,2.4).add(cyl,'#6b4a33',0,2.4,0,0,0,0,.08,4.6,.08).add(prism,'#fffaf0',0,.8,.9,0,1.571,0,2.2,3.6,.06).geo(),mat);sc.add(boat);
// подписи
const labs=$('labs'),mk=(c,h)=>{const e=document.createElement('div');e.className='lab '+c;e.innerHTML=h;e.hidden=true;labs.append(e);return e};
for(const o of men){o.base=`<svg viewBox="0 0 24 24">${F.I[P[o.i][4]]}</svg>${o.n}`;o.e=mk(P[o.i][0],o.base)}
const pls=pl.map(p=>({...p,y:p.id==='gl'?22:15,e:mk('pl',p.n)})),sgs=signs.map(q=>({x:q[0],y:H(q[0],q[2])+q[1],z:q[2],e:mk('sg',q[3])}));
// состояние
let yaw=0,pitch=.52,cam2={},rot=null,mid=null,inside=false,vis=true,zoom=1.1,goal=null,open=null,cur=null,place='',far=0,keys={},tHint=0,seen=new Set,got=new Set;
try{const s=JSON.parse(localStorage.famWorld||'{}');seen=new Set(s.p);got=new Set(s.f)}catch{}
const save=()=>{try{localStorage.famWorld=JSON.stringify({p:[...seen],f:[...got]})}catch{}score()},score=()=>{$('score').title=`Родные ${seen.size} из ${men.length}, находки ${got.size} из ${finds.length}`;$('score').textContent=innerWidth<700?`${seen.size}/${men.length} · ${got.size}/${finds.length}`:`Родные ${seen.size} из ${men.length} · Находки ${got.size} из ${finds.length}`;for(const o of men)o.e.classList.toggle('seen',seen.has(o.i));for(const o of finds)o.m.material=got.has(o.i)?gm2:gm1};
let YR=0;
function yearView(y){YR=y=+y||0;let un=0;
 for(const o of men){const a=y?F.alive(o.i,y):true;if(a==='~')un++;
  o.on=y?a!==false:true;o.m.visible=o.on;if(!o.on)o.e.hidden=true;
  const ag=y&&o.on?F.age(o.i,y):'';
  if(o.ag!==ag){o.ag=ag;o.e.innerHTML=o.base+(ag?`<em>${ag}</em>`:'')}}
 const n=men.filter(o=>o.on).length;
 $('wyv').textContent=y?`${y} · ${n} из ${men.length}`:'Все годы';
 $('wyall').setAttribute('aria-pressed',String(!y));
 $('wys').value=y||1941;
 if(y)hint(`${y} год: в мире ${n} ${n%10===1&&n%100!==11?'человек':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'человека':'человек'}`+(un?`, у ${un} возраст примерный`:''),3.5)}
const hint=(t,s=6)=>{$('hint').textContent=t;$('hint').hidden=!t;tHint=s};
function card(o){open=o;const c=$('card');let h;if(o.k==='p'){seen.add(o.i);const[b,,,,,n,d,r,t,s,w]=P[o.i],x=F.X[o.i];c.className=b;h=`<header><h3>${n}</h3>${d?`<span>${d}</span>`:''}<span>${r}</span></header><div><p>${t}</p>${x?`<ul class="more">${x.map(q=>`<li>${q}</li>`).join('')}</ul>`:''}${F.docs(o.i)}${w?`<p class="warn">${w}</p>`:''}<p>К кому пойдём дальше?</p><div class="kin">${F.kin(o.i).map(([t,a])=>`<div><b>${t}</b>${a.map(k=>k==='you'?'<span>вы</span>':`<button class="b" data-to="${k}">${F.short(P[k][5])}</button>`).join('')}</div>`).join('')}</div>${s?`<p>Источник: ${s.split(' ').map(q=>F.S[q][0]?`<a href="${F.esc(F.S[q][0])}">${F.S[q][1]}</a>`:F.S[q][1]).join(', ')}</p>`:''}${F.notes?F.notes(o.i):""}<p><button class="b" data-tree="${o.i}">Показать на древе</button> <button class="b" data-trk="${o.i}">Пройти путь</button></p></div>`}
else{got.add(o.i);c.className='k';h=`<header><h3>${o.n}</h3><span>Находка ${got.size} из ${finds.length}</span></header><div><p>${o.t}</p>${o.img?`<figure><a href="${o.img}.jpg" data-img="${o.img}"><img src="${o.img}.jpg" alt="${o.n}"></a><figcaption>Нажмите, чтобы увеличить</figcaption></figure>`:''}<p><button class="b" data-to="${o.who}">Найти: ${F.short(P[o.who][5])}</button></p></div>`}
c.innerHTML=h+'<button class="b x" aria-label="Закрыть">×</button>';c.hidden=false;c.scrollTop=0;$('near').hidden=true;hint('');save()}
const shut=()=>{open=null;$('card').hidden=true};
function arch(){const box=$('archive');
 box.innerHTML=`<h3>Архив: ${got.size} из ${finds.length}</h3>`+finds.map(o=>got.has(o.i)
  ?`<button data-f="${o.i}"><b>${o.n}</b><small>${P[o.who]?F.short(P[o.who][5]):''}</small></button>`
  :`<span class="no"><b>Ещё не найдено</b><small>${PL[o.pl]?PL[o.pl][0]:''}</small></span>`).join('');
 box.hidden=false}
$('archive').onclick=e=>{const b=e.target.closest('button[data-f]');if(!b)return;const o=finds.find(q=>q.i===b.dataset.f);if(o){$('archive').hidden=true;card(o)}};

let PLAY=null;
function stopPlay(q){if(PLAY){clearTimeout(PLAY.t);PLAY=null}$('stopb').hidden=true;if(q)$('where').style.opacity=0}
function scene(){if(!PLAY)return;PLAY.k++;
 if(PLAY.k>=PLAY.l.length){const l=PLAY.lab;stopPlay(1);hint(l+' — всё',5);return}
 const s=PLAY.l[PLAY.k],p=PL[s.p];Pn.x=p[1];Pn.z=p[2]+p[3]*.72;Pn.a=Math.PI;goal=null;shut();look.set(Pn.x,0,Pn.z);orb=0;place='';
 $('where').innerHTML=`<b>${s.cap}</b>${s.sub}`;$('where').style.opacity=1;clearTimeout(where);
 PLAY.t=setTimeout(scene,s.ms||4600)}
function play(l,lab){if(!l.length){hint('Маршрут пока неизвестен',4);return}if(!inside)enter();stopPlay();PLAY={l,k:-1,lab};$('stopb').hidden=false;$('stopb').textContent='Остановить: '+lab;scene()}
function addPerson(i,p='gl'){if(at[i])return at[i];if(!P[i])return null;
 const ang=Math.random()*6.283,rr=5+Math.random()*5,x=PL[p]?PL[p][1]+Math.cos(ang)*rr:0,z=PL[p]?PL[p][2]+Math.sin(ang)*rr:8;
 const m=figure(P[i][0],false,'#5a4030');m.position.set(x,H(x,z),z);m.castShadow=true;
 m.rotation.y=Math.atan2((PL[p]?PL[p][1]:0)-x,(PL[p]?PL[p][2]:0)+6-z);sc.add(m);
 const o={i,x,z,m,s:1,k:'p',n:F.short(P[i][5]),h:3.4,fresh:1};
 o.base=`<svg viewBox="0 0 24 24">${F.I[P[i][4]]||F.I.you||''}</svg>${o.n}`;o.e=mk(P[i][0],o.base);
 men.push(o);at[i]=o;return o}
function lifeTrack(i){const segs=(F.life?F.life(i):[]).filter(q=>PL[q.p]);
 play(segs.map(q=>({p:q.p,cap:PL[q.p][0],sub:`${q.a}–${q.b} · ${q.t||''}`,ms:4600})),F.short(P[i][5]))}
function tour(){const seen=new Set,l=[];
 for(const e of(F.E||[])){const p=e[1];if(!PL[p]||!/^\d/.test(e[0]))continue;const d=e[0].slice(0,3);if(seen.has(d))continue;seen.add(d);
  l.push({p,cap:e[4],sub:`${e[0]} · ${PL[p][0]}`,ms:5400})}
 play(l,'Тур')}
$('stopb').onclick=()=>stopPlay(1);
$('arch').onclick=()=>{const h=$('archive').hidden;$('archive').hidden=true;if(h)arch();$('arch').setAttribute('aria-expanded',String(h))};
$('tourb').onclick=tour;
function walk(x,z,o){stopPlay(1);goal={x,z,o};far=D(x-Pn.x,z-Pn.z);shut()}
function go(i){const o=at[i];if(!inside)enter();if(o&&o.on===false)yearView(0);if(!o){walk(0,8);return}const d=D(o.x-Pn.x,o.z-Pn.z)||1;walk(o.x+(Pn.x-o.x)/d*2.6,o.z+(Pn.z-o.z)/d*2.6,o);hint('Идём: '+o.n,5)}
function enter(){inside=true;W.classList.add('in');W.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'});cv.focus({preventScroll:true});hint(touch?'Коснитесь земли, чтобы идти. Двумя пальцами вращайте камеру и меняйте масштаб.':'Ходите стрелками. Камеру вращают кнопки справа, клавиши Q, E, R, F или правая кнопка мыши.',11);score()}
function leave(){inside=false;$('archive').hidden=true;stopPlay(1);W.classList.remove('in');keys={};goal=null;shut();$('places').hidden=true;$('bp').setAttribute('aria-expanded','false');for(const e of labs.children)e.hidden=true;if(document.fullscreenElement)document.exitFullscreen();$('enter').focus({preventScroll:true})}
for(const b of document.querySelectorAll('#cam button')){const k=b.dataset.c,off=()=>cam2[k]=0;b.onpointerdown=e=>{cam2[k]=1;try{b.setPointerCapture(e.pointerId)}catch{}};b.onpointerup=off;b.onpointerleave=off;b.onpointercancel=off;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){cam2[k]=1;setTimeout(off,280)}}}
$('enter').onclick=enter;$('out').onclick=leave;$('fs').onclick=()=>{document.fullscreenElement?document.exitFullscreen():W.requestFullscreen?.().catch(()=>hint('Здесь полный экран недоступен.',4))};if(!W.requestFullscreen)$('fs').hidden=true;
$('places').innerHTML=pl.map(p=>`<button data-p="${p.id}">${p.n}<small>${p.d}</small></button>`).join('');
$('bp').onclick=()=>{const h=$('places').hidden=!$('places').hidden;$('bp').setAttribute('aria-expanded',!h);if(!h)shut()};
$('wys').oninput=e=>yearView(e.target.value);
$('wyall').onclick=()=>{yearView(YR?0:+$('wys').value);hint(YR?'':'Показываю всех',3)};
$('places').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=PL[b.dataset.p];goal=null;shut();Pn.x=p[1];Pn.z=p[2]+p[3]*.72;Pn.a=Math.PI;$('places').hidden=true;$('bp').setAttribute('aria-expanded','false');look.set(Pn.x,0,Pn.z);cv.focus({preventScroll:true})};
$('card').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.to)go(b.dataset.to);else if(b.dataset.trk)lifeTrack(b.dataset.trk);else if(b.dataset.tree){const i=b.dataset.tree;leave();F.showTree(i)}else shut();if(inside)cv.focus({preventScroll:true})};
$('near').onclick=()=>cur&&card(cur);
W.addEventListener('keydown',e=>{if(!inside||/^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName))return;const k={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ShiftLeft:'s',ShiftRight:'s'}[e.code],c={KeyQ:'l',KeyE:'r',PageUp:'u',PageDown:'d',KeyR:'u',KeyF:'d'}[e.code];if(c&&e.target===cv){cam2[c]=1;e.preventDefault();return}
 if(document.getElementById('big').open)return;if(e.key==='Escape'){if(open)shut();else leave();return}if(e.target!==cv)return;if(k){keys[k]=1;if(k!=='s'){goal=null;if(open)shut()}e.preventDefault()}else if((e.key==='Enter'||e.key===' ')&&cur){card(cur);e.preventDefault()}});
addEventListener('keyup',e=>{const k={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ShiftLeft:'s',ShiftRight:'s'}[e.code],c={KeyQ:'l',KeyE:'r',PageUp:'u',PageDown:'d',KeyR:'u',KeyF:'d'}[e.code];if(k)keys[k]=0;if(c)cam2[c]=0});cv.addEventListener('blur',()=>{keys={};cam2={}});
const ray=new T.Raycaster,ground=new T.Plane(V(0,1,0),0),fing=new Map;let pinch=0,moved=0,down=null;
function tap(x,y){const b=cv.getBoundingClientRect();ray.setFromCamera(new T.Vector2((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2),cam);let best=null,m=46;for(const o of[...men,...finds]){if(o.on===false)continue;const v=V(o.x,H(o.x,o.z)+1.4,o.z).project(cam),d=D((v.x+1)/2*b.width-(x-b.left),(1-v.y)/2*b.height-(y-b.top));if(v.z<1&&d<m&&D(o.x-Pn.x,o.z-Pn.z)<75){m=d;best=o}}
 if(best){if(best===cur)return card(best);if(best.k==='p')return go(best.i);return walk(best.x,best.z,best)}ground.constant=-H(Pn.x,Pn.z);const p=ray.ray.intersectPlane(ground,V(0,0,0));if(p)walk(p.x,p.z)}
cv.oncontextmenu=e=>e.preventDefault();
cv.onpointerdown=e=>{if(!inside)return;cv.setPointerCapture(e.pointerId);if(e.button===2||e.button===1){rot=[e.clientX,e.clientY];return}fing.set(e.pointerId,[e.clientX,e.clientY]);down=[e.clientX,e.clientY];if(fing.size===1)moved=0;$('places').hidden=true};
cv.onpointermove=e=>{if(rot){orbit((e.clientX-rot[0])*.006,-(e.clientY-rot[1])*.004);rot=[e.clientX,e.clientY];return}if(!fing.has(e.pointerId))return;fing.set(e.pointerId,[e.clientX,e.clientY]);if(fing.size===2){const[a,b]=[...fing.values()],d=D(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pinch)zoom=Math.min(2.6,Math.max(.55,zoom*pinch/d));if(mid)orbit((m[0]-mid[0])*.006,-(m[1]-mid[1])*.004);pinch=d;mid=m;moved=9;goal=null}else if(D(e.clientX-down[0],e.clientY-down[1])>14){moved=1;const b=cv.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);ground.constant=-H(Pn.x,Pn.z);const p=ray.ray.intersectPlane(ground,V(0,0,0));if(p)walk(p.x,p.z)}};
cv.onpointerup=e=>{if(rot){rot=null;return}if(!fing.delete(e.pointerId))return;pinch=0;mid=null;if(!moved)tap(e.clientX,e.clientY);else if(moved===1)goal=null};cv.onpointercancel=e=>{fing.delete(e.pointerId);pinch=0;mid=null;rot=null};
cv.addEventListener('wheel',e=>{if(!inside)return;e.preventDefault();zoom=Math.min(2.6,Math.max(.55,zoom*Math.exp(e.deltaY*.001)))},{passive:false});
// мини-карта
const mc=$('mini'),mx=mc.getContext('2d'),mX=x=>(x+225)/480*284,mZ=z=>(z+212)/345*208,bg=document.createElement('canvas');bg.width=284;bg.height=208;{const c=bg.getContext('2d');for(let y=0;y<208;y+=4)for(let x=0;x<284;x+=4){c.fillStyle='#'+mix(x/284*480-225,y/208*345-212,'g').getHexString();c.fillRect(x,y,4,4)}c.fillStyle='#3f97c4';c.beginPath();c.arc(mX(LAKE[0]),mZ(LAKE[1]),14,0,7);c.fill();c.fillStyle='#fff3d2';for(const p of way.slice(0,way.length-251))c.fillRect(mX(p[0])-1,mZ(p[1])-1,2.5,2.5);c.fillStyle='#10271d';for(const p of pl){c.beginPath();c.arc(mX(p.x),mZ(p.z),5,0,7);c.fill()}}
mc.onclick=e=>{const b=mc.getBoundingClientRect();walk((e.clientX-b.left)/b.width*480-225,(e.clientY-b.top)/b.height*345-212);cv.focus({preventScroll:true})};
// цикл
const look=V(0,0,16),sky=C('#a9d8ee'),size=()=>{const w=W.clientWidth,h=W.clientHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};const ro=new ResizeObserver(size);ro.observe(W);size();
const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!run)loop()});io.observe(W);let run=0,last=performance.now(),orb=0,mt=0;const vv=V(0,0,0);
function label(o,y,max){vv.set(o.x,y,o.z).project(cam);const d=D(o.x-Pn.x,o.z-Pn.z),ok=inside&&d<max&&vv.z<1&&Math.abs(vv.x)<1.05&&Math.abs(vv.y)<1.05;if(o.e.hidden===ok)o.e.hidden=!ok;if(ok)o.e.style.transform=`translate(${((vv.x+1)/2*W.clientWidth).toFixed(1)}px,${((1-vv.y)/2*W.clientHeight).toFixed(1)}px) translate(-50%,-100%)`}
// обход препятствий: держим выбранную сторону, а если застряли, проходим насквозь
function steer(d,ux,uz,dt){const g=goal;g.sx=undefined;if(d<(g.best??1e9)-.5){g.best=d;g.stuck=0}else g.stuck=(g.stuck||0)+dt;if(g.stuck>3.5)g.pass=true;if(g.pass)return;let b=null,m=16;for(const h of hit){const x=h[0]-Pn.x,z=h[1]-Pn.z,al=x*ux+z*uz,pe=x*uz-z*ux;if(al>0&&al-h[2]<m&&al-h[2]<d&&Math.abs(pe)<h[2]+1.3&&D(goal.x-h[0],goal.z-h[1])>h[2]+.7){m=al-h[2];b=[h,pe]}}
 if(b){const[h,pe]=b;g.side=g.h===h?g.side:pe>0?-1:1;g.h=h;const k=(h[2]+2.2)*g.side;g.sx=h[0]+uz*k-Pn.x;g.sz=h[1]-ux*k-Pn.z}}
const PIT=[.12,1.25];
function orbit(dy,dp){yaw=(yaw+dy)%(Math.PI*2);pitch=Math.min(PIT[1],Math.max(PIT[0],pitch+dp))}
function step(dt,t){
 if(inside){const q=dt*1.7;if(cam2.l)orbit(-q,0);if(cam2.r)orbit(q,0);if(cam2.u)orbit(0,q*.7);if(cam2.d)orbit(0,-q*.7)}
 let dx=0,dz=0,run2=keys.s?26:14;
 if(inside){const fw=(keys.u?1:0)-(keys.d?1:0),st=(keys.r?1:0)-(keys.l?1:0);dx=-Math.sin(yaw)*fw+Math.cos(yaw)*st;dz=-Math.cos(yaw)*fw-Math.sin(yaw)*st;if(goal&&!dx&&!dz){const gx=goal.x-Pn.x,gz=goal.z-Pn.z,d=D(gx,gz);if(d<.5||goal.o&&D(goal.o.x-Pn.x,goal.o.z-Pn.z)<3){const o=goal.o;goal=null;if(o)card(o)}else{dx=gx;dz=gz;steer(d,gx/d,gz/d,dt);if(goal.sx!==undefined){dx=goal.sx;dz=goal.sz}run2=Math.max(run2,d>45?46:d>18?26:14)}}}
 const l=D(dx,dz);Pn.v+=((l?run2:0)-Pn.v)*Math.min(1,dt*9);if(l){const a=Math.atan2(dx,dz);let q=(a-Pn.a+Math.PI*3)%(Math.PI*2)-Math.PI;Pn.a+=q*Math.min(1,dt*11);const st=Math.min(Pn.v*dt,goal&&goal.sx===undefined?l:1e9);Pn.x+=dx/l*st;Pn.z+=dz/l*st;
  if(!goal?.pass)for(const h of hit){const x=Pn.x-h[0],z=Pn.z-h[1],d=D(x,z),m=h[2]+.8;if(d<m&&d>0){const s=x*dz-z*dx>0?-1:1;Pn.x=h[0]+x/d*m;Pn.z=h[1]+z/d*m;if((x*dx+z*dz)/(d*l)<-.6){Pn.x+=-z/d*s*st;Pn.z+=x/d*s*st}if(goal&&!goal.o&&D(goal.x-h[0],goal.z-h[1])<m)goal=null}}
  const u=Pn.x-LAKE[0],v=Pn.z-LAKE[1],d=D(u,v);if(d<LAKE[2]+1){Pn.x=LAKE[0]+u/d*(LAKE[2]+1);Pn.z=LAKE[1]+v/d*(LAKE[2]+1);if(goal&&D(goal.x-LAKE[0],goal.z-LAKE[1])<LAKE[2]+1)goal=null}
  Pn.x=Math.min(250,Math.max(-220,Pn.x));Pn.z=Math.min(126,Math.max(-208,Pn.z))}
 const y=H(Pn.x,Pn.z),b=calm?0:Math.abs(Math.sin(t*9))*Math.min(1,Pn.v/14)*.35;me.position.set(Pn.x,y+b,Pn.z);me.rotation.set(Pn.v>1?.12:0,Pn.a,0);
 // ближайший
 cur=null;let m=4.6;for(const o of men){if(o.on===false)continue;const d=D(o.x-Pn.x,o.z-Pn.z);if(d<16){const a=Math.atan2(Pn.x-o.x,Pn.z-o.z);let q=(a-o.m.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI;o.m.rotation.y+=q*Math.min(1,dt*4)}if(!calm&&d<70)o.m.scale.y=o.s*(1+Math.sin(t*2.2+o.x)*.018);if(d<m){m=d;cur=o}}
 for(const o of finds){if(!calm){o.m.rotation.y=t*1.4;o.m.position.y=o.y+Math.sin(t*2+o.x)*.18}o.r.visible=!got.has(o.i);const d=D(o.x-Pn.x,o.z-Pn.z);if(d<2.3&&inside&&!got.has(o.i))card(o);else if(d<Math.min(m,2.6)){m=d;cur=o}}
 if(open&&!goal&&D(open.x-Pn.x,open.z-Pn.z)>9)shut();
 const nb=$('near'),sh=inside&&cur&&!open;if(nb.hidden===!!sh){nb.hidden=!sh}if(sh&&nb.dataset.i!==cur.i){nb.dataset.i=cur.i;nb.textContent=(cur.k==='p'?'Познакомиться: ':'Рассмотреть: ')+cur.n}
 // место
 let b0=null,bd=1e9;for(const p of pl){const d=D(p.x-Pn.x,p.z-Pn.z)/p.r;if(d<bd){bd=d;b0=p}}if(inside&&!PLAY&&bd<1.1&&place!==b0.id){place=b0.id;$('where').innerHTML=`<b>${b0.n}</b>${b0.d}`;$('where').style.opacity=1;clearTimeout(where);where=setTimeout(()=>$('where').style.opacity=0,3600)}else if(bd>1.5)place='';
 if(tHint>0&&(tHint-=dt)<=0)hint('');
 // камера и небо
 const k=1-Math.exp(-dt*5);if(inside){look.x+=(Pn.x-look.x)*k;look.z+=(Pn.z-look.z)*k;look.y+=(y+1.5-look.y)*k;const n=cam.aspect<.8?1.3:1,dd2=23*zoom*n,cp=Math.cos(pitch);vv.set(look.x+Math.sin(yaw)*cp*dd2,look.y+1.4+Math.sin(pitch)*dd2,look.z+Math.cos(yaw)*cp*dd2);cam.position.lerp(vv,orb?Math.min(1,k*.7):1);if(orb&&cam.position.distanceTo(vv)<.4)orb=0;cam.lookAt(look.x,look.y+1.6,look.z)}else{if(!calm)orb+=dt*.06;else orb=.001;const a=orb+.5;cam.position.set(Math.sin(a)*42,20,Math.cos(a)*42);cam.lookAt(0,cam.aspect<.8?5:3,0);look.set(Pn.x,y,Pn.z)}
 const sx=inside?Pn.x:0,sz=inside?Pn.z:0;sky.lerp(mix(sx,sz,'s'),Math.min(1,dt*2));sc.background.copy(sky);sc.fog.color.copy(sky);sc.fog.near=62*Math.max(1,zoom);sc.fog.far=185*Math.max(1,zoom);sun.target.position.set(sx,0,sz);sun.position.set(sx-38,62,sz+34);
 // движение
 const tt=calm?.1:t*.022;cars.forEach((c,i)=>{const u=((tt-i*.0265)%1+1)%1,p=track.getPointAt(u),q=track.getTangentAt(u);c.position.set(p.x,H(p.x,p.z)+.25,p.z);c.rotation.y=Math.atan2(q.x,q.z)});puffs.forEach((p,i)=>{const a=(t*.5+i/7)%1,u=((tt-a*.012)%1+1)%1,q=track.getPointAt(u);p.position.set(q.x+a,4+a*6,q.z);p.scale.setScalar(.4+a*1.3);p.material.opacity=.75*(1-a)});
 const pa=calm?1:t*.22;plane.position.set(-150+Math.cos(pa)*46,21+Math.sin(pa*2)*3,Math.sin(pa)*52);plane.rotation.set(0,-pa,-.35,'YXZ');const ba=calm?1:t*.12;boat.position.set(LAKE[0]+Math.cos(ba)*13,.1+(calm?0:Math.sin(t*1.5)*.12),LAKE[1]+Math.sin(ba)*13);boat.rotation.set(0,-ba,calm?0:Math.sin(t)*.06);
 cam.updateMatrixWorld();const lm=(touch?20:26)*Math.max(1,zoom);const ms=men.filter(o=>o.on!==false&&D(o.x-Pn.x,o.z-Pn.z)<lm+2).sort((a,b)=>D(b.x-Pn.x,b.z-Pn.z)-D(a.x-Pn.x,a.z-Pn.z));for(const o of men){if(o.on===false){o.e.hidden=true;continue}o.e.style.zIndex=1;label(o,o.m.position.y+o.h,lm)}ms.forEach((o,i)=>o.e.style.zIndex=2+i);for(const o of pls)label(o,o.y,D(o.x-Pn.x,o.z-Pn.z)<o.r*1.3?0:170);for(const o of sgs)label(o,o.y,38*Math.max(1,zoom));
 if(inside&&(mt+=dt)>.1){mt=0;mx.drawImage(bg,0,0);mx.fillStyle='#c94f7c';mx.strokeStyle='#fff';mx.lineWidth=3;mx.beginPath();mx.arc(mX(Pn.x),mZ(Pn.z),8,0,7);mx.fill();mx.stroke();if(goal){mx.strokeStyle='#c94f7c';mx.setLineDash([5,5]);mx.beginPath();mx.moveTo(mX(Pn.x),mZ(Pn.z));mx.lineTo(mX(goal.x),mZ(goal.z));mx.stroke();mx.setLineDash([])}}}
let where=0;function loop(){run=requestAnimationFrame(n=>{const dt=Math.min(.05,(n-last)/1000);last=n;if(!vis||document.hidden){run=0;return}step(dt,n/1000);ren.render(sc,cam);loop()})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&vis){cancelAnimationFrame(run);last=performance.now();loop()}});
score();hint('');window.WORLD={go,enter,men,finds,Pn,PL,orbit,year:yearView,track:lifeTrack,tour,arch,addPerson,stopPlay,cam:()=>[yaw,pitch],tp(x,z){Pn.x=x;Pn.z=z;goal=null;shut();look.set(x,0,z);orb=0},zoom(z){zoom=z},info:()=>ren.info.render,sim(s){for(let i=0;i<s*30;i++)step(1/30,performance.now()/1000+i/30)}};loop();
