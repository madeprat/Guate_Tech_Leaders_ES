/* Ficha de encuentro: datos y calendario desde eventos.js. */
(function () {
  const main = document.querySelector('main[data-encuentro]');
  if (!main || typeof EVENTOS === 'undefined') return;
  const id = main.dataset.encuentro, e = EVENTOS[id];
  if (!e) return;
  const $ = s => main.querySelector(s), $$ = s => Array.from(main.querySelectorAll(s));
  const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const localDate = new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const localTime = new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function utc(v){const m=/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/.exec(v||'');return m?Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+m[6]):NaN;}
  const dates=(new URL(e.g).searchParams.get('dates')||'').split('/');
  const start=utc(dates[0]),end=utc(dates[1]);
  $('[data-e=lema]').textContent=e.lema;
  $('[data-e=entrada]').textContent=e.entrada;
  $('[data-e=enfoque]').textContent=e.enfoque||e.entrada;
  if(Number.isFinite(start)) $('[data-e=cuando]').textContent=cap(localDate.format(start))+' · '+localTime.format(start)+' (hora peninsular española) · Madrid y online';
  $('[data-e=sede]').textContent=e.sede?e.sede+(e.anfitrion?' · '+e.anfitrion:''):'Madrid · sede por confirmar.';
  $$('[data-e=apuntate]').forEach(a=>a.href='./apuntate.html?e='+id);
  $('[data-e=g]').href=e.g; $('[data-e=o]').href=e.o; $('[data-e=i]').href=e.i;
  $$('[data-e=kit]').forEach(a=>a.href='./kit.html?e='+id);
  function paint(now=Date.now()){
    const valid=Number.isFinite(start)&&Number.isFinite(end)&&end>start;
    if(!valid)return false;
    $('[data-e=reloj]').hidden=false;
    const ongoing=now>=start&&now<end,finished=now>=end,closed=now>=start;
    $('[data-e=estado]').textContent=finished?'Encuentro finalizado':ongoing?'Encuentro en curso':'Faltan';
    $('[data-e=cuenta]').hidden=closed;
    $$('[data-e=apuntate]').forEach(a=>a.hidden=closed);
    $('[data-e=cal]').hidden=closed;
    const t=Math.max(0,Math.ceil((start-now)/1000));
    const vals={dias:Math.floor(t/86400),horas:Math.floor(t%86400/3600),minutos:Math.floor(t%3600/60),segundos:t%60};
    Object.entries(vals).forEach(([k,v])=>$('[data-cuenta='+k+']').textContent=String(v).padStart(2,'0'));
    return !finished;
  }
  if(paint()){const timer=setInterval(()=>{if(!paint())clearInterval(timer);},1000);}
  if(e.lecturas&&e.lecturas.length){
    $('[data-e=lecturas] ul').innerHTML=e.lecturas.map(l=>'<li><a href="'+esc(l.url)+'" target="_blank" rel="noopener"><b>'+esc(l.titulo)+'</b>'+(l.fuente?'<span>'+esc(l.fuente)+'</span>':'')+'</a></li>').join('');
    $('[data-e=lecturas]').hidden=false;
  }
  if(typeof ALIADOS!=='undefined'){
    const de=ALIADOS.filter(a=>(a.encuentros||[]).includes(id));
    if(de.length){
      $('[data-e=aliados] ul').innerHTML=de.map(a=>{
        const marca=a.logo?'<img src="'+esc(a.logo)+'" alt="'+esc(a.nombre)+'" loading="lazy">':'<b>'+esc(a.nombre)+'</b>';
        const dentro=marca+(a.papel?'<span>'+esc(a.papel)+'</span>':'');
        return a.web?'<li><a href="'+esc(a.web)+'" target="_blank" rel="noopener">'+dentro+'</a></li>':'<li>'+dentro+'</li>';
      }).join('');
      $('[data-e=aliados]').hidden=false;
    }
  }
  $('[data-e=otros]').innerHTML=Object.keys(EVENTOS).filter(k=>k!==id).map(k=>{
    const o=EVENTOS[k];return '<a class="otro" href="./encuentro-'+esc(k)+'.html"><span class="eti">'+esc(o.dia+' de '+o.mes+' de '+o.anio)+'</span><b>'+esc(o.lema)+'</b><span>Ver encuentro →</span></a>';
  }).join('');
})();
