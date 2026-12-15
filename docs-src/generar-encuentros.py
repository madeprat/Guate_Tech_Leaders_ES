"""Genera encuentro-AAAA-MM.html para cada encuentro de assets/eventos.js.
La página se rellena sola en el navegador con los datos de eventos.js; este script solo
actualiza el título, la descripción para LinkedIn/WhatsApp y el texto de respaldo.
Uso: python3 docs-src/generar-encuentros.py"""
import re, pathlib, html, json, datetime
raiz = pathlib.Path(__file__).resolve().parent.parent
ev = (raiz / 'assets' / 'eventos.js').read_text(encoding='utf-8')
plantilla = (raiz / 'docs-src' / 'plantilla-encuentro.html').read_text(encoding='utf-8')
base = (raiz / 'legal.html').read_text(encoding='utf-8')  # página sencilla, sin scripts propios
cab, resto = re.split(r'<main id="principal"[^>]*>', base, maxsplit=1)
pie = resto.split('</main>\n', 1)[1]

def campo(bloque, k):
    m = re.search(k + r'\s*:\s*"([^"]*)"', bloque)
    return m.group(1) if m else ''

cal = json.loads(ev.split('const EVENTOS = ', 1)[1].split('};', 1)[0] + '}')
registros = {}
for m in re.finditer(r'Object\.assign\(EVENTOS\["(\d{4}-\d{2})"\],\s*\{(.*?)\}\);', ev, re.S):
    registros[m.group(1)] = {k: campo(m.group(2), k) for k in ['dia', 'mes', 'anio', 'lema', 'entrada', 'enfoque', 'fecha']}

for m in re.finditer(r'Object\.assign\(EVENTOS\["(\d{4}-\d{2})"\],\s*\{(.*?)\}\);', ev, re.S):
    id_, b = m.group(1), m.group(2)
    d = {k: campo(b, k) for k in ['dia', 'mes', 'anio', 'lema', 'entrada', 'enfoque', 'fecha']}
    ante = f"{d['dia']} de {d['mes']} de {d['anio']}"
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
    semana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'][datetime.date.fromisoformat(d['fecha']).weekday()]
    cuando = f"{semana} {ante} · 19:00 (hora peninsular española) · Madrid y online"
    otros = ''.join(f'<a class="otro" href="./encuentro-{k}.html"><span class="eti">{html.escape(o["dia"] + " de " + o["mes"] + " de " + o["anio"])}</span><b>{html.escape(o["lema"])}</b><span>Ver encuentro →</span></a>' for k, o in registros.items() if k != id_)
    valores = {'PROPOSITO': '¿Qué onda vos?' if id_ == '2027-03' else 'Una conversación entre pares.', 'ID': id_, 'TEMA': d['lema'], 'ENTRADA': d['entrada'], 'ENFOQUE': d['enfoque'] or d['entrada'], 'CUANDO': cuando, 'G': cal[id_]['g'], 'O': cal[id_]['o'], 'I': cal[id_]['i']}
    cuerpo = plantilla
    for k, v in valores.items():
        cuerpo = cuerpo.replace('__' + k + '__', html.escape(v))
    cuerpo = cuerpo.replace('__OTROS__', otros)
    p = pie.replace('Encuentros abiertos, presenciales y online.', 'Encuentros presenciales y online, previa confirmación.').replace('<script src="./assets/site.js" defer></script>',
                    '<script src="./assets/aliados.js" defer></script>\n<script src="./assets/site.js" defer></script>\n<script src="./assets/encuentro.js" defer></script>\n<script src="./assets/kit.js" defer></script>')
    (raiz / f'encuentro-{id_}.html').write_text(h + cuerpo + p, encoding='utf-8')
    print('encuentro-' + id_ + '.html')
