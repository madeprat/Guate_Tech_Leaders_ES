"""Genera encuentro-AAAA-MM.html para cada encuentro de assets/eventos.js.
La página se rellena sola en el navegador con los datos de eventos.js; este script solo
actualiza el título, la descripción para LinkedIn/WhatsApp y el texto de respaldo.
Uso: python3 docs-src/generar-encuentros.py"""
import re, pathlib, html
raiz = pathlib.Path(__file__).resolve().parent.parent
ev = (raiz / 'assets' / 'eventos.js').read_text(encoding='utf-8')
plantilla = (raiz / 'docs-src' / 'plantilla-encuentro.html').read_text(encoding='utf-8')
base = (raiz / 'legal.html').read_text(encoding='utf-8')  # página sencilla, sin scripts propios
cab, resto = re.split(r'<main id="principal"[^>]*>', base, maxsplit=1)
pie = resto.split('</main>\n', 1)[1]

def campo(bloque, k):
    m = re.search(k + r'\s*:\s*"([^"]*)"', bloque)
    return m.group(1) if m else ''

for m in re.finditer(r'Object\.assign\(EVENTOS\["(\d{4}-\d{2})"\],\s*\{(.*?)\}\);', ev, re.S):
    id_, b = m.group(1), m.group(2)
    d = {k: campo(b, k) for k in ['orden', 'dia', 'mes', 'anio', 'lema', 'entrada']}
    ante = f"{d['orden'].capitalize()} encuentro · {d['dia']} de {d['mes']} de {d['anio']}"
    titulo = f"{d['lema'].rstrip('.')} · {ante} · Guatemala Tech Leaders España"
    desc = f"{d['entrada']} {d['dia']} de {d['mes']} de {d['anio']}, 19:00, en Madrid y online."
    url = f"https://502tech34.prat-cas.com/encuentro-{id_}.html"
    h = cab
    h = re.sub(r'<title>.*?</title>', f'<title>{html.escape(titulo)}</title>', h)
    h = re.sub(r'(name="description" content=")[^"]*', lambda x: x.group(1) + html.escape(desc), h)
    h = re.sub(r'(property="og:description" content=")[^"]*', lambda x: x.group(1) + html.escape(desc), h)
    h = re.sub(r'(property="og:title" content=")[^"]*', lambda x: x.group(1) + html.escape(titulo), h)
    h = re.sub(r'(rel="canonical" href=")[^"]*', lambda x: x.group(1) + url, h)
    h = re.sub(r'(property="og:url" content=")[^"]*', lambda x: x.group(1) + url, h)
    h = h.replace(' aria-current="page"', '')
    cuerpo = (plantilla.replace('__ID__', id_).replace('__ANTE__', html.escape(ante))
              .replace('__TEMA__', html.escape(d['lema'])).replace('__ENTRADA__', html.escape(d['entrada'])))
    p = pie.replace('<script src="./assets/site.js" defer></script>',
                    '<script src="./assets/aliados.js" defer></script>\n<script src="./assets/site.js" defer></script>\n<script src="./assets/encuentro.js" defer></script>')
    (raiz / f'encuentro-{id_}.html').write_text(h + cuerpo + p, encoding='utf-8')
    print('encuentro-' + id_ + '.html')
