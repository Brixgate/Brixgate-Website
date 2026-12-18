#!/usr/bin/env python3
"""
Regenerate sitemap.xml from the pages that actually exist.

    python3 tools/gen-sitemap.py

Generated rather than hand-written so it cannot drift: every new course
page appears the next time this runs, and a page that is deleted stops
being advertised to Google. lastmod comes from the file's last commit,
so it reflects real edits instead of the day the sitemap was built.

That promise had a hole in it. This globbed '*.html' at the root and
special-cased exactly one directory page, /aiquiz, so every page shipped
as foo/index.html was invisible to it. By 18 Dec 2026 that was four live
pages - /community/, /aimasterclass/, /prompt-store/ and /futuremakers/ -
advertised nowhere. Directory pages are discovered properly now.

It also only helped if somebody remembered to run it. Three foundations
pages added on 3 Dec were still missing nine weeks later for that reason
alone, so the deploy workflow runs this before rsync.
"""
import datetime
import glob
import html
import os
import re
import subprocess

SITE = 'https://brixgate.com'

# Build output and tooling, never the website.
SKIP_DIRS = {'dist', '.claude', 'node_modules', '.git', 'email-templates', 'tools', '.audit', 'assets', 'payments'}

# Application flows and one-off documents. Also in robots.txt; keep the
# two lists in step.
SKIP = {
    'apply.html', 'callback.html', 'certificate.html', 'brixer-certificate.html',
    'certificate-template.html', 'verify.html',
    'ai-readiness.html',                    # redirect to /aiquiz
    'aiquiz.html',                          # redirect to /aiquiz
    'foundations-business-analysis.html',   # redirect to BAPM
    'foundations-project-management.html',  # redirect to BAPM
}

# Placeholder programme pages with no backend record behind them. Listing
# these would invite Google to index pages that cannot be applied to.
#
# These pages DO carry Apply buttons, so they look launched from the
# markup alone. Do not add them back on that evidence - the question is
# whether a cohort exists behind them, which only the backend knows.
# Confirm with the project lead before changing this list.
# programme-data.html was in this set until 18 Dec 2026. Removed on
# evidence, not on appearance: its Apply buttons carry
# ?program_id=35, id 35 is "AI in Data" and PUBLISHED in the
# production backend, and the page is linked from index.html,
# programme.html and professionals.html. A live programme that the
# homepage links to does not belong in a list of pages kept out of
# the sitemap. The other nine carry no program_id at all - their
# Apply buttons bind to nothing - and nothing on the site links to
# them, which is exactly why they stay here.
PLACEHOLDER = {
    'programme-devops.html', 'programme-education.html',
    'programme-healthcare.html', 'programme-hr.html', 'programme-legal.html',
    'programme-manufacturing.html', 'programme-operations.html',
    'programme-pm.html', 'programme-product.html',
}

# Template shells: 200, but they render an error until a query parameter
# names what they should show. /prompt-store/pack/ says "We could not find
# that pack" with no ?pack=, which is a soft 404 to submit. The real pack
# pages are query-string URLs built at runtime and cannot be listed here.
SHELL = {'prompt-store/pack/index.html'}

PRIORITY = {
    'index.html': '1.0',
    'foundations.html': '0.9', 'professionals.html': '0.9', 'programme.html': '0.9',
    'organisations.html': '0.8', 'experts.html': '0.7',
    'terms.html': '0.3', 'privacy-policy.html': '0.3',
}


def lastmod(path):
    try:
        out = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', path],
                             capture_output=True, text=True, timeout=10).stdout.strip()
        if out:
            return out
    except Exception:
        pass
    return datetime.date.today().isoformat()


def main():
    urls = []
    for p in sorted(glob.glob('*.html')):
        if p in SKIP or p in PLACEHOLDER:
            continue
        loc = SITE + ('/' if p == 'index.html' else '/' + p)
        urls.append((loc, lastmod(p), PRIORITY.get(p, '0.6')))

    # Pages served from a directory as foo/index.html. Walked rather than
    # listed, so a new one is picked up without editing this file.
    for path in sorted(glob.glob('*/index.html') + glob.glob('*/*/index.html')):
        if path in SHELL:
            continue
        d = os.path.dirname(path)
        if d.split('/')[0] in SKIP_DIRS:
            continue
        # A page that tells robots not to index it does not belong in a
        # sitemap either. This catches the payment and callback pages
        # without having to name them twice.
        src = open(path, encoding='utf-8', errors='replace').read()
        if re.search(r'<meta[^>]+name=["\']robots["\'][^>]+noindex', src, re.I):
            continue
        # /aiquiz has always been advertised without a trailing slash and
        # the page's own canonical says the same; everything newer uses
        # one. Follow whatever the page declares rather than imposing a
        # house style on URLs Google has already seen.
        m = re.search(r'<link[^>]+rel=["\']canonical["\'][^>]+href=["\']([^"\']+)', src, re.I)
        loc = m.group(1).rstrip() if m else SITE + '/' + d + '/'
        urls.append((loc, lastmod(path), '0.8'))

    urls.sort(key=lambda u: (-float(u[2]), u[0]))

    body = '\n'.join(
        '  <url>\n'
        '    <loc>%s</loc>\n'
        '    <lastmod>%s</lastmod>\n'
        '    <priority>%s</priority>\n'
        '  </url>' % (html.escape(loc), mod, pri)
        for loc, mod, pri in urls)

    with open('sitemap.xml', 'w') as fh:
        fh.write('<?xml version="1.0" encoding="UTF-8"?>\n'
                 '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                 + body + '\n</urlset>\n')

    print('sitemap.xml: %d urls' % len(urls))
    for loc, mod, pri in urls:
        print('  %-4s %-52s %s' % (pri, loc, mod))
    print('excluded: %d application pages, %d unlaunched placeholders, '
          '%d template shells, plus any page marked noindex'
          % (len(SKIP), len(PLACEHOLDER), len(SHELL)))


if __name__ == '__main__':
    main()
