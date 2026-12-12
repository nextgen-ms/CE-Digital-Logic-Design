/* NextGen Academy — interactive widgets (Digital Electronics) */
(function(){
  var W={};
  function q(el,s){return el.querySelector(s)}
  function qa(el,s){return Array.prototype.slice.call(el.querySelectorAll(s))}
  function num(el,n,d){var x=parseFloat((q(el,'[name='+n+']')||{}).value);return isNaN(x)?d:x}
  function val(el,n){return (q(el,'[name='+n+']')||{}).value}
  function bind(el,fn){qa(el,'input,select').forEach(function(i){i.addEventListener('input',fn);i.addEventListener('change',fn)});fn()}
  function pad(s,n){s=String(s);while(s.length<n)s='0'+s;return s}
  function fix(x,d){var s=(+x).toFixed(d);return s.indexOf('.')>=0?s.replace(/\.?0+$/,''):s}
  function bin(x,n){return pad((x>>>0).toString(2),n).slice(-n)}
  function vtxt(el,n,t){var s=q(el,'[data-v='+n+']');if(s)s.textContent=t}
  function toggles(el,S,cb){qa(el,'[data-t]').forEach(function(b){var k=b.getAttribute('data-t');S[k]=S[k]||0;
    function r(){b.textContent=k+' = '+S[k];b.classList.toggle('on',!!S[k])}r();b.addEventListener('click',function(){S[k]^=1;r();cb()})});cb()}

  /* Unit 1 */
  W.conv=function(el){var o=q(el,'.out');bind(el,function(){var b=+val(el,'b'),t=String(val(el,'v')).trim().toUpperCase(),ok={2:/^[01]+$/,8:/^[0-7]+$/,10:/^[0-9]+$/,16:/^[0-9A-F]+$/}[b];
    if(!t||!ok.test(t)){o.innerHTML='<b>أدخل عددًا صحيحًا صالحًا في النظام المختار.</b>';return}
    var n=parseInt(t,b);if(n>9007199254740991){o.innerHTML='<b>العدد كبير جدًّا.</b>';return}
    o.innerHTML='Decimal = <b>'+n+'</b><br>Binary = <b>'+n.toString(2)+'</b><br>Octal = <b>'+n.toString(8)+'</b><br>Hex = <b>'+n.toString(16).toUpperCase()+'</b>'})};
  W.comp=function(el){var o=q(el,'.out');bind(el,function(){var n=+val(el,'n'),v=Math.round(num(el,'v',0)),lo=-Math.pow(2,n-1),hi=Math.pow(2,n-1)-1,m=Math.pow(2,n);
    if(v<lo||v>hi){o.innerHTML='<b>خارج مدى المتمّم الثاني ('+lo+' … '+hi+') لعدد '+n+' بتّات.</b>';return}
    var a=Math.abs(v),sm=(v<0?'1':'0')+bin(a,n-1),pos=bin(a,n),oc=v<0?bin(((~a)&(m-1)),n):pos,tc=bin(((v%m)+m)%m,n);
    o.innerHTML='Sign-Magnitude = <b>'+sm+'</b><br>1\'s Complement = <b>'+oc+'</b><br>2\'s Complement = <b>'+tc+'</b> (Hex '+parseInt(tc,2).toString(16).toUpperCase()+')<br>المدى: '+lo+' … +'+hi})};
  W.gray=function(el){var o=q(el,'.out');bind(el,function(){var v=Math.max(0,Math.min(255,Math.round(num(el,'v',0)))),g=v^(v>>1),w=v>15?8:4;
    o.innerHTML='Binary = <b>'+bin(v,w)+'</b><br>Gray = B ⊕ (B ≫ 1) = <b>'+bin(g,w)+'</b><br>العودة: Binary = Gray مع XOR تراكمي من اليسار'})};

  /* Unit 2 */
  W.gates=function(el){var S={},o=q(el,'.out');toggles(el,S,function(){var a=S.A,b=S.B,r=[['AND',a&b],['OR',a|b],['NOT A',a^1],['NAND',(a&b)^1],['NOR',(a|b)^1],['XOR',a^b],['XNOR',(a^b)^1]];
    o.innerHTML='<table style="min-width:0"><tr>'+r.map(function(x){return '<th>'+x[0]+'</th>'}).join('')+'</tr><tr>'+r.map(function(x){return '<td style="font-weight:800;color:'+(x[1]?'var(--green)':'var(--muted)')+'">'+x[1]+'</td>'}).join('')+'</tr></table>'})};
  function parse(src){var t=src.replace(/\s+/g,''),i=0;
    function pr(){var c=t[i];if(c==='('){i++;var v=or();if(t[i]!==')')throw 1;i++;return post(v)}
      if(c==='!'||c==='~'){i++;var x=pr();return function(e){return x(e)^1}}
      if(/[A-D]/.test(c)){i++;var k=c;return post(function(e){return e[k]})}
      if(c==='0'||c==='1'){i++;var n=+c;return post(function(){return n})}throw 1}
    function post(v){while(t[i]==="'"){i++;var p=v;v=(function(p){return function(e){return p(e)^1}})(p)}return v}
    function and(){var v=pr();while(i<t.length&&(t[i]==='&'||t[i]==='*'||t[i]==='.'||/[A-D01(!~]/.test(t[i]))){if(/[&*.]/.test(t[i]))i++;var a=v,b=pr();v=(function(a,b){return function(e){return a(e)&b(e)}})(a,b)}return v}
    function xor(){var v=and();while(t[i]==='^'){i++;var a=v,b=and();v=(function(a,b){return function(e){return a(e)^b(e)}})(a,b)}return v}
    function or(){var v=xor();while(t[i]==='|'||t[i]==='+'){i++;var a=v,b=xor();v=(function(a,b){return function(e){return a(e)|b(e)}})(a,b)}return v}
    var f=or();if(i!==t.length)throw 1;return f}
  W.tt=function(el){var o=q(el,'.out');bind(el,function(){var src=val(el,'e'),f;try{f=parse(src)}catch(e){o.innerHTML='<b>تعبير غير صالح. استخدم A–D و &amp; | ^ ! والأقواس.</b>';return}
    var vars=['A','B','C','D'].filter(function(v){return src.indexOf(v)>-1});if(!vars.length)vars=['A'];var n=vars.length,rows='',ms=[];
    for(var i=0;i<Math.pow(2,n);i++){var e={A:0,B:0,C:0,D:0};vars.forEach(function(v,k){e[v]=(i>>(n-1-k))&1});var r=f(e);if(r)ms.push(i);rows+='<tr>'+vars.map(function(v){return '<td>'+e[v]+'</td>'}).join('')+'<td style="font-weight:800;color:'+(r?'var(--green)':'var(--muted)')+'">'+r+'</td></tr>'}
    o.innerHTML='<table style="min-width:0;text-align:center"><tr>'+vars.map(function(v){return '<th>'+v+'</th>'}).join('')+'<th>F</th></tr>'+rows+'</table>F = Σm('+(ms.join(', ')||'—')+')'})};

  /* Unit 3: K-map with Quine-McCluskey */
  function qm(on,dc,n){var all=on.concat(dc),terms=all.map(function(m){return {v:m,mask:0,m:[m]}}),primes=[];
    function key(t){return t.v+'/'+t.mask}
    while(terms.length){var used={},next={};
      for(var i=0;i<terms.length;i++)for(var j=i+1;j<terms.length;j++){var a=terms[i],b=terms[j];if(a.mask!==b.mask)continue;var d=a.v^b.v;if(d&&!(d&(d-1))){var t={v:a.v&b.v,mask:a.mask|d,m:a.m.concat(b.m.filter(function(x){return a.m.indexOf(x)<0}))};next[key(t)]=t;used[key(a)]=1;used[key(b)]=1}}
      terms.forEach(function(t){if(!used[key(t)])primes.push(t)});terms=Object.keys(next).map(function(k){return next[k]})}
    var uniq={};primes.forEach(function(p){uniq[key(p)]=p});primes=Object.keys(uniq).map(function(k){return uniq[k]});
    var cover=[],left=on.slice();
    on.forEach(function(m){var ps=primes.filter(function(p){return p.m.indexOf(m)>-1});if(ps.length===1&&cover.indexOf(ps[0])<0)cover.push(ps[0])});
    left=left.filter(function(m){return !cover.some(function(p){return p.m.indexOf(m)>-1})});
    while(left.length){var best=null,bc=-1;primes.forEach(function(p){var c=left.filter(function(m){return p.m.indexOf(m)>-1}).length;if(c>bc||(c===bc&&best&&p.mask>best.mask)){bc=c;best=p}});if(bc<=0)break;cover.push(best);left=left.filter(function(m){return best.m.indexOf(m)<0})}
    return cover}
  function term(p,n){var names=['A','B','C','D'].slice(0,n),s='';for(var i=0;i<n;i++){var bit=1<<(n-1-i);if(p.mask&bit)continue;s+=names[i]+((p.v&bit)?'':"′")}return s||'1'}
  /* Unit 4 */
  /* Unit 5 */
  /* Unit 6 */
  function bits(a,hot){return '<div style="display:flex;gap:8px;direction:ltr;margin:8px 0">'+a.map(function(b,i){return '<div style="width:44px;height:44px;border-radius:10px;display:grid;place-items:center;font-family:var(--mono);font-weight:800;font-size:1.2rem;border:2px solid '+(b?'var(--green)':'var(--line)')+';background:'+(b?'color-mix(in srgb,var(--green) 20%,var(--card2))':'var(--card2)')+';color:'+(b?'var(--green)':'var(--muted)')+'">'+b+'</div>'}).join('')+'</div>'}
  /* Unit 7 */
  /* Unit 8 */
  /* Unit 9 */
  document.addEventListener('DOMContentLoaded',function(){qa(document,'[data-w]').forEach(function(el){var f=W[el.getAttribute('data-w')];if(f)try{f(el)}catch(e){console.error(e)}})});
})();
