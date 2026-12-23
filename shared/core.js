// Shared by all four designs: fleet data, price estimate, calendar, place picker, vehicle and quote dialogs.
// Fleet, rates and fees were copied from prestorides.com on 2026-12-22.
document.documentElement.classList.add('js');
const CATS = {
  signature: { label: 'Signature Fleet', sub: 'Premium sedans and SUVs', price: 333 },
  ohana:     { label: 'Ohana',           sub: 'Minivan',                 price: 333 },
  roadtrip:  { label: 'Road Trip',       sub: 'Mini SUV',                price: 222 },
  island:    { label: 'Sedans',          sub: 'Sedans and hatchbacks',   price: 155 },
};
const CARS = [
  { id:'lexus-nx200t',   make:'Lexus',      model:'NX 200t',     year:2016, cls:'signature', seats:5, color:'Gold',      n:10, cover:1, yt:'YIOlya3z1kY', d:'A quiet, composed SUV with a tan interior and crossbars on the roof.' },
  { id:'infiniti-qx60',  make:'Infiniti',   model:'QX60',        year:2014, cls:'signature', seats:7, color:'Turquoise', n:10, cover:2, yt:'XwMWT7Q8gCY', d:'Three rows, seven seats and a sunroof, in a turquoise that suits the island.' },
  { id:'pajero-mini',    make:'Mitsubishi', model:'Pajero Mini', year:2000, cls:'signature', seats:4, color:'Silver and blue', n:10, cover:6, yt:'B0x7G69BpoY', d:'A pocket-size Japanese 4×4 with the steering wheel on the right and room for four.' },
  { id:'toyota-sienna',  make:'Toyota',     model:'Sienna',      year:2012, cls:'ohana',     seats:8, color:'Silver',    n:10, cover:1, yt:'FJE9WC8UpMU', d:'Eight seats and sliding doors. The whole family travels in one car.' },
  { id:'toyota-rav4',    make:'Toyota',     model:'RAV4 V6',     year:2009, cls:'roadtrip',  seats:7, color:'Gold',      n:10, cover:1, yt:'djoYgz9SbUI', d:'A compact SUV with V6 power, seven seats and a higher view of the road.' },
  { id:'lexus-es350',    make:'Lexus',      model:'ES350',       year:2011, cls:'island',    seats:5, color:'Gold',      n:10, cover:6, yt:'3fU1GSqU2Xs', d:'Cream leather, a sunroof and a very soft ride, at the sedan rate.' },
  { id:'honda-accord',   make:'Honda',      model:'Accord V6',   year:2017, cls:'island',    seats:5, color:'Grey',      n:10, cover:5, yt:'qDAg_kgCqQk', d:'A roomy XLE V6 sedan with a black leather interior.' },
  { id:'hyundai-venue',  make:'Hyundai',    model:'Venue',       year:2020, cls:'island',    seats:5, color:'Silver',    n:9,  cover:1, yt:'insqAEOFOFo', d:'The newest car in the fleet. Small outside, upright inside, easy to park.' },
  { id:'toyota-corolla', make:'Toyota',     model:'Corolla',     year:2016, cls:'island',    seats:5, color:'Black',     n:10, cover:7, yt:'Mcr5vNxOaxc', d:'Black on black wheels, with a backup camera.' },
  { id:'nissan-altima',  make:'Nissan',     model:'Altima',      year:2016, cls:'island',    seats:5, color:'Black',     n:10, cover:6, yt:'',            d:'A midsize sedan with a comfortable cabin and good legroom in the back.' },
].map(c => ({ ...c, name: `${c.make} ${c.model}`, price: CATS[c.cls].price }));
const LOCS = [['Kahului Airport',0],['Paia',100],['Kihei',100],['Wailea',150],['Haiku',200],['Lahaina',200],['Kaanapali',200],['Napili',250],['Kapalua',250],['Kapalua Airport',250],['Hana',400]].map(([name,fee]) => ({ name, fee }));
const RULES = { minDays:5, roadTax:7.5, geTax:0.04712 };

const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const usd = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const photo = (id, i) => `../photos/${id}-${i}.webp`, front = id => `../cars/${id}-front.webp`, side = id => `../cars/${id}-side.webp`;
const byId = id => CARS.find(c => c.id === id);
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const day = s => new Date(s + 'T12:00'), plus = (s, n) => { const d = day(s); d.setDate(d.getDate()+n); return iso(d); };
const nice = s => day(s).toLocaleDateString('en-US', { month:'short', day:'numeric' });
const gap = (a, b) => Math.round((day(b) - day(a)) / 864e5);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Trip and price */
const today = iso(new Date());
const trip = { from: plus(today,14), to: plus(today,21), loc: 0 };
function estimate(price) {
  const days = Math.max(RULES.minDays, gap(trip.from, trip.to)), rental = price*days, road = RULES.roadTax*days, delivery = LOCS[trip.loc].fee;
  const tax = Math.round((rental+road+delivery)*RULES.geTax*100)/100;
  return { days, rental, road, delivery, tax, total: rental+road+delivery+tax, deposit: rental+road > 1000 ? Math.round((rental+road)*10)/100 : 100 };
}
function breakdown(price) {
  const e = estimate(price), row = (a,b,c='') => `<div class="${c}"><dt>${a}</dt><dd>${b}</dd></div>`;
  return row(`${usd(price)} × ${e.days} days`, usd(e.rental)) + row('Road tax', usd(e.road)) + row('Delivery', e.delivery ? usd(e.delivery) : 'Free') +
    row('Hawaii GE tax, 4.712%', usd(e.tax)) + row('Estimated total', usd(e.total), 'sum') + row('Deposit to reserve', usd(e.deposit));
}
function sync() {
  const n = gap(trip.from, trip.to), put = (s, f) => $$(s).forEach(e => { const v = f(e); if (e.innerHTML !== v) e.innerHTML = v; });
  put('[data-dates]', () => `${nice(trip.from)} to ${nice(trip.to)}`);
  put('[data-days]', () => n < RULES.minDays ? `${n} ${n===1?'day':'days'}, charged as 5` : `${n} days`);
  put('[data-loc]', () => LOCS[trip.loc].name);
  put('[data-total]', e => usd(Math.round(estimate(+e.dataset.total).total)));
  put('[data-break]', e => breakdown(+e.dataset.break));
}
const tripFields = () => `<div class="trip"><button type="button" class="f" data-cal><small>Dates</small><span data-dates></span></button><button type="button" class="f" data-place><small>Pick-up</small><span data-loc></span></button></div>`;

/* Dialogs */
document.body.insertAdjacentHTML('beforeend', '<dialog id="car" aria-label="Vehicle details"></dialog><dialog id="quote" aria-label="Request a quote"></dialog><dialog id="pick"></dialog>');
document.body.insertAdjacentHTML('afterbegin', '<p class="note">Design preview, not the official Presto Rides website. <a href="../index.html">All designs</a></p>');
const X = '<button type="button" class="x" data-close aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>';
const show = d => { if (!d.open) d.showModal(); d.scrollTop = 0; document.documentElement.classList.add('lock'); };
$$('dialog').forEach(d => d.addEventListener('close', () => { if (!$('dialog[open]')) document.documentElement.classList.remove('lock'); }));

let cal = null; // { from, to, month } while the calendar is open
function openCal() { const d = day(trip.from); cal = { from: trip.from, to: trip.to, month: new Date(d.getFullYear(), d.getMonth(), 1, 12) }; $('#pick').setAttribute('aria-label','Choose dates'); drawCal(); show($('#pick')); }
function monthHtml(m) {
  const y = m.getFullYear(), k = m.getMonth(), lead = new Date(y,k,1).getDay(), len = new Date(y,k+1,0).getDate();
  let h = '';
  for (let i=0;i<lead;i++) h += '<i></i>';
  for (let i=1;i<=len;i++) {
    const s = iso(new Date(y,k,i,12)), on = s===cal.from || s===cal.to, mid = cal.to && s>cal.from && s<cal.to;
    h += `<button type="button" data-day="${s}" ${s<today?'disabled':''} class="${on?'on':''} ${mid?'mid':''} ${s===cal.from&&cal.to?'a':''} ${s===cal.to?'b':''}" aria-pressed="${on}" aria-label="${day(s).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}">${i}</button>`;
  }
  return `<div class="month"><h3>${m.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h3><div class="grid">${['Su','Mo','Tu','We','Th','Fr','Sa'].map(x=>`<b>${x}</b>`).join('')}${h}</div></div>`;
}
function drawCal() {
  const m = cal.month, next = new Date(m.getFullYear(), m.getMonth()+1, 1, 12), first = m.getFullYear()===new Date().getFullYear() && m.getMonth()===new Date().getMonth();
  const n = cal.to ? gap(cal.from, cal.to) : 0;
  $('#pick').innerHTML = `${X}<div class="cal"><h2>Your dates</h2><p>${!cal.to ? 'Now choose the return day.' : n < 5 ? `${n} ${n===1?'day':'days'}. The minimum charge is 5 days.` : `${nice(cal.from)} to ${nice(cal.to)}, ${n} days`}</p>
    <div class="months">${monthHtml(m)}${monthHtml(next)}</div>
    <div class="calnav"><button type="button" data-mon="-1" ${first?'disabled':''} aria-label="Previous month">←</button><button type="button" data-mon="1" aria-label="Next month">→</button><button type="button" class="btn" data-calok ${cal.to?'':'disabled'}>Set dates</button></div></div>`;
}
function openPlace() {
  $('#pick').setAttribute('aria-label','Choose pick-up place');
  $('#pick').innerHTML = `${X}<div class="cal"><h2>Pick-up place</h2><p>We bring the car to you anywhere on this list.</p><ul class="places">${LOCS.map((l,i)=>`<li><button type="button" data-setloc="${i}" aria-pressed="${i===trip.loc}"><span>${l.name}</span><span>${l.fee?usd(l.fee):'Free'}</span></button></li>`).join('')}</ul></div>`;
  show($('#pick'));
}
function openCar(id) {
  const c = byId(id), d = $('#car'), order = [c.cover, ...Array.from({length:c.n},(_,i)=>i+1).filter(i=>i!==c.cover)];
  d.innerHTML = `${X}<div class="cd"><div class="media"><div class="main studio"><img src="${front(id)}" alt="${c.year} ${c.name}"></div>
    <div class="thumbs"><button type="button" data-shot="${front(id)}" data-studio aria-current="true" aria-label="Studio view"><img src="${front(id)}" alt=""></button>${order.map((i,k)=>`<button type="button" data-shot="${photo(id,i)}" aria-label="Photo ${k+1} of ${c.n}"><img src="${photo(id,i)}" alt="" loading="lazy"></button>`).join('')}</div></div>
  <div class="info"><h2><small>${c.make}</small>${c.model}</h2><p>${c.d}</p><dl class="specs"><div><dt>Year</dt><dd>${c.year}</dd></div><div><dt>Seats</dt><dd>${c.seats}</dd></div><div><dt>Gearbox</dt><dd>Automatic</dd></div><div><dt>Color</dt><dd>${c.color}</dd></div></dl>
    ${tripFields()}<dl class="break" data-break="${c.price}"></dl>
    <div class="acts"><button type="button" class="btn" data-quote="${id}">Request a quote</button>${c.yt?`<a class="btn line" href="https://youtu.be/${c.yt}" target="_blank" rel="noopener">Watch the video</a>`:''}</div>
    <p class="fine">You reserve a category (${CATS[c.cls].label}). We do our best to give you this exact car. Airport parking of $24, or $48 on Sundays, is paid at OGG.</p></div></div>`;
  sync(); show(d);
}
function openQuote(id) {
  const d = $('#quote'), c = byId(id) || CARS[0]; $('#car').close();
  d.innerHTML = `${X}<form class="q"><h2>Request a quote</h2><p>We reply within 24 hours with a quote and an invoice you can pay online or by phone.</p>
    <div class="ins"><label>First name<input required autocomplete="given-name"></label><label>Last name<input required autocomplete="family-name"></label><label>Email<input type="email" required autocomplete="email"></label><label>Phone<input type="tel" required autocomplete="tel"></label>
    <label class="wide">Vehicle<select name="car">${CARS.map(x=>`<option value="${x.id}" ${x===c?'selected':''}>${x.name} ${x.year}, from $${x.price} a day</option>`).join('')}</select></label></div>
    ${tripFields()}<div class="ins"><label class="wide">Notes, if any<textarea rows="2" placeholder="Flight number, car seats, questions"></textarea></label></div><dl class="break" data-break="${c.price}"></dl><button class="btn">Send request</button></form>`;
  $('select',d).onchange = e => { $('.break',d).dataset.break = byId(e.target.value).price; sync(); };
  $('form',d).onsubmit = e => { e.preventDefault(); d.innerHTML = `${X}<div class="q"><h2>This is a design preview</h2><p>Nothing was sent. On the finished site, this request goes to the Presto Rides team and the guest gets a confirmation email.</p><button type="button" class="btn" data-close>Back to the site</button></div>`; };
  sync(); show(d);
}
document.addEventListener('click', e => {
  const t = e.target, by = s => t.closest(s); let b;
  if (t.tagName === 'DIALOG') t.close();
  else if (b = by('[data-close]')) by('dialog').close();
  else if (by('[data-cal]')) openCal();
  else if (by('[data-place]')) openPlace();
  else if (b = by('[data-day]')) { const s = b.dataset.day; if (cal.to || s <= cal.from) { cal.from = s; cal.to = null; } else cal.to = s; drawCal(); $(`[data-day="${s}"]`).focus({preventScroll:true}); }
  else if (b = by('[data-mon]')) { cal.month.setMonth(cal.month.getMonth() + +b.dataset.mon); drawCal(); }
  else if (by('[data-calok]')) { trip.from = cal.from; trip.to = cal.to; $('#pick').close(); sync(); }
  else if (b = by('[data-setloc]')) { trip.loc = +b.dataset.setloc; $('#pick').close(); sync(); }
  else if (b = by('[data-shot]')) { const m = $('#car .main'); m.classList.toggle('studio', 'studio' in b.dataset); m.innerHTML = `<img src="${b.dataset.shot}" alt="">`; $$('[data-shot]').forEach(x => x.setAttribute('aria-current', x===b)); }
  else if (b = by('[data-quote]')) openQuote(b.dataset.quote);
  else if (b = by('[data-car]')) openCar(b.dataset.car);
});

/* Shared content */
$$('[data-rates]').forEach(e => e.innerHTML = Object.values(CATS).map(c => `<li><b>${c.label}</b><span>${c.sub}</span><strong>$${c.price}</strong></li>`).join(''));
$$('[data-faq]').forEach(e => e.innerHTML = [
  ['How long do I need to rent?','The minimum is 5 days. Shorter trips are charged at the 5-day rate. For 3 weeks or longer, ask us about long-term discounts.'],
  ['What does it cost to reserve?','A non-refundable deposit of $100, or 10% of the quote if rental and road tax come to more than $1,000.'],
  ['What is added to the daily rate?','Road tax of $7.50 a day and Hawaii General Excise Tax of 4.712%. Delivery outside Kahului Airport has a flat fee by area.'],
  ['Is there an airport charge?','OGG parking is $24, or $48 for Sunday pick-ups because the car is parked the day before. You pay it at the airport.'],
  ['How old do drivers need to be?','At least 21. A $100 young-driver fee applies from 21 to 24.'],
].map(([q,a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join(''));
$$('[data-contact]').forEach(e => e.innerHTML = `<a class="tel" href="tel:+18082727822">(808) 272-7822</a><p><a href="mailto:Info@PrestoRides.com">Info@PrestoRides.com</a><br>2000 Maui Veterans Hwy, Kahului, HI 96732<br>Monday to Saturday, 9 am to 4 pm HST</p>`);
$$('[data-trip]').forEach(e => e.innerHTML = tripFields());

/* Motion: reveal on view, and eased scroll progress for pinned scenes */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
const watch = () => $$('.rv:not(.in)').forEach(e => io.observe(e));
function pinned(el, fn) { // fn(progress 0..1) while the sticky child of el is pinned
  let now = -1, raf = 0;
  const goal = () => { const r = el.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); };
  const step = () => { const g = goal(); now = now < 0 || calm ? g : now + (g-now)*.14; if (Math.abs(g-now) < .0004) now = g; fn(now); raf = now === g ? 0 : requestAnimationFrame(step); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
  addEventListener('scroll', kick, { passive:true }); addEventListener('resize', kick); now = goal(); fn(now);
}
