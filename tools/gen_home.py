steps=[("Customer inquiry","A customer asks for eight units. The enquiry is captured in the same workspace the sales team uses."),
("Quotation","Sales prepares a quotation for AED 4,800 and checks what is available to promise."),
("Sales order","The accepted quote becomes an order. Eight units are reserved for the customer."),
("Warehouse picking","The warehouse receives the picking request and prepares the eight reserved units."),
("Delivery","The order goes out from the branch. On-hand stock falls and the reservation clears."),
("Invoice","Finance issues the AED 4,800 invoice. The customer’s receivable balance increases."),
("Payment","The payment is recorded. Cash collections increase and the receivable clears."),
("Management dashboard","The owner can see the completed order, remaining stock and collected payment in one view.")]
def bars(rows):
    m=max(v for _,v in rows)
    return '<ul class="bars">'+''.join(f'<li><div><span>{n}</span><strong>{v:,}</strong></div><i style="--fill:{v/m*100:.1f}%"></i></li>' for n,v in rows)+'</ul>'
def table(h,rows):
    return '<table><thead><tr>'+''.join(f'<th scope="col">{x}</th>' for x in h)+'</tr></thead><tbody>'+''.join(f'<tr><th scope="row">{a}</th><td>{b}</td><td><span class="state {c}">{d}</span></td></tr>' for a,b,c,d in rows)+'</tbody></table>'
tabs=[
("Sales","sales.html","From enquiry to order","Capture the customer’s request, share a quote and reserve stock once the order is confirmed.","Sales overview",[("Quote value","AED 86,450"),("Open orders","24"),("Ready to ship","8")],"Open orders by stage",bars([("Confirmed",9),("Picking",7),("Ready to ship",8)]),table(("Reference","Document","Status"),[("SO-1084","Sales order","ok","Ready to ship"),("SO-1083","Sales order","mid","Picking"),("QT-0318","Quotation","info","Sent")]),0),
("Inventory","inventory.html","From warehouse to delivery","Send the picking request to the warehouse and follow stock as the branch dispatches the order.","Inventory overview",[("On hand","300 units"),("Reserved","60 units"),("Available","240 units")],"Available stock by warehouse",bars([("Dubai Main",160),("Abu Dhabi",52),("Sharjah",28)]),table(("Reference","Movement","Status"),[("GRN-0216","Goods receipt","ok","Received"),("TRF-0062","Stock transfer","mid","In transit"),("DN-0528","Delivery","info","Dispatched")]),3),
("Purchasing","purchasing.html","See what’s ordered and what’s due","Follow requests, supplier orders and goods receipts in one workflow.","Purchasing overview",[("Open purchase orders","18"),("Due this week","6"),("Awaiting receipt","12")],"Open purchase orders by status",bars([("Awaiting receipt",12),("Part received",4),("Under review",2)]),table(("Reference","Delivery","Status"),[("PO-0418","Dubai Main","mid","Awaiting receipt"),("PO-0417","Abu Dhabi","info","Part received"),("PO-0416","Sharjah","ok","Received")]),None),
("Finance","finance.html","From invoice to payment","Issue the invoice and follow the balance until the customer’s payment is recorded.","Finance overview",[("Receivables","AED 62,480"),("Payables","AED 38,920"),("Collections this month","AED 44,200")],"Receivables by age (AED)",bars([("Current",38200),("1–30 days overdue",17600),("31+ days overdue",6680)]),table(("Reference","Type","Status"),[("INV-0938","Customer invoice","mid","Open"),("REC-0281","Customer receipt","ok","Recorded"),("BILL-0342","Supplier bill","info","Pending review")]),5),
("Management","operations.html","From transaction to insight","Review the order, available stock and cash collected in the same management view.","Operations overview",[("Net sales","AED 184,600"),("Open orders","24"),("Low-stock items","8")],"Sales by week (AED)",bars([("1–7 May",32400),("8–14 May",41200),("15–21 May",47800),("22–31 May",63200)]),table(("Order","Branch","Status"),[("SO-1084","Dubai Main","ok","Ready to ship"),("SO-1083","Abu Dhabi","mid","Picking"),("SO-1082","Dubai Main","info","Dispatched")]),7)]
depts=[("command","PROfixs command center"),("warehouse","Warehouse"),("retail","Retail"),("procurement","Procurement"),("finance","Finance"),("crm","CRM"),("branches","Branches"),("owner","Owner insights")]
art=''.join(f'''
        <article class="step" data-stage="{i+1}" data-step="{i}" id="step-{i+1}"><div class="step-card"><p class="step-count">Step {i+1} of 8</p><h3>{t}</h3><p>{n}</p></div></article>''' for i,(t,n) in enumerate(steps))
btn=''.join(f'<li><button type="button" data-go="{i}" aria-pressed="{"true" if i==0 else "false"}"><span>{t}</span></button></li>' for i,(t,_) in enumerate(steps))
tl=''.join(f'<button type="button" role="tab" id="pt-{i}" aria-controls="pp-{i}" aria-selected="{"true" if i==0 else "false"}" tabindex="{0 if i==0 else -1}">{t[0]}</button>' for i,t in enumerate(tabs))
tp=''
for i,(n,href,h,p,ov,ms,cap,b,tb,st) in enumerate(tabs):
    back=f'<button type="button" class="btn quiet" data-go="{st}">See this step in the city</button>' if st is not None else ''
    tp+=f'''
        <div class="panel" role="tabpanel" id="pp-{i}" aria-labelledby="pt-{i}" tabindex="0"{"" if i==0 else " hidden"}>
          <div class="panel-copy"><h3>{h}</h3><p>{p}</p><div class="row"><a class="btn solid" href="{href}">View {n.lower() if n!="Management" else "ERP overview"}</a>{back}</div></div>
          <div class="stage3d"><div class="screen"><div class="screen-bar"><span><img src="assets/profix.svg" alt="" width="22" height="22">PROfixs ERP</span><span>Sample data</span></div>
            <div class="screen-body"><div class="screen-head"><h4>{ov}</h4><span>May 2026, all branches</span></div>
            <dl class="kpis">{"".join(f"<div><dt>{a}</dt><dd>{v}</dd></div>" for a,v in ms)}</dl>
            <div class="screen-cols"><figure><figcaption>{cap}</figcaption>{b}</figure><div>{tb}</div></div></div></div></div>
        </div>'''
opts=''.join(f'<option value="{k}">{v}</option>' for k,v in depts)
labs=''.join(f'<button type="button" class="pin" data-dept="{k}">{v}</button>' for k,v in depts)
html=f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>One platform, every department · PROfixs ERP</title>
  <meta name="description" content="Follow one customer order through a living 3D city and see how PROfixs connects sales, inventory, finance and management.">
  <meta name="theme-color" content="#f1f5fc">
  <link rel="icon" href="assets/profix.svg">
  <link rel="preload" href="assets/schibsted-grotesk-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="ecosystem-3d.css">
  <script defer src="assets/ecosystem-3d.js"></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <div id="world" aria-hidden="true"><canvas></canvas></div>
  <header class="bar">
    <a class="logo" href="#top" aria-label="PROfixs home"><img src="assets/profix.svg" alt="" width="36" height="36"><span>PROfix<small>s</small></span></a>
    <button type="button" class="menu" aria-controls="nav" aria-expanded="false">Menu</button>
    <nav id="nav" aria-label="Main navigation"><a href="#top" aria-current="page">Overview</a><a href="sales.html">Sales</a><a href="inventory.html">Inventory</a><a href="purchasing.html">Purchasing</a><a href="finance.html">Finance</a><a class="btn solid" href="operations.html#demo">Explore demo</a></nav>
  </header>
  <main id="main">
    <section class="hero" id="top" data-stage="0">
      <div class="hero-copy">
        <h1>One Platform. Every Department. Complete Control.</h1>
        <p>Explore how one customer order connects sales, inventory, finance and management.</p>
        <div class="row"><button type="button" class="btn bright" data-play-from-start>Follow a customer order</button><a class="btn ghost" href="#explore">Explore the city</a></div>
      </div>
    </section>

    <section class="journey" id="journey" aria-labelledby="journey-title">
      <h2 id="journey-title" class="sr">Follow a customer order</h2>
      <div class="steps">{art}
      </div>
      <div class="console" id="console">
        <div class="console-top">
          <button type="button" class="btn solid play" data-play>Play lifecycle</button>
          <ol class="rail" aria-label="Transaction lifecycle">{btn}</ol>
        </div>
        <dl class="ledger" aria-live="polite">
          <div><dt>On hand</dt><dd data-m="hand">300 units</dd></div><div><dt>Reserved</dt><dd data-m="res">0 units</dd></div><div><dt>Receivable</dt><dd data-m="rec">AED 0</dd></div><div><dt>Payment received</dt><dd data-m="pay">AED 0</dd></div>
        </dl>
      </div>
    </section>

    <section class="explore" id="explore" data-stage="9" aria-labelledby="explore-title">
      <div class="pins">{labs}</div>
      <aside class="deck" aria-label="Ecosystem controls">
        <h2 id="explore-title">The PROfixs connected business ecosystem</h2>
        <label for="dept">Explore a department</label>
        <select id="dept">{opts}</select>
        <div aria-live="polite"><h3 id="dept-name">PROfixs command center</h3><p id="dept-text">See orders, stock and finance together in the same operating view.</p><a id="dept-link" href="operations.html">View module</a></div>
        <details class="only3d more" open><summary>More controls</summary><div class="more-body">
          <label for="tod">Time of day</label>
          <input id="tod" type="range" min="0" max="500" value="200" aria-valuetext="Midday">
          <div class="row cam" role="group" aria-label="Camera controls"><button type="button" class="btn quiet" data-turn="-1">Rotate left</button><button type="button" class="btn quiet" data-turn="1">Rotate right</button><button type="button" class="btn quiet" data-reset hidden>Reset view</button></div>
          <p class="hint"><span class="hint-mouse">Drag to rotate. Select a building to explore.</span><span class="hint-touch">Swipe sideways to turn the city. Tap a building to explore it.</span></p>
        </div></details>
        <p class="no3d">3D is unavailable on this device. Use the department and workflow controls to explore.</p>
      </aside>
    </section>

    <section class="product" id="product" aria-labelledby="product-title">
      <div class="wrap">
        <div class="product-head"><h2 id="product-title">A sale through every department.</h2><p>Each building in the city is a screen your team works in.</p></div>
        <div class="tabs" role="tablist" aria-label="PROfixs departments">{tl}</div>{tp}
      </div>
    </section>

    <section class="close" id="close" data-stage="10" aria-labelledby="close-title">
      <div class="close-copy"><h2 id="close-title">Follow an order through PROfixs.</h2><p>Walk through a sample sale, from quotation to invoice.</p>
      <div class="row"><a class="btn bright" href="operations.html#demo">Explore demo</a><a class="btn ghost" href="operations.html">View ERP overview</a><a class="btn ghost" href="#explore">Return to the ecosystem</a></div></div>
    </section>
  </main>
</body>
</html>
'''
open('ecosystem-3d.html','w').write(html)
