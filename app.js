(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var list=$('list'), more=$('more'), cnt=$('cnt'), D=[], shown=0, cur=[], PAGE=24;
var fixedCity=document.body.getAttribute('data-city')||'';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function card(r){
  var tags=(r.t||[]).slice(0,4).map(function(t){return '<span class="tag">'+esc(t)+'</span>'}).join('');
  var eq=(r.eq||[]).slice(0,8).join('、')||'依原網站';
  var fb=r.fbg?'<li><b>社團</b>'+esc(r.fbg)+'（貼文 '+esc(r.fbd||'')+'）</li>':'';
  var go=r.u?'<a class="go" href="'+esc(r.u)+'" rel="nofollow noopener" target="_blank">到「'+esc(r.pn)+'」看詳情與預約</a>':'';
  return '<article class="item"><div class="ih"><h3>'+esc(r.n)+'</h3><span class="loc">'+esc((r.c||'縣市未載明')+(r.d||''))+'</span></div><div class="tags">'+tags+'</div>'+
   '<ul class="facts"><li><b>容納</b>'+esc(r.cap||'依原網站')+'</li><li><b>價格</b>'+esc(r.p||'依原網站')+'</li><li><b>地址</b>'+esc(r.a||'依原網站')+'</li><li><b>設備</b>'+esc(eq)+'</li>'+fb+'</ul>'+
   '<div class="if"><span class="muted">來源：'+esc(r.pn)+'｜更新 '+esc(r.up||'')+'</span>'+go+'</div></article>';
}
function num(id){var v=$(id).value.trim();return v===''?null:Number(v)}
function fillDist(){
  var c=$('city').value, sel=$('dist'), keep=sel.value, m={};
  D.forEach(function(r){ if((!c||r.c===c)&&r.d) m[r.d]=(m[r.d]||0)+1; });
  var ks=Object.keys(m).sort(function(a,b){return m[b]-m[a]});
  sel.innerHTML='<option value="">全部區域</option>'+ks.map(function(k){return '<option value="'+esc(k)+'">'+esc(k)+'（'+m[k]+'）</option>'}).join('');
  if(m[keep]) sel.value=keep;
}
function apply(){
  var q=$('q').value.trim().toLowerCase(), c=$('city').value, d=$('dist').value, t=$('type').value, s=$('src').value;
  var cmin=num('capmin'), cmax=num('capmax'), pmin=num('pmin'), pmax=num('pmax');
  var eqs=[].slice.call(document.querySelectorAll('input[name=eq]:checked')).map(function(x){return x.value});
  var qs=q?q.split(/\s+/):[];
  cur=D.filter(function(r){
    if(c&&r.c!==c) return false; if(d&&r.d!==d) return false; if(t&&(r.t||[]).indexOf(t)<0) return false; if(s&&r.pn!==s) return false;
    var hi=r.cmax||r.cmin||null, lo=r.cmin||r.cmax||null;
    if(cmin!=null&&(hi==null||hi<cmin)) return false;
    if(cmax!=null&&(lo==null||lo>cmax)) return false;
    if(pmin!=null&&(r.pv==null||r.pv<pmin)) return false;
    if(pmax!=null&&(r.pv==null||r.pv>pmax)) return false;
    for(var i=0;i<eqs.length;i++){ if((r.eq||[]).indexOf(eqs[i])<0) return false; }
    if(qs.length){ var h=((r.n||'')+' '+(r.a||'')+' '+(r.c||'')+(r.d||'')+' '+(r.t||[]).join(' ')+' '+(r.eq||[]).join(' ')+' '+(r.pn||'')).toLowerCase();
      for(var j=0;j<qs.length;j++){ if(h.indexOf(qs[j])<0) return false; } }
    return true;
  });
  var so=$('sort').value;
  var big=function(v,dflt){return v==null?dflt:v};
  if(so==='pa') cur.sort(function(a,b){return big(a.pv,1e12)-big(b.pv,1e12)});
  else if(so==='pd') cur.sort(function(a,b){return big(b.pv,-1)-big(a.pv,-1)});
  else if(so==='cd') cur.sort(function(a,b){return big(b.cmax||b.cmin,-1)-big(a.cmax||a.cmin,-1)});
  else if(so==='ca') cur.sort(function(a,b){return big(a.cmax||a.cmin,1e9)-big(b.cmax||b.cmin,1e9)});
  else if(so==='new') cur.sort(function(a,b){return (b.fs||'').localeCompare(a.fs||'')});
  shown=0; list.innerHTML=''; render();
  cnt.textContent='符合條件：'+cur.length.toLocaleString()+' 筆';
  if(!cur.length) list.innerHTML='<p class="lead">沒有符合條件的場地，請放寬人數、價格或設備條件。</p>';
  try{ var p=new URLSearchParams(); if(q)p.set('q',q); if(c&&c!==fixedCity)p.set('city',c); if(d)p.set('dist',d); if(t)p.set('type',t);
    var u=location.pathname+(p.toString()?'?'+p.toString():''); history.replaceState(null,'',u);}catch(e){}
}
function render(){
  var part=cur.slice(shown,shown+PAGE); shown+=part.length;
  list.insertAdjacentHTML('beforeend',part.map(card).join(''));
  more.hidden=shown>=cur.length;
}
function init(data){
  D=data.listings||[];
  var p=new URLSearchParams(location.search);
  if(p.get('q')) $('q').value=p.get('q');
  if(p.get('city')) $('city').value=p.get('city');
  if(fixedCity && !$('city').value) $('city').value=fixedCity;
  fillDist();
  if(p.get('dist')) $('dist').value=p.get('dist');
  if(p.get('type')) $('type').value=p.get('type');
  var t=null;
  $('f').addEventListener('input',function(e){ if(e.target.id==='city') fillDist(); clearTimeout(t); t=setTimeout(apply,200); });
  $('f').addEventListener('change',function(e){ if(e.target.id==='city') fillDist(); apply(); });
  $('reset').addEventListener('click',function(){ $('f').reset(); if(fixedCity) $('city').value=fixedCity; fillDist(); apply(); });
  more.addEventListener('click',render);
  apply();
}
fetch('data/listings.json?v='+(document.querySelector('link[rel=stylesheet]').href.split('v=')[1]||'')).then(function(r){return r.json()}).then(init).catch(function(){ if(cnt) cnt.textContent='資料載入失敗，請重新整理頁面'; });
})();
