# Guatemala Tech Leaders España

Web de la iniciativa, publicada con GitHub Pages en https://502tech34.prat-cas.com/

Sitio estático: HTML, CSS y JavaScript sin dependencias, sin cookies y sin analítica. Se edita directamente en los archivos `.html` y en los datos de `assets/`.

## Configuración

Las primeras líneas de `assets/site.js` contienen el correo de contacto, el LinkedIn y el endpoint opcional de [Formspree](https://formspree.io) para los formularios. Si el endpoint está vacío, los formularios abren el gestor de correo de quien los envía con los datos ya escritos.

## Estructura

- `index.html`: portada y encuentros 2027.
- `apuntate.html`: inscripción a los encuentros.
- `la-iniciativa.html`: razón de ser, lo que nos mueve, cómo funciona, principios y origen (impulsora y preguntas frecuentes desplegables).
- `posicion.html`: por qué hace falta.
- `invita.html`: ayúdanos a descubrir talento (a quién buscamos y botón para compartir).
- `instituciones.html`: cómo sumarse como institución (la oportunidad, el ecosistema, tres formas de colaborar —conectar, colaborar, acoger—, el primer ciclo 2027 y formulario).
- `assets/docs/terminos-colaboracion.pdf`: términos de colaboración descargables (principios, formas, qué recibe la institución, cómo se trabaja y ficha de colaboración). Se genera desde `docs-src/terminos-colaboracion.html` con `python3 docs-src/generar-pdf.py`.
- `encuentro-2027-03.html`, `encuentro-2027-06.html`, `encuentro-2027-12.html`: página de cada encuentro (lema y etapa, fecha, qué puedes hacer, recursos, lecturas, instituciones que lo acompañan y los otros encuentros). Se rellenan solas con `assets/eventos.js`; tras cambiar un lema o una entrada, ejecutar `python3 docs-src/generar-encuentros.py` para actualizar el título y la vista previa al compartir. La plantilla está en `docs-src/plantilla-encuentro.html`.
- `kit.html`: kit de difusión. Genera en el navegador los textos (LinkedIn, WhatsApp, correo, crónica, notas de prensa) y las imágenes (1200 × 627, 1080 × 1080, 1080 × 1920) de cada encuentro, antes y después. Admite `?e=2027-03` para elegir encuentro y `?m=despues` para abrir la parte posterior.
- `legal.html`: aviso legal y privacidad (incluye fotografías e instituciones).
- `participar.html`, `prerreserva.html` y `la-mesa.html`: solo redirigen a las páginas actuales.
- `assets/eventos.js`: enlaces de calendario y datos de cada encuentro (orden, fecha, sede, anfitrión).
- `assets/aliados.js`: instituciones que acompañan. Logos en `assets/img/aliados/`.
- `assets/encuentro.js`: rellena las páginas de encuentro.
- `assets/kit.js`: generador del kit de difusión.
- `assets/cal/`: archivos de calendario (.ics) de cada encuentro.
- `CNAME`: dominio propio.

## Tareas habituales

**Confirmar la sede o el anfitrión de un encuentro.** En `assets/eventos.js`, rellenar `sede` (por ejemplo, `"la sede de la institución en Madrid"`) y `anfitrion` (nombre de la institución) en la línea del encuentro. El kit y las notas de prensa se actualizan solos. Revisar también el texto «sede por confirmar» de los enlaces de calendario y los `.ics`.

**Cambiar el lema o añadir lecturas a un encuentro.** En `assets/eventos.js`, editar `lema`, `entrada` o `lecturas` del encuentro. Si cambia el lema, actualizarlo también en las tarjetas de `index.html` y ejecutar `python3 docs-src/generar-encuentros.py`.

**Añadir una institución que acompaña.** Con su visto bueno por escrito: subir el logo a `assets/img/aliados/` y añadir una línea en `assets/aliados.js`. Aparece sola en la portada y en `instituciones.html`. Con `encuentros: ["2027-03"]` aparece también en la página de ese encuentro. Para retirarla, borrar la línea.

**Cambiar los términos de colaboración.** Editar `docs-src/terminos-colaboracion.html`, subir la versión del pie y regenerar el PDF.

**Cambiar las fechas de un encuentro.** Están en `index.html`, `apuntate.html`, `instituciones.html`, `assets/eventos.js` y `assets/cal/`.
