/* shazly — رسومات الشرح (SVG حقيقية، متجاوبة) */
(function(){
  var C = ['#8e2350','#b4430f','#4b1f4f','#2f6b57','#8a6320','#3c5a8a'];
  function esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function items(el){
    return (el.getAttribute('data-i')||'').split('|').filter(Boolean).map(function(s){
      var p = s.split('::'); return {t:(p[0]||'').trim(), s:(p[1]||'').trim()};
    });
  }
  function txt(x,y,t,size,fill,anchor,weight){
    return '<text x="'+x+'" y="'+y+'" font-size="'+(size||13)+'" fill="'+(fill||'currentColor')+'" text-anchor="'+(anchor||'middle')+'" font-weight="'+(weight||500)+'" font-family="inherit">'+esc(t)+'</text>';
  }
  /* خريطة ذهنية: مركز + أفرع على دايرة */
  function radial(el){
    var t = el.getAttribute('data-t')||'', it = items(el), n = it.length;
    var W=800, H= (n<=4?380:440), cx=W/2, cy=H/2, rx=W*0.34, ry=H*0.34;
    var s = '<svg viewBox="0 0 '+W+' '+H+'" class="vsvg" role="img" aria-label="'+esc(t)+'">';
    s += '<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#b9a89a"/></marker></defs>';
    for(var i=0;i<n;i++){
      var a = -Math.PI/2 + i*2*Math.PI/n;
      var x = cx + rx*Math.cos(a), y = cy + ry*Math.sin(a);
      s += '<line x1="'+cx+'" y1="'+cy+'" x2="'+x+'" y2="'+y+'" stroke="#d8cfc4" stroke-width="2" marker-end="url(#ar)"/>';
    }
    for(i=0;i<n;i++){
      a = -Math.PI/2 + i*2*Math.PI/n; x = cx + rx*Math.cos(a); y = cy + ry*Math.sin(a);
      var w = Math.min(230, Math.max(130, (it[i].t.length*8.2)+40)), h = it[i].s?54:36;
      var col = C[i%C.length];
      s += '<g><rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="12" fill="'+col+'" opacity="0.10"/>';
      s += '<rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="12" fill="none" stroke="'+col+'" stroke-width="1.6"/>';
      s += txt(x, y + (it[i].s?-2:4), it[i].t, 13.5, col, 'middle', 600);
      if(it[i].s) s += txt(x, y+16, it[i].s, 11.5, '#6f6357', 'middle', 400);
      s += '</g>';
    }
    s += '<rect x="'+(cx-92)+'" y="'+(cy-30)+'" width="184" height="60" rx="16" fill="#8e2350"/>';
    s += '<text x="'+cx+'" y="'+(cy+5)+'" font-size="15" fill="#fff" text-anchor="middle" font-weight="700" font-family="inherit">'+esc(t)+'</text>';
    s += '</svg>';
    el.innerHTML = s;
  }
  /* شجرة قرار: أصل + فرعين + أوراق */
  function tree(el){
    var t=el.getAttribute('data-t')||'', q=el.getAttribute('data-q')||'؟';
    var it=items(el), W=800, H=420;
    var half=Math.ceil(it.length/2);
    var s='<svg viewBox="0 0 '+W+' '+H+'" class="vsvg">';
    s+='<rect x="290" y="18" width="220" height="52" rx="14" fill="#8e2350"/>'+'<text x="400" y="42" font-size="14" fill="#fff" text-anchor="middle" font-weight="700" font-family="inherit">'+esc(t)+'</text>'+'<text x="400" y="60" font-size="11.5" fill="#f4dfe7" text-anchor="middle" font-family="inherit">'+esc(q)+'</text>';
    s+='<path d="M400 70 V110 H200 V150" stroke="#d8cfc4" stroke-width="2" fill="none"/><path d="M400 110 H600 V150" stroke="#d8cfc4" stroke-width="2" fill="none"/>';
    s+='<path d="M400 70 V110" stroke="#d8cfc4" stroke-width="2"/>';
    s+='<circle cx="200" cy="118" r="16" fill="#2f6b57"/><text x="200" y="123" font-size="13" fill="#fff" text-anchor="middle" font-weight="700" font-family="inherit">✓</text>';
    s+='<circle cx="600" cy="118" r="16" fill="#b4430f"/><text x="600" y="123" font-size="13" fill="#fff" text-anchor="middle" font-weight="700" font-family="inherit">✕</text>';
    function leaf(x,y,i,col){
      var w=250,h=it[i].s?58:42;
      return '<rect x="'+(x-w/2)+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="12" fill="'+col+'" opacity=".10"/>'+
             '<rect x="'+(x-w/2)+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="12" fill="none" stroke="'+col+'" stroke-width="1.5"/>'+
             txt(x,y+ (it[i].s?22:26), it[i].t, 13, col, 'middle', 600)+(it[i].s?txt(x,y+40,it[i].s,11.5,'#6f6357','middle',400):'');
    }
    for(var i=0;i<it.length;i++){
      var left = i < half, k = left? i : i-half;
      var x = left? 200 : 600, y = 165 + k*92;
      s+='<line x1="'+x+'" y1="'+(left?134:134)+'" x2="'+x+'" y2="'+(y-6)+'" stroke="#d8cfc4" stroke-width="2"/>';
      s+=leaf(x,y,i,left?'#2f6b57':'#b4430f');
    }
    s+='</svg>';
    el.innerHTML=s;
  }
  /* مقارنة: عمودين */
  function split(el){
    var a=el.getAttribute('data-a')||'أ', b=el.getAttribute('data-b')||'ب';
    var it=items(el), mid=Math.ceil(it.length/2), W=800;
    var rows=Math.max(mid,it.length-mid), H=64+rows*58;
    var s='<svg viewBox="0 0 '+W+' '+H+'" class="vsvg">';
    s+='<rect x="410" y="10" width="370" height="40" rx="12" fill="#2f6b57" opacity=".12"/><rect x="410" y="10" width="370" height="40" rx="12" fill="none" stroke="#2f6b57"/>'+txt(595,36,a,14,'#2f6b57','middle',700);
    s+='<rect x="20" y="10" width="370" height="40" rx="12" fill="#b4430f" opacity=".12"/><rect x="20" y="10" width="370" height="40" rx="12" fill="none" stroke="#b4430f"/>'+txt(205,36,b,14,'#b4430f','middle',700);
    for(var i=0;i<it.length;i++){
      var right = i<mid, k = right? i : i-mid, y = 64 + k*58;
      var x = right? 410 : 20, col = right? '#2f6b57':'#b4430f', w=370;
      s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="48" rx="10" fill="'+col+'" opacity=".07"/>';
      s+=txt(x+w/2, y+(it[i].s?20:29), it[i].t, 12.8, '#3a332c', 'middle', 600);
      if(it[i].s) s+=txt(x+w/2, y+38, it[i].s, 11.5, '#6f6357', 'middle', 400);
    }
    s+='<circle cx="400" cy="30" r="17" fill="#4b1f4f"/>'+txt(400,35,'VS',11,'#fff','middle',700);
    s+='</svg>';
    el.innerHTML=s;
  }
  /* خطوات — كروت HTML بتلتف على الموبايل */
  function flow(el){
    var it=items(el), t=el.getAttribute('data-t')||'';
    var h = t? '<div class="chips-t">'+esc(t)+'</div>' : '';
    h += '<div class="floww">';
    for(var i=0;i<it.length;i++){
      h += '<div class="fcard" style="--c:'+C[i%C.length]+'"><span class="fnum">'+(i+1)+'</span><b>'+esc(it[i].t)+'</b>'+(it[i].s?'<span class="fsub">'+esc(it[i].s)+'</span>':'')+'</div>';
    }
    return el.innerHTML = h+'</div>';
  }
  /* خلاصة بصرية: بلوكات ملونة */
  function chips(el){
    var t=el.getAttribute('data-t')||'الخلاصة', it=items(el);
    var s='<div class="chips-t">'+esc(t)+'</div><div class="chips-g">';
    for(var i=0;i<it.length;i++){
      var col=C[i%C.length];
      s+='<div class="chip2" style="--c:'+col+'"><b>'+esc(it[i].t)+'</b>'+(it[i].s?'<span>'+esc(it[i].s)+'</span>':'')+'</div>';
    }
    return s+'</div>';
  }
  function render(){
    document.querySelectorAll('.viz[data-v]').forEach(function(el){
      var v = el.getAttribute('data-v');
      try{
        if(v==='radial') radial(el);
        else if(v==='tree') tree(el);
        else if(v==='split') split(el);
        else if(v==='flow') flow(el);
        else if(v==='chips') el.innerHTML = chips(el);
      }catch(e){}
    });
  }
  if(document.readyState!=='loading') render(); else document.addEventListener('DOMContentLoaded', render);
  window.Viz = {render:render};
})();
