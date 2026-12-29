// Fleet, rates, delivery fees and rental rules were copied from prestorides.com on 2026-12-22.
// Items marked "sample" are placeholders for the demo and need the client's real values.
const CATS = {
  island:    { label: 'Sedans',          sub: 'Sedans and hatchbacks',   price: 155, pic: 'lexus-es350' },
  roadtrip:  { label: 'Road Trip',       sub: 'Compact SUV',             price: 222, pic: 'toyota-rav4' },
  ohana:     { label: 'Ohana',           sub: 'Minivan for 8',           price: 333, pic: 'toyota-sienna' },
  signature: { label: 'Signature Fleet', sub: 'Premium SUVs',            price: 333, pic: 'lexus-nx200t' },
};
const CARS = [
  { id:'lexus-nx200t',   make:'Lexus',      model:'NX 200t',     year:2016, cls:'signature', seats:5, color:'Gold',      n:5, g:['maui-1','maui-2','maui-3','maui-4','maui-5'], yt:'YIOlya3z1kY', feats:['Roof bars'], d:'A quiet, comfortable SUV with a tan interior and crossbars on the roof.' },
  { id:'infiniti-qx60',  make:'Infiniti',   model:'QX60',        year:2014, cls:'signature', seats:7, color:'Turquoise', n:10, yt:'XwMWT7Q8gCY', feats:['Third row','Sunroof'], d:'Three rows, seven seats and a sunroof. Room for the family without driving a van.' },
  { id:'pajero-mini',    make:'Mitsubishi', model:'Pajero Mini', year:2000, cls:'signature', seats:4, color:'Silver and blue', n:10, yt:'B0x7G69BpoY', feats:['Roof bars','Right-hand drive'], d:'A pocket-size Japanese 4×4 with the steering wheel on the right and room for four.' },
  { id:'toyota-sienna',  make:'Toyota',     model:'Sienna',      year:2012, cls:'ohana',     seats:8, color:'Silver',    n:10, yt:'FJE9WC8UpMU', feats:['Third row','Sliding doors'], d:'Eight seats and sliding doors, so everyone and their bags travel in one car.' },
  { id:'toyota-rav4',    make:'Toyota',     model:'RAV4 V6',     year:2009, cls:'roadtrip',  seats:7, color:'Gold',      n:10, yt:'djoYgz9SbUI', feats:['Third row','V6 engine'], d:'A compact SUV with V6 power and seven seats. Sits higher than a sedan and is easy to park.' },
  { id:'lexus-es350',    make:'Lexus',      model:'ES350',       year:2011, cls:'island',    seats:5, color:'Gold',      n:10, yt:'3fU1GSqU2Xs', feats:['Leather seats','Sunroof'], d:'Cream leather, a sunroof and a soft ride, at the sedan rate.' },
  { id:'honda-accord',   make:'Honda',      model:'Accord XLE V6', year:2017, cls:'island',  seats:5, color:'Grey',      n:10, yt:'qDAg_kgCqQk', feats:['Leather seats','V6 engine'], d:'A roomy V6 sedan with a black leather interior and a trunk for real luggage.' },
  { id:'hyundai-venue',  make:'Hyundai',    model:'Venue',       year:2020, cls:'island',    seats:5, color:'Silver',    n:9,  yt:'insqAEOFOFo', feats:[], d:'The newest car in the fleet. Small outside, upright inside and easy to park.' },
  { id:'toyota-corolla', make:'Toyota',     model:'Corolla',     year:2016, cls:'island',    seats:5, color:'Black',     n:10, yt:'Mcr5vNxOaxc', feats:['Backup camera'], d:'A dependable everyday car with a backup camera. Good for two people and their beach gear.' },
  { id:'nissan-altima',  make:'Nissan',     model:'Altima',      year:2016, cls:'island',    seats:5, color:'Black',     n:10, yt:'',            feats:[], d:'A midsize sedan with a comfortable cabin and good legroom in the back.' },
].map(c => ({ ...c, name: `${c.make} ${c.model}`, price: CATS[c.cls].price }));
const FEATS = ['Third row','Leather seats','Sunroof','Roof bars','Backup camera','V6 engine'];
const LOCS = [['Kahului Airport (OGG)',0],['Paia',100],['Kihei',100],['Wailea',150],['Haiku',200],['Lahaina',200],['Kaanapali',200],['Napili',250],['Kapalua',250],['Kapalua Airport (JHM)',250],['Hana',400]].map(([name,fee]) => ({ name, fee }));
const EXTRAS = [ // sample items and prices
  { id:'seat',    name:'Child seat',     sub:'For ages 1 to 4',              price:10 },
  { id:'booster', name:'Booster seat',   sub:'For ages 4 to 8',              price:6 },
  { id:'beach',   name:'Beach set',      sub:'Two chairs, umbrella, cooler', price:12 },
  { id:'driver',  name:'Second driver',  sub:'License and insurance needed', price:0 },
];
const RULES = { minDays:5, roadTax:7.5, geTax:0.04712, young:100, card:0.045, gapHours:1 }; // gapHours: time kept between two guests of one car
const FAQ = [
  ['How long do I need to rent?','The minimum is 5 days. Shorter trips are charged at the 5-day rate. For 3 weeks or longer, ask about long-term discounts.'],
  ['What do I pay today, and what later?','You pay a deposit to reserve: $100, or 10% of the quote if it is over $1,000. The balance is due when the car is delivered. Card payments have a 4.5% surcharge.'],
  ['What insurance do I need?','Full coverage of your own. Send your declaration page showing collision, comprehensive, uninsured and underinsured motorist coverage.'],
  ['How old do drivers need to be?','At least 21, with a valid license. Ages 21 to 24 pay a $100 young-driver fee.'],
  ['Is there a charge at the airport?','OGG parking is $24, or $48 for Sunday pick-ups because the car is parked the day before. You pay it at the airport.'],
  ['What about fuel?','Return the car with the same amount of gas you received, and please keep it above a quarter tank.'],
];
// Sample bookings for the demo: car index, start day (0 is today), days, guest, documents received, place index, pick-up hour, return hour.
const SAMPLE = [
  [0,0,6,'Emma Collins',1,0,9,11],[0,6,6,'Tom Rivera',0,3,13,10],[0,24,7,'Daniel Cho',1,0,10,10],
  [1,-2,7,'The Hartley family',1,0,10,14],[1,8,6,'Nina Brooks',1,2,11,10],
  [2,3,5,'Leo Tanaka',1,0,12,15],[2,17,5,'Owen Blake',1,1,10,12],
  [3,-3,3,'Grace Owens',1,0,11,10],[3,1,8,'The Kim family',0,6,9,16],
  [4,-1,8,'Marcus Webb',1,0,14,11],[5,2,7,'Sofia Lindgren',1,1,10,13],
  [6,-4,4,'Paul Jensen',1,0,12,14],[6,6,6,'Amy Foster',0,3,10,11],
  [7,0,9,'Ravi Menon',1,0,13,10],[7,22,6,'Priya Shah',0,2,9,12],
  [8,4,5,'Julia Novak',1,0,11,15],[9,-2,6,'Chris Dalton',1,2,10,12],[9,12,6,'Hannah Reid',1,0,14,10],
];
