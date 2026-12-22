// Shared by all three designs: fleet data, price estimate, vehicle and quote dialogs.
// Fleet, rates and fees were copied from prestorides.com on 2026-12-22.
const CATS = {
  island:    { label: 'Sedans',          sub: 'Sedans and hatchbacks',   price: 155 },
  roadtrip:  { label: 'Road Trip',       sub: 'Mini SUV',                price: 222 },
  ohana:     { label: 'Ohana',           sub: 'Minivan',                 price: 333 },
  signature: { label: 'Signature Fleet', sub: 'Premium sedans and SUVs', price: 333 },
};
const CARS = [
  { id:'pajero-mini',    name:'Mitsubishi Pajero Mini', year:2000, cls:'signature', seats:4, color:'Silver and blue', n:10, cover:6, yt:'B0x7G69BpoY', d:'A pocket-size Japanese 4×4 with the steering wheel on the right, a roof rack up top and room for four. Nothing else in the fleet looks like it.' },
  { id:'lexus-nx200t',   name:'Lexus NX 200t',          year:2016, cls:'signature', seats:5, color:'Gold',      n:10, cover:1, yt:'YIOlya3z1kY', d:'A quiet, comfortable SUV with a tan interior and crossbars on the roof. An easy choice for long days between the coast and Upcountry.' },
  { id:'infiniti-qx60',  name:'Infiniti QX60',          year:2014, cls:'signature', seats:7, color:'Turquoise', n:10, cover:2, yt:'XwMWT7Q8gCY', d:'Three rows, seven seats and a sunroof, in a turquoise that suits the island. Brings the whole family without feeling like a van.' },
  { id:'toyota-sienna',  name:'Toyota Sienna',          year:2012, cls:'ohana',     seats:8, color:'Silver',    n:10, cover:1, yt:'FJE9WC8UpMU', d:'Eight seats and sliding doors. Grandparents, car seats, coolers and boogie boards all go in one car.' },
  { id:'toyota-rav4',    name:'Toyota RAV4 V6',         year:2009, cls:'roadtrip',  seats:7, color:'Gold',      n:10, cover:1, yt:'djoYgz9SbUI', d:'A compact SUV with V6 power and seven seats. Sits higher than a sedan and stays easy to park in Paia.' },
  { id:'honda-accord',   name:'Honda Accord XLE V6',    year:2017, cls:'island',    seats:5, color:'Grey',      n:10, cover:5, yt:'qDAg_kgCqQk', d:'A roomy V6 sedan with a black leather interior. Smooth on the highway, with a trunk that takes real luggage.' },
  { id:'lexus-es350',    name:'Lexus ES350',            year:2011, cls:'island',    seats:5, color:'Gold',      n:10, cover:6, yt:'3fU1GSqU2Xs', d:'Cream leather, a sunroof and a very soft ride. Luxury sedan comfort at the sedan rate.' },
  { id:'hyundai-venue',  name:'Hyundai Venue',          year:2020, cls:'island',    seats:5, color:'Silver',    n:9,  cover:1, yt:'insqAEOFOFo', d:'The newest car in the fleet. Small outside, upright inside, and simple to park anywhere on the island.' },
  { id:'toyota-corolla', name:'Toyota Corolla',         year:2016, cls:'island',    seats:5, color:'Black',     n:10, cover:7, yt:'Mcr5vNxOaxc', d:'Black on black wheels, with a backup camera. A dependable everyday car for two people and their beach gear.' },
  { id:'nissan-altima',  name:'Nissan Altima',          year:2016, cls:'island',    seats:5, color:'Black',     n:10, cover:6, yt:'',            d:'A straightforward midsize sedan with a comfortable cabin and plenty of legroom in the back.' },
].map(c => ({ ...c, price: CATS[c.cls].price }));
const LOCS = [
  ['OGG Kahului Airport',0,381,213],['Paia',100,461,206],['Kihei',100,362,402],['Wailea',150,366,508],['Haiku',200,518,186],
  ['Lahaina',200,49,242],['Kaanapali',200,33,176],['Napili',250,68,80],['Kapalua',250,86,68],['JHM Kapalua Airport',250,62,123],['Hana',400,963,412],
].map(([name,fee,x,y]) => ({ name, fee, x, y }));
const RULES = { minDays:5, roadTax:7.5, geTax:0.04712 };

const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const usd = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const photo = (id, i) => { const f = `${id}-${i}.webp`; return (window.INLINE && INLINE[f]) || `../photos/${f}`; };
const asset = f => (window.INLINE && INLINE[f]) || `../photos/${f}`;
const iso = d => new Date(d - d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const plus = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate()+n); return iso(d); };
const nice = s => new Date(s + 'T12:00').toLocaleDateString('en-US', { month:'short', day:'numeric' });

const today = iso(new Date());
const trip = { from: plus(today,14), to: plus(today,21), loc: 0 };
const nights = () => Math.round((new Date(trip.to+'T12:00') - new Date(trip.from+'T12:00')) / 864e5);
const billed = () => Math.max(RULES.minDays, nights());
function estimate(price) {
  const days = billed(), rental = price*days, road = RULES.roadTax*days, delivery = LOCS[trip.loc].fee;
  const tax = Math.round((rental+road+delivery)*RULES.geTax*100)/100;
  return { days, rental, road, delivery, tax, total: rental+road+delivery+tax, deposit: rental+road > 1000 ? Math.round((rental+road)*10)/100 : 100 };
}
function setTrip(p) {
  Object.assign(trip, p);
  if (trip.from < today) trip.from = today;
  if (trip.to <= trip.from) trip.to = plus(trip.from, RULES.minDays);
  sync();
}
function sync() {
  $$('[data-trip]').forEach(el => {
    const k = el.dataset.trip;
    if (k === 'loc' && !el.options.length) el.innerHTML = LOCS.map((l,i) => `<option value="${i}">${l.name}${l.fee ? ` (+${usd(l.fee)})` : ' (free)'}</option>`).join('');
    if (k !== 'loc') el.min = k === 'from' ? today : plus(trip.from,1);
    el.value = trip[k];
  });
  const n = nights();
  $$('[data-days]').forEach(e => e.textContent = n < RULES.minDays ? `${n} ${n===1?'day':'days'}, charged as 5` : `${n} days`);
  $$('[data-loc]').forEach(e => e.textContent = LOCS[trip.loc].name);
  $$('[data-total]').forEach(e => e.textContent = usd(Math.round(estimate(+e.dataset.total).total)));
  $$('[data-breakdown]').forEach(e => e.innerHTML = breakdown(+e.dataset.breakdown));
  document.dispatchEvent(new Event('trip'));
}
function breakdown(price) {
  const e = estimate(price), row = (a,b,c='') => `<div class="${c}"><dt>${a}</dt><dd>${b}</dd></div>`;
  return row(`${usd(price)} × ${e.days} days`, usd(e.rental)) + row('Road tax', usd(e.road)) +
    row(`Delivery, ${LOCS[trip.loc].name}`, e.delivery ? usd(e.delivery) : 'Free') + row('Hawaii GE tax, 4.712%', usd(e.tax)) +
    row('Estimated total', usd(e.total), 'sum') + row('Deposit to reserve', usd(e.deposit));
}
const tripFields = () => `<label>Pick-up<input type="date" data-trip="from"></label><label>Return<input type="date" data-trip="to"></label><label class="wide">Where<select data-trip="loc"></select></label>`;

function openCar(id) {
  const c = CARS.find(x => x.id === id), d = $('#car');
  const order = [c.cover, ...Array.from({length:c.n},(_,i)=>i+1).filter(i=>i!==c.cover)];
  d.innerHTML = `<button class="x" data-close aria-label="Close">×</button>
  <div class="media"><img class="main" src="${photo(id,c.cover)}" alt="${c.year} ${c.name}">
    <div class="thumbs">${order.map((i,k)=>`<button data-shot="${i}" aria-label="Photo ${k+1} of ${c.n}" aria-current="${k===0}"><img src="${photo(id,i)}" alt="" loading="lazy"></button>`).join('')}</div></div>
  <div class="info"><p class="cat">${CATS[c.cls].label}</p><h2>${c.name} <span>${c.year}</span></h2><p class="desc">${c.d}</p>
    <ul class="specs"><li>${c.seats} seats</li><li>Automatic</li><li>Gasoline</li><li>${c.color}</li></ul>
    <div class="fields">${tripFields()}</div><dl class="break" data-breakdown="${c.price}"></dl>
    <div class="acts"><button class="btn" data-quote="${c.id}">Request a quote</button>${c.yt?`<a class="btn ghost" href="https://youtu.be/${c.yt}" target="_blank" rel="noopener">Watch the video</a>`:''}</div>
    <p class="fine">You reserve a category. We do our best to give you this exact car. OGG airport parking ($24, or $48 on Sundays) is paid at the airport.</p></div>`;
  sync(); if (!d.open) d.showModal(); d.scrollTop = 0;
}
function openQuote(id) {
  $('#car').close(); const d = $('#quote'), c = CARS.find(x => x.id === id);
  d.innerHTML = `<button class="x" data-close aria-label="Close">×</button><form><h2>Request a quote</h2><p class="desc">Tell us about your trip. We reply within 24 hours with a quote and an invoice you can pay online or by phone.</p>
   <div class="fields"><label>First name<input required autocomplete="given-name"></label><label>Last name<input required autocomplete="family-name"></label>
   <label>Email<input type="email" required autocomplete="email"></label><label>Phone<input type="tel" required autocomplete="tel"></label>
   <label class="wide">Vehicle<select name="car">${Object.entries(CATS).map(([k,v])=>`<optgroup label="${v.label}, from $${v.price}/day">${CARS.filter(x=>x.cls===k).map(x=>`<option value="${x.id}" ${c===x?'selected':''}>${x.name} ${x.year}</option>`).join('')}</optgroup>`).join('')}</select></label>
   ${tripFields()}<label class="wide">Anything we should know?<textarea rows="2" placeholder="Flight number, car seats, questions"></textarea></label></div>
   <dl class="break" data-breakdown="${(c||CARS[0]).price}"></dl><button class="btn">Send request</button></form>`;
  $('[name=car]',d).onchange = e => { $('.break',d).dataset.breakdown = CARS.find(x=>x.id===e.target.value).price; sync(); };
  $('form',d).onsubmit = e => { e.preventDefault(); d.innerHTML = `<button class="x" data-close aria-label="Close">×</button><div class="done"><h2>This is a design preview</h2><p class="desc">Nothing was sent. On the finished site, this request goes to the Presto Rides team and the guest gets a confirmation email.</p><button class="btn" data-close>Back to the site</button></div>`; };
  sync(); d.showModal(); d.scrollTop = 0;
}
document.addEventListener('click', e => {
  const t = e.target, by = s => t.closest(s);
  if (by('[data-shot]')) { const b = by('[data-shot]'), d = $('#car'); $('.main',d).src = $('img',b).src; $$('[data-shot]',d).forEach(x => x.setAttribute('aria-current', x===b)); }
  else if (by('[data-close]') || (t.tagName === 'DIALOG')) by('dialog').close();
  else if (by('[data-quote]')) openQuote(by('[data-quote]').dataset.quote);
  else if (by('[data-car]')) openCar(by('[data-car]').dataset.car);
});
document.addEventListener('change', e => { const k = e.target.dataset.trip; if (k && e.target.value !== '') setTrip({ [k]: k==='loc' ? +e.target.value : e.target.value }); });

document.body.insertAdjacentHTML('beforeend', '<dialog id="car" aria-label="Vehicle details"></dialog><dialog id="quote" aria-label="Request a quote"></dialog>');
$$('[data-asset]').forEach(e => e.src = asset(e.dataset.asset));
$$('[data-photo]').forEach(e => { const [id,i] = e.dataset.photo.split(':'); e.src = photo(id,i); });
$$('[data-rates]').forEach(e => e.innerHTML = Object.values(CATS).map(c => `<li><b>${c.label}</b><span>${c.sub}</span><strong>from $${c.price}<small>/day</small></strong></li>`).join(''));
$$('[data-delivery]').forEach(e => e.innerHTML = LOCS.map((l,i) => `<li><button data-setloc="${i}"><b>${l.name}</b><span>${l.fee ? usd(l.fee) : 'Free'}</span></button></li>`).join(''));
$$('[data-faq]').forEach(e => e.innerHTML = [
  ['How long do I need to rent?','The minimum is 5 days. Shorter trips are welcome and are charged at the 5-day rate. Staying 3 weeks or longer? Ask us about long-term discounts.'],
  ['What does it cost to reserve?','A non-refundable deposit of $100, or 10% of the quote if rental and road tax come to more than $1,000.'],
  ['What is added to the daily rate?','Road tax of $7.50 a day and Hawaii General Excise Tax of 4.712%. Delivery outside Kahului Airport has a flat fee by area.'],
  ['Is there an airport charge?','Yes. OGG parking is $24, or $48 for Sunday pick-ups because the car is parked the day before. You pay it at the airport.'],
  ['How old do drivers need to be?','At least 21. A $100 young-driver fee applies from 21 to 24.'],
].map(([q,a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join(''));
$$('[data-contact]').forEach(e => e.innerHTML = `<a class="tel" href="tel:+18082727822">(808) 272-7822</a><a href="mailto:Info@PrestoRides.com">Info@PrestoRides.com</a><p>2000 Maui Veterans Hwy, Kahului, HI 96732</p><p>Monday to Saturday, 9 am to 4 pm HST</p><a href="https://youtube.com/@PrestoRides" target="_blank" rel="noopener">Car videos on YouTube</a>`);
document.addEventListener('click', e => { const b = e.target.closest('[data-setloc]'); if (b) setTrip({ loc: +b.dataset.setloc }); });
document.addEventListener('trip', () => $$('[data-setloc]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.setloc === trip.loc)));
document.body.insertAdjacentHTML('afterbegin', `<p class="preview-note">Design preview, not the official Presto Rides website.${window.INLINE ? '' : ' <a href="../index.html">All designs</a>'}</p>`);
