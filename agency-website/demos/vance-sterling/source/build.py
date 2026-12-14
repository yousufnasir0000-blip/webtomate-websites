import os, re, html, json, random, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "..", "site"); e = html.escape
FIRM = "Vance & Sterling"; PHONE = "(213) 555-0148"; TEL = "tel:+12135550148"; EMAIL = "cases@vancesterling.com"
ADDR = "633 W 5th St, Floor 48, Los Angeles, CA 90071"
WA = "https://wa.me/12135550148?text=I%20was%20injured%20and%20need%20help"
ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'
WAICON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>'

def img(n, alt="", sizes="(max-width:900px) 100vw, 50vw", eager=False, cls=""):
    big = f", assets/img/{n}-2600.webp 2600w" if os.path.exists(os.path.join(OUT, "assets", "img", f"{n}-2600.webp")) else ""
    return (f'<img src="assets/img/{n}-1800.webp" srcset="assets/img/{n}-900.webp 900w, assets/img/{n}-1800.webp 1800w{big}" sizes="{sizes}" alt="{e(alt)}"'
            + (f' class="{cls}"' if cls else "") + (' fetchpriority="high"' if eager else ' loading="lazy"') + ' decoding="async">')
def cut(n, alt="", eager=False):
    return f'<img src="assets/img/{n}-cut-1600.webp" srcset="assets/img/{n}-cut-900.webp 900w, assets/img/{n}-cut-1600.webp 1600w" sizes="(max-width:900px) 70vw, 34vw" alt="{e(alt)}"' + ('' if eager else ' loading="lazy"') + ' decoding="async">'

# ---------------- DATA ----------------
PRACTICE = [
 dict(slug="car-accidents", t="Car accidents", im="trails2", n="01", stat="$4.1M", sl="Largest car-crash verdict (sample)",
      s="Rear-end, T-bone, freeway and hit-and-run crashes across Los Angeles County.",
      p=["Most car-crash claims are decided by evidence that disappears in days: dash-cam footage, 911 audio, vehicle data recorders and the memories of witnesses. We send preservation letters within 24 hours.",
         "Insurers value your claim with software built to pay less. We value it with doctors, economists and life-care planners — and we show the jury what the crash really cost."],
      b=["Uninsured & underinsured motorist claims", "Hit-and-run and DUI driver crashes", "Freeway multi-car pile-ups", "Pedestrian and cyclist injuries"]),
 dict(slug="truck-accidents", t="Truck accidents", im="truck", n="02", stat="$11.8M", sl="Commercial truck verdict (sample)",
      s="18-wheelers, delivery vans and company fleets — where corporate policies cause crashes.",
      p=["A truck crash is never only about the driver. Carriers, brokers, maintenance shops and shippers can all share responsibility, and each carries its own insurance.",
         "We pull electronic logging data, hours-of-service records and maintenance files before they are overwritten — often within the first week."],
      b=["Driver fatigue & hours-of-service violations", "Overloaded or badly secured cargo", "Brake and tire failures", "Negligent hiring by carriers"]),
 dict(slug="motorcycle-accidents", t="Motorcycle accidents", im="moto", n="03", stat="$3.2M", sl="Rider settlement (sample)",
      s="Riders face bias from insurers. We take it apart with reconstruction and facts.",
      p=["Insurance adjusters often assume the rider was speeding. Our reconstruction experts use scene data, phone records and video to show what really happened.",
         "Lane-splitting is legal in California when done safely — and we make sure it is never used as an excuse to deny your claim."],
      b=["Left-turn and lane-change crashes", "Lane-splitting disputes", "Road-defect and debris claims", "Helmet and gear evidence"]),
 dict(slug="rideshare-accidents", t="Uber & Lyft accidents", im="lanight", n="04", stat="$1.9M", sl="Rideshare passenger recovery (sample)",
      s="Passenger, driver or pedestrian — rideshare insurance has layers. We find every one.",
      p=["Rideshare companies carry large commercial policies, but which policy applies depends on whether the app was on, a ride was accepted or a passenger was on board.",
         "We lock down trip data from the app before it is lost and deal with the company's claims team so you don't have to."],
      b=["Injured passengers", "Drivers hurt on the job", "Pedestrians and other motorists", "Assault and safety failures"]),
 dict(slug="slip-and-fall", t="Slip & fall", im="hosp", n="05", stat="$2.4M", sl="Premises verdict (sample)",
      s="Wet floors, broken stairs and poor lighting in stores, offices and apartment buildings.",
      p=["Property owners must keep their premises reasonably safe. The key question is often what they knew — and when.",
         "We request inspection logs, cleaning schedules and security footage, and we photograph the hazard before it is quietly repaired."],
      b=["Stores, malls and restaurants", "Apartment and HOA hazards", "Parking structures", "Government property claims (6-month deadline)"]),
 dict(slug="dog-bites", t="Dog bites", im="la", n="06", stat="$850K", sl="Dog-bite settlement (sample)",
      s="California holds owners strictly liable for most bites. We handle the rest.",
      p=["Under California's dog-bite law, an owner is usually responsible for a bite in a public place or lawfully on private property — even if the dog never bit anyone before.",
         "Bite injuries can need plastic surgery and counselling, especially for children. We make sure future care is part of the claim."],
      b=["Strict-liability claims", "Landlord and HOA liability", "Scarring and plastic surgery", "Injuries to children"]),
 dict(slug="wrongful-death", t="Wrongful death", im="trails", n="07", stat="$14.5M", sl="Wrongful-death verdict (sample)",
      s="When negligence takes someone you love, we carry the case so your family can grieve.",
      p=["No amount of money replaces a person. A wrongful-death case can, however, secure your family's future and hold the responsible party publicly accountable.",
         "We work quietly and with care, handle every contact with insurers, and keep you informed without asking you to relive the worst day of your life."],
      b=["Spouses, children and dependents", "Loss of financial support", "Loss of love and companionship", "Funeral and burial costs"]),
 dict(slug="brain-injury", t="Brain & catastrophic injury", im="hosp", n="08", stat="$22M", sl="Catastrophic injury verdict (sample)",
      s="Traumatic brain, spinal cord and life-changing injuries need a lifetime plan.",
      p=["Catastrophic injuries change every part of a life: work, family, independence. The claim must pay for care that may last fifty years.",
         "We build that number with neurologists, life-care planners and economists, and we prepare every catastrophic case as if it will go to trial."],
      b=["Traumatic brain injury (TBI)", "Spinal cord and paralysis", "Amputation and severe burns", "Lifetime care planning"]),
]
VERDICTS = [
 (22000000, "brain-injury", "Los Angeles", 2025, "Construction worker struck by a fleet truck — traumatic brain injury."),
 (14500000, "wrongful-death", "Orange", 2024, "Father of three killed by a distracted delivery driver."),
 (11800000, "truck-accidents", "San Bernardino", 2025, "18-wheeler crossed the median on I-10 after a 19-hour shift."),
 (6200000, "truck-accidents", "Los Angeles", 2023, "Unsecured load fell onto a commuter's car on the 405."),
 (4100000, "car-accidents", "Los Angeles", 2025, "Insurer offered $15,000. Jury awarded $4.1 million."),
 (3200000, "motorcycle-accidents", "Ventura", 2024, "Left-turning SUV hit a rider; insurer claimed he was speeding."),
 (2700000, "car-accidents", "Riverside", 2023, "Hit-and-run on the 60 — recovered through layered UIM coverage."),
 (2400000, "slip-and-fall", "Los Angeles", 2024, "Grocery store ignored a leaking freezer for three days."),
 (1900000, "rideshare-accidents", "Los Angeles", 2025, "Rideshare passenger injured when the driver ran a red light."),
 (1350000, "car-accidents", "Orange", 2025, "Teacher's spinal injury after a rear-end crash on PCH."),
 (980000, "slip-and-fall", "Los Angeles", 2023, "Broken stair rail in an apartment complex."),
 (850000, "dog-bites", "Los Angeles", 2024, "Child bitten at a neighbourhood park; reconstructive surgery."),
 (725000, "motorcycle-accidents", "Los Angeles", 2023, "Road debris from a contractor's truck."),
 (610000, "rideshare-accidents", "Orange", 2024, "Driver rear-ended while waiting for a passenger."),
 (4800000, "wrongful-death", "Los Angeles", 2023, "Pedestrian killed in a poorly lit crosswalk."),
 (9300000, "brain-injury", "Los Angeles", 2024, "Cyclist hit by a delivery van — permanent cognitive injury."),
]
STEPS = [("01", "Free review", "Tell us what happened. An attorney — not a call-centre — reviews your case the same day."),
         ("02", "Evidence lock-down", "Within 24 hours we send preservation letters and secure video, data and witness statements."),
         ("03", "Medical care", "We help you get treated now, even without insurance, and the bills wait until the case resolves."),
         ("04", "The demand", "We build the true value of your claim with doctors and economists — then we demand it."),
         ("05", "Trial-ready", "Insurers know which firms go to court. We prepare every case for a jury. That is why they settle.")]
REVIEWS = [("They answered on a Sunday night and had an investigator at the crash site by Monday morning.", "M. Alvarez", "Car accident · Long Beach"),
           ("The insurer offered $9,000. Vance & Sterling recovered $640,000. I could finally breathe.", "J. Thompson", "Truck accident · Pomona"),
           ("They treated my family like people, not a file number. Every call returned within the hour.", "R. Mitchell", "Wrongful death · Pasadena"),
           ("I never paid a cent until we won. The portal showed me every step of my case.", "A. Kowalski", "Motorcycle · Santa Monica"),
           ("Eleanor walked me through everything in plain English. I always knew what came next.", "S. Bennett", "Slip & fall · Irvine")]
TEAM = [("vance", "Eleanor Vance", "Founding partner · Trial lawyer", "Former insurance-defence attorney who switched sides. Over 90 jury trials and more than $600M recovered for injured people.", True),
        ("sterling", "Richard Sterling", "Founding partner · Catastrophic injury", "Thirty years in Los Angeles courtrooms. Leads the firm's brain, spinal and wrongful-death trial team.", True),
        ("hale", "James Hale", "Senior counsel · Trucking litigation", "Built the firm's commercial-vehicle practice. Known for taking carriers to verdict instead of settling cheap.", False)]
OFFICES = [("dtla", "Downtown LA", "633 W 5th St, Floor 48", "Los Angeles, CA 90071", 52, 44),
           ("sm", "Santa Monica", "100 Wilshire Blvd, Suite 900", "Santa Monica, CA 90401", 22, 46),
           ("lb", "Long Beach", "1 World Trade Ctr, Suite 1100", "Long Beach, CA 90831", 50, 78),
           ("pas", "Pasadena", "155 N Lake Ave, Suite 700", "Pasadena, CA 91101", 64, 30),
           ("irv", "Irvine", "2 Park Plaza, Suite 400", "Irvine, CA 92614", 84, 88)]
POSTS = [("first-72-hours", "After a crash", "The first 72 hours after a California car crash", "trails2",
          ["The decisions you make in the three days after a crash shape the value of your claim more than anything that happens later. Here is what to do — and what to avoid.",
           ("Get checked, even if you feel fine", "Adrenaline hides pain. Whiplash, concussions and internal injuries often appear 24 to 72 hours later. A record of early treatment is also strong evidence that the crash caused your injuries."),
           ("Photograph everything", "Vehicles, the road, skid marks, traffic signals, your injuries and the other driver's licence plate and insurance card. Ask witnesses for their phone numbers."),
           ("Don't give a recorded statement", "The other driver's insurer will call quickly and sound friendly. Their job is to lower what they pay. You are not required to give them a recorded statement."),
           ("Know your deadline", "In California you generally have two years to file a personal-injury lawsuit — and only six months to file a claim if a government vehicle or road was involved.")]),
         ("first-offer", "Insurance", "Why the first insurance offer is almost always too low", "la",
          ["A quick offer feels like relief. It is usually a calculation: pay a little now before you learn what your injuries will really cost.",
           ("The offer comes before the diagnosis", "Early offers arrive before MRIs, specialist reports and future-care estimates. Once you sign a release, you cannot reopen the claim."),
           ("Software sets the number", "Many insurers use claims-valuation software that leans on averages. Your life is not an average."),
           ("Non-economic damages are ignored", "Pain, lost sleep, missed family events and anxiety on the freeway are real losses under California law. Early offers rarely count them."),
           ("What changes the number", "Evidence, medical experts — and an insurer's belief that your lawyer will go to trial. That last one matters most.")])]
FAQS = [("How much does it cost to hire you?", "Nothing upfront. We work on a contingency fee: we are paid a percentage only if we recover money for you. If we don't win, you owe us no fee."),
        ("How long do I have to file a claim?", "In California the general deadline for a personal-injury lawsuit is two years from the injury. Claims against a government agency usually require a written claim within six months. Talk to us early."),
        ("What if I was partly at fault?", "California follows pure comparative fault. You can still recover even if you were partly responsible — your compensation is reduced by your share of fault."),
        ("Will my case go to trial?", "Most cases settle. But we prepare every case as if it will go to trial, because insurers pay more to firms they know will take them to a jury."),
        ("Can you help if I don't have health insurance?", "Yes. We work with doctors and surgery centres that treat on a lien, so care is paid from the settlement instead of your pocket.")]

# ---------------- SHELL ----------------
NAV = [("practice.html", "Practice"), ("results.html", "Verdicts"), ("calculator.html", "Case value"), ("about.html", "Firm"), ("locations.html", "Offices"), ("portal.html", "Client portal")]
def header(cur):
    links = "".join(f'<a href="{h}" data-nav="{h[:-5]}"' + (' aria-current="page"' if h == cur else "") + f'>{t}</a>' for h, t in NAV)
    ml = "".join(f'<a href="{h}"><small>0{i+1}</small>{t}</a>' for i, (h, t) in enumerate(NAV + [("insights.html", "Insights"), ("contact.html", "Contact")]))
    return f'''<header class="hdr"><div class="wrap"><a class="logo" href="index.html"><span class="mk">V<i>&amp;</i>S</span><span><b>Vance <i>&amp;</i> Sterling</b><small>Injury Trial Lawyers · Los Angeles</small></span></a>
<nav class="nav" aria-label="Main">{links}</nav>
<a class="hot" href="{TEL}"><small><i></i>Free 24/7</small><b>{PHONE}</b></a>
<a class="btn gold sm hide-m" href="book.html">Book a consult</a>
<button class="icobtn mode" aria-label="Switch light or dark mode"><svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 15A8 8 0 0 1 9 4a8 8 0 1 0 11 11z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>
<button class="icobtn burger" data-menu aria-label="Open menu"><span></span><span></span></button></div></header>
<div class="menu" role="dialog" aria-label="Menu"><div class="mbg">{img("lanight", "", "100vw")}</div><div class="wrap"><nav>{ml}<a href="es.html"><small>ES</small>Español</a></nav>
<div class="mside"><p class="kick">24/7 · Free review</p><a class="mtel" href="{TEL}">{PHONE}</a><p>{ADDR}</p><a class="btn gold" href="book.html">Book a consult {ARROW}</a></div></div></div>'''

def footer():
    pl = "".join(f'<li><a href="{p["slug"]}.html">{p["t"]}</a></li>' for p in PRACTICE)
    return f'''<footer class="ftr"><div class="wrap">
<div class="fcta"><p class="kick">No fee unless we win</p><h2 class="big">Hurt? Let's make them <em>pay.</em></h2><div class="row"><a class="btn gold" href="book.html">Book a free consult {ARROW}</a><a class="btn line" href="{TEL}">{PHONE}</a></div></div>
<div class="cols"><div><a class="logo" href="index.html"><span class="mk">V<i>&amp;</i>S</span><span><b>Vance <i>&amp;</i> Sterling</b><small>Injury Trial Lawyers · Los Angeles</small></span></a><p class="fl">Personal injury trial lawyers for Los Angeles, Orange and Ventura counties. Five offices. One standard: trial-ready.</p></div>
<div><h4>Practice</h4><ul>{pl}</ul></div>
<div><h4>Firm</h4><ul><li><a href="results.html">Verdicts database</a></li><li><a href="calculator.html">Case value estimator</a></li><li><a href="portal.html">Client portal</a></li><li><a href="book.html">Book a consult</a></li><li><a href="about.html">Attorneys</a></li><li><a href="insights.html">Insights</a></li><li><a href="locations.html">Offices</a></li><li><a href="es.html">Español</a></li></ul></div>
<div><h4>Contact</h4><ul><li><a href="{TEL}">{PHONE}</a></li><li>{EMAIL}</li><li>{ADDR}</li><li>Open 24 hours, 7 days</li></ul></div></div>
<div class="giant" aria-hidden="true"><span>Vance</span><i>&amp;</i><span>Sterling</span></div>
<div class="legal"><span>© 2026 {FIRM} LLP · Attorney advertising. Prior results do not guarantee a similar outcome.</span><span>Demo website by Webtomate — names, verdicts, reviews and offices are sample content.</span></div></div></footer>
<div class="dock"><a href="{TEL}">Call 24/7</a><button type="button" data-chat>Chat now</button><a href="book.html" class="g">Book</a></div>
<a class="wa" href="{WA}" target="_blank" rel="noopener" aria-label="WhatsApp">{WAICON}</a>
<button class="chatbtn" type="button" data-chat><img src="assets/img/vance-cut-900.webp" alt=""><span><b>Talk to us</b><small>Replies instantly</small></span></button>
<div class="chat" role="dialog" aria-label="Chat with Vance &amp; Sterling"><header><img src="assets/img/vance-cut-900.webp" alt=""><div><b>Vance &amp; Sterling intake</b><small><i></i>Online · free & confidential</small></div><button type="button" data-chat aria-label="Close chat">×</button></header><div class="log" aria-live="polite"></div><div class="qr"></div></div>
<button class="a11y-btn" type="button" aria-label="Accessibility options" data-a11y><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="4.5" r="1.8"/><path d="M5 8.5l7 1.5 7-1.5M12 10v5l-3 6M12 15l3 6"/></svg></button>
<div class="a11y" role="dialog" aria-label="Accessibility options"><b>Accessibility</b><button type="button" data-a="big">Larger text</button><button type="button" data-a="hc">High contrast</button><button type="button" data-a="still">Pause motion</button><button type="button" data-a="ul">Underline links</button><button type="button" data-a="reset" class="rs">Reset</button></div>
<div class="curtain" aria-hidden="true"><div class="cin"><span class="mk">V<i>&amp;</i>S</span></div></div>'''

LOADER = '<div class="loader" aria-hidden="true"><div class="lin"><div class="lmk">V<i>&amp;</i>S</div><div class="lnm">' + "".join(f"<span>{'&nbsp;' if c == ' ' else e(c)}</span>" for c in "VANCE & STERLING") + '</div><div class="lbar"><i></i></div><div class="lct">$<b>0</b> recovered</div></div></div>'
PAGES = {}
def page(fname, title, desc, body, cur=None, lang="en"):
    PAGES[fname] = (title, body, (cur or fname)[:-5])
    return f'''<!DOCTYPE html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}"><meta name="theme-color" content="#0a0a0c">
<script>try{{var m=localStorage.getItem("vs-mode");if(m)document.documentElement.setAttribute("data-mode",m);var a=JSON.parse(localStorage.getItem("vs-a11y")||"{{}}");for(var k in a)if(a[k])document.documentElement.classList.add("a-"+k)}}catch(e){{}}</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..800;1,6..96,400..700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"LegalService","name":"{FIRM}","address":"{ADDR}","telephone":"{PHONE}","openingHours":"Mo-Su 00:00-23:59","areaServed":"Los Angeles County"}}</script>
</head><body>
{LOADER if fname == "index.html" else ""}<div class="prog" aria-hidden="true"></div><div class="cur" aria-hidden="true"></div><div class="cur-ring" aria-hidden="true"><b>View</b></div><div class="grain" aria-hidden="true"></div>
{header(cur or fname)}
<main>{body}</main>
{footer()}
<script src="assets/vendor/gsap.min.js" defer></script><script src="assets/vendor/ScrollTrigger.min.js" defer></script><script src="assets/vendor/lenis.min.js" defer></script><script src="assets/app.js" defer></script>
</body></html>'''

def write(n, s):
    with open(os.path.join(OUT, n), "w", encoding="utf-8") as f: f.write(s)
def faq(items): return '<div class="faq">' + "".join(f'<details><summary>{e(q)}<i aria-hidden="true"></i></summary><div class="ans"><p>{e(a)}</p></div></details>' for q, a in items) + "</div>"
def lines(*ls): return "".join(f'<span class="ln"><span>{l}</span></span>' for l in ls)
def money(v): return f"${v/1e6:.1f}M".replace(".0M", "M") if v >= 1e6 else f"${v//1000}K"
def head(kick, h, p="", link=None):
    l = f'<a class="more" href="{link[0]}">{link[1]} {ARROW}</a>' if link else ""
    return f'<div class="head"><div><p class="kick">{kick}</p><h2>{h}</h2></div><div>{f"<p class=lede>{p}</p>" if p else ""}{l}</div></div>'
def phero(crumb, ls, lede, im, extra=""):
    return f'''<section class="ph-hero"><div class="bg">{img(im, "", "100vw", True)}</div><div class="shade"></div><div class="wrap"><p class="crumbs"><a href="index.html">Home</a> <span>/</span> {crumb}</p><h1>{lines(*ls)}</h1><p class="lede">{lede}</p>{extra}</div><div class="pscroll" aria-hidden="true"><i></i></div></section>'''
def vm(words):
    one = "".join(f"<span>{w}</span><i>✦</i>" for w in words); return f'<section class="vm" aria-hidden="true"><div class="row">{one}{one}</div></section>'
def consult(h="Tell us what <em>happened.</em>"):
    opts = "".join(f"<option>{p['t']}</option>" for p in PRACTICE) + "<option>Other / not sure</option>"
    return f'''<section class="band consult-band" id="consult"><div class="wrap consult"><div><p class="kick">Free · confidential · 24/7</p><h2 class="big">{h}</h2><p class="lede">A trial lawyer reviews every message the same day. No fee unless we win.</p>
<div class="cline"><a href="{TEL}">{PHONE}</a><a href="{WA}" target="_blank" rel="noopener">WhatsApp</a><a href="book.html">Book a time</a></div></div>
<form class="form" novalidate><label>Full name<input autocomplete="name"></label><label>Phone<input type="tel" autocomplete="tel"></label>
<label class="full">Type of injury case<select>{opts}</select></label><label class="full">What happened?<textarea rows="4"></textarea></label>
<label class="full chk"><input type="checkbox"> The injury happened within the last 30 days</label>
<button class="btn gold" type="submit">Get my free review {ARROW}</button><p class="ok">Received — this is a demo form, so nothing was sent. On the live site a lawyer calls back the same day.</p></form></div></section>'''

def estimator(compact=False):
    types = "".join(f'<option value="{p["slug"]}">{p["t"]}</option>' for p in PRACTICE)
    return f'''<div class="est{" compact" if compact else ""}"><div class="ein">
<label>Type of case<select data-e="type">{types}</select></label>
<label>Medical bills so far <output data-o="bills">$25,000</output><input type="range" data-e="bills" min="0" max="500000" step="2500" value="25000"></label>
<label>Lost wages <output data-o="wages">$8,000</output><input type="range" data-e="wages" min="0" max="300000" step="1000" value="8000"></label>
<label>How serious is the injury? <output data-o="sev">Moderate</output><input type="range" data-e="sev" min="1" max="5" step="1" value="3"></label>
<label>Your share of fault <output data-o="fault">0%</output><input type="range" data-e="fault" min="0" max="90" step="5" value="0"></label>
<label class="chk"><input type="checkbox" data-e="comm"> A company vehicle or commercial driver was involved</label></div>
<div class="eout"><small>Estimated range · starting point</small><div class="erange"><b data-r="lo">$0</b><span>—</span><b data-r="hi">$0</b></div>
<div class="ebars"><div><span>Economic losses</span><i><em data-b="ec"></em></i><b data-v="ec">$0</b></div><div><span>Pain &amp; suffering</span><i><em data-b="ne"></em></i><b data-v="ne">$0</b></div></div>
<p class="enote">This is an educational starting point, not a prediction or legal advice. Real values depend on evidence, insurance limits and venue. California reduces recovery by your share of fault.</p>
<a class="btn gold" href="book.html">Get a real valuation — free {ARROW}</a></div></div>'''

def portal_ui():
    stages = ["Intake", "Investigation", "Treatment", "Demand", "Negotiation", "Resolution"]
    st = "".join(f'<li class="{"done" if i < 3 else "now" if i == 3 else ""}"><i></i><span>{s}</span></li>' for i, s in enumerate(stages))
    docs = [("Police report #LA-24-88172", "Received", "ok"), ("ER records — Cedars", "Received", "ok"), ("MRI — lumbar spine", "Received", "ok"), ("Wage-loss letter from employer", "Needed from you", "need"), ("Demand package", "In review", "wip")]
    dl = "".join(f'<li><span class="dic"></span><span>{e(n)}</span><em class="{c}">{s}</em></li>' for n, s, c in docs)
    return f'''<div class="portal" data-portal><div class="pgate"><span class="mk">V<i>&amp;</i>S</span><h3>Client portal</h3><p>Every client sees their case in real time — stage, documents, dates and a direct line to their legal team.</p><button class="btn gold" type="button" data-enter>Enter the demo portal {ARROW}</button><small>Demo with a sample client. No sign-in needed.</small></div>
<div class="papp"><aside><span class="mk">V<i>&amp;</i>S</span><button class="on" data-pt="case">Case</button><button data-pt="docs">Documents</button><button data-pt="msg">Messages</button><button data-pt="dates">Dates</button></aside>
<div class="pmain"><div class="ptop"><div><small>Welcome back</small><b>Daniel R. · Car accident</b></div><span class="pill">Case #VS-2026-0412</span></div>
<div class="ptab on" data-p="case"><div class="pgrid"><div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="rv" cx="60" cy="60" r="52" pathLength="100"/></svg><b data-ring>0%</b><small>Case progress</small></div>
<div class="pnow"><small>Current stage</small><h4>Demand sent to insurer</h4><p>We sent your demand package on Nov 18. The insurer has 30 days to respond. Nothing needed from you right now.</p></div></div><ol class="stages">{st}</ol></div>
<div class="ptab" data-p="docs"><ul class="docs">{dl}</ul><button class="btn line sm" type="button" data-up>Upload a document</button></div>
<div class="ptab" data-p="msg"><div class="thread"><div class="m t"><b>Eleanor Vance</b>Your MRI confirms a herniated disc. We've added it to the demand.</div><div class="m t"><b>Case manager · Ana</b>Reminder: physical therapy Thursday 10am. Keep your receipts in the portal.</div></div><form class="send"><input placeholder="Write to your legal team…" aria-label="Message"><button type="submit">Send</button></form></div>
<div class="ptab" data-p="dates"><ul class="dates"><li><b>Dec 04</b><span>Physical therapy · session 9</span></li><li><b>Dec 18</b><span>Insurer response deadline</span></li><li><b>Jan 09</b><span>Strategy call with Eleanor Vance</span></li></ul></div></div></div></div>'''

# ---------------- HOME ----------------
def crack_svg():
    random.seed(7); cx, cy = 800, 450; out = []
    for k in range(16):
        a = k / 16 * 6.283 + random.uniform(-.15, .15); x, y = cx, cy; pts = [f"M{cx} {cy}"]
        for s in range(7):
            import math
            r = random.uniform(60, 150); a += random.uniform(-.25, .25); x += math.cos(a) * r; y += math.sin(a) * r; pts.append(f"L{x:.0f} {y:.0f}")
        out.append(f'<path d="{" ".join(pts)}" pathLength="1"/>')
    for rr in (70, 150, 260):
        import math
        p = []; n = 18
        for i in range(n + 1):
            a = i / n * 6.283; r = rr * random.uniform(.8, 1.2); p.append(("M" if i == 0 else "L") + f"{cx + math.cos(a) * r:.0f} {cy + math.sin(a) * r * .8:.0f}")
        out.append(f'<path class="ringc" d="{" ".join(p)}" pathLength="1"/>')
    return '<svg class="crack" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + "".join(out) + "</svg>"
def shards():
    random.seed(3); cols, rows = 5, 4
    P = [[(min(100, max(0, c / cols * 100 + (random.uniform(-6, 6) if 0 < c < cols else 0))), min(100, max(0, r / rows * 100 + (random.uniform(-7, 7) if 0 < r < rows else 0)))) for c in range(cols + 1)] for r in range(rows + 1)]
    out = []
    for r in range(rows):
        for c in range(cols):
            a, b, cc, d = P[r][c], P[r][c + 1], P[r + 1][c + 1], P[r + 1][c]
            for tri in ((a, b, cc), (a, cc, d)) if (r + c) % 2 else ((a, b, d), (b, cc, d)):
                poly = ",".join(f"{x:.1f}% {y:.1f}%" for x, y in tri); mx = sum(x for x, _ in tri) / 3; my = sum(y for _, y in tri) / 3
                out.append(f'<i style="clip-path:polygon({poly})" data-x="{mx:.0f}" data-y="{my:.0f}"></i>')
    return '<div class="shards" aria-hidden="true">' + "".join(out) + "</div>"

def home():
    bills = [("Ambulance & ER", 6800), ("Spinal surgery", 84500), ("Physical therapy", 18900), ("Lost wages · 7 months", 37400)]
    bl = "".join(f'<div class="bill"><span>{n}</span><b>${v:,}</b></div>' for n, v in bills)
    hz = "".join(f'''<a class="hc" href="{p["slug"]}.html"><div class="ph">{img(p["im"], p["t"], "(max-width:900px) 85vw, 38vw")}</div><div class="ht"><span class="n">{p["n"]}</span><h3>{p["t"]}</h3><p>{p["s"]}</p><span class="st"><b>{p["stat"]}</b>{p["sl"]}</span></div></a>''' for p in PRACTICE)
    steps = "".join(f'<div class="step"><span class="sn">{n}</span><h3>{t}</h3><p>{d}</p></div>' for n, t, d in STEPS)
    top = sorted(VERDICTS, reverse=True)[:6]
    vg = "".join(f'<article class="vc"><small>{next(p["t"] for p in PRACTICE if p["slug"] == k)} · {c} County · {y}</small><b data-money="{v}">{money(v)}</b><p>{e(s)}</p></article>' for v, k, c, y, s in top)
    rv = "".join(f'<figure class="rv"><div class="stars">★★★★★</div><blockquote>“{e(q)}”</blockquote><figcaption><b>{n}</b>{w}</figcaption></figure>' for q, n, w in REVIEWS)
    team = "".join(f'<div class="pt"><div class="ptf"><div class="halo"></div>{cut(k, n) if c else img(k, n, "(max-width:900px) 90vw, 30vw")}</div><div><small>{r}</small><h3>{n}</h3><p>{b}</p></div></div>' for k, n, r, b, c in TEAM[:2])
    body = f'''<section class="hero" data-hero>
<div class="hbg">{img("trails", "Long-exposure light trails on a Los Angeles freeway at night", "100vw", True)}</div>
{shards()}<canvas class="warp" aria-hidden="true"></canvas><div class="hvig"></div>
<div class="hfig"><div class="halo"></div>{cut("vance", "Eleanor Vance, founding partner", True)}</div>
<div class="wrap in"><p class="kick"><i></i>Los Angeles · Personal injury trial lawyers</p><h1><span class="ln"><span>Your injury.</span></span><span class="ln"><span><em>Their</em> bill.</span></span></h1>
<p class="lede">When a careless driver, company or property owner hurts you, we make them pay every dollar — and we prepare every case for a jury. No fee unless we win.</p>
<div class="row"><a class="btn gold" href="book.html">Free case review {ARROW}</a><a class="btn glass" href="calculator.html">What's my case worth?</a></div></div>
<div class="odo"><small>Recovered for our clients</small><b data-odo>$2,481,906,420</b><span>Live total · sample</span></div>
<div class="hcue" aria-hidden="true"><span>Scroll · one case, start to finish</span><i></i></div>
<div class="flash" aria-hidden="true"></div>{crack_svg()}
<div class="hosp">{img("hosp", "", "100vw")}</div>
<div class="chap" aria-hidden="true"><span data-ch>01</span><b data-cht>The crash</b></div>
<div class="bills" aria-hidden="true"><p class="bt">What the crash cost Daniel <small>(sample case)</small></p>{bl}<div class="btot"><span>Total</span><b data-btot>$0</b></div></div>
<div class="offer" aria-hidden="true"><small>Insurance company · final offer</small><b>$7,500</b><p>“This is our best and final offer.”</p><span class="stamp">Rejected</span></div>
<div class="win" aria-hidden="true"><div class="sky">{img("la", "", "100vw")}</div><div class="duo">{cut("sterling")}{cut("vance")}</div>
<div class="wtxt"><small>Jury verdict · LA Superior Court · sample</small><b data-win>$7,500</b><p>We made them <em>pay.</em></p></div><div class="sparks"></div></div>
<div class="hstats"><div><b data-count="2.4" data-dec="1" data-pre="$" data-suf="B">0</b><span>Recovered for clients</span></div><div><b data-count="96" data-suf="%">0</b><span>Success rate</span></div><div><b data-count="410" data-suf="+">0</b><span>Million-dollar results</span></div><div><b>$0</b><span>Fee unless we win</span></div></div>
</section>
<section class="trust"><div class="wrap"><span>Trusted by 11,000+ injured Californians</span><ul><li><b>4.9★</b>Client reviews</li><li><b>24/7</b>Free consults</li><li><b>5</b>Offices in LA & OC</li><li><b>3</b>Languages spoken</li><li><b>100%</b>Trial-ready</li></ul></div></section>
<section class="band intro"><div class="wrap"><p class="manifesto" data-words>Insurance companies have teams of lawyers whose only job is to pay you less. <em>We are the team that makes sure they don't.</em> Every case we take is built for a courtroom — that is why so few of them need one.</p></div></section>
<section class="hz" data-hz><div class="hzh wrap">{head("Practice areas", "Every kind of <em>injury.</em>", "Eight trial teams, one standard. Drag or scroll through the cases we take.", ("practice.html", "All practice areas"))}</div><div class="tview"><div class="track">{hz}<a class="hc end" href="practice.html"><span>See every practice area</span>{ARROW}</a></div></div><div class="hzbar"><i></i></div></section>
{vm(["No fee unless we win", "Trial-ready", "Se habla español", "Available 24/7", "$2.4B recovered", "Five offices"])}
<section class="band"><div class="wrap">{head("Case value estimator", "What could your case be <em>worth?</em>", "Move the sliders. It's a starting point built on how injury claims are valued — not a promise. A lawyer gives you the real number for free.", ("calculator.html", "Full estimator"))}{estimator(True)}</div></section>
<section class="path" data-path><div class="wrap">{head("How we win", "From the crash to the <em>cheque.</em>")}<div class="pwrap"><svg class="pline" viewBox="0 0 10 1000" preserveAspectRatio="none" aria-hidden="true"><path d="M5 0 V1000" pathLength="1"/></svg>{steps}</div></div></section>
<section class="wide-img" data-wide><div class="wimg">{img("lanight", "Los Angeles at night", "100vw")}</div><div class="wq"><p>“Insurers keep a list of the firms that actually go to trial. <em>We make sure we're on it.</em>”</p><span>Eleanor Vance · Founding partner</span></div></section>
<section class="band"><div class="wrap">{head("Verdicts & settlements", "Numbers that <em>speak.</em>", "A selection of recent results. Every case is different — sample figures for this demo.", ("results.html", "Search the verdicts database"))}<div class="vgrid">{vg}</div></div></section>
<section class="band partners"><div class="wrap">{head("The partners", "Two trial lawyers. <em>One standard.</em>", "", ("about.html", "Meet the whole team"))}<div class="pts">{team}</div></div></section>
<section class="band portal-band"><div class="wrap split"><div><p class="kick">Client portal</p><h2 class="big">Your case, <em>live.</em></h2><p class="lede">No more chasing your lawyer for updates. Every client gets a private portal with case stage, documents, dates and messages — 24 hours a day.</p><ul class="ticks"><li>See exactly where your case stands</li><li>Upload bills and photos from your phone</li><li>Message your legal team directly</li></ul><a class="btn line" href="portal.html">Try the demo portal {ARROW}</a></div><div class="pprev">{portal_ui()}</div></div></section>
<section class="rvs"><div class="wrap">{head("Client stories", "In their <em>words.</em>")}</div><div class="rvtrack"><div class="rvrow">{rv}{rv}</div></div></section>
<section class="band"><div class="wrap split2"><div>{head("Questions", "Straight <em>answers.</em>")}</div>{faq(FAQS)}</div></section>
{consult()}'''
    write("index.html", page("index.html", f"{FIRM} — Los Angeles Personal Injury Lawyers", "Los Angeles personal injury trial lawyers. Car, truck, motorcycle and wrongful-death cases. No fee unless we win. Free 24/7 review.", body))

# ---------------- PAGES ----------------
def practice_index():
    cards = "".join(f'''<a class="pcard" href="{p["slug"]}.html"><div class="ph">{img(p["im"], p["t"], "(max-width:900px) 100vw, 50vw")}</div><div class="pc"><span class="n">{p["n"]}</span><h3>{p["t"]}</h3><p>{p["s"]}</p><span class="st"><b>{p["stat"]}</b> {p["sl"]}</span><span class="go">{ARROW}</span></div></a>''' for p in PRACTICE)
    body = phero("Practice areas", ["Eight trial teams.", "<em>One standard.</em>"], "If you were hurt because someone else was careless, we can help. Choose your case type to see how we build it.", "trails2") + f'''<section class="band"><div class="wrap"><div class="pgrid2">{cards}</div></div></section>{consult()}'''
    write("practice.html", page("practice.html", f"Practice areas — {FIRM}", "Car, truck, motorcycle, rideshare, slip and fall, dog bite, wrongful death and brain injury lawyers in Los Angeles.", body))

def practice_page(p):
    rel = [q for q in PRACTICE if q["slug"] != p["slug"]][:3]
    rl = "".join(f'<a class="rel" href="{q["slug"]}.html"><span>{q["n"]}</span><b>{q["t"]}</b>{ARROW}</a>' for q in rel)
    vs = [v for v in VERDICTS if v[1] == p["slug"]][:2]
    vl = "".join(f'<article class="vc"><small>{c} County · {y}</small><b data-money="{v}">{money(v)}</b><p>{e(s)}</p></article>' for v, k, c, y, s in vs)
    body = phero(f'<a href="practice.html">Practice</a> <span>/</span> {p["t"]}', [p["t"] + "."], p["s"], p["im"], f'<div class="row"><a class="btn gold" href="book.html">Free case review {ARROW}</a><a class="btn glass" href="calculator.html">Estimate my case</a></div>') + f'''
<section class="band"><div class="wrap art"><aside class="side"><div class="bigstat"><b>{p["stat"]}</b><span>{p["sl"]}</span></div><div class="sbox"><p class="kick">Talk to a lawyer</p><a class="mtel" href="{TEL}">{PHONE}</a><p>Free · 24/7 · No fee unless we win</p><a class="btn gold sm" href="book.html">Book a time</a></div></aside>
<div class="prose"><p class="lead">{p["p"][0]}</p><p>{p["p"][1]}</p><h2>What we <em>handle.</em></h2><ul class="ticks">{"".join(f"<li>{x}</li>" for x in p["b"])}</ul>
<h2>Your <em>deadline.</em></h2><p>California generally gives you two years from the date of injury to file a personal-injury lawsuit, and only six months to file a claim against a government agency. Evidence fades much faster — call early.</p>
{f'<h2>Recent <em>results.</em></h2><div class="vgrid two">{vl}</div>' if vl else ""}</div></div></section>
<section class="band"><div class="wrap">{head("Estimate", "What is your case <em>worth?</em>")}{estimator(True).replace(f'value="{p["slug"]}"', f'value="{p["slug"]}" selected')}</div></section>
<section class="band"><div class="wrap">{head("Related", "Other <em>practice areas.</em>")}<div class="rels">{rl}</div></div></section>{consult()}'''
    write(p["slug"] + ".html", page(p["slug"] + ".html", f"Los Angeles {p['t']} Lawyer — {FIRM}", p["s"], body, "practice.html"))

def results():
    fl = '<button class="on" data-k="all">All</button>' + "".join(f'<button data-k="{p["slug"]}">{p["t"]}</button>' for p in PRACTICE)
    data = [dict(v=v, k=k, t=next(p["t"] for p in PRACTICE if p["slug"] == k), c=c, y=y, s=s) for v, k, c, y, s in VERDICTS]
    body = phero("Verdicts", ["$2.4 billion.", "<em>And counting.</em>"], "Search and filter our results by case type, county and year. Every number here was fought for — sample figures in this demo.", "la") + f'''
<section class="band"><div class="wrap"><div class="vdb" data-vdb='{e(json.dumps(data))}'><div class="vtools"><label class="srch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" placeholder="Search verdicts — e.g. freeway, child, 405" aria-label="Search verdicts"></label>
<select aria-label="Sort"><option value="hi">Largest first</option><option value="lo">Smallest first</option><option value="new">Newest first</option></select></div><div class="filters">{fl}</div>
<div class="vsum"><span><b data-n>0</b> results</span><span>Total <b data-t>$0</b></span></div><div class="vlist"></div></div>
<p class="note">Prior results do not guarantee a similar outcome. Figures are sample content for this demo.</p></div></section>{consult()}'''
    write("results.html", page("results.html", f"Verdicts & settlements — {FIRM}", "Searchable database of personal-injury verdicts and settlements.", body))

def calculator():
    body = phero("Case value", ["What is your case", "<em>really</em> worth?"], "Insurers use software to value your claim. Here is a clearer starting point — then a real lawyer gives you the real number, free.", "trails") + f'''
<section class="band"><div class="wrap">{estimator()}</div></section>
<section class="band"><div class="wrap split2"><div>{head("How claims are valued", "Behind the <em>number.</em>")}</div><div class="prose"><p><b>Economic damages</b> are the losses you can show with a receipt: medical bills, future treatment, lost income and lost earning capacity.</p><p><b>Non-economic damages</b> cover pain, emotional distress and loss of enjoyment of life. They are often several times larger than the bills — and they are the part insurers fight hardest.</p><p><b>Fault</b> matters. California uses pure comparative fault, so your recovery is reduced by your share of responsibility — but never wiped out unless you were 100% at fault.</p><p><b>Insurance limits</b> and <b>who was involved</b> change everything. A company truck carries far more coverage than a private car.</p></div></div></section>{consult()}'''
    write("calculator.html", page("calculator.html", f"Personal injury case value estimator — {FIRM}", "Estimate a starting range for your personal-injury claim.", body))

def portal():
    body = phero("Client portal", ["Your case,", "<em>in real time.</em>"], "Every Vance & Sterling client gets a private portal. Try the demo with a sample case below.", "lanight") + f'''<section class="band"><div class="wrap">{portal_ui()}</div></section>
<section class="band"><div class="wrap"><div class="feats"><div><b>01</b><h3>Live case stage</h3><p>See where your case is and what happens next — no phone tag.</p></div><div><b>02</b><h3>Secure documents</h3><p>Upload bills, photos and letters straight from your phone.</p></div><div><b>03</b><h3>Direct messages</h3><p>Write to your lawyer and case manager. Replies within one business day.</p></div><div><b>04</b><h3>Every date</h3><p>Treatment, deadlines and calls in one calendar.</p></div></div></div></section>'''
    write("portal.html", page("portal.html", f"Client portal — {FIRM}", "A private, live view of your injury case.", body))

def book():
    body = phero("Book a consult", ["Pick a time.", "<em>We'll be there.</em>"], "Free 30-minute consultation with a trial lawyer — in one of our offices, by video, or by phone.", "la") + f'''
<section class="band"><div class="wrap"><div class="booker" data-book><div class="bsteps"><span class="on">1 · Type</span><span>2 · Day & time</span><span>3 · Details</span></div>
<div class="bpane on" data-s="1"><h3>How would you like to meet?</h3><div class="btype"><button type="button" data-t="Video call"><b>Video call</b><small>From anywhere</small></button><button type="button" data-t="Phone call"><b>Phone call</b><small>We call you</small></button><button type="button" data-t="In person"><b>In person</b><small>Any of 5 offices</small></button><button type="button" data-t="Home or hospital visit"><b>Home or hospital</b><small>We come to you</small></button></div></div>
<div class="bpane" data-s="2"><h3>Choose a day</h3><div class="days"></div><h3>Choose a time <small data-tz>Pacific time</small></h3><div class="times"></div><button class="btn gold" type="button" data-next disabled>Continue {ARROW}</button></div>
<div class="bpane" data-s="3"><h3>Your details</h3><form class="form bform" novalidate><label>Full name<input autocomplete="name"></label><label>Phone<input type="tel" autocomplete="tel"></label><label class="full">Short description<textarea rows="3"></textarea></label><button class="btn gold" type="submit">Confirm booking {ARROW}</button></form></div>
<div class="bpane" data-s="4"><div class="bdone"><span class="tick">✓</span><h3>You're booked.</h3><p data-summary></p><small>Demo only — no appointment was created.</small><button class="btn line sm" type="button" data-again>Book another</button></div></div></div></div></section>'''
    write("book.html", page("book.html", f"Book a free consultation — {FIRM}", "Book a free consultation with a Los Angeles injury lawyer.", body))

def about():
    tm = "".join(f'<article class="tm"><div class="ph{" cutbg" if c else ""}">{cut(k, n) if c else img(k, n, "(max-width:900px) 100vw, 33vw")}</div><small>{r}</small><h3>{n}</h3><p>{b}</p></article>' for k, n, r, b, c in TEAM)
    body = phero("The firm", ["We used to defend", "<em>insurance companies.</em>"], "Then we switched sides. Now we use everything we learned to make them pay injured people what they owe.", "lanight") + f'''
<section class="band intro"><div class="wrap"><p class="manifesto" data-words>Vance & Sterling was founded in 2009 by two lawyers who spent years on the other side of the table. <em>We know the playbook because we used to write it.</em></p></div></section>
<section class="band"><div class="wrap">{head("Attorneys", "The people in <em>your corner.</em>")}<div class="tms">{tm}</div></div></section>
<section class="band"><div class="wrap"><div class="feats"><div><b>2009</b><h3>Founded</h3><p>Downtown Los Angeles, two partners and one rule: every case trial-ready.</p></div><div><b>40+</b><h3>Team</h3><p>Lawyers, investigators, nurses and case managers under one roof.</p></div><div><b>5</b><h3>Offices</h3><p>Downtown, Santa Monica, Long Beach, Pasadena and Irvine.</p></div><div><b>3</b><h3>Languages</h3><p>English, Spanish and Armenian spoken in every office.</p></div></div></div></section>
{vm(["Trial-ready", "Former defence lawyers", "No fee unless we win", "Se habla español"])}{consult()}'''
    write("about.html", page("about.html", f"About the firm — {FIRM}", "Los Angeles injury trial lawyers who used to defend insurance companies.", body))

def locations():
    pins = "".join(f'<button class="pin{" on" if i == 0 else ""}" style="left:{x}%;top:{y}%" data-o="{k}" type="button"><i></i><span>{n}</span></button>' for i, (k, n, a1, a2, x, y) in enumerate(OFFICES))
    cards = "".join(f'<div class="ocard{" on" if i == 0 else ""}" data-oc="{k}"><small>Office {i+1:02d}</small><h3>{n}</h3><p>{a1}<br>{a2}</p><p>{PHONE} · Open 24/7</p><a class="btn gold sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query={a1.replace(" ", "+")}+{a2.replace(" ", "+")}">Directions {ARROW}</a></div>' for i, (k, n, a1, a2, x, y) in enumerate(OFFICES))
    lst = "".join(f'<li><b>{n}</b><span>{a1}, {a2}</span></li>' for k, n, a1, a2, x, y in OFFICES)
    mapsvg = '<svg class="lamap" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="sea" d="M0 0 H14 C16 18 18 30 20 44 C24 56 34 66 44 74 C52 82 66 90 78 100 H0 Z"/><path class="coast" d="M14 0 C16 18 18 30 20 44 C24 56 34 66 44 74 C52 82 66 90 78 100" pathLength="1"/><g class="roads"><path d="M20 44 C40 44 60 42 100 40"/><path d="M52 0 C52 30 52 60 50 100"/><path d="M30 20 C50 34 70 60 90 100"/><path d="M64 0 C62 20 60 36 52 44"/><path d="M50 78 C64 82 76 86 100 84"/></g></svg>'
    body = phero("Offices", ["Five offices.", "<em>One call.</em>"], "From the Westside to Orange County — and we come to you at home or in hospital if you can't travel.", "la") + f'''
<section class="band"><div class="wrap locs" data-locs><div class="mapbox">{mapsvg}{pins}</div><div class="ocards">{cards}</div></div><ul class="olist wrap">{lst}</ul></section>{consult()}'''
    write("locations.html", page("locations.html", f"Office locations — {FIRM}", "Five offices across Los Angeles and Orange County.", body))

def insights():
    cards = "".join(f'<a class="post" href="{s}.html"><div class="ph">{img(im, t, "(max-width:900px) 100vw, 50vw")}</div><small>{c}</small><h3>{t}</h3><span class="more">Read {ARROW}</span></a>' for s, c, t, im, _ in POSTS)
    cards += f'<a class="post calc" href="calculator.html"><small>Tool</small><h3>Estimate what your injury case could be worth</h3><span class="more">Open the estimator {ARROW}</span></a>'
    body = phero("Insights", ["Know your rights", "<em>before</em> they call."], "Plain-English guides from our trial lawyers.", "trails2") + f'<section class="band"><div class="wrap"><div class="posts">{cards}</div></div></section>{consult()}'
    write("insights.html", page("insights.html", f"Insights — {FIRM}", "Guides for injured Californians.", body))
    for s, c, t, im, parts in POSTS:
        pr = f'<p class="lead">{parts[0]}</p>' + "".join(f"<h2>{h}</h2><p>{x}</p>" for h, x in parts[1:])
        b = phero(f'<a href="insights.html">Insights</a> <span>/</span> {c}', [t], "By Eleanor Vance · 6 min read", im) + f'<section class="band"><div class="wrap art"><aside class="side"><div class="sbox"><p class="kick">Free review</p><a class="mtel" href="{TEL}">{PHONE}</a><a class="btn gold sm" href="book.html">Book a time</a></div></aside><div class="prose">{pr}<p class="note">General information, not legal advice. Every case is different.</p></div></div></section>{consult()}'
        write(s + ".html", page(s + ".html", f"{t} — {FIRM}", parts[0][:150], b, "insights.html"))

def contact():
    body = phero("Contact", ["Hurt? Call us.", "<em>Day or night.</em>"], "A trial lawyer reviews every enquiry the same day. Free and confidential.", "lanight") + f'''
<section class="band"><div class="wrap feats"><div><b>Call</b><h3><a href="{TEL}">{PHONE}</a></h3><p>24 hours, 7 days.</p></div><div><b>Write</b><h3>{EMAIL}</h3><p>Replies the same day.</p></div><div><b>WhatsApp</b><h3><a href="{WA}" target="_blank" rel="noopener">Message us</a></h3><p>Photos and documents welcome.</p></div><div><b>Visit</b><h3>Downtown LA</h3><p>{ADDR}</p></div></div></section>{consult()}'''
    write("contact.html", page("contact.html", f"Contact — {FIRM}", "Contact Los Angeles injury lawyers 24/7.", body))

def spanish():
    body = phero("Español", ["Su lesión.", "<em>Su cuenta.</em>"], "Abogados de lesiones personales en Los Ángeles que hablan español. No cobramos nada a menos que ganemos.", "trails", '<div class="row"><a class="btn gold" href="book.html">Consulta gratis</a></div>') + f'''
<section class="band"><div class="wrap feats"><div><b>01</b><h3>Sin costo inicial</h3><p>Solo cobramos si recuperamos dinero para usted.</p></div><div><b>02</b><h3>24/7</h3><p>Un abogado revisa su caso el mismo día.</p></div><div><b>03</b><h3>Sin importar su estatus</h3><p>Usted tiene derecho a compensación después de un accidente.</p></div><div><b>04</b><h3>Listos para juicio</h3><p>Preparamos cada caso como si fuera a juicio.</p></div></div></section>
<section class="band"><div class="wrap">{head("Casos", "Accidentes de auto, camión, moto <em>y más.</em>")}<ul class="ticks" style="columns:2;column-gap:40px"><li>Accidentes de auto</li><li>Accidentes de camión</li><li>Accidentes de moto</li><li>Uber y Lyft</li><li>Caídas y resbalones</li><li>Mordeduras de perro</li><li>Muerte injusta</li><li>Lesiones cerebrales</li></ul></div></section>
{consult("Cuéntenos qué <em>pasó.</em>")}'''
    write("es.html", page("es.html", f"Abogados de accidentes en Los Ángeles — {FIRM}", "Abogados de lesiones personales que hablan español.", body, "es.html", "es"))

def spa():
    fix = lambda h: re.sub(r'href="([a-z0-9-]+)\.html(#[a-z0-9-]+)?"', lambda m: f'href="#{m.group(1)}"', h)
    tpls = "".join(f'<template id="t-{f[:-5]}" data-title="{e(t)}" data-nav="{nv}">{fix(b)}</template>' for f, (t, b, nv) in PAGES.items())
    shell = page("index.html", f"{FIRM} — Los Angeles Personal Injury Lawyers", "Preview", "")
    shell = fix(shell.replace("<main></main>", "<main></main>" + tpls).replace('<script src="assets/vendor/gsap.min.js"', '<script>window.VS_SPA=1</script><script src="assets/vendor/gsap.min.js"'))
    write("preview.html", shell)

if __name__ == "__main__":
    os.makedirs(os.path.join(OUT, "assets"), exist_ok=True)
    shutil.copy(os.path.join(HERE, "style.css"), os.path.join(OUT, "assets", "style.css"))
    shutil.copy(os.path.join(HERE, "app.js"), os.path.join(OUT, "assets", "app.js"))
    home(); practice_index(); results(); calculator(); portal(); book(); about(); locations(); insights(); contact(); spanish()
    for p in PRACTICE: practice_page(p)
    spa()
    print("built", len([f for f in os.listdir(OUT) if f.endswith(".html")]), "files")
