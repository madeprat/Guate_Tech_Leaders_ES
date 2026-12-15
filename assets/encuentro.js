/* Página de cada encuentro (encuentro-AAAA-MM.html). Todo sale de assets/eventos.js y assets/aliados.js. */
(function () {
  const main = document.querySelector('[data-encuentro]');
  if (!main || typeof EVENTOS === 'undefined') return;
  const id = main.dataset.encuentro, e = EVENTOS[id];
  if (!e) return;
  const $ = s => main.querySelector(s);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const semana = new Date(e.fecha + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long' });
  const lugar = e.sede ? e.sede : 'Madrid';
  const url = `${SITIO}encuentro-${id}.html`;

  $('[data-e=ante]').textContent = `${cap(e.orden)} encuentro · ${e.dia} de ${e.mes} de ${e.anio}`;
  $('[data-e=lema]').textContent = e.lema;
  $('[data-e=entrada]').textContent = e.entrada;
  $('[data-e=cuando]').textContent = `${cap(semana)} ${e.dia} de ${e.mes} · 19:00 · ${lugar} y online`;
  $('[data-e=apuntate]').href = `./apuntate.html?e=${id}`;
  $('[data-e=g]').href = e.g; $('[data-e=o]').href = e.o; $('[data-e=i]').href = e.i;
  main.querySelectorAll('[data-e=kit]').forEach(a => { a.href = `./kit.html?e=${id}`; });
  const ics = $('[data-e=ics]'); if (ics) ics.href = e.i;

  /* Compartir este encuentro */
  const txt = `${cap(e.orden)} encuentro de Guatemala Tech Leaders España: «${e.lema.replace(/\.$/, '')}». ${cap(semana)} ${e.dia} de ${e.mes}, 19:00, ${lugar} y online. Me he acordado de ti:`;
  main.querySelectorAll('[data-comp]').forEach(b => b.addEventListener('click', async () => {
    const t = b.dataset.comp;
    if (t === 'whatsapp') window.open('https://wa.me/?text=' + encodeURIComponent(txt + ' ' + url), '_blank', 'noopener');
    if (t === 'linkedin') window.open('https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url), '_blank', 'noopener');
    if (t === 'copiar') {
      const av = b.closest('div').parentElement.querySelector('.aviso');
      try { await navigator.clipboard.writeText(txt + '\n' + url); av.textContent = 'Texto y enlace copiados.'; }
      catch (err) { window.prompt('Copia este texto:', txt + '\n' + url); }
      setTimeout(() => { av.textContent = ''; }, 4000);
    }
  }));

  /* Lecturas */
  if (e.lecturas && e.lecturas.length) {
    $('[data-e=lecturas] ul').innerHTML = e.lecturas.map(l =>
      `<li><a href="${esc(l.url)}" target="_blank" rel="noopener"><b>${esc(l.titulo)}</b>${l.fuente ? '<span>' + esc(l.fuente) + '</span>' : ''}</a></li>`).join('');
    $('[data-e=lecturas]').hidden = false;
  }

  /* Instituciones de este encuentro */
  if (typeof ALIADOS !== 'undefined') {
    const de = ALIADOS.filter(a => (a.encuentros || []).includes(id));
    if (de.length) {
      $('[data-e=aliados] ul').innerHTML = de.map(a => {
        const marca = a.logo ? `<img src="${esc(a.logo)}" alt="${esc(a.nombre)}" loading="lazy">` : `<b>${esc(a.nombre)}</b>`;
        const dentro = marca + (a.papel ? `<span>${esc(a.papel)}</span>` : '');
        return a.web ? `<li><a href="${esc(a.web)}" target="_blank" rel="noopener">${dentro}</a></li>` : `<li>${dentro}</li>`;
      }).join('');
      $('[data-e=aliados]').hidden = false;
    }
  }

  /* Otros encuentros */
  $('[data-e=otros]').innerHTML = Object.keys(EVENTOS).filter(k => k !== id).map(k => {
    const o = EVENTOS[k];
    return `<a class="otro" href="./encuentro-${k}.html"><span class="eti">${cap(o.orden)} encuentro · ${o.dia} de ${o.mes}</span><b>${esc(o.lema)}</b></a>`;
  }).join('');
})();
