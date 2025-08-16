// Simple helper
const $ = (id) => document.getElementById(id);

function currency(n){
  if(n===null || n===undefined || isNaN(n)) return '$—';
  return n.toLocaleString('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0});
}

// Load suggestions DB (window.ISSUES_DB)
function suggestIssues(){
  const make = $('#make').value.trim().toLowerCase();
  const model = $('#model').value.trim().toLowerCase();
  const year = parseInt($('#year').value, 10);

  let hits = [];
  if (window.ISSUES_DB){
    // exact make+model
    const key = `${make}|${model}`;
    if (window.ISSUES_DB[key]) hits = hits.concat(window.ISSUES_DB[key]);
    // make-only
    if (window.ISSUES_DB[make]) hits = hits.concat(window.ISSUES_DB[make]);
    // generic age/mileage
    if (year){
      const age = (new Date()).getFullYear() - year;
      if (age > 10) hits.push('Aging rubber components (hoses, bushings)');
    }
  }
  hits = [...new Set(hits)]; // unique
  if (!hits.length){
    alert('No model-specific items found. Generic list is already shown; add your own in "Other Issues".');
    return;
  }
  const other = $('#otherIssues');
  const prefix = other.value.trim() ? '\n' : '';
  other.value = other.value + prefix + hits.map(h => `• ${h}`).join('\n');
}

// Value calculation (very heuristic)
// Base retail = 35,000 for 0-3 yrs, 22,000 for 4-7, 14,000 for 8-11, 9,000 for 12-15, 6,500 for older
// Adjust for mileage: -$300 per 10k over 60k; +$200 per 10k under 60k (cap +/-$3k)
// Condition multipliers: Excellent +8%, Good baseline, Fair -8%, Poor -15%
// Wholesale = Retail - (Recon + Other + Profit + cushion 500)
function calcValues(){
  const year = parseInt($('#year').value || '0', 10);
  const mileage = parseInt($('#mileage').value || '0', 10);
  const condition = $('#condition').value;
  const recon = parseFloat($('#recon').value || '0');
  const other = parseFloat($('#otherCosts').value || '0');
  const profit = parseFloat($('#profit').value || '0');

  const age = (new Date()).getFullYear() - year;
  let base;
  if (age <= 3) base = 35000;
  else if (age <= 7) base = 22000;
  else if (age <= 11) base = 14000;
  else if (age <= 15) base = 9000;
  else base = 6500;

  // Mileage adj vs 60k
  let mAdj = 0;
  if (mileage > 60000){
    mAdj = -300 * Math.floor((mileage - 60000)/10000);
  } else {
    mAdj = 200 * Math.floor((60000 - mileage)/10000);
  }
  mAdj = Math.max(-3000, Math.min(3000, mAdj));

  // Condition
  let cMul = 1.0;
  if (condition === 'Excellent') cMul = 1.08;
  else if (condition === 'Good') cMul = 1.00;
  else if (condition === 'Fair') cMul = 0.92;
  else if (condition === 'Poor') cMul = 0.85;

  let retail = Math.max(1500, Math.round((base + mAdj) * cMul));
  const wholesale = Math.max(500, retail - Math.round(recon + other + profit + 500));
  const gross = Math.max(0, retail - (wholesale + recon + other));

  $('#retail').textContent = currency(retail);
  $('#wholesale').textContent = currency(wholesale);
  $('#gross').textContent = currency(gross);
  return {retail, wholesale, gross};
}

function gatherForm(){
  const issuesChecked = [...document.querySelectorAll('.ci:checked')].map(i => i.value);
  return {
    vin: $('#vin').value.trim(),
    year: $('#year').value.trim(),
    make: $('#make').value.trim(),
    model: $('#model').value.trim(),
    trim: $('#trim').value.trim(),
    mileage: $('#mileage').value.trim(),
    trans: $('#trans').value,
    drivetrain: $('#drivetrain').value,
    notes: $('#notes').value.trim(),
    issuesChecked,
    otherIssues: $('#otherIssues').value.trim(),
    condition: $('#condition').value,
    recon: $('#recon').value.trim(),
    otherCosts: $('#otherCosts').value.trim(),
    profit: $('#profit').value.trim(),
  };
}

function fillPrint(){
  const vals = calcValues();
  const d = gatherForm();

  const area = document.querySelector('#printArea');
  const today = new Date().toLocaleString();
  area.innerHTML = `
    <div class="print-header">
      <div>
        <h2>Appraisal Report</h2>
        <small class="muted">${today}</small>
      </div>
      <div>
        <strong>OpenSource Autos</strong><br/>
        4801 Lamar Ave, Mission, KS 66202<br/>
        <small class="muted">Internal Use</small>
      </div>
    </div>

    <div class="print-grid">
      <div class="print-section">
        <h3>Vehicle</h3>
        <div>VIN: <strong>${d.vin || '-'}</strong></div>
        <div>Year/Make/Model: <strong>${d.year || '-'} ${d.make || ''} ${d.model || ''}</strong></div>
        <div>Trim: <strong>${d.trim || '-'}</strong></div>
        <div>Mileage: <strong>${d.mileage || '-'}</strong></div>
        <div>Trans/Drivetrain: <strong>${d.trans || '-'} / ${d.drivetrain || '-'}</strong></div>
      </div>
      <div class="print-section">
        <h3>Condition & Costs</h3>
        <div>Condition: <strong>${d.condition}</strong></div>
        <div>Recon: <strong>${currency(parseFloat(d.recon||'0'))}</strong></div>
        <div>Transport/Other: <strong>${currency(parseFloat(d.otherCosts||'0'))}</strong></div>
        <div>Target Profit: <strong>${currency(parseFloat(d.profit||'0'))}</strong></div>
      </div>
    </div>

    <div class="print-section">
      <h3>Common Issues</h3>
      <div>${(d.issuesChecked||[]).map(x=>`• ${x}`).join('<br/>') || '<em>None selected</em>'}</div>
      ${d.otherIssues ? `<div style="margin-top:8px;white-space:pre-wrap">${d.otherIssues}</div>` : ''}
    </div>

    <div class="print-section">
      <h3>Notes</h3>
      <div style="white-space:pre-wrap">${d.notes || '-'}</div>
    </div>

    <div class="print-section print-values">
      <div class="box"><div>Wholesale Offer</div><div style="font-weight:800;font-size:20px">${currency(vals.wholesale)}</div></div>
      <div class="box"><div>Retail Asking</div><div style="font-weight:800;font-size:20px">${currency(vals.retail)}</div></div>
      <div class="box"><div>Expected Front-End Gross</div><div style="font-weight:800;font-size:20px">${currency(vals.gross)}</div></div>
    </div>
  `;
}

function saveLocal(){
  const data = gatherForm();
  localStorage.setItem('appraisal:last', JSON.stringify(data));
  alert('Saved this appraisal in your browser.');
}
function loadLocal(){
  const raw = localStorage.getItem('appraisal:last');
  if(!raw){ alert('No saved appraisal found.'); return;}
  const d = JSON.parse(raw);
  $('#vin').value = d.vin||'';
  $('#year').value = d.year||'';
  $('#make').value = d.make||'';
  $('#model').value = d.model||'';
  $('#trim').value = d.trim||'';
  $('#mileage').value = d.mileage||'';
  $('#trans').value = d.trans||'';
  $('#drivetrain').value = d.drivetrain||'';
  $('#notes').value = d.notes||'';
  document.querySelectorAll('.ci').forEach(el => el.checked = (d.issuesChecked||[]).includes(el.value));
  $('#otherIssues').value = d.otherIssues||'';
  $('#condition').value = d.condition||'Good';
  $('#recon').value = d.recon||'';
  $('#otherCosts').value = d.otherCosts||'';
  $('#profit').value = d.profit||'';
}

function clearForm(){
  if(!confirm('Clear all fields?')) return;
  document.querySelectorAll('input, textarea').forEach(el => {
    if(el.type === 'file') el.value = null;
    else el.value = '';
  });
  document.querySelectorAll('select').forEach(el => el.value='');
  document.querySelectorAll('.ci').forEach(el => el.checked=false);
  $('#condition').value = 'Good';
  $('#retail').textContent = '$—';
  $('#wholesale').textContent = '$—';
  $('#gross').textContent = '$—';
}

function printPdf(){
  fillPrint();
  window.print();
}


// --- Simple AI-ish analysis of pasted Carfax/service text ---
// Heuristics: looks for keywords, infers missing major services by mileage,
// and merges model-specific known problems from ISSUES_DB.
function analyzeCarfax(){
  const text = ($('#carfaxText').value || '').toLowerCase();
  const mileage = parseInt($('#mileage').value || '0', 10);
  const make = ($('#make').value || '').toLowerCase();
  const model = ($('#model').value || '').toLowerCase();
  const year = parseInt($('#year').value || '0', 10);

  let foundMajor = [];
  let warnings = [];
  let dueSoon = [];

  // Keyword scans for major events
  const hit = (k) => text.includes(k);
  if (hit('engine replaced') || hit('engine rebuild')) foundMajor.push('Engine replacement noted');
  if (hit('transmission replaced') || hit('trans overhaul') || hit('transmission rebuild')) foundMajor.push('Transmission replacement/rebuild noted');
  if (hit('head gasket') || hit('coolant intrusion')) foundMajor.push('Head gasket / coolant intrusion event noted');
  if (hit('airbag recall') || hit('safety recall')) warnings.push('Open safety recall mentioned');
  if (hit('accident reported') || hit('structural damage')) warnings.push('Accident/structural damage flagged');

  // Service items completed
  const completed = [];
  if (hit('timing belt replaced')) completed.push('Timing belt replaced');
  if (hit('spark plug') && (hit('replaced') || hit('changed'))) completed.push('Spark plugs replaced');
  if (hit('transmission fluid') && (hit('flush') || hit('service') || hit('changed'))) completed.push('Transmission service done');
  if (hit('coolant') && (hit('flush') || hit('service') || hit('changed'))) completed.push('Coolant service done');
  if (hit('brake pad') && (hit('replaced') || hit('changed'))) completed.push('Brake pads replaced');
  if (hit('brake rotor') && (hit('replaced') || hit('changed'))) completed.push('Brake rotors replaced');

  // Inference: due/overdue by mileage if not seen completed
  if (mileage >= 100000 && !completed.includes('Spark plugs replaced')) dueSoon.push('Spark plugs due (~100k)');
  if (mileage >= 120000 && !completed.includes('Transmission service done')) dueSoon.push('ATF service recommended (~60–120k depending on model)');
  if (mileage >= 120000 && !completed.includes('Coolant service done')) dueSoon.push('Coolant service due (~100–120k)');
  if (mileage >= 90000 && !completed.includes('Brake pads replaced')) dueSoon.push('Inspect brakes (wear likely by 90–110k)');

  // Pull known problems for this make/model
  let known = [];
  if (window.ISSUES_DB){
    const key = `${make}|${model}`;
    if (window.ISSUES_DB[key]) known = known.concat(window.ISSUES_DB[key]);
    if (window.ISSUES_DB[make]) known = known.concat(window.ISSUES_DB[make]);
  }
  known = [...new Set(known)];

  // Special case examples based on year/model (simple heuristics)
  if (make==='ford' && model==='escape' && year>=2009 && year<=2016){
    known.push('6F35 transmission harsh shift/flare (2009–2016)');
  }

  const results = {
    major_events: foundMajor,
    warnings,
    completed_services: completed,
    inferred_due: dueSoon,
    known_problems: [...new Set(known)]
  };

  const out = [];
  if (results.major_events.length) out.push(`<h4>Major Events</h4><ul>` + results.major_events.map(i=>`<li>${i}</li>`).join('') + `</ul>`);
  if (results.warnings.length) out.push(`<h4>Warnings</h4><ul>` + results.warnings.map(i=>`<li>${i}</li>`).join('') + `</ul>`);
  if (results.completed_services.length) out.push(`<h4>Completed Services (from text)</h4><ul>` + results.completed_services.map(i=>`<li>${i}</li>`).join('') + `</ul>`);
  if (results.inferred_due.length) out.push(`<h4>Due / Overdue Soon (inferred)</h4><ul>` + results.inferred_due.map(i=>`<li>${i}</li>`).join('') + `</ul>`);
  if (results.known_problems.length) out.push(`<h4>Known Problems to Check</h4><ul>` + results.known_problems.map(i=>`<li>${i}</li>`).join('') + `</ul>`);
  if (!out.length) out.push(`<div class="muted">No notable findings. Try adding mileage and pasting Carfax text.</div>`);

  const scanDiv = document.querySelector('#scanResults');
  scanDiv.innerHTML = out.join('<hr/>');

  // Store last results for 'pushFindings'
  window._lastScan = results;
}

function pushFindingsToOther(){
  const r = window._lastScan;
  if (!r){
    alert('Run Analyze first.');
    return;
  }
  const lines = [];
  if (r.major_events?.length) lines.push('Major events:', ...r.major_events.map(x=>'• '+x));
  if (r.warnings?.length) lines.push('Warnings:', ...r.warnings.map(x=>'• '+x));
  if (r.inferred_due?.length) lines.push('Due/Overdue:', ...r.inferred_due.map(x=>'• '+x));
  if (r.known_problems?.length) lines.push('Known problems:', ...r.known_problems.map(x=>'• '+x));
  const other = $('#otherIssues');
  const prefix = other.value.trim() ? '\n' : '';
  other.value = other.value + prefix + lines.join('\n');
  alert('Findings added to Other Issues.');
}

// Wire up events
document.addEventListener('DOMContentLoaded', () => {
  const ac = document.querySelector('#analyzeCarfax');
  if (ac) ac.addEventListener('click', analyzeCarfax);
  const pf = document.querySelector('#pushFindings');
  if (pf) pf.addEventListener('click', pushFindingsToOther);

  $('#calcBtn').addEventListener('click', calcValues);
  $('#saveLocal').addEventListener('click', saveLocal);
  $('#loadLocal').addEventListener('click', loadLocal);
  $('#clearForm').addEventListener('click', clearForm);
  $('#printPdf').addEventListener('click', printPdf);
  document.querySelector('#suggestIssues').addEventListener('click', suggestIssues);
});
