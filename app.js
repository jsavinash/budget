const icons = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  chart: '<path d="M3 20h18M6 16v-5m6 5V5m6 11V8"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2"/>',
  wallet: '<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 8V6a3 3 0 0 1 3-3h11m4 10h-5a2 2 0 0 0 0 4h5"/><path d="M16 15h.1"/>',
  spark: '<path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2Z"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  sliders: '<path d="M4 7h10m4 0h2M4 17h2m4 0h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  income: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v3h16v-3"/>',
  receipt: '<path d="M5 3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2V3Zm4 6h6m-6 4h6"/>',
  savings: '<path d="M4 12c0-4 3.6-7 8-7 2 0 4 .6 5.4 1.8L21 5v5l1 2v4l-3 1-2 3h-3v-2H9v2H6l-1-4-2-2v-2h1Z"/><path d="M10 8h4m4 4h.1"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  home: '<path d="m3 11 9-8 9 8M6 9v12h12V9m-8 12v-7h4v7"/>',
  car: '<path d="m5 10 2-5h10l2 5M3 11l2-1h14l2 1v6H3v-6Zm2 6v3m14-3v3M6 14h2m8 0h2"/>',
  laptop: '<rect x="5" y="4" width="14" height="12" rx="2"/><path d="M3 19h18l-2-3H5l-2 3Z"/>',
  building: '<path d="M4 21h16M6 21V4h12v17M9 8h2m2 0h2m-6 4h2m2 0h2m-5 9v-5h4v5"/>',
  shield: '<path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6l8-3Z"/><path d="m8 12 3 3 5-6"/>'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || ''}</svg>`;
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
const $ = id => document.getElementById(id);
const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const short = months.map(m => m.slice(0,3));
const money = n => '₹' + Math.abs(n).toLocaleString('en-IN', {minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2});
const signedMoney = n => (n < 0 ? '−' : '') + money(n);
const compact = n => {
  const a = Math.abs(n);
  return (n < 0 ? '−' : '') + (a >= 10000000 ? '₹' + (a / 10000000).toFixed(2) + ' Cr' : a >= 100000 ? '₹' + (a / 100000).toFixed(2) + ' L' : money(a));
};
const defaults = {income:186000, home:59000, insurance:754, car:12315, personal:26321, laptop:7260.58, rd:2000, maintenance:14340};
const fieldNames = {income:'Monthly take-home',home:'Home EMI (proposed)',insurance:'Home loan insurance',car:'Car loan EMI',personal:'HDFC personal EMI',laptop:'Laptop EMI',rd:'Monthly RD contribution',maintenance:'Quarterly maintenance'};
let plan = {...defaults};
try {
  const saved = JSON.parse(localStorage.getItem('ledger-plan-2027') || '{}');
  Object.keys(defaults).forEach(k => { if (typeof saved[k] === 'number' && Number.isFinite(saved[k]) && saved[k] >= 0 && saved[k] <= 10000000) plan[k] = saved[k]; });
} catch (_) {}
let selected = 0;
const colors = {loans:'#4c8569', bills:'#e6bd76', rd:'#a89bc9', available:'#b7d9a6'};
function payments(m) {
  const rows = [
    {day:2, name:'Car loan', amount:m < 12 ? plan.car : 0, type:'Loan EMI', icon:'car'},
    {day:7, name:'HDFC personal loan', amount:m < 6 ? plan.personal : 0, type:'Loan EMI', icon:'building'},
    {day:10, name:'Recurring deposit', amount:plan.rd, type:'Savings contribution', icon:'savings'},
    {day:15, name:'SBI home loan', amount:plan.home, type:'Proposed EMI', icon:'home'},
    {day:15, name:'Home loan insurance', amount:plan.insurance, type:'Insurance', icon:'shield'},
    {day:15, name:'Society maintenance', amount:m % 3 === 0 ? plan.maintenance : 0, type:'Quarterly', icon:'building'},
    {day:30, name:'Laptop EMI', amount:m < 2 ? plan.laptop : 0, type:m === 1 ? 'Date to confirm' : 'Loan EMI', icon:'laptop'}
  ];
  return rows.filter(r => r.amount > 0).map(r => ({...r, day:r.name === 'Laptop EMI' && m === 1 ? '?' : r.day}));
}
function forecast(m) {
  const loans = plan.home + plan.car + (m < 6 ? plan.personal : 0) + (m < 2 ? plan.laptop : 0);
  const bills = plan.insurance + (m % 3 === 0 ? plan.maintenance : 0);
  const rd = plan.rd;
  const total = loans + bills + rd;
  return {m, income:plan.income, loans, bills, rd, maintenance:m % 3 === 0 ? plan.maintenance : 0, insurance:plan.insurance, total, available:plan.income-total};
}
const all = () => months.map((_,i) => forecast(i));
const totals = () => all().reduce((a, r) => {
  ['income','loans','bills','rd','maintenance','insurance','total','available'].forEach(k => a[k] += r[k]);
  return a;
}, {income:0,loans:0,bills:0,rd:0,maintenance:0,insurance:0,total:0,available:0});
function metric(label, value, detail, symbol, tone) {
  return `<div class="metric"><div class="metric-icon ${tone}">${icon(symbol)}</div><div><div class="metric-label">${label}</div><div class="metric-value">${value}</div><small>${detail}</small></div></div>`;
}
function renderMetrics() {
  const t = totals();
  $('annual-available').textContent = signedMoney(t.available);
  const cards = metric('Annual income', money(t.income), '12 months of take-home', 'income', '') +
    metric('Planned payments', money(t.total-t.rd), 'Loans, insurance & maintenance', 'receipt', 'gold') +
    metric('RD contributions', money(t.rd), 'Planned savings in 2027', 'savings', 'violet');
  $('metrics').innerHTML = cards;
  $('forecast-metrics').innerHTML = cards;
  const rows = all();
  const max = Math.max(1, ...rows.map(r => Math.abs(r.available)));
  $('hero-bars').innerHTML = rows.map((r,i) => `<i title="${months[i]}: ${signedMoney(r.available)}" style="height:${18+78*Math.abs(r.available)/max}%;opacity:${i === selected ? 1 : .65}"></i>`).join('');
}
const legend = [
  ['loans','Loan EMIs'], ['bills','Insurance & upkeep'], ['rd','RD'], ['available','Available']
];
function dot(color) { return `<i class="dot" style="background:${color}"></i>`; }
function renderChart() {
  $('legend').innerHTML = legend.map(([k,l]) => `<span class="legend-item">${dot(colors[k])}${l}</span>`).join('');
  const rows = all(), W=Math.max(320, $('forecast-chart').clientWidth || 610), H=235, left=43, right=6, top=12, bottom=199, plotH=bottom-top;
  const rawMax = Math.max(1, ...rows.map(r => Math.max(r.income, r.total)));
  const step = Math.pow(10, Math.floor(Math.log10(rawMax))) / 2;
  const ceiling = Math.ceil(rawMax / step) * step;
  const barSpace = (W-left-right)/12, barW = Math.min(34, barSpace*.65);
  let markup = '';
  for (let i=0;i<=4;i++) {
    const y = bottom-plotH*i/4, val = ceiling*i/4;
    const label = val >= 100000 ? (val/100000).toLocaleString('en-IN',{maximumFractionDigits:2})+'L' : val >= 1000 ? (val/1000).toLocaleString('en-IN',{maximumFractionDigits:1})+'k' : String(Math.round(val));
    markup += `<line x1="${left}" y1="${y}" x2="${W-right}" y2="${y}" stroke="#e1e6db" stroke-dasharray="${i ? '3 4' : '0'}"/><text x="${left-8}" y="${y+4}" text-anchor="end" fill="#68766c" font-size="10">₹${label}</text>`;
  }
  rows.forEach((r,i) => {
    const x=left+barSpace*i+(barSpace-barW)/2;
    let y=bottom;
    let segments='';
    ['loans','bills','rd','available'].forEach(k => {
      const h = Math.max(0,r[k])*plotH/ceiling;
      if (h > 0) { y-=h; segments += `<rect x="${x}" y="${y}" width="${barW}" height="${h}" fill="${colors[k]}"/>`; }
    });
    markup += `<g class="chart-month" data-month="${i}" role="button" tabindex="0" aria-label="${months[i]}, available ${signedMoney(r.available)}">
      <title>${months[i]} · ${signedMoney(r.available)} available</title>
      <rect class="focus-ring" x="${x-3}" y="${top-5}" width="${barW+6}" height="${plotH+13}" rx="6" fill="${i===selected?'#eff4e8':'transparent'}" stroke="${i===selected?'#a0b793':'transparent'}"/>
      <clipPath id="bar-clip-${i}"><rect x="${x}" y="${y}" width="${barW}" height="${bottom-y}" rx="5"/></clipPath>
      <g clip-path="url(#bar-clip-${i})">${segments}</g>
      <text x="${x+barW/2}" y="220" text-anchor="middle" font-size="10" font-weight="${i===selected?750:500}" fill="${i===selected?'#31543a':'#68766c'}">${short[i]}</text>
    </g>`;
  });
  $('forecast-chart').innerHTML = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="Stacked monthly cash flow chart">${markup}</svg>`;
  $('forecast-chart').querySelectorAll('[data-month]').forEach(el => {
    const choose = () => { selected = Number(el.dataset.month); renderSelection(); };
    el.addEventListener('click', choose);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); $('forecast-chart').querySelector(`[data-month="${selected}"]`).focus(); } });
  });
}
function renderBreakdown() {
  const r = forecast(selected);
  const parts = [['loans','Loan EMIs',r.loans],['bills','Insurance & maintenance',r.bills],['rd','RD savings',r.rd],['available','Available',Math.max(0,r.available)]];
  const scale = Math.max(1, parts.reduce((a,p)=>a+p[2],0)), circumference=2*Math.PI*57;
  let offset=0;
  const circles=parts.map(([k,,v]) => {
    const len=v/scale*circumference;
    const c=`<circle cx="72" cy="72" r="57" fill="none" stroke="${colors[k]}" stroke-width="18" stroke-dasharray="${len} ${circumference-len}" stroke-dashoffset="-${offset}"/>`;
    offset+=len; return c;
  }).join('');
  $('breakdown').innerHTML = `<div class="donut-wrap"><svg viewBox="0 0 144 144" aria-hidden="true"><circle cx="72" cy="72" r="57" fill="none" stroke="#edf1e8" stroke-width="18"/>${circles}</svg><div class="donut-center"><small>${r.available < 0 ? 'Shortfall' : 'Available'}</small><strong>${signedMoney(r.available)}</strong></div></div>` +
    parts.map(([k,l,v]) => `<div class="break-row"><span>${dot(colors[k])}${l}</span><strong>${k==='available'?signedMoney(r.available):money(v)}</strong></div>`).join('');
}
function paymentRows(m, limit=Infinity) {
  const rows=payments(m);
  return rows.length ? rows.slice(0,limit).map(p => `<div class="payment-row"><div class="date-box"><b>${p.day}</b><small>${short[m]}</small></div><div class="payment-name">${p.name}<small>${p.type}</small></div><strong>${money(p.amount)}</strong></div>`).join('') : '<p class="panel-note">No payments planned.</p>';
}
function renderSelection() {
  $('detail-month').value=String(selected);
  $('calendar-month').value=String(selected);
  renderChart(); renderBreakdown();
  $('upcoming-title').textContent=months[selected]+' payments';
  $('upcoming').innerHTML=paymentRows(selected,4) + (payments(selected).length>4 ? `<button class="text-button" data-goto="calendar">View all ${payments(selected).length} payments ${icon('arrow')}</button>` : '');
  $('calendar-total').innerHTML=`<span>${months[selected]} planned payments & savings</span><strong>${money(forecast(selected).total)}</strong>`;
  $('calendar-list').innerHTML=paymentRows(selected);
}
function renderTable() {
  $('forecast-rows').innerHTML=all().map(r => `<tr><td><button class="text-button table-month" data-month="${r.m}">${months[r.m]}</button></td><td>${money(r.income)}</td><td>${money(r.loans)}</td><td>${money(r.insurance)}</td><td>${money(r.rd)}</td><td>${money(r.maintenance)}</td><td>${signedMoney(r.available)}</td></tr>`).join('');
  const t=totals();
  $('forecast-total').innerHTML=`<tr><td>Year total</td><td>${money(t.income)}</td><td>${money(t.loans)}</td><td>${money(t.insurance)}</td><td>${money(t.rd)}</td><td>${money(t.maintenance)}</td><td>${signedMoney(t.available)}</td></tr>`;
}
function renderInsights() {
  $('insights').innerHTML = [
    ['calendar','Quarterly maintenance',`${money(plan.maintenance)} is due on the 15th in January, April, July and October.`],
    ['laptop','Laptop payments end','The final planned laptop payment is in February. Confirm its debit date.'],
    ['receipt','Personal loan ends','The June payment is the last planned HDFC personal loan EMI.']
  ].map(([ic,title,desc]) => `<div class="insight">${icon(ic)}<div><strong>${title}</strong><br>${desc}</div></div>`).join('');
}
function renderAssets() {
  const assets=[
    ['chart','','BLS International','₹89,962','310 shares · ₹321 purchase price per share. Quote ₹290.20 on 18 Dec 2026.'],
    ['wallet','gold','Fixed deposit','₹50,178','Reported balance. Rate and maturity not yet recorded.'],
    ['savings','violet','Recurring deposit','₹22,779','₹2,000 monthly on the 10th. Matures 10 February 2031.'],
    ['receipt','','Bonds','₹20,556','Reported amount. Issuer and maturity not yet recorded.']
  ];
  $('asset-cards').innerHTML=assets.map(([ic,tone,name,value,desc]) => `<article class="asset-card"><div class="asset-icon ${tone}">${icon(ic)}</div><h2>${name}</h2><div class="asset-value">${value}</div><p>${desc}</p></article>`).join('');
}
function render() { renderMetrics(); renderSelection(); renderTable(); renderInsights(); renderAssets(); }
const viewNames={overview:'Overview',forecast:'2027 forecast',calendar:'Payment calendar',assets:'Assets & savings'};
function go(view) {
  if (!viewNames[view]) return;
  document.querySelectorAll('.view').forEach(el => el.hidden=el.id!==view);
  document.querySelectorAll('.nav-item').forEach(el => { el.classList.toggle('active',el.dataset.view===view); if(el.dataset.view===view) el.setAttribute('aria-current','page'); else el.removeAttribute('aria-current'); });
  $('crumb').textContent=viewNames[view];
  if (view === 'overview') renderChart();
  window.scrollTo({top:0,behavior:'smooth'});
}
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(() => { if (!$('overview').hidden) renderChart(); }, 120);
});
['detail-month','calendar-month'].forEach(id => {
  $(id).innerHTML=months.map((m,i)=>`<option value="${i}">${m} 2027</option>`).join('');
  $(id).addEventListener('change',e=>{selected=Number(e.target.value);renderSelection();});
});
document.addEventListener('click',e=>{
  const nav=e.target.closest('[data-view], [data-goto], .table-month');
  if (!nav) return;
  if (nav.classList.contains('table-month')) { selected=Number(nav.dataset.month); renderSelection(); go('calendar'); }
  else go(nav.dataset.view || nav.dataset.goto);
});
const dialog=$('assumptions-dialog');
function fillForm(values) {
  $('form-fields').innerHTML=Object.entries(fieldNames).map(([k,label]) => `<label>${label} (₹)<input name="${k}" type="number" min="0" max="10000000" step="0.01" required value="${values[k]}"></label>`).join('');
}
$('edit-plan').addEventListener('click',()=>{fillForm(plan);dialog.showModal();});
$('close-dialog').addEventListener('click',()=>dialog.close());
$('reset-plan').addEventListener('click',()=>fillForm(defaults));
$('assumptions-form').addEventListener('submit',e=>{
  e.preventDefault();
  const data=new FormData(e.target);
  Object.keys(defaults).forEach(k=>plan[k]=Number(data.get(k)));
  try { localStorage.setItem('ledger-plan-2027',JSON.stringify(plan)); } catch (_) {}
  dialog.close(); render();
});
$('export').addEventListener('click',()=>{
  const rows=[['Month','Income INR','Loan EMIs INR','Insurance INR','RD INR','Maintenance INR','Available INR'],
    ...all().map(r=>[months[r.m],r.income,r.loans,r.insurance,r.rd,r.maintenance,r.available].map(v=>typeof v==='number'?Number(v.toFixed(2)):v))];
  const blob=new Blob(['\uFEFF'+rows.map(r=>r.join(',')).join('\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob), link=document.createElement('a');
  link.href=url; link.download='ledger-2027-forecast.csv'; link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
render(); go('overview');
