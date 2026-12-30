(function(){
var L='ru';try{L=localStorage.getItem('lang')||'ru'}catch(e){}
if(L==='lt'){}else if(L==='en'){}else L='ru';
window.LANG=L;document.documentElement.lang=L;
var NAMES={ru:'Русский',en:'English',lt:'Lietuvių'};
window.I18N_SET=function(x){try{localStorage.setItem('lang',x)}catch(e){}location.reload()};
function bar(){var n=document.querySelector('nav.top');if(!n||document.getElementById('lang-bar'))return;
 var d=document.createElement('div');d.id='lang-bar';d.setAttribute('role','group');d.setAttribute('aria-label','Язык / Language / Kalba');
 ['ru','en','lt'].forEach(function(x){var b=document.createElement('button');b.type='button';b.className='b lang'+(x===L?' on':'');
  b.textContent=x.toUpperCase();b.title=NAMES[x];b.setAttribute('aria-label',NAMES[x]);if(x===L)b.setAttribute('aria-current','true');
  b.onclick=function(){if(x!==L)I18N_SET(x)};d.appendChild(b)});
 n.appendChild(d)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bar);else bar();
if(L==='ru')return;
var k=L==='en'?0:1,D={},S=window.I18N_DICT||{};for(var s in S)D[s]=S[s][k];
window.TR=function(s){return D[s]||s};
function plu(n,a,b,c){return n%10===1&&n%100!==11?a:([2,3,4,5,6,7,8,9].indexOf(n%10)>=0&&!(n%100>=11&&n%100<=19))?b:c}
var people=L==='en'?function(n){return n+(n===1?' person':' people')}:function(n){return n+' '+plu(n,'žmogus','žmonės','žmonių')};
var yrs=L==='en'?function(n){return n+(n===1?' year':' years')}:function(n){return n+' m.'};
var RU=[

 [/^в вашей линии (\d+) из (\d+)$/,L==='en'?'your line: $1 of $2':'jūsų linijoje $1 iš $2'],
 [/^Предок в (\d+)-м поколении$/,L==='en'?'Ancestor $1 generations back':'$1-os kartos protėvis'],
 [/^Потомок в (\d+)-м поколении$/,L==='en'?'Descendant $1 generations on':'$1-os kartos palikuonis'],
 [/в мире (\d+) (?:человека|человек|людей)/,function(m,n){return L==='en'?'in the world: '+people(+n):'pasaulyje: '+people(+n)}],
 [/у (\d+) возраст примерный/,function(m,n){return L==='en'?n+' with an approximate age':n+' – amžius apytikslis'}],

 [/(\d+) поколен\S+/g,function(m,n){return L==='en'?n+' generations':n+' '+plu(+n,'karta','kartos','kartų')}],
 [/(\d+) (?:человека|человек) с известным годом рождения/,function(m,n){return L==='en'?people(+n)+' with a known year of birth':people(+n)+' su žinomais gimimo metais'}],
 [/Родные (\d+) из (\d+)/,L==='en'?'Relatives $1 of $2':'Artimieji $1 iš $2'],
 [/Находки (\d+) из (\d+)/,L==='en'?'Finds $1 of $2':'Radiniai $1 iš $2'],
 [/^(\d{4}) год:/,L==='en'?'$1:':'$1 m.:'],
 [/(\d{4}) год ·/g,L==='en'?'$1 ·':'$1 m. ·'],
 [/(\d{4}) год: в мире (\d+) (?:человека|человек)/,function(m,y,n){return L==='en'?y+': '+people(+n)+' in the world':y+' m.: pasaulyje '+people(+n)}],
 [/^(.+?) и (.+?) жили в одно время (\d+) (?:года|год|лет)\.?(.*)$/,function(m,a,b,n,r){return L==='en'?a+' and '+b+' overlapped for '+yrs(+n)+(r||'.'):a+' ir '+b+' kartu gyveno '+n+' m'+(r||'.')}],
 [/^(.+) и (.+) жили в разное время\.$/,function(m,a,b){return L==='en'?a+' and '+b+' lived at different times.':a+' ir '+b+' gyveno skirtingu metu.'}],
 [/^В (\d{4}) году$/,L==='en'?'In $1':'$1 m.'],
 [/В (\d{4}) году:/,L==='en'?'In $1:':'$1 m.:'],
 [/(\d+) (?:человека|человек)(?![а-яё])/g,function(m,n){return people(+n)}],
 [/(\d{1,3}) (?:года|год|лет)(?![а-яё])/g,function(m,n){return yrs(+n)}],
 [/ в (\d+) мест(?:е|ах)/,function(m,n){return L==='en'?' in '+n+(+n===1?' place':' places'):' '+n+(+n===1?' vietoje':' vietose')}],
 [/^(?:родился|родилась) в этом году/,L==='en'?'was born this year':'gimė šiais metais'],
 [/^(?:родился|родилась) в этом году, /,L==='en'?'was born this year, ':'gimė šiais metais, '],
 [/В этом году её не стало/,L==='en'?'She died this year':'Šiais metais jos nebeliko'],
 [/В этом году его не стало/,L==='en'?'He died this year':'Šiais metais jo nebeliko'],
 [/Находка (\d+) из (\d+)/,L==='en'?'Find $1 of $2':'Radinys $1 iš $2'],
 [/(\d+) из (\d+)/,L==='en'?'$1 of $2':'$1 iš $2'],
 [/^Фотография (\d+)$/,L==='en'?'Photo $1':'Nuotrauka $1'],
 [/^Комментарии: /,L==='en'?'Comments: ':'Komentarai: '],
 [/МБ/g,'MB'],
 [/(\d{4}) год(?![а-яё])/g,L==='en'?'$1':'$1 m.'],
 [/≈/,'≈']
];
var CY=/[А-Яа-яЁё]/,LONG=/[А-Яа-яЁё]{3,}/;
function one(t){
 if(D[t]!==undefined)return D[t];
 var c=t.replace(/[.,:;!?…]+$/,''),tail=t.slice(c.length);
 if(c!==t&&D[c]!==undefined)return D[c]+tail;
 var o=t;for(var i=0;i<RU.length;i++)t=t.replace(RU[i][0],RU[i][1]);
 return t}
function fix(v){
 var t=v.trim();if(!t)return v;
 var r=one(t);
 if(r!==t&&!LONG.test(r))return v.replace(t,r);
 /* по кускам: «Древо: 127 человек, 14 поколений» */
 var parts=t.split(/([,;:.·]+\s*|\s+—\s+)/),ch=false,out='';
 for(var i=0;i<parts.length;i++){
  if(i%2){out+=parts[i];continue}
  var p=parts[i].trim();if(!p){out+=parts[i];continue}
  var q=one(p);if(q!==p&&!LONG.test(q)){ch=true;out+=parts[i].replace(p,q)}else out+=parts[i]}
 out=out.replace(/([.!?])\1+/g,'$1');
 if(ch&&!LONG.test(out))return v.replace(t,out);
 if(r!==t&&!LONG.test(r))return v.replace(t,r);
 if(ch)return v.replace(t,out);
 return v}
var ATT=['placeholder','aria-label','title','alt','content','data-tip'];
function node(n){
 if(n.nodeType===3){if(CY.test(n.nodeValue))n.nodeValue=fix(n.nodeValue);return}
 if(n.nodeType!==1)return;
 for(var i=0;i<ATT.length;i++){var a=n.getAttribute&&n.getAttribute(ATT[i]);if(a&&CY.test(a)){var f=fix(a);if(f!==a)n.setAttribute(ATT[i],f)}}
 if(n.tagName==='SCRIPT'||n.tagName==='STYLE'||n.id==='lang-bar'||n.getAttribute('translate')==='no')return;
 for(var c=n.firstChild;c;c=c.nextSibling)node(c)}
window.I18N_WALK=function(r){try{node(r||document.body)}catch(e){}};
function boot(){
 if(document.title&&D[document.title])document.title=D[document.title];
 node(document.documentElement);
 var busy=false,n=0;
 var OB=new MutationObserver(function(ms){if(busy)return;busy=true;OB.disconnect();
  try{for(var i=0;i<ms.length;i++){var m=ms[i];
   if(m.type==='attributes'){var a=m.target.getAttribute&&m.target.getAttribute(m.attributeName);if(a&&CY.test(a)){var f=fix(a);if(f!==a)m.target.setAttribute(m.attributeName,f)}}
   else if(m.type==='characterData'){if(CY.test(m.target.nodeValue))node(m.target)}
   else for(var j=0;j<m.addedNodes.length;j++)node(m.addedNodes[j])}}
  catch(e){}
  finally{OB.takeRecords();if(++n<20000)OB.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATT});busy=false}
 });
 window.__OBS=OB;OB.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATT})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
