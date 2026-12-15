"""Genera assets/docs/terminos-colaboracion.pdf a partir de docs-src/terminos-colaboracion.html.
Uso: python3 docs-src/generar-pdf.py  (requiere: pip install playwright && playwright install chromium)"""
import asyncio, pathlib
from playwright.async_api import async_playwright
raiz = pathlib.Path(__file__).resolve().parent.parent
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        await pg.goto((raiz / 'docs-src' / 'terminos-colaboracion.html').as_uri())
        await pg.wait_for_timeout(800)
        await pg.pdf(path=str(raiz / 'assets' / 'docs' / 'terminos-colaboracion.pdf'), format='A4', print_background=True, prefer_css_page_size=True)
        await b.close()
asyncio.run(main())
