#!/usr/bin/env python3
"""Rebuild the article PDFs in articles/ from index.html. Run after editing an article.

    python3 tools/make-pdfs.py [FONT_DIR]

FONT_DIR is an optional node_modules/@fontsource folder holding gelasio and inter,
used where Georgia and the system sans are not installed.
"""
import asyncio, base64, functools, http.server, pathlib, sys, threading
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
ARTICLES = {
    'someone-wants-your-customers': 'modal-someone-wants',
    'without-customers-there-is-no-business': 'modal-without-customers',
    'thriving-in-the-ai-age': 'modal-thriving-ai',
    'greased-pig-theory-of-innovation': 'modal-greased-pig',
    'ai-golden-rule': 'modal-ai-golden-rule',
    'eliza-effect': 'modal-eliza',
    'ai-gold-rush': 'modal-ai-gold-rush',
    'the-physics-of-business': None,
}
PRINT_CSS = """
html, body { background:#fff !important; height:auto !important; overflow:visible !important; }
*, *::before, *::after { animation:none !important; transition:none !important; }
.reveal { opacity:1 !important; transform:none !important; }
.pdf-doc .dialog-inner { padding:0; max-height:none; overflow:visible; }
.pdf-doc .article-banner { width:100%; margin:0 0 22px; border-radius:10px; aspect-ratio:12/5; object-fit:cover; display:block; height:auto; }
.pdf-doc .section.declaration { padding:0; background:none; }
.pdf-doc .wrap { max-width:none; padding:0; }
.pdf-doc .essay-main { max-width:none; }
.pdf-doc h2, .pdf-doc h3 { background:none !important; color:var(--ink-brown) !important; -webkit-text-fill-color:var(--ink-brown) !important; transform:none !important; }
.pdf-doc .three-laws h2, .pdf-doc .three-laws h3 { color:#FFF8EF !important; -webkit-text-fill-color:#FFF8EF !important; }
.pdf-doc .three-laws { break-inside:avoid; box-shadow:none; margin:20px 0; padding:22px 28px; }
.pdf-doc .three-laws-head { margin-bottom:10px; }
.pdf-doc .three-law { padding-top:10px; padding-bottom:10px; }
.pdf-doc .three-law h3, .pdf-doc .three-law p { margin-top:0; margin-bottom:3px; }
.pdf-doc .three-laws-close { margin-top:10px; padding-top:12px; }
.pdf-doc .article-body h2:not(#competitor-play-title) { margin:24px 0 10px; }
.pdf-brand { display:flex; justify-content:space-between; align-items:center; margin:0 0 20px; padding:0 0 10px; border-bottom:2px solid #BF843E; font:700 9pt var(--sans); letter-spacing:.14em; color:#5C2A1C; }
.pdf-title { font:400 27pt/1.15 var(--serif); color:#5C2A1C; margin:0 0 6px; }
.pdf-byline { font:600 10pt var(--sans); color:#A9552B; margin:0 0 22px; }
h2, h3, .es-num, .three-laws-head { break-after:avoid; }
p, li { orphans:3; widows:3; }
blockquote, figure, .three-law, .three-laws-close, .article-banner { break-inside:avoid; }
"""

def font_css(folder):
    if not folder:
        return ''
    css = ''
    for alias, name, weights in (('Georgia', 'gelasio', ('400', '700')), ('Inter', 'inter', ('400', '600', '700'))):
        for w in weights:
            for style in ('normal', 'italic'):
                f = pathlib.Path(folder) / name / 'files' / f'{name}-latin-{w}-{style}.woff2'
                if f.exists():
                    data = base64.b64encode(f.read_bytes()).decode()
                    css += (f"@font-face{{font-family:'{alias}';font-weight:{w};font-style:{style};"
                            f"src:url(data:font/woff2;base64,{data})}}")
    return css

BUILD = """([id]) => {
  const brand = '<div class="pdf-brand"><span>ORBITS CX</span><span>ORBITSCX.COM</span></div>';
  const root = document.createElement('div');
  root.className = 'pdf-doc';
  if (id) {
    const copy = document.getElementById(id).querySelector('.dialog-inner').cloneNode(true);
    root.id = id;
    copy.querySelectorAll('.dialog-close, .article-pdf, .article-video-feature').forEach(n => n.remove());
    copy.querySelectorAll('video[data-banner]').forEach(v => {
      const img = new Image(); img.src = v.poster; img.className = 'article-banner'; img.alt = ''; v.replaceWith(img);
    });
    root.appendChild(copy);
    root.insertAdjacentHTML('afterbegin', brand);
  } else {
    const body = document.getElementById('es-body').cloneNode(true);
    body.classList.remove('is-collapsed');
    body.querySelectorAll('.es-end').forEach(n => n.remove());
    body.querySelectorAll('a[href="#contact"]').forEach(n => (n.closest('p') || n).remove());
    root.innerHTML = brand + '<h1 class="pdf-title">The Physics of Business</h1><div class="pdf-byline">By Stephen McBride</div>'
      + '<section class="section declaration"><div class="dc-read"><div class="essay-main"></div></div></section>';
    root.querySelector('.essay-main').appendChild(body);
  }
  root.querySelectorAll('a[href]').forEach(a => { a.href = new URL(a.getAttribute('href'), 'https://orbitscx.com/').href; });
  const title = id ? root.querySelector('.dlg-title').textContent : 'The Physics of Business';
  document.body.className = '';
  document.body.replaceChildren(root);
  document.title = title;
}"""

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
    def handle_one_request(self):
        try: super().handle_one_request()
        except ConnectionError: pass

async def main(fonts):
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for slug, dialog in ARTICLES.items():
            page = await browser.new_page(viewport={'width': 816, 'height': 1056}, java_script_enabled=True)
            # the site's own print rules are for the worksheet, so render with screen styles
            await page.emulate_media(media='screen')
            await page.goto(f'http://127.0.0.1:{server.server_port}/', wait_until='load')
            await page.evaluate(BUILD, [dialog])
            await page.add_style_tag(content=font_css(fonts) + PRINT_CSS)
            await page.evaluate('document.fonts.ready')
            await page.wait_for_timeout(600)
            await page.pdf(path=str(ROOT / 'articles' / f'{slug}.pdf'), format='Letter', print_background=True,
                           margin={'top': '0.6in', 'bottom': '0.65in', 'left': '0.8in', 'right': '0.8in'},
                           display_header_footer=True, header_template='<span></span>',
                           footer_template='<div style="width:100%;padding:0 0.8in;display:flex;justify-content:space-between;font:8px Arial;color:#8a7a70"><span>© Stephen McBride · orbitscx.com</span><span class="pageNumber"></span></div>')
            print(slug)
            await page.close()
        await browser.close()
    server.shutdown()

asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else None))
