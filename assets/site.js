/* ============================================================
   CONFIGURACIÓN — lo único que puede hacer falta tocar
   ============================================================ */
const CONFIG = {
  email: "502tech34@gmail.com",
  linkedin: "https://www.linkedin.com/in/madelaine-r-c-55906387/",
  // Endpoint de https://formspree.io (p. ej. "https://formspree.io/f/abcdwxyz").
  // Vacío: los formularios abren el gestor de correo con los datos ya escritos.
  formspree: "",
  // URL /exec del despliegue Apps Script. Activar solo tras superar pruebas en el dominio real.
  registroGoogle: "https://script.google.com/macros/s/AKfycbxBKcU7PQx79v1alSOQMdstHB0oxfCMwkxJoXIIixS3GWXzrmMkrTrToCmmtuBru5-MdA/exec",
  registroGoogleActivo: true
};
const SITIO = "https://502tech34.prat-cas.com/";
/* ============================================================ */

/* --- Contacto --- */
document.querySelectorAll('[data-mail]').forEach(el => {
  const asunto = el.dataset.mail || "Guatemala Tech Leaders España";
  el.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(asunto)}`;
});
document.querySelectorAll('[data-linkedin]').forEach(el => { el.href = CONFIG.linkedin; });
document.querySelectorAll('[data-mail-texto]').forEach(el => { el.textContent = CONFIG.email; });

/* --- Menú móvil --- */
const hamb = document.querySelector('.hamb');
const menu = document.querySelector('.cab nav');
if (hamb && menu) {
  hamb.addEventListener('click', () => {
    const abierto = menu.classList.toggle('abierta');
    hamb.setAttribute('aria-expanded', abierto ? 'true' : 'false');
  });
}

/* --- Compartir --- */
const TEXTO_COMPARTIR =
  "Talento TI made in Guatemala en España. Encuentros para profesionales de origen guatemalteco que ya residen en España, en 2027 (18 de marzo, 17 de junio y 16 de diciembre), en Madrid y online. Me he acordado de ti:";

function avisar(msg, ambito) {
  (ambito ? ambito.querySelectorAll('.aviso') : document.querySelectorAll('.aviso')).forEach(el => {
    el.textContent = msg;
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.textContent = ''; }, 6000);
  });
}

async function copiar(btn) {
  const txt = `${TEXTO_COMPARTIR}\n${SITIO}`;
  const ambito = btn ? btn.closest('section') : null;
  try {
    await navigator.clipboard.writeText(txt);
    avisar('Texto y enlace copiados.', ambito);
  } catch (e) {
    window.prompt('Copia este texto:', txt);
  }
}

document.querySelectorAll('[data-compartir]').forEach(btn => {
  btn.addEventListener('click', async () => {
    const tipo = btn.dataset.compartir;
    if (tipo === 'nativo') {
      if (navigator.share) {
        try { await navigator.share({ title: 'Guatemala Tech Leaders España', text: TEXTO_COMPARTIR, url: SITIO }); } catch (e) {}
        return;
      }
      return copiar(btn);
    }
    if (tipo === 'copiar') return copiar(btn);
    if (tipo === 'whatsapp') {
      window.open('https://wa.me/?text=' + encodeURIComponent(TEXTO_COMPARTIR + ' ' + SITIO), '_blank', 'noopener');
    }
    if (tipo === 'linkedin') {
      window.open('https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(SITIO), '_blank', 'noopener');
    }
  });
});

/* --- Formularios --- */
const ETIQUETAS = {
  nombre: 'Nombre y apellidos', email: 'Correo electrónico', telefono: 'Teléfono',
  cargo: 'Cargo o función', organizacion: 'Empresa o institución', ciudad: 'Ciudad',
  area: 'Área tecnológica', perfil: 'Perfil o trayectoria profesional', vinculo: 'Vinculación profesional con la tecnología', residencia: 'País de residencia actual', consent: 'Consentimiento', modalidad: 'Modalidad preferida',
  origen: 'Origen guatemalteco', aporte: 'Qué le gustaría aportar o llevarse',
  conocido: 'Cómo ha conocido la iniciativa', referencia: 'Referencia', encuentros: 'Encuentros',
  persona: 'Persona propuesta', proponente: 'Propuesta por', motivo: 'Motivo', mensaje: 'Mensaje',
  web: 'Web', formas: 'Cómo le gustaría sumarse'
};

function referencia() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let r = '';
  const v = new Uint32Array(12);
  (window.crypto || window.msCrypto).getRandomValues(v);
  v.forEach(n => { r += abc[n % abc.length]; });
  return 'GTL-27-' + r;
}

function escapar(t) {
  return String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function confirmar(form, datos, porCorreo) {
  const tipo = form.dataset.tipo;
  const caja = form.closest('.form-caja') || form;
  let html;
  if (tipo === 'inscripcion') {
    const nombre = (datos.nombre || '').split(' ')[0];
    html = `<div class="recibido" role="status" tabindex="-1">
      <p class="antetitulo">${porCorreo ? 'Solicitud preparada' : 'Solicitud recibida'}</p>
      <h3>${nombre ? 'Gracias, ' + escapar(nombre) + '.' : 'Gracias.'}</h3>
      <p>${porCorreo
        ? 'Para completar tu solicitud, envía el mensaje preparado en tu correo. No se ha confirmado el envío. Si tu gestor de correo no se ha abierto, copia los datos y escríbenos a <a href="mailto:' + CONFIG.email + '">' + CONFIG.email + '</a>.'
        : 'Tu solicitud está pendiente de revisión. Te escribiremos personalmente.'}</p>
      <p>La participación se confirma por correo después de revisar tu perfil. Todavía no tienes una plaza confirmada.</p>
      <p style="margin:0;font-size:14px;color:var(--suave)">Tu referencia: <b>${escapar(datos.referencia)}</b></p>
      ${porCorreo ? '<details style="margin-top:16px;text-align:left"><summary>Copiar los datos de mi solicitud</summary><label for="solicitud-copia">Selecciona y copia este texto para enviarlo por correo:</label><textarea id="solicitud-copia" readonly rows="8" style="width:100%;font:inherit;font-size:14px;margin-top:8px">' + escapar(Object.entries(datos).filter(([,v])=>String(v).trim()!=='').map(([k,v])=> (ETIQUETAS[k]||k)+': '+v).join('\n')) + '</textarea></details>' : ''}
    </div>`;
    if (porCorreo) {
      const anterior = caja.querySelector('.recibido');
      if (anterior) anterior.remove();
      caja.insertAdjacentHTML('beforeend', html);
      caja.querySelector('.recibido').focus();
      return;
    }
  } else if (tipo === 'prerreserva') {
    const nombre = (datos.nombre || '').split(' ')[0];
    html = `<div class="recibido" role="status" tabindex="-1">
      <p class="antetitulo">${porCorreo ? 'Prerreserva preparada' : 'Prerreserva recibida'}</p>
      <h3>${nombre ? 'Gracias, ' + escapar(nombre) + '.' : 'Gracias.'}</h3>
      <p>Tu referencia</p>
      <span class="ref">${escapar(datos.referencia)}</span>
      <p>${porCorreo
        ? 'Se ha abierto tu gestor de correo con la prerreserva escrita. Envía ese mensaje para completarla. Si no se ha abierto, escribe a <a href="mailto:' + CONFIG.email + '">' + CONFIG.email + '</a> indicando tu referencia.'
        : 'Te escribiré personalmente en los próximos días para confirmar tu plaza y la modalidad. La fecha exacta la conocerás antes de que se publique.'}</p>
      <p style="margin:0;font-size:14.5px;color:var(--suave)">Guarda la referencia: la usaremos en todas las comunicaciones de la primera mesa.</p>
    </div>`;
   } else if(tipo==='retorno'){
    html='<div class="recibido" role="status" tabindex="-1"><h3>'+(porCorreo?'Solicitud preparada':'Solicitud recibida')+'</h3><p>'+(porCorreo?'Envía el correo preparado para completar tu solicitud.':'Revisaremos tu solicitud y te escribiremos para confirmar los encuentros.')+'</p><p>Referencia: <b>'+escapar(datos.referencia||'')+'</b></p>'+(porCorreo?'<textarea readonly aria-label="Datos de la solicitud" rows="6">'+escapar(Object.entries(datos).map(([k,v])=>k+': '+v).join('\n'))+'</textarea>':'')+'</div>';
  } else if (tipo === 'institucion' || tipo === 'colaborador') {
    const nombre = (datos.nombre || '').split(' ')[0];
    html = `<div class="recibido" role="status" tabindex="-1">
      <p class="antetitulo">${porCorreo ? 'Casi listo' : 'Recibido'}</p>
      <h3>${nombre ? 'Gracias, ' + escapar(nombre) + '.' : 'Gracias.'}</h3>
      <p>${porCorreo
        ? 'Se ha abierto tu correo con la propuesta escrita: envíalo para completarla. Si no se ha abierto, escribe a <a href="mailto:' + CONFIG.email + '">' + CONFIG.email + '</a>.'
        : (tipo==='institucion'?'Nos pondremos en contacto para concertar una primera conversación.':'¡Gracias por querer sumar! Te escribiremos para concretar cómo colaborar.')}</p>
      <p style="font-size:14px;color:var(--suave)">Referencia: <b>${escapar(datos.referencia||'')}</b></p>
      <p style="margin:0">Mientras tanto, el material para difundir ya está listo.</p>
      <div class="botones" style="justify-content:center;margin:18px 0 0"><a class="btn btn-p" href="./kit.html">Explorar Q Chilero kit</a></div>
      ${porCorreo ? '<details style="margin-top:16px;text-align:left"><summary>Copiar mi propuesta</summary><textarea readonly aria-label="Datos de la propuesta" rows="8" style="width:100%;font:inherit">'+escapar(Object.entries(datos).filter(([,v])=>String(v).trim()).map(([k,v])=>(ETIQUETAS[k]||k)+': '+v).join('\n'))+'</textarea></details>' : ''}
    </div>`;
  } else {
    html = `<div class="recibido" role="status" tabindex="-1">
      <h3>${porCorreo ? 'Mensaje preparado' : 'Recibido. Gracias.'}</h3>
      <p style="margin:0">${porCorreo
        ? 'Se ha abierto tu gestor de correo con el mensaje escrito. Envíalo para completarlo. Si no se ha abierto, escribe a <a href="mailto:' + CONFIG.email + '">' + CONFIG.email + '</a>.'
        : 'Lo leo personalmente y te respondo en los próximos días.'}</p>
    </div>`;
  }
  if(['institucion','colaborador','retorno'].includes(tipo)&&porCorreo){const old=caja.querySelector('.recibido');if(old)old.remove();caja.insertAdjacentHTML('beforeend',html);caja.querySelector('.recibido').focus();return;}
  caja.innerHTML = html;
  const r = caja.querySelector('.recibido');
  if (r) r.focus();
}

document.querySelectorAll('form[data-tipo]').forEach(form => {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (['prerreserva','inscripcion','institucion','colaborador','retorno'].includes(form.dataset.tipo)) {
      const marcados = form.querySelectorAll('input[name=encuentros]');
      if (marcados.length && !form.querySelector('input[name=encuentros]:checked')) {
        avisar('Elige al menos un encuentro.', form.parentElement);
        marcados[0].focus();
        return;
      }
      let campo = form.querySelector('input[name=referencia]');
      if (!campo) {
        campo = document.createElement('input');
        campo.type = 'hidden'; campo.name = 'referencia';
        form.appendChild(campo);
      }
      if (!campo.value) campo.value = form.dataset.tipo === 'institucion' ? referencia().replace('GTL-27-','INST-') : form.dataset.tipo==='colaborador'?referencia().replace('GTL-27-','COL-'):form.dataset.tipo==='retorno'?referencia().replace('GTL-27-','RET-'):referencia();
    }
    const fd = new FormData(form);
    const datos = Object.fromEntries(fd.entries());
    if (form.dataset.tipo === 'institucion' && !form.querySelector('input[name=formas]:checked')) {
      avisar('Elige al menos una forma de sumarte.', form.parentElement);
      form.querySelector('input[name=formas]').focus();
      return;
    }
    if(form.dataset.tipo==='colaborador'&&!form.querySelector('input[name=misiones]:checked')){
      avisar('Elige al menos una forma de colaborar.',form.parentElement);form.querySelector('input[name=misiones]').focus();return;
    }
    ['encuentros', 'formas','misiones'].forEach(k => { if (fd.getAll(k).length) datos[k] = fd.getAll(k).join(', '); });
    if (['inscripcion','retorno'].includes(form.dataset.tipo) && datos.consent) {
      datos.consent = 'Acepto el tratamiento de mis datos para valorar mi solicitud, contactarme y gestionar mi participación en los encuentros.';
      fd.set('consent', datos.consent);
    } else if (form.dataset.tipo === 'institucion' && datos.consent) {
      datos.consent = 'Acepto que estos datos se usen solo para hablar de la colaboración.';
      fd.set('consent',datos.consent);
    } else if(form.dataset.tipo==='colaborador'&&datos.consent){
      datos.consent='Acepto el tratamiento de mis datos para valorar y coordinar mi colaboración.';fd.set('consent',datos.consent);
    } else {
      delete datos.consent;
    }
    if(['institucion','colaborador'].includes(form.dataset.tipo)&&datos.principios){datos.principios='V1.0: Sin captación comercial, académica o de personal para fines propios; confidencialidad y privacidad; independencia, sin agenda política ni exclusividad institucional.';fd.set('principios',datos.principios);}
    const asunto = (form.dataset.asunto || 'Contacto') + (datos.referencia ? ' · ' + datos.referencia : '');

    // Registro de participación: POST simple para evitar preflight CORS.
    // No declarar éxito sin confirmación JSON del servidor.
    if (['inscripcion','institucion','colaborador','retorno'].includes(form.dataset.tipo) && CONFIG.registroGoogleActivo && CONFIG.registroGoogle) {
      const btn = form.querySelector('button[type=submit]');
      if (btn.disabled) return;
      const original = btn.textContent;
      btn.textContent = 'Enviando…'; btn.disabled = true;
      const params = new URLSearchParams(Object.entries(datos));
      params.set('tipo', form.dataset.tipo);
      try {
        if(['institucion','colaborador','retorno'].includes(form.dataset.tipo)) {
          const health=await fetch(CONFIG.registroGoogle,{credentials:'omit',cache:'no-store'});
          if(!health.ok)throw Error('HTTP');
          const caps=await health.json();
          if(caps.service!=='502tech34-registro')throw Error('Servicio desconocido');
          if(caps.ecosistema!==true){
            // La versión anterior no recibe instituciones. Mantener el mecanismo de correo hasta el despliegue.
            const cuerpo=Object.entries(datos).filter(([,v])=>String(v).trim()).map(([k,v])=>`${ETIQUETAS[k]||k}: ${v}`).join('\n');
            window.location.href=`mailto:${CONFIG.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
            btn.textContent=original;btn.disabled=false;confirmar(form,datos,true);return;
          }
        }
        const response = await fetch(CONFIG.registroGoogle, {
          method: 'POST', body: params, redirect: 'follow', credentials: 'omit'
        });
        if (!response.ok) throw Error('HTTP');
        const result = await response.json();
        if (result.ok !== true || result.referencia !== datos.referencia) throw Error('Registro no confirmado');
        confirmar(form, datos, false);
        return;
      } catch (error) {
        btn.textContent = original; btn.disabled = false;
        avisar('No hemos podido confirmar la recepción. Reintenta sin modificar los datos o escribe a ' + CONFIG.email + ' indicando ' + datos.referencia + '.', form.parentElement);
        return;
      }
    }

    if (CONFIG.formspree) {
      const btn = form.querySelector('button[type=submit]');
      const original = btn.textContent;
      btn.textContent = 'Enviando…';
      btn.disabled = true;
      fd.append('_subject', asunto);
      try {
        const r = await fetch(CONFIG.formspree, { method: 'POST', headers: { 'Accept': 'application/json' }, body: fd });
        if (!r.ok) throw new Error('fallo');
        confirmar(form, datos, false);
        return;
      } catch (err) {
        btn.textContent = original;
        btn.disabled = false;
        avisar('No se ha podido enviar. Escribe directamente a ' + CONFIG.email + '.', form.parentElement);
        return;
      }
    }

    const cuerpo = Object.entries(datos)
      .filter(([, v]) => String(v).trim() !== '')
      .map(([k, v]) => `${ETIQUETAS[k] || k}: ${v}`)
      .join('\n');
    window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
    confirmar(form, datos, true);
  });
});

/* --- Instituciones que acompañan (datos en assets/aliados.js) --- */
if (typeof ALIADOS !== 'undefined' && ALIADOS.length) {
  document.querySelectorAll('[data-aliados]').forEach(sec => {
    const lista = sec.querySelector('.aliados');
    lista.innerHTML = ALIADOS.map(a => {
      const marca = a.logo
        ? `<img src="${escapar(a.logo)}" alt="${escapar(a.nombre)}" loading="lazy">`
        : `<b>${escapar(a.nombre)}</b>`;
      const dentro = `${marca}${a.papel ? '<span>' + escapar(a.papel) + '</span>' : ''}`;
      return a.web
        ? `<li><a href="${escapar(a.web)}" target="_blank" rel="noopener">${dentro}</a></li>`
        : `<li>${dentro}</li>`;
    }).join('');
    sec.hidden = false;
  });
}

/* --- Preseleccionar encuentro desde ?e= --- */
const pe = new URLSearchParams(location.search).get('e');
if (pe) document.querySelectorAll(`input[name=encuentros][data-ev="${CSS.escape(pe)}"]`).forEach(i => { i.checked = true; });

/* --- Menú de calendario: cerrar al pulsar fuera --- */
document.addEventListener('click', e => {
  document.querySelectorAll('details.cal[open]').forEach(d => { if (!d.contains(e.target)) d.removeAttribute('open'); });
});

/* --- Aparición suave al hacer scroll --- */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.aparece').forEach(el => io.observe(el));
} else {
  document.querySelectorAll('.aparece').forEach(el => el.classList.add('visto'));
}
