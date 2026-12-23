/* The day view: early to late, time buttons, opens on the right one. Usage: node tests/day.js */
(async()=>{ const L=JSON.parse(require('fs').readFileSync(__dirname+'/listings.json')); L.push({...L[0],id:'z9',title:'Evening Stretch',date:'2027-01-24',starts:'5:30 PM',category:'wellness',status:'published'});
 const E=[{id:'e3',seq:3,name:'Born to Roam Pt. 3 · Rio Seco',date:'2027-01-24',starts:'7:00 AM',place:'Salybia',kind:'hike',published:true}];
 for (const [tag,w,h] of [['phone',390,844],['small',320,568],['land',844,390],['ipad',1180,820]]) { const H=await require('./h.js')({w,h,dsf:1,rpc:{events:E,listings:L,listing_counts:[],listing_saves:[]}}); const {p,T}=H;
  await p.clock.setFixedTime(new Date('2027-01-24T06:10:00-04:00')); await T(`calY=2027;calM=0;calEvents=${JSON.stringify(E)};loadListings().then(()=>setView('cal'))`); await p.waitForTimeout(1500);
  const st=()=>p.evaluate(()=>({stops:[...document.querySelectorAll('.dc-rail button')].map(b=>b.innerText.replace('\n',' ')),on:document.querySelector('.dc-rail [aria-pressed=true]').innerText.split('\n')[0],off:document.documentElement.scrollWidth-innerWidth}));
  await T(`openDayCard('2027-01-24')`); await p.waitForTimeout(900); const a=await st(); console.log(tag,'today 6:10 opens on',a.on,'| overflow',a.off); if(tag==='phone') console.log(a.stops); await H.shot('day-'+tag);
  await p.click('.dc-rail button >> nth=-1'); await p.waitForTimeout(900); console.log('  tap last ->',(await st()).on); await p.click('.dc-x'); await p.waitForTimeout(400);
  await T(`openDayCard('2027-01-24',null,'e3')`); await p.waitForTimeout(900); console.log('  tap the Escapaid row ->',(await st()).on); await p.click('.dc-x'); await p.waitForTimeout(400);
  await T(`openDayCard('2027-01-09')`); await p.waitForTimeout(700); console.log('  another day opens on',(await st()).on); console.log('  errors',H.errs); await H.b.close(); }
 process.exit(0); })();
