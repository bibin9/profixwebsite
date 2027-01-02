import json, html
from content import *
esc = html.escape
def icon(k, cls='ico'): return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">{ICON[k]}</svg>'
def bars(rows, money=False):
    m = max(v for _, v in rows)
    return '<ul class="bars">' + ''.join(f'<li><div><span>{n}</span><strong>{v:,}</strong></div><i style="--fill:{v/m*100:.1f}%"></i></li>' for n, v in rows) + '</ul>'
def table(h, rows):
    return '<table><thead><tr>' + ''.join(f'<th scope="col">{x}</th>' for x in h) + '</tr></thead><tbody>' + ''.join(f'<tr><th scope="row">{a}</th><td>{b}</td><td><span class="state {c}">{d}</span></td></tr>' for a, b, c, d in rows) + '</tbody></table>'
def screen(crumb, ov, ms, cap, chart, tb):
    return f'''<div class="stage3d"><div class="screen"><div class="screen-bar"><span><img src="assets/profix.svg" alt="" width="22" height="22">PROfixs ERP{(" / " + esc(crumb)) if crumb else ""}</span><span>Sample data</span></div>
          <div class="screen-body"><div class="screen-head"><h2>{ov}</h2><span>May 2026, all branches</span></div>
          <dl class="kpis k{len(ms)}">{"".join(f"<div><dt>{a}</dt><dd>{v}</dd></div>" for a, v in ms)}</dl>
          <div class="screen-cols"><figure><figcaption>{cap}</figcaption>{chart}</figure><div>{tb}</div></div></div></div></div>'''

NAV = [('ecosystem-3d.html', 'Overview'), ('sales.html', 'Sales'), ('inventory.html', 'Inventory'), ('purchasing.html', 'Purchasing'), ('finance.html', 'Finance'), ('operations.html#modules', 'All modules')]
def page(file, title, desc, body):
    nav = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if h.split("#")[0] == file else ""}>{t}</a>' for h, t in NAV)
    mods = ''.join(f'<a href="{m["file"]}">{esc(m["name"])}</a>' for m in MODULES)
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)} · PROfixs ERP</title>
  <meta name="description" content="{esc(desc)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="PROfixs ERP">
  <meta property="og:title" content="{esc(title)} · PROfixs ERP">
  <meta property="og:description" content="{esc(desc)}">
  <meta property="og:url" content="https://profixerp.com/{file}">
  <meta property="og:image" content="https://profixerp.com/assets/og-profix.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="PROfixs: one platform, every department, shown as a 3D city">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="https://profixerp.com/{file}">
  <meta name="theme-color" content="#f1f5fc">
  <link rel="icon" href="assets/profix.svg">
  <link rel="preload" href="assets/schibsted-grotesk-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="ecosystem-3d.css">
  <link rel="stylesheet" href="pages.css">
  <script defer src="pages.js"></script>
</head>
<body class="page">
  <a class="skip" href="#main">Skip to content</a>
  <header class="bar on">
    <a class="logo" href="ecosystem-3d.html" aria-label="PROfixs home"><img src="assets/profix.svg" alt="" width="36" height="36"><span>PROfixs</span></a>
    <button type="button" class="menu" aria-controls="nav" aria-expanded="false">Menu</button>
    <nav id="nav" aria-label="Main navigation">{nav}<a class="btn solid" href="operations.html#demo">Explore demo</a></nav>
  </header>
  <main id="main">{body}
  </main>
  <footer class="foot">
    <div class="wrap foot-in">
      <div class="foot-brand"><a class="logo" href="ecosystem-3d.html" aria-label="PROfixs home"><img src="assets/profix.svg" alt="" width="32" height="32"><span>PROfixs</span></a>
      <p>ERP for trading, retail, services, manufacturing and contracting businesses in the UAE.</p></div>
      <nav aria-label="Modules"><h2>Modules</h2>{mods}</nav>
      <nav aria-label="Contact"><h2>Contact {esc(CONTACT['company'])}</h2>{"".join(f'<a href="tel:{t}">{esc(n)}: {esc(v)}</a>' for n, v, t in CONTACT['phones'])}<a href="mailto:{CONTACT['email']}">{CONTACT['email']}</a></nav>
      <nav aria-label="Explore"><h2>Explore</h2><a href="ecosystem-3d.html">The 3D ecosystem</a><a href="operations.html">Why PROfixs</a><a href="operations.html#editions">Editions</a><a href="operations.html#demo">Explore demo</a><a href="{LIVE}">Live ERP demo</a><a href="tally-connector.html">Tally connector</a></nav>
      <p class="foot-note">Figures on this site are sample data from a fictional company.</p>
    </div>
  </footer>
</body>
</html>
'''
CTA = f'''
    <section class="cta" aria-labelledby="cta-title">
      <div class="wrap cta-in">
        <div><h2 id="cta-title">See it with your own numbers.</h2><p>Try the working ERP with sample data, or follow an order through the 3D city.</p></div>
        <div class="row"><a class="btn bright" href="operations.html#demo">Explore demo</a><a class="btn ghost" href="operations.html#contact">Contact sales</a><a class="btn ghost" href="ecosystem-3d.html">Return to the ecosystem</a></div>
      </div>
    </section>'''

def lifecycle(m):
    n = len(m['lc']); s0 = m['lc'][0]
    rail = ''.join(f'<li><button type="button" data-step="{i}" aria-pressed="{"true" if i == 0 else "false"}"><span>{esc(s["t"])}</span></button></li>' for i, s in enumerate(m['lc']))
    data = json.dumps({'mk': m['mk'], 'steps': m['lc']}, ensure_ascii=False).replace('</', '<\\/')
    return f'''
    <section class="lc" id="lifecycle" aria-labelledby="lc-title">
      <div class="wrap">
        <div class="lc-head"><h2 id="lc-title">Watch one {esc(m['cycle'])}, start to finish.</h2><p>Press play, or pick any step. The figures change as the work moves through PROfixs.</p></div>
        <div class="lc-box" data-lc>
          <div class="console lc-console">
            <div class="console-top">
              <button type="button" class="btn solid play" data-lc-play>Play lifecycle</button>
              <ol class="rail" aria-label="{esc(m['name'])} lifecycle">{rail}</ol>
            </div>
          </div>
          <div class="lc-body">
            <div class="lc-copy" aria-live="polite">
              <p class="step-count" data-lc-count>Step 1 of {n}</p>
              <h3 data-lc-title>{esc(s0['t'])}</h3>
              <p data-lc-text>{esc(s0['d'])}</p>
              <div class="lc-progress" aria-hidden="true"><i data-lc-bar></i></div>
            </div>
            <div class="stage3d"><div class="screen lc-screen">
              <div class="screen-bar"><span><img src="assets/profix.svg" alt="" width="22" height="22">PROfixs ERP / {esc(m['name'])}</span><span>Sample data</span></div>
              <div class="screen-body">
                <div class="doc-head"><strong data-lc-doc>{esc(s0['doc'])}</strong><span class="state {s0['tone']}" data-lc-status>{esc(s0['status'])}</span></div>
                <dl class="doc-fields" data-lc-fields>{"".join(f"<div><dt>{esc(a)}</dt><dd>{esc(b)}</dd></div>" for a, b in s0['fields'])}</dl>
                <dl class="kpis k4" data-lc-metrics>{"".join(f"<div><dt>{esc(a)}</dt><dd>{esc(b)}</dd></div>" for a, b in zip(m['mk'], s0['m']))}</dl>
              </div>
            </div></div>
          </div>
          <script type="application/json" data-lc-data>{data}</script>
        </div>
      </div>
    </section>'''

def module_page(m):
    crumb, ov, ms, cap, chart, (h, rows) = m['scr'][0], m['scr'][0], m['scr'][1], m['scr'][2], m['scr'][3], (m['scr'][4], m['scr'][5])
    feats = ''.join(f'<li><h3>{esc(a)}</h3><p>{esc(b)}</p></li>' for a, b in m['feats'])
    flow = ''.join(f'<li><h3>{esc(a)}</h3><p>{esc(b)}</p></li>' for a, b in m['flow'])
    rel = ''.join(f'<li><a href="{f}"><strong>{esc(NAMES[f])}</strong><span>{esc(BLURB[f])}</span></a></li>' for f in m['rel'])
    city = f'ecosystem-3d.html#step-{m["city"]}' if m['city'] else 'ecosystem-3d.html#explore'
    body = f'''
    <section class="phero" aria-labelledby="module-title">
      <div class="wrap phero-in">
        <div class="phero-copy">
          <p class="kicker">{esc(m['name'])}</p>
          <h1 id="module-title">{esc(m['h1'])}</h1>
          <p>{esc(m['sum'])}</p>
          <div class="row"><a class="btn bright" href="#lifecycle" data-lc-start>Play the lifecycle</a><a class="btn ghost" href="{city}">See it in the 3D city</a></div>
        </div>
        {screen(m['name'], ov, ms, cap, bars(chart), table(h, rows))}
      </div>
    </section>{lifecycle(m)}
    <section class="wrap sec" id="workflow" aria-labelledby="workflow-title">
      <h2 id="workflow-title">The {esc(m['name'].lower()) if m['name'] != 'CRM' else 'CRM'} workflow.</h2>
      <ol class="flowline">{flow}</ol>
    </section>
    <section class="sec feats-sec" aria-labelledby="feat-title">
      <div class="wrap"><h2 id="feat-title">What your team gets.</h2><ul class="feats">{feats}</ul></div>
    </section>
    <section class="wrap sec" aria-labelledby="related-title">
      <h2 id="related-title">Continue the workflow.</h2>
      <ul class="related three">{rel}</ul>
    </section>{CTA}'''
    return page(m['file'], m['name'], m['sum'], body)

def unique_section(head_id, title, lede):
    items = ''.join(f'<li>{icon(k)}<h3>{esc(a)}</h3><p>{esc(b)}</p></li>' for k, a, b in UNIQUE)
    return f'''
    <section class="why" id="why" aria-labelledby="{head_id}">
      <div class="wrap">
        <div class="why-head"><h2 id="{head_id}">{title}</h2><p>{lede}</p></div>
        <ul class="why-grid">{items}</ul>
      </div>
    </section>'''

def contact_section():
    mail = f"mailto:{CONTACT['email']}?subject={CONTACT['subject'].replace(' ', '%20')}"
    cards = ''.join(f'<li><a href="tel:{t}"><span>{esc(n)}</span><strong>{esc(v)}</strong><em>Call</em></a></li>' for n, v, t in CONTACT['phones'])
    cards += f'<li><a href="{mail}"><span>Email</span><strong>{CONTACT["email"]}</strong><em>Send an email</em></a></li>'
    return f'''
    <section class="contact" id="contact" aria-labelledby="contact-title">
      <div class="wrap">
        <h2 id="contact-title">Talk to {esc(CONTACT['company'])}.</h2>
        <p class="lede">Book a demo, ask about editions or plan your move from Tally. Our sales team will walk you through PROfixs with your own processes.</p>
        <ul class="contact-cards">{cards}</ul>
        <a class="btn solid" href="{mail}">Book a demo</a>
      </div>
    </section>'''

def overview():
    sales_bars = '<ol class="weekbars" aria-label="Weekly net sales in AED">' + ''.join(f'<li><span>{v}k</span><i style="--h:{h}%"></i><span>{w}</span></li>' for v, h, w in [(32.4, 51, '1–7 May'), (41.2, 65, '8–14 May'), (47.8, 76, '15–21 May'), (63.2, 100, '22–31 May')]) + '</ol>'
    scr = screen('', 'Operations overview', [('Net sales', 'AED 184,600'), ('Open orders', '24'), ('Low-stock items', '8'), ('Receivables', 'AED 62,480')], 'Sales by week (AED)', sales_bars,
                 table(('Order', 'Branch', 'Status'), [('SO-1084', 'Dubai Main', 'ok', 'Ready to ship'), ('SO-1083', 'Abu Dhabi', 'mid', 'Picking'), ('SO-1082', 'Dubai Main', 'info', 'Dispatched')]))
    teams = [('Inventory', 'From receipt to dispatch', 'See what is available, reserved and in transit.', ['Receive stock', 'Reserve items', 'Dispatch an order']),
             ('Purchasing', 'From demand to receipt', 'Manage suppliers, orders and goods receipts.', ['Review demand', 'Raise a purchase order', 'Receive the goods']),
             ('Sales', 'From quotation to invoice', 'Keep quotes, orders and invoices connected.', ['Create a quote', 'Confirm an order', 'Raise an invoice']),
             ('Finance', 'From invoice to reconciliation', 'See how daily transactions flow into your books.', ['Review invoice', 'Record payment', 'Reconcile the balance'])]
    tl = ''.join(f'<button type="button" role="tab" id="tab-{i}" aria-controls="panel-{i}" aria-selected="{"true" if i == 0 else "false"}" tabindex="{0 if i == 0 else -1}">{t[0]}</button>' for i, t in enumerate(teams))
    tp = ''.join(f'<div class="flow-panel" role="tabpanel" id="panel-{i}" aria-labelledby="tab-{i}" tabindex="0"{"" if i == 0 else " hidden"}><div><h3>{h}</h3><p>{p}</p></div><ol>{"".join(f"<li>{s}</li>" for s in ss)}</ol></div>' for i, (_, h, p, ss) in enumerate(teams))
    mods = ''.join(f'<li><a href="{m["file"]}"><strong>{esc(m["name"])}</strong><span>{esc(m["sum"])}</span><em>Play the lifecycle</em></a></li>' for m in MODULES)
    inds = ''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a, b in INDUSTRIES)
    eds = ''.join(f'<li{" class=\"pick\"" if n == "Business" else ""}><h3>{n}</h3><p class="who">{w}</p><p>{b}</p><ul>{"".join(f"<li>{x}</li>" for x in xs)}</ul></li>' for n, w, b, xs in EDITIONS)
    body = f'''
    <section class="phero" aria-labelledby="operations-title">
      <div class="wrap phero-in">
        <div class="phero-copy">
          <p class="kicker">ERP for UAE businesses</p>
          <h1 id="operations-title">Keep every order moving.</h1>
          <p>Know what’s in stock, what’s ready to ship and what customers owe. Manage sales, stock, purchasing, finance, people and projects in one place.</p>
          <div class="row"><a class="btn bright" href="#demo">Explore demo</a><a class="btn ghost" href="#modules">See all modules</a></div>
        </div>
        {scr}
      </div>
    </section>{unique_section('why-title', 'What makes PROfixs different.', 'Nine reasons UAE businesses choose PROfixs over a generic ERP.')}
    <section class="wrap sec" id="modules" aria-labelledby="modules-title">
      <h2 id="modules-title">Every department, one system.</h2>
      <p class="lede">Open any module to play its lifecycle and see the figures move.</p>
      <ul class="related mods">{mods}</ul>
    </section>
    <section class="sec feats-sec" id="workflow" aria-labelledby="flow-title">
      <div class="wrap"><h2 id="flow-title">From the warehouse to the ledger.</h2><p class="lede">Explore how each team handles an order.</p>
      <div class="flow"><div class="flow-tabs" role="tablist" aria-label="Team workflows">{tl}</div>{tp}</div></div>
    </section>
    <section class="wrap sec" id="industries" aria-labelledby="ind-title">
      <h2 id="ind-title">Set up for your industry.</h2>
      <p class="lede">Pick one or more. PROfixs switches on only the screens those businesses use.</p>
      <ul class="feats plain five">{inds}</ul>
    </section>
    <section class="sec feats-sec" id="editions" aria-labelledby="ed-title">
      <div class="wrap"><h2 id="ed-title">One product, three sizes.</h2><p class="lede">Start small and move up without changing systems.</p>
      <ul class="eds">{eds}</ul></div>
    </section>
    <section class="cta" id="demo" aria-labelledby="demo-title">
      <div class="wrap cta-in">
        <div><h2 id="demo-title">Follow an order through PROfixs.</h2><p>Walk through a sample sale, from quotation to invoice, or try the working ERP with sample data.</p></div>
        <div class="row"><button type="button" class="btn bright" data-demo>Open sample walkthrough</button><a class="btn ghost" href="{LIVE}">Try the live ERP demo</a><a class="btn ghost" href="ecosystem-3d.html">Return to the ecosystem</a></div>
      </div>
    </section>
    <dialog aria-labelledby="dlg-title">
      <div class="dlg-head"><h2 id="dlg-title">A sample order</h2><button type="button" class="btn quiet" data-close>Close</button></div>
      <ol class="flowline tight"><li><h3>Quote</h3><p>Prepare quantities and pricing for a customer.</p></li><li><h3>Confirm</h3><p>Turn the accepted quote into an order and reserve stock.</p></li><li><h3>Invoice</h3><p>Bill the customer and review the outstanding balance.</p></li></ol>
      <div class="row"><a class="btn solid" href="ecosystem-3d.html#step-1">Follow it in the 3D city</a><a class="btn quiet" href="{LIVE}">Try the live ERP demo</a></div>
      <p class="note">Illustrative workflow with sample data.</p>
    </dialog>{contact_section()}'''
    return page('operations.html', 'Why PROfixs', 'PROfixs ERP for UAE businesses: AI built in, VAT and e-invoicing, WhatsApp, Arabic, and every department in one system.', body)

def connector_page():
    """Where a customer gets the Tally connector. The file is made for one company, so the button opens the signed-in app."""
    steps = [('Open port 9000 in Tally', 'On the PC where Tally runs, press Alt+Z in TallyPrime, then Configure, then Client/Server configuration. Set TallyPrime acts as to Both and Port to 9000. Save and restart Tally.'),
             ('Download and run', 'On that same PC, click Download the connector, sign in to PROfixs and click the download button there. Double-click the file. It needs no administrator rights.'),
             ('Choose your company and start', 'Back in PROfixs, choose your Tally company and your start date, and compare the balances with Tally. Nothing is added until you click the button.')]
    brings = [('Customers and suppliers', 'New ones in Tally appear in PROfixs by themselves. Names you already have are not added twice.'),
              ('Ledgers and items', 'Ledgers land under the right account groups, and items come with their units.'),
              ('Open bills, balances and stock', 'Brought in once, at the first connect, as they stood the day before you start. You compare them with Tally before they are posted.'),
              ('Past sales for last rates', 'Sales invoices come in as history, so your team sees what each customer last paid.'),
              ('Your Tally stays as it is', 'The connector only reads. It never writes to Tally and never changes anything there.')]
    body = f'''
    <section class="phero" aria-labelledby="tc-title">
      <div class="wrap phero-in">
        <div class="phero-copy">
          <p class="kicker">Tally connector</p>
          <h1 id="tc-title">Connect Tally to PROfixs.</h1>
          <p>A small program on the PC where Tally runs. New customers, suppliers, ledgers, items and sales then reach PROfixs by themselves.</p>
          <div class="row"><a class="btn bright" href="{CONNECTOR}">Download the connector</a><a class="btn ghost" href="#steps">See the steps</a></div>
          <p>For PROfixs administrators, on Windows 10 or 11. You sign in first, because each file is made for one company and works once.</p>
        </div>
      </div>
    </section>
    <section class="wrap sec" id="steps" aria-labelledby="steps-title">
      <h2 id="steps-title">Set up in three steps.</h2>
      <ol class="flowline">{"".join(f"<li><h3>{esc(a)}</h3><p>{esc(b)}</p></li>" for a, b in steps)}</ol>
    </section>
    <section class="sec feats-sec" aria-labelledby="brings-title">
      <div class="wrap"><h2 id="brings-title">What comes across.</h2><ul class="feats">{"".join(f"<li><h3>{esc(a)}</h3><p>{esc(b)}</p></li>" for a, b in brings)}</ul></div>
    </section>{CTA}'''
    return page('tally-connector.html', 'Tally connector', 'Connect Tally to PROfixs ERP: new customers, suppliers, ledgers, items and sales come across by themselves. Tally is only read.', body)

if __name__ == '__main__':
    import sys; out = sys.argv[1]
    for m in MODULES: open(f'{out}/{m["file"]}', 'w').write(module_page(m))
    open(f'{out}/operations.html', 'w').write(overview())
    open(f'{out}/tally-connector.html', 'w').write(connector_page())
    # home page additions: unique features section and an All modules link (nothing removed)
    p = f'{out}/ecosystem-3d.html'; s = open(p).read()
    if 'id="why"' not in s:
        s = s.replace('<a class="btn solid" href="operations.html#demo">Explore demo</a></nav>', '<a href="operations.html#modules">All modules</a><a class="btn solid" href="operations.html#demo">Explore demo</a></nav>', 1)
        s = s.replace('\n    <section class="close"', unique_section('why-title', 'What makes PROfixs different.', 'Nine reasons UAE businesses choose PROfixs over a generic ERP.') + f'''
    <section class="allmods" aria-labelledby="mods-title">
      <div class="wrap"><h2 id="mods-title">Every department, one system.</h2>
      <ul class="modlinks">{"".join(f'<li><a href="{m["file"]}">{esc(m["name"])}</a></li>' for m in MODULES)}</ul></div>
    </section>\n    <section class="close"''', 1)
        open(p, 'w').write(s)
