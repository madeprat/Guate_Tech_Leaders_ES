/* Kit de difusión: textos e imágenes de cada encuentro, generados en el navegador.
   Los datos salen de assets/eventos.js (fecha, sede, anfitrión). No se envía nada a ningún servidor. */
(function () {
  if (typeof EVENTOS === 'undefined') return;

  const $ = s => document.querySelector(s);
  const claves = Object.keys(EVENTOS);
  const ficha = document.querySelector('main[data-encuentro]');
  const soloDifusion = !!(ficha && ficha.querySelector('#q-chilero-kit'));
  const estado = { ev: null, inst: '', logo: null, momento: 'antes', asis: '', temas: '' };

  /* --- Encuentro por defecto: el próximo que no ha pasado --- */
  const hoy = new Date().toISOString().slice(0, 10);
  estado.ev = claves.find(k => EVENTOS[k].fecha >= hoy) || claves[claves.length - 1];
  const pe = new URLSearchParams(location.search).get('e');
  if (pe && EVENTOS[pe]) estado.ev = pe;
  if (soloDifusion) estado.ev = ficha.dataset.encuentro;

  const sel = $('#k-ev');
  if (sel) { sel.innerHTML = claves.map(k => {
    const e = EVENTOS[k];
    return `<option value="${k}">${cap(e.orden)} encuentro · ${e.dia} de ${e.mes} de ${e.anio}</option>`;
  }).join('');
  sel.value = estado.ev; }

  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function semana(e) {
    return new Date(e.fecha + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long' });
  }

  /* --- Datos derivados del encuentro elegido --- */
  function datos() {
    const e = EVENTOS[estado.ev];
    const i = claves.indexOf(estado.ev);
    const sig = claves[i + 1] ? EVENTOS[claves[i + 1]] : null;
    const inst = estado.inst.trim();
    return {
      e, sig, inst,
      orden: e.orden,
      fechaLarga: `${semana(e)} ${e.dia} de ${e.mes} de ${e.anio}`,
      fechaCorta: `${e.dia} de ${e.mes}`,
      lugar: e.sede ? `presencial en ${e.sede}` : 'presencial en Madrid',
      lugarCorto: e.sede ? e.sede : 'Madrid',
      anfitrion: e.anfitrion,
      url: `${SITIO}apuntate.html?e=${estado.ev}`,
      web: SITIO,
      todas: claves.map(k => `el ${EVENTOS[k].dia} de ${EVENTOS[k].mes}`).join(', ').replace(/, ([^,]*)$/, ' y $1'),
      publicado: new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }),
      asis: estado.asis.trim(),
      temas: estado.temas.trim()
    };
  }

  function personales() {
    const d = datos(), e=d.e, url=SITIO+'encuentro-'+estado.ev+'.html';
    const fecha=e.dia+' de '+e.mes+' de '+e.anio+' · 19:00 (hora peninsular española) · Madrid y online';
    const perfil='profesionales de origen guatemalteco que ya residen en España y cuentan con trayectoria tecnológica';
    return [
      {eti:'WhatsApp',titulo:'Para amigos y contactos',texto:'¿Conoces a alguien de origen guatemalteco que ya resida en España y tenga experiencia en tecnología? Comparto este encuentro de Guatemala Tech Leaders España: '+e.lema+'\n'+fecha+'\n¡Hazle llegar la iniciativa!\n'+url},
      {eti:'LinkedIn',titulo:'Publicación personal',texto:'A quienes pueda interesar o conozcan a alguien con este perfil: '+perfil+'.\n\n'+e.lema+' · Guatemala Tech Leaders España\n'+fecha+'\nParticipación gratuita, previa solicitud y confirmación.\n\n'+url+'\n\n#502tech34 #TalentoTecnológico'},
      {eti:'Correo',titulo:'Para compartir con alguien',ancha:true,texto:'Hola:\n\nComparto un encuentro de Guatemala Tech Leaders España para '+perfil+'.\n\n'+e.lema+'\n'+fecha+'\n\nSi conoces a alguien con este perfil, puedes hacerle llegar esta información.\n'+url+'\n\nUn saludo.'}
    ];
  }
  /* --- Textos --- */
  function piezas() {
    const d = datos();
    const firma = `Contacto: Madelaine Castro · ${CONFIG.email}`;
    const sobre = 'Sobre Guatemala Tech Leaders España\nIniciativa independiente y sin ánimo de lucro que reúne a profesionales tecnológicos de origen guatemalteco que residen en España. Encuentros gratuitos, presenciales y online, previa solicitud y confirmación. No está vinculada oficialmente a ninguna administración española ni guatemalteca.';
    const acoge = d.anfitrion ? `${d.anfitrion} acoge el encuentro en su sede. ` : '';
    const acompana = d.inst && d.inst !== d.anfitrion ? `${d.inst} acompaña este encuentro.` : '';

    if (estado.momento === 'antes') {
      return [
        {
          eti: 'LinkedIn', titulo: 'Publicación',
          texto:
`${d.inst ? `En ${d.inst} nos sumamos al ${d.orden} encuentro de Guatemala Tech Leaders España.` : 'Talento TI made in Guatemala en España.'}

El ${d.fechaLarga}, a las 19:00, profesionales de origen guatemalteco que lideran tecnología en España se sientan a la misma mesa: ${d.lugar} y también online.

Una conversación entre pares sobre inteligencia artificial, ciberseguridad, datos y lo que está cambiando la tecnología. Sin ventas y sin grabaciones.

Si resides en España, tienes raíces guatemaltecas y experiencia tecnológica, puedes solicitar tu participación gratuita. Si conoces a alguien con este perfil, comparte el enlace:
${d.url}

#TalentoTI #Guatemala #Tecnología #España`
        },
        {
          eti: 'WhatsApp', titulo: 'Mensaje corto',
          texto:
`¿Conoces a alguien de origen guatemalteco que resida en España y tenga trayectoria tecnológica? El ${d.fechaCorta} a las 19:00 es el ${d.orden} encuentro de Guatemala Tech Leaders España, ${d.lugar} y online. Participación gratuita, previa solicitud y confirmación: ${d.url}`
        },
        {
          eti: 'Correo o boletín', titulo: 'Para tu equipo o tu red', ancha: true,
          texto:
`Asunto: Encuentro de profesionales tecnológicos de origen guatemalteco · ${d.fechaCorta}

${d.inst ? `Desde ${d.inst} queremos compartir una convocatoria que acompañamos.` : 'Os comparto una convocatoria que puede interesar a alguien de vuestro entorno.'}

Guatemala Tech Leaders España reúne a profesionales de origen guatemalteco que residen en España y cuentan con experiencia en tecnología. Su ${d.orden} encuentro es el ${d.fechaLarga}, a las 19:00, ${d.lugar} y también online.

Es una conversación entre pares: en qué está cada uno, qué está cambiando la tecnología y cómo apoyarse. Gratuita, sin ventas y sin grabaciones.

Si residís en España, tenéis raíces guatemaltecas y experiencia tecnológica, podéis solicitar participar. Si conocéis a alguien con ese perfil, compartid el enlace:
${d.url}`
        },
        {
          eti: 'Prensa', titulo: 'Nota de prensa · convocatoria', ancha: true, borrador: true,
          texto:
`NOTA DE PRENSA

Profesionales tecnológicos de origen guatemalteco se reúnen en Madrid

Madrid, ${d.publicado}. Guatemala Tech Leaders España celebra el ${d.fechaLarga}, a las 19:00, su ${d.orden} encuentro, ${d.lugar} y abierto también online. La iniciativa reúne a profesionales de origen guatemalteco que residen en España y cuentan con experiencia en tecnología.

El encuentro es una conversación entre pares sobre lo que está cambiando la tecnología en la vida cotidiana, como la inteligencia artificial, la ciberseguridad o los datos, y sobre cómo apoyarse en lo profesional. No hay ponencias comerciales y las sesiones no se graban.
${(acoge + acompana).trim() ? '\n' + (acoge + acompana).trim() + '\n' : ''}
«Nuestro origen nos une. Lo que nos hace distintos nos hace crecer», resume Madelaine Castro, impulsora de la iniciativa, directiva en una compañía líder del sector de la ciberseguridad y coautora del SMBoK.

La participación es gratuita, para profesionales de origen guatemalteco residentes en España con trayectoria tecnológica, previa solicitud y confirmación en ${d.url}. Los encuentros de ${d.e.anio} son ${d.todas}.

${sobre}

${firma}`
        }
      ];
    }

    const cuantos = d.asis ? `${d.asis} profesionales` : 'profesionales';
    const temas = d.temas ? ` Se habló, entre otras cosas, de ${d.temas}.` : '';
    const proximo = d.sig
      ? `El próximo encuentro es el ${semana(d.sig)} ${d.sig.dia} de ${d.sig.mes} de ${d.sig.anio}, a las 19:00.`
      : 'Las fechas del próximo año se publicarán en la web.';
    const enlaceSig = d.sig ? `${SITIO}apuntate.html?e=${claves[claves.indexOf(estado.ev) + 1]}` : d.web;

    return [
      {
        eti: 'LinkedIn', titulo: 'Publicación de agradecimiento',
        texto:
`${d.inst ? `En ${d.inst} acompañamos el ${d.orden} encuentro de Guatemala Tech Leaders España.` : `Así fue el ${d.orden} encuentro de Guatemala Tech Leaders España.`}

El ${d.fechaLarga} se sentaron a la misma mesa ${cuantos} de origen guatemalteco que lideran tecnología en España, en ${d.lugarCorto} y online.${temas}

Gracias a quienes vinieron y a quienes lo hicieron posible. ${proximo}
${enlaceSig}

#TalentoTI #Guatemala #Tecnología #España`
      },
      {
        eti: 'WhatsApp', titulo: 'Mensaje corto',
        texto:
`Gracias a quienes vinisteis al ${d.orden} encuentro de Guatemala Tech Leaders España. ${proximo} Si conoces a alguien que encaje, este es el enlace: ${enlaceSig}`
      },
      {
        eti: 'Web o boletín', titulo: 'Crónica breve', ancha: true,
        texto:
`${cap(d.orden)} encuentro de Guatemala Tech Leaders España

El ${d.fechaLarga}, ${cuantos} de origen guatemalteco que trabajan en tecnología en España se reunieron en ${d.lugarCorto} y online.${temas} Fue una conversación entre pares, sin ponencias ni grabaciones: lo que se dijo se queda en la mesa.
${(acoge + acompana).trim() ? '\n' + (acoge + acompana).trim().replace('acoge el encuentro', 'acogió el encuentro').replace('acompaña este encuentro', 'acompañó el encuentro') + '\n' : ''}
${proximo} La solicitud de participación es gratuita: ${enlaceSig}`
      },
      {
        eti: 'Prensa', titulo: 'Nota de prensa · después', ancha: true, borrador: true,
        texto:
`NOTA DE PRENSA

Guatemala Tech Leaders España celebra su ${d.orden} encuentro

Madrid, ${d.publicado}. Guatemala Tech Leaders España celebró el ${d.fechaLarga} su ${d.orden} encuentro, que reunió a ${cuantos} de origen guatemalteco que dirigen, fundan, investigan o invierten en tecnología en España, en ${d.lugarCorto} y online.${temas}
${(acoge + acompana).trim() ? '\n' + (acoge + acompana).trim().replace('acoge el encuentro', 'acogió el encuentro').replace('acompaña este encuentro', 'acompañó el encuentro') + '\n' : ''}
El encuentro siguió el formato de la iniciativa: una conversación entre pares, sin ponencias comerciales y sin grabaciones.

«Nuestro origen nos une. Lo que nos hace distintos nos hace crecer», recuerda Madelaine Castro, impulsora de la iniciativa.

${proximo} La participación es gratuita, previa solicitud y confirmación en ${enlaceSig}.

${sobre}

${firma}`
      }
    ];
  }

  function pintarTextos() {
    const caja = $('#piezas');
    caja.innerHTML = '';
    (soloDifusion ? personales() : (!estado.inst.trim() && estado.momento === 'antes' ? [...personales(), ...piezas().filter(p=>p.borrador)] : piezas())).forEach(p => {
      const el = document.createElement('div');
      el.className = 'pieza' + (p.ancha ? ' ancha' : '');
      el.innerHTML = `<div class="pieza-cab"><div><span class="eti">${p.eti}</span><h3></h3></div>${p.borrador ? '<span class="borrador">Borrador · validar antes de publicar</span>' : ''}</div><pre></pre><button class="btn btn-s" type="button">Copiar</button><p class="aviso" role="status"></p>`;
      el.querySelector('h3').textContent = p.titulo;
      el.querySelector('pre').textContent = p.texto;
      el.querySelector('button').addEventListener('click', async () => {
        const av = el.querySelector('.aviso');
        try { await navigator.clipboard.writeText(p.texto); av.textContent = 'Copiado.'; }
        catch (e) { window.prompt('Copia este texto:', p.texto); }
        setTimeout(() => { av.textContent = ''; }, 3000);
      });
      caja.appendChild(el);
    });
  }

  /* --- Imágenes --- */
  const faja = new Image();
  faja.src = './assets/img/faja.svg';
  const F = '"Libre Franklin", "Segoe UI", Arial, sans-serif';

  function fuente(c, peso, px) { c.font = `${peso} ${Math.round(px)}px ${F}`; }
  function texto(c, t, x, y, { peso = 700, px = 40, color = '#fff', esp = 0, alinear = 'left' } = {}) {
    fuente(c, peso, px);
    c.fillStyle = color;
    c.textAlign = alinear;
    if ('letterSpacing' in c) c.letterSpacing = esp ? `${esp}px` : '0px';
    c.fillText(t, x, y);
    if ('letterSpacing' in c) c.letterSpacing = '0px';
    return c.measureText(t).width;
  }
  function marca(c, x, y, s) {
    c.save();
    c.translate(x, y); c.scale(s / 40, s / 40);
    c.strokeStyle = '#9cc3f0'; c.globalAlpha = .45; c.lineWidth = 1.15;
    c.beginPath(); c.arc(20, 20, 7.4, 0, Math.PI * 2); c.stroke();
    c.globalAlpha = 1; c.fillStyle = '#9cc3f0';
    for (let k = 0; k < 12; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 6;
      c.beginPath(); c.arc(20 + 14.2 * Math.cos(a), 20 + 14.2 * Math.sin(a), 2.55, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }
  function fondo(c, w, h, u) {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#0a2240'); g.addColorStop(1, '#164a8a');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const r = c.createRadialGradient(w * .85, h * .15, 0, w * .85, h * .15, Math.max(w, h) * .6);
    r.addColorStop(0, 'rgba(47,123,216,.35)'); r.addColorStop(1, 'rgba(47,123,216,0)');
    c.fillStyle = r; c.fillRect(0, 0, w, h);
    const fh = 24 * u;
    if (faja.complete && faja.naturalWidth) {
      const fw = 2400 * fh / 22;
      for (let x = 0; x < w; x += fw) c.drawImage(faja, x, h - fh, fw, fh);
    } else {
      c.fillStyle = '#c4161c'; c.fillRect(0, h - fh, w, fh);
    }
    return fh;
  }
  function cabecera(c, x, y, u) {
    marca(c, x, y, 64 * u);
    texto(c, 'Guatemala Tech Leaders España', x + 84 * u, y + 30 * u, { px: 30 * u });
    texto(c, 'Talento TI made in Guatemala en España', x + 84 * u, y + 62 * u, { peso: 500, px: 22 * u, color: '#9cc3f0' });
  }
  function bloqueInst(c, x, y, u, alinear) {
    const nombre = estado.inst.trim() || (soloDifusion ? '' : EVENTOS[estado.ev].anfitrion);
    if (!estado.logo && !nombre) return;
    const derecha = alinear === 'right';
    texto(c, 'CON', x, y, { peso: 700, px: 20 * u, color: '#9cc3f0', esp: 3 * u, alinear });
    if (estado.logo) {
      const L = estado.logo, maxW = 320 * u, maxH = 72 * u;
      const k = Math.min(maxW / L.width, maxH / L.height);
      const lw = L.width * k, lh = L.height * k, pad = 16 * u;
      const bx = derecha ? x - lw - pad * 2 : x;
      c.fillStyle = '#fff';
      c.beginPath();
      if (c.roundRect) c.roundRect(bx, y + 14 * u, lw + pad * 2, lh + pad * 2, 12 * u); else c.rect(bx, y + 14 * u, lw + pad * 2, lh + pad * 2);
      c.fill();
      c.drawImage(L, bx + pad, y + 14 * u + pad, lw, lh);
    } else {
      texto(c, nombre, x, y + 48 * u, { px: 34 * u, alinear });
    }
  }

  function dibujar(cv) {
    const c = cv.getContext('2d');
    const w = cv.width, h = cv.height, formato = cv.dataset.formato;
    const d = datos(), e = d.e;
    const apaisado = formato === 'linkedin';
    const u = apaisado ? h / 627 : w / 1080;
    const fh = fondo(c, w, h, u);
    const pad = (apaisado ? 64 : 90) * u;
    const despues = estado.momento === 'despues';

    if (apaisado) {
      cabecera(c, pad, 52 * u, u);
      if (!despues) {
        texto(c, `${d.orden.toUpperCase()} ENCUENTRO`, pad, 200 * u, { px: 22 * u, color: '#9cc3f0', esp: 4 * u });
        const dw = texto(c, e.dia, pad - 6 * u, 380 * u, { peso: 800, px: 200 * u });
        texto(c, e.mes, pad + dw + 26 * u, 300 * u, { peso: 700, px: 62 * u });
        texto(c, e.anio, pad + dw + 26 * u, 370 * u, { peso: 500, px: 62 * u, color: '#cfe1f6' });
        texto(c, `${cap(semana(e))} · 19:00 · ${d.lugarCorto} y online`, pad, 440 * u, { peso: 500, px: 30 * u, color: '#cfe1f6' });
        texto(c, `${SITIO.replace('https://', '')}apuntate.html`, pad, h - fh - 40 * u, { peso: 600, px: 24 * u, color: '#9cc3f0' });
      } else {
        texto(c, 'Gracias.', pad - 4 * u, 330 * u, { peso: 800, px: 140 * u });
        texto(c, `A quienes vinieron al ${d.orden} encuentro.`, pad, 400 * u, { peso: 500, px: 32 * u, color: '#cfe1f6' });
        if (d.sig) texto(c, `Próximo: ${d.sig.dia} de ${d.sig.mes} de ${d.sig.anio} · 19:00`, pad, 455 * u, { peso: 700, px: 30 * u });
        texto(c, SITIO.replace('https://', '').replace(/\/$/, ''), pad, h - fh - 40 * u, { peso: 600, px: 24 * u, color: '#9cc3f0' });
      }
      bloqueInst(c, w - pad, h - fh - 150 * u, u, 'right');
      return;
    }

    const historia = formato === 'historia';
    const y0 = historia ? 330 * u : 90 * u;
    cabecera(c, pad, y0, u);
    if (!despues) {
      texto(c, `${d.orden.toUpperCase()} ENCUENTRO`, pad, y0 + 200 * u, { px: 28 * u, color: '#9cc3f0', esp: 5 * u });
      texto(c, e.dia, pad - 10 * u, y0 + 470 * u, { peso: 800, px: 290 * u });
      texto(c, `${e.mes} ${e.anio}`, pad, y0 + 570 * u, { peso: 700, px: 78 * u });
      texto(c, `${cap(semana(e))} · 19:00`, pad, y0 + 640 * u, { peso: 500, px: 38 * u, color: '#cfe1f6' });
      texto(c, `${d.lugarCorto} y online`, pad, y0 + 690 * u, { peso: 500, px: 38 * u, color: '#cfe1f6' });
    } else {
      texto(c, 'Gracias.', pad - 8 * u, y0 + 400 * u, { peso: 800, px: 210 * u });
      texto(c, 'A quienes vinieron al', pad, y0 + 490 * u, { peso: 500, px: 42 * u, color: '#cfe1f6' });
      texto(c, `${d.orden} encuentro.`, pad, y0 + 545 * u, { peso: 500, px: 42 * u, color: '#cfe1f6' });
      if (d.sig) texto(c, `Próximo: ${d.sig.dia} de ${d.sig.mes} · 19:00`, pad, y0 + 640 * u, { peso: 700, px: 40 * u });
    }
    const yInst = historia ? y0 + 830 * u : h - fh - 190 * u;
    bloqueInst(c, pad, yInst, u, 'left');
    const enlace = despues ? SITIO.replace('https://', '').replace(/\/$/, '') : `${SITIO.replace('https://', '')}apuntate.html`;
    texto(c, enlace, historia ? pad : w - pad, h - fh - (historia ? 200 : 46) * u, { peso: 600, px: 28 * u, color: '#9cc3f0', alinear: historia ? 'left' : 'right' });
  }

  function pintarImagenes() { document.querySelectorAll('canvas[data-formato]').forEach(dibujar); }
  function pintar() { pintarTextos(); pintarImagenes(); }

  document.querySelectorAll('[data-descargar]').forEach(b => b.addEventListener('click', () => {
    const cv = document.querySelector(`canvas[data-formato="${b.dataset.descargar}"]`);
    const a = document.createElement('a');
    a.download = `guatemala-tech-leaders-${estado.ev}-${estado.momento}-${b.dataset.descargar}.png`;
    try { a.href = cv.toDataURL('image/png'); a.click(); } catch(err) { const av=$('#qchilero-aviso'); if(av)av.textContent='No se ha podido generar la imagen. Puedes abrir el kit completo.'; else window.alert('No se ha podido generar la imagen.'); }
  }));

  /* --- Controles --- */
  if (!soloDifusion) {
  sel.addEventListener('change', () => { estado.ev = sel.value; pintar(); });
  $('#k-inst').addEventListener('input', ev => { estado.inst = ev.target.value; pintar(); });
  $('#k-asis').addEventListener('input', ev => { estado.asis = ev.target.value; pintarTextos(); });
  $('#k-temas').addEventListener('input', ev => { estado.temas = ev.target.value; pintarTextos(); });
  $('#k-logo').addEventListener('change', ev => {
    const f = ev.target.files[0];
    if (!f) { estado.logo = null; pintarImagenes(); return; }
    const r = new FileReader();
    r.onload = () => { const img = new Image(); img.onload = () => { estado.logo = img; pintarImagenes(); }; img.src = r.result; };
    r.readAsDataURL(f);
  });
  document.querySelectorAll('[data-momento]').forEach(b => b.addEventListener('click', () => {
    estado.momento = b.dataset.momento;
    document.querySelectorAll('[data-momento]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    document.querySelectorAll('[data-solo="despues"]').forEach(x => { x.hidden = estado.momento !== 'despues'; });
    pintar();
  }));
  const m = new URLSearchParams(location.search).get('m');
  if (m === 'despues') document.querySelector('[data-momento="despues"]').click();

  }
  pintarTextos();
  const listo = () => { pintarImagenes(); document.querySelectorAll('[data-descargar]').forEach(b=>b.disabled=false); };
  Promise.all([
    document.fonts ? document.fonts.load(`800 100px ${F}`) : null,
    document.fonts ? document.fonts.load(`500 100px ${F}`) : null,
    new Promise(r => { if (faja.complete) r(); else { faja.onload = r; faja.onerror = r; } })
  ]).then(listo, listo);
  pintarImagenes();
})();
