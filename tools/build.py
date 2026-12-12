#!/usr/bin/env python3
"""
Optional page builder. The site itself is plain static HTML and opens without this.
It exists so the shared header/footer stay identical on every page:

    edit partials/header.html or partials/footer.html  ->  python3 tools/build.py

Page bodies live in src/*.html (a small "key: value" header, a line with ---, then HTML).
To swap the logo: replace assets/images/logo/Logo_Secondary_White.png (or change LOGO below).
"""
import os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LOGO, LOGO_W, LOGO_H = 'assets/images/logo/Logo_Secondary_White.png', 1820, 460
PAGE_SOURCES = (
    'about.html',
    'compliance-policies.html',
    'contact.html',
    'gold-in-ghana.html',
    'index.html',
    'what-we-do.html',
    'where-we-operate.html',
)
rd = lambda p: open(os.path.join(ROOT, p), encoding='utf-8').read()

layout, header, footer, cta = rd('partials/layout.html'), rd('partials/header.html'), rd('partials/footer.html'), rd('partials/cta.html')

def fill(s):
    return s.replace('{{LOGO}}', LOGO).replace('{{LOGO_W}}', str(LOGO_W)).replace('{{LOGO_H}}', str(LOGO_H))

def mark_current(html, filename):
    # aria-current on matching nav/footer links (no hash links)
    return re.sub(r'(<a class="dh-nav__link" href="%s")' % re.escape(filename), r'\1 aria-current="page"', html)

for source in PAGE_SOURCES:
    path = os.path.join(ROOT, 'src', source)
    raw = open(path, encoding='utf-8').read()
    meta_txt, body = raw.split('\n---\n', 1)
    meta = dict(l.split(': ', 1) for l in meta_txt.strip().splitlines())
    out_name = meta['file']
    page = layout
    head_extra = meta.get('head_extra', '').strip()
    head_extra = ('  ' + head_extra + '\n') if head_extra else ''
    page = (page.replace('{{title}}', meta['title']).replace('{{description}}', meta['description'])
                .replace('{{body_class}}', meta.get('body_class', ''))
                .replace('{{head_extra}}', head_extra)
                .replace('{{header}}', mark_current(header, out_name))
                .replace('{{footer}}', footer)
                .replace('{{content}}', body.rstrip().replace('{{cta}}', cta.rstrip())))
    page = fill(page)
    open(os.path.join(ROOT, out_name), 'w', encoding='utf-8').write(page)
    print('built', out_name)
