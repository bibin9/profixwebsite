"""Add a content version to the CSS and JS links in every page, so browsers load the new files after each update.
Run after any change: python3 tools/version.py"""
import hashlib, re, glob
files = ['ecosystem-3d.css', 'pages.css', 'pages.js', 'assets/ecosystem-3d.js']
ver = {f: hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8] for f in files}
for page in glob.glob('*.html'):
    s = open(page).read(); n = s
    for f, v in ver.items():
        n = re.sub(r'(["\'])' + re.escape(f) + r'(\?v=[0-9a-f]+)?\1', lambda m: f'{m[1]}{f}?v={v}{m[1]}', n)
    if n != s: open(page, 'w').write(n); print('versioned', page)
