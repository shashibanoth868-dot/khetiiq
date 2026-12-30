'use strict';
const $=id=>document.getElementById(id), fmt=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const DISTRICTS={ 'Kumuram Bheem Asifabad':[19.36,79.28],'Adilabad':[19.66,78.53],'Mancherial':[18.87,79.45],'Nirmal':[19.10,78.35],'Karimnagar':[18.44,79.13],'Warangal':[17.97,79.59],'Nizamabad':[18.67,78.09],'Hyderabad':[17.39,78.49],'Khammam':[17.25,80.15],'Mahabubnagar':[16.75,77.98]};
// Prices: MSP Kharif 2026-27 (CCEA/PIB 30 Sep 2026) where MSP exists; null = no MSP, farmer must fetch/enter mandi price. Yield/cost/labour = editable planning assumptions, NOT sourced farm data.
const CROPS=[
{name:'Paddy (Rice)',te:'వరి',season:['Kharif','Rabi'],ph:[5.5,7.5],water:1200,days:130,yieldQ:22,price:2441,labour:45,risk:'High water need',soils:['clay','loam'],cost:{seed:1800,land:4500,fert:6500,protect:3500,irrig:6000,labour:14000,machine:5000,pack:1200}},
{name:'Cotton',te:'పత్తి',season:['Kharif'],ph:[6,8],water:700,days:170,yieldQ:9,price:8267,labour:55,risk:'Pink bollworm, price swing',soils:['black','loam'],cost:{seed:3500,land:4000,fert:8000,protect:7000,irrig:4000,labour:17000,machine:3000,pack:1000}},
{name:'Maize',te:'మొక్కజొన్న',season:['Kharif','Rabi'],ph:[5.5,7.5],water:550,days:105,yieldQ:24,price:2410,labour:32,risk:'Fall armyworm',soils:['loam','red','black'],cost:{seed:2800,land:3800,fert:6000,protect:3000,irrig:3500,labour:10000,machine:3500,pack:800}},
{name:'Red Gram (Tur)',te:'కంది',season:['Kharif'],ph:[6,7.5],water:450,days:160,yieldQ:6,price:8450,labour:28,risk:'Pod borer, long duration',soils:['red','loam','black'],cost:{seed:2200,land:3500,fert:3500,protect:3500,irrig:2000,labour:9000,machine:2500,pack:600}},
{name:'Soybean',te:'సోయాబీన్',season:['Kharif'],ph:[6,7.5],water:500,days:100,yieldQ:8,price:5708,labour:26,risk:'Excess rain at germination',soils:['black','loam'],cost:{seed:3200,land:3500,fert:4000,protect:2800,irrig:2500,labour:8500,machine:3000,pack:700}},
{name:'Groundnut',te:'వేరుశనగ',season:['Kharif','Rabi'],ph:[6,7.5],water:500,days:115,yieldQ:9,price:7517,labour:40,risk:'Aflatoxin, digging labour',soils:['red','sandy','loam'],cost:{seed:7000,land:4000,fert:4500,protect:3000,irrig:3500,labour:13000,machine:3500,pack:900}},
{name:'Turmeric',te:'పసుపు',season:['Kharif'],ph:[5.5,7.5],water:900,days:240,yieldQ:22,price:null,labour:70,risk:'Long lock-in, rhizome rot',soils:['loam','red'],cost:{seed:18000,land:5000,fert:9000,protect:5000,irrig:7000,labour:22000,machine:4000,pack:2500}},
{name:'Chilli (Dry)',te:'మిర్చి',season:['Kharif','Rabi'],ph:[6,7.5],water:700,days:170,yieldQ:10,price:null,labour:75,risk:'Virus, very volatile price',soils:['black','loam','red'],cost:{seed:6000,land:4500,fert:11000,protect:12000,irrig:6000,labour:24000,machine:3000,pack:2000}},
{name:'Tomato',te:'టమోటా',season:['Kharif','Rabi','Summer'],ph:[6,7],water:600,days:110,yieldQ:90,price:null,labour:65,risk:'Highly perishable, price crash',soils:['loam','red'],cost:{seed:8000,land:4500,fert:10000,protect:9000,irrig:5000,labour:20000,machine:3000,pack:6000}},
{name:'Onion',te:'ఉల్లి',season:['Rabi','Kharif'],ph:[6,7.5],water:550,days:120,yieldQ:55,price:null,labour:50,risk:'Storage loss, price swing',soils:['loam','red','black'],cost:{seed:9000,land:4500,fert:8000,protect:6000,irrig:4500,labour:16000,machine:3000,pack:3500}},
{name:'Sorghum (Jowar)',te:'జొన్న',season:['Kharif','Rabi'],ph:[6,8.5],water:400,days:110,yieldQ:12,price:4023,labour:24,risk:'Shoot fly, bird damage',soils:['black','red','loam'],cost:{seed:1200,land:3200,fert:3500,protect:1800,irrig:2000,labour:7500,machine:2800,pack:600}},
{name:'Bengal Gram',te:'శనగ',season:['Rabi'],ph:[6,8],water:350,days:105,yieldQ:7,price:5875,labour:24,risk:'Pod borer, wilt',soils:['black','loam'],cost:{seed:3000,land:3200,fert:3000,protect:3000,irrig:2200,labour:8000,machine:2500,pack:600}}];
const TABS=[['home','🏠 Home'],['farm','👨‍🌾 My Farm'],['soil','🧪 Soil'],['climate','🌦️ Climate'],['planner','🤖 Crop Planner'],['portfolio','🧩 Portfolio'],['market','🏪 Market'],['calendar','📅 Calendar'],['voice','🎙️ Voice'],['tracker','📈 Tracker'],['report','📄 Report'],['expert','🧑‍🏫 Expert']];
let state=JSON.parse(localStorage.getItem('khetiiq')||'{}');
state.farm=Object.assign({name:'',village:'Mamidipally',district:'Kumuram Bheem Asifabad',acres:2,water:'Medium',irrigation:'Borewell',labour:60,budget:90000,prevCrop:'Cotton',riskPref:'Balanced'},state.farm);
state.soil=Object.assign({ph:6.8,ec:0.6,oc:0.55,n:280,p:22,k:240,texture:'loam',depth:60,drainage:'Good',testDate:'',lab:''},state.soil);
state.plan=Object.assign({season:'Kharif'},state.plan); state.plots=state.plots||[{name:'Plot 1',acres:2}]; state.outcomes=state.outcomes||[]; state.prices=state.prices||{};
function save(){localStorage.setItem('khetiiq',JSON.stringify(state))}
function go(t){document.querySelectorAll('.tab').forEach(s=>s.classList.toggle('on',s.id==='tab-'+t));document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));window.scrollTo(0,0);if(t==='report')renderReport();if(t==='portfolio')renderPortfolio()}
$('tabs').innerHTML=TABS.map(([t,l])=>`<button data-t="${t}" onclick="go('${t}')">${l}</button>`).join('');
$('modules').innerHTML=TABS.slice(1).map(([t,l])=>`<div class="card" onclick="go('${t}')"><div class="ic">${l.split(' ')[0]}</div><h3>${l.split(' ').slice(1).join(' ')}</h3><p>Open →</p></div>`).join('');
function field(label,id,val,type='text',extra=''){return `<label>${label}<input id="${id}" type="${type}" value="${val??''}" ${extra}></label>`}
function sel(label,id,opts,val){return `<label>${label}<select id="${id}">${opts.map(o=>`<option ${o===val?'selected':''}>${o}</option>`).join('')}</select></label>`}
function renderForms(){
 const f=state.farm,s=state.soil;
 $('farmForm').innerHTML=field('Farmer name','f_name',f.name)+field('Village','f_village',f.village)+sel('District','f_district',Object.keys(DISTRICTS),f.district)
 +field('Total land (acres)','f_acres',f.acres,'number','min=0.1 step=0.1')+sel('Water availability','f_water',['Low','Medium','High'],f.water)
 +sel('Irrigation source','f_irrigation',['Rainfed','Borewell','Well','Canal','Drip','Tank'],f.irrigation)
 +field('Labour available (days/season)','f_labour',f.labour,'number')+field('Budget ₹','f_budget',f.budget,'number')
 +field('Previous crop','f_prev',f.prevCrop)+sel('Risk preference','f_risk',['Safe','Balanced','High return'],f.riskPref);
 $('soilForm').innerHTML=field('pH','s_ph',s.ph,'number','step=0.1')+field('EC (dS/m)','s_ec',s.ec,'number','step=0.1')+field('Organic carbon %','s_oc',s.oc,'number','step=0.01')
 +field('Nitrogen kg/ha','s_n',s.n,'number')+field('Phosphorus kg/ha','s_p',s.p,'number')+field('Potassium kg/ha','s_k',s.k,'number')
 +sel('Soil texture','s_texture',['loam','black','red','clay','sandy'],s.texture)+field('Depth cm','s_depth',s.depth,'number')
 +sel('Drainage','s_drainage',['Good','Medium','Poor'],s.drainage)+field('Test date','s_date',s.testDate,'date')+field('Lab name','s_lab',s.lab);
 $('planForm').innerHTML=sel('Season','p_season',['Kharif','Rabi','Summer'],state.plan.season)+field('Land acres','p_acres',f.acres,'number','step=0.1')
 +field('Budget ₹','p_budget',f.budget,'number')+field('Labour days','p_labour',f.labour,'number')+sel('Water','p_water',['Low','Medium','High'],f.water);
 $('district').innerHTML=Object.keys(DISTRICTS).map(d=>`<option ${d===f.district?'selected':''}>${d}</option>`).join('');
 $('calCrop').innerHTML=CROPS.map(c=>`<option>${c.name}</option>`).join(''); $('sowDate').value=new Date().toISOString().slice(0,10);
 $('trackForm').innerHTML=sel('Crop','t_crop',CROPS.map(c=>c.name),'Maize')+field('Acres','t_acres',1,'number','step=0.1')+field('Actual cost ₹','t_cost',30000,'number')+field('Harvest quintals','t_qty',20,'number')+field('Sold price ₹/q','t_price',2200,'number')+field('Buyer','t_buyer','Mandi');
 renderPlots();renderMarket();renderOutcomes();
}
function readForms(){const v=id=>$(id)?$(id).value:'',n=id=>parseFloat(v(id))||0;
 if($('f_name'))state.farm={name:v('f_name'),village:v('f_village'),district:v('f_district'),acres:n('f_acres'),water:v('f_water'),irrigation:v('f_irrigation'),labour:n('f_labour'),budget:n('f_budget'),prevCrop:v('f_prev'),riskPref:v('f_risk')};
 if($('s_ph'))state.soil={ph:n('s_ph'),ec:n('s_ec'),oc:n('s_oc'),n:n('s_n'),p:n('s_p'),k:n('s_k'),texture:v('s_texture'),depth:n('s_depth'),drainage:v('s_drainage'),testDate:v('s_date'),lab:v('s_lab')};
 if($('p_season')){state.plan.season=v('p_season');state.farm.acres=n('p_acres')||state.farm.acres;state.farm.budget=n('p_budget');state.farm.labour=n('p_labour');state.farm.water=v('p_water')}
 save()}
function saveFarm(){readForms();renderForms();$('farmMsg').textContent='✅ Saved in this browser';soilAdvice();apiPost('/api/farms',{farm:state.farm,soil:state.soil})}
async function apiPost(path,data){try{const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(r.ok){const j=await r.json();console.log('KhetiIQ API saved',path,j.storage||'')}}catch(e){/* offline / GitHub Pages: localStorage only */}}
async function checkApi(){try{const r=await fetch('/api/health');if(!r.ok)throw 0;const j=await r.json();
 $('apiStatus').textContent='🟢 Backend live';$('apiStatus').title=j.database+' | Mandi key on server: '+(j.mandiKeyConfigured?'yes':'no')}
 catch(e){$('apiStatus').textContent='⚪ Offline/local mode'}}
function renderPlots(){$('plots').innerHTML=state.plots.map((p,i)=>`<p>${p.name}: <input type="number" step="0.1" value="${p.acres}" onchange="state.plots[${i}].acres=parseFloat(this.value)||0;save()"> acres</p>`).join('')}
function addPlot(){state.plots.push({name:'Plot '+(state.plots.length+1),acres:1});save();renderPlots()}
function soilAdvice(){const s=state.soil;let a=[];if(s.ph<5.5)a.push('Acidic soil — lime only on expert advice.');if(s.ph>8)a.push('Alkaline soil — gypsum only on expert advice.');if(s.oc<0.5)a.push('Low organic carbon — add FYM/compost.');if(s.ec>2)a.push('High EC / salinity risk.');if(!s.testDate)a.push('⚠️ No soil test date — confidence low, get lab test.');
 $('soilAdvice').innerHTML='<h3>Soil notes</h3>'+(a.length?a.map(x=>`<p>• ${x}</p>`).join(''):'<p>✅ No major flag from entered values.</p>')}
$('soilFile').onchange=e=>{const f=e.target.files[0];if(f&&f.type.startsWith('image'))$('soilPreview').src=URL.createObjectURL(f)};
const waterMM={Low:450,Medium:750,High:1300};
function evaluate(c){readForms();const f=state.farm,s=state.soil,acres=f.acres||1;
 const price=state.prices[c.name]||c.price||0, priceSrc=state.prices[c.name]?'Your entered / mandi price':(c.price?'MSP 2026-27 (CCEA/PIB)':'No MSP — enter mandi price'), transport=(parseFloat($('dist')?.value)||18)*(parseFloat($('transRate')?.value)||4);
 const costAcre=Object.values(c.cost).reduce((a,b)=>a+b,0);
 const scen={conservative:{y:.75,p:.85,c:1.1},expected:{y:1,p:1,c:1},optimistic:{y:1.15,p:1.15,c:.95}};
 const out={};for(const k in scen){const q=c.yieldQ*scen[k].y*acres*0.95,rev=q*Math.max(price-transport,0)*scen[k].p,cost=costAcre*acres*scen[k].c;out[k]={q,rev,cost,net:rev-cost}}
 const reasons=[],fails=[];
 if(!c.season.includes(state.plan.season))fails.push('Not '+state.plan.season+' season');else reasons.push('Season fits');
 if(s.ph<c.ph[0]||s.ph>c.ph[1])fails.push(`pH ${s.ph} outside ${c.ph[0]}–${c.ph[1]}`);else reasons.push('pH fits');
 if(c.water>waterMM[f.water])fails.push(`Needs ~${c.water}mm water, you have ${f.water}`);else reasons.push('Water fits');
 if(!c.soils.includes(s.texture))fails.push('Soil texture not ideal');else reasons.push('Soil fits');
 if(!price)fails.push('No price yet — fetch/enter mandi price in Market tab (no MSP for this crop)'); if(costAcre*acres>f.budget)fails.push('Over budget'); if(c.labour*acres>f.labour)fails.push('Labour shortage');
 if(state.farm.prevCrop&&c.name.toLowerCase().includes(state.farm.prevCrop.toLowerCase().split(' ')[0]))fails.push('Same as previous crop — rotation risk');
 const score=Math.max(0,100-fails.length*22)+(out.expected.net>0?10:-15)-(c.labour>60?8:0);
 return{c,price,priceSrc,transport,costAcre,out,reasons,fails,score,breakEven:out.expected.cost/Math.max(out.expected.q,1),eligible:fails.length===0}}
let lastResults=[];
function analyse(){readForms();lastResults=CROPS.map(evaluate).sort((a,b)=>(b.eligible-a.eligible)||b.score-a.score||b.out.expected.net-a.out.expected.net);
 const top=lastResults.find(r=>r.eligible)||lastResults[0];
 $('summary').innerHTML=`<div class="panel"><h3>🏆 Top suitable: ${top.c.name} (${top.c.te})</h3>
<p>Expected net <span class="money ${top.out.expected.net<0?'neg':''}">${fmt(top.out.expected.net)}</span> for ${state.farm.acres} acre • Break-even ${fmt(top.breakEven)}/q • Price used ${fmt(top.price)}/q (${top.priceSrc}) • ${top.c.days} days • Labour ${Math.round(top.c.labour*state.farm.acres)} days</p>
<p class="warn">⚠️ Downside (conservative) scenario: ${fmt(top.out.conservative.net)} — this is NOT a prediction. It answers: <b>“if yield falls 25%, selling price falls 15% and costs rise 10%, how much do I lose/gain?”</b> ${top.out.conservative.net<0?`Here it means a possible <b>loss of ${fmt(-top.out.conservative.net)}</b> in a bad season — check if your family can bear that loss before choosing this crop.`:'Even in that bad-season case this plan stays positive on these assumptions.'} Expected case uses the yield/cost assumptions below — edit prices in Market tab with real mandi rates.</p></div>`;
 $('results').innerHTML=lastResults.map(r=>`<div class="panel crop ${r.eligible?'':'fail'}"><h3>${r.c.name} <small>${r.c.te}</small> <span class="badge ${r.eligible?'good':'bad'}">${r.eligible?'Eligible':'Not recommended'}</span> <span class="badge mid">Score ${Math.round(r.score)}</span></h3>
 <p>✅ ${r.reasons.join(' • ')||'—'}${r.fails.length?'<br>❌ '+r.fails.join(' • '):''}</p>
 <table><tr><th>Scenario</th><th>Saleable q</th><th>Revenue</th><th>Cost</th><th>Net</th></tr>
 ${Object.entries(r.out).map(([k,o])=>`<tr><td>${{conservative:'Conservative (downside: yield −25%, price −15%, cost +10%)',expected:'Expected',optimistic:'Optimistic'}[k]}</td><td>${o.q.toFixed(1)}</td><td>${fmt(o.rev)}</td><td>${fmt(o.cost)}</td><td class="${o.net<0?'neg':''}"><b>${fmt(o.net)}</b></td></tr>`).join('')}</table>
 <p>Price ${fmt(r.price)}/q (${r.priceSrc}) − transport ${fmt(r.transport)}/q • Break-even <b>${fmt(r.breakEven)}/q</b> • Water ~${r.c.water}mm • Labour ${r.c.labour}/acre • Risk: ${r.c.risk}</p>
 <details><summary>Cost breakup / acre (${fmt(r.costAcre)})</summary><p>${Object.entries(r.c.cost).map(([k,v])=>k+': '+fmt(v)).join(' • ')}</p></details></div>`).join('');
 drawChart();soilAdvice();renderReport();return lastResults}
function drawChart(){const cv=$('chart');if(!cv)return;const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);const data=lastResults.filter(r=>r.eligible).slice(0,6);if(!data.length)return;
 const max=Math.max(...data.map(r=>Math.abs(r.out.expected.net)),1);x.font='13px sans-serif';
 data.forEach((r,i)=>{const w=Math.abs(r.out.expected.net)/max*520,y=25+i*48;x.fillStyle='#24301f';x.fillText(r.c.name.split(' ')[0],10,y+16);x.fillStyle=r.out.expected.net>=0?'#5b8c3e':'#c0392b';x.fillRect(150,y,w,24);x.fillStyle='#24301f';x.fillText(fmt(r.out.expected.net),160+w,y+16)});x.fillText('Expected net return (MSP/mandi price, planning yield & cost)',10,310)}
function renderPortfolio(){if(!lastResults.length)analyse();const elig=lastResults.filter(r=>r.eligible).slice(0,4);if(elig.length<2){$('portfolio').innerHTML='<div class="panel">Not enough eligible crops — change season/water/budget.</div>';return}
 const f=state.farm,plans=[['Plan A — Higher return',[[elig[0],.6],[elig[1],.4]]],['Plan B — Lower investment',[[elig[elig.length-1],.5],[elig[1],.5]]],['Plan C — Lower labour',[[[...elig].sort((a,b)=>a.c.labour-b.c.labour)[0],.6],[elig[0],.4]]],['Plan D — Diversified',elig.slice(0,3).map(r=>[r,1/3])]];
 $('portfolio').innerHTML=plans.map(([name,parts])=>{let net=0,cost=0,lab=0,water=0;const rows=parts.map(([r,share])=>{const a=f.acres*share;net+=r.out.expected.net*share;cost+=r.costAcre*a;lab+=r.c.labour*a;water+=r.c.water*share;return `<tr><td>${r.c.name}</td><td>${a.toFixed(2)} acre</td><td>${r.c.days} days</td></tr>`}).join('');
 return `<div class="panel"><h3>${name}</h3><table>${rows}</table><p>Expected net <b class="money">${fmt(net)}</b> • Cost ${fmt(cost)} ${cost>f.budget?'<span class="neg">over budget</span>':'✅ within budget'} • Labour ${Math.round(lab)} days • Avg water ${Math.round(water)}mm</p></div>`}).join('')}
function renderMarket(){$('marketTable').innerHTML='<table><tr><th>Crop</th><th>Price ₹/q used</th><th>Source</th><th>Season</th></tr>'+CROPS.map(c=>`<tr><td>${c.name}</td><td><input type="number" placeholder="Enter mandi price" value="${state.prices[c.name]||c.price||''}" onchange="state.prices['${c.name}']=parseFloat(this.value)||0;save()"></td><td>${state.prices[c.name]?'Your entered / mandi':(c.price?'MSP 2026-27':'No MSP — fetch mandi price above')}</td><td>${c.season.join('/')}</td></tr>`).join('')+'</table>';
 const k=localStorage.getItem('khetiiq-mandi-key'); if(k&&$('mandiKey'))$('mandiKey').value=k}
const MANDI_MAP={'Paddy':'Paddy (Rice)','Cotton':'Cotton','Maize':'Maize','Arhar':'Red Gram (Tur)','Tur':'Red Gram (Tur)','Soyabean':'Soybean','Soybean':'Soybean','Groundnut':'Groundnut','Jowar':'Sorghum (Jowar)','Gram':'Bengal Gram','Turmeric':'Turmeric','Dry Chillies':'Chilli (Dry)','Chilli':'Chilli (Dry)','Tomato':'Tomato','Onion':'Onion'};
async function fetchMandi(){const key=$('mandiKey').value.trim(),st=$('mandiState').value.trim()||'Telangana';
 if(!key){$('mandiMsg').textContent='⚠️ Paste your free data.gov.in API key first (register at data.gov.in). No fake prices shown.';return}
 localStorage.setItem('khetiiq-mandi-key',key);$('mandiMsg').textContent='Fetching Agmarknet daily prices…';
 try{let j;try{j=await(await fetch('/api/mandi?state='+encodeURIComponent(st)+'&key='+encodeURIComponent(key))).json()}catch(e){j={}}
  if(!j.records){const u='https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key='+encodeURIComponent(key)+'&format=json&limit=1000&filters[state]='+encodeURIComponent(st);j=await(await fetch(u)).json()}
  const recs=j.records||[];
  if(!recs.length){$('mandiMsg').textContent='No records returned for '+st+' today — check key/state spelling.';return}
  const rows=recs.filter(r=>MANDI_MAP[r.commodity]).slice(0,60);
  $('mandiMsg').textContent='✅ '+recs.length+' records, source data.gov.in/Agmarknet, fetched '+new Date().toLocaleString('en-IN');
  $('mandiResults').innerHTML='<table><tr><th>Market</th><th>Commodity</th><th>Modal ₹/q</th><th>Arrival date</th><th></th></tr>'+rows.map(r=>`<tr><td>${r.market}, ${r.district}</td><td>${r.commodity}</td><td>${r.modal_price}</td><td>${r.arrival_date}</td><td><button class="ghost" onclick="applyMandi('${MANDI_MAP[r.commodity]}',${parseFloat(r.modal_price)||0})">Use price</button></td></tr>`).join('')+'</table><p>Daily mandi modal price — confirm at market before selling.</p>'}
 catch(e){$('mandiMsg').textContent='⚠️ Mandi fetch failed — check key/internet. MSP reference prices still shown below.'}}
function applyMandi(crop,price){if(price>0){state.prices[crop]=price;save();renderMarket();analyse();alert(crop+' price set to '+fmt(price)+'/q from Agmarknet')}}
async function loadWeather(lat,lon,label){const d=$('district').value;if(lat===undefined)[lat,lon]=DISTRICTS[d];
 $('weather').innerHTML='Loading live weather…';
 try{const u=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=7&past_days=7`;
 const j=await(await fetch(u)).json(),dy=j.daily,cu=j.current,pastRain=dy.precipitation_sum.slice(0,7).reduce((a,b)=>a+(b||0),0);
 $('weather').innerHTML=`<p><b>Now:</b> ${cu.temperature_2m}°C, humidity ${cu.relative_humidity_2m}%, rain ${cu.precipitation}mm, wind ${cu.wind_speed_10m} km/h (${cu.time.replace('T',' ')})</p>
 <p>Source: Open-Meteo live API • ${label||d} (${lat.toFixed(4)}, ${lon.toFixed(4)}) • Fetched ${new Date().toLocaleString('en-IN')} • Rain last 7 days: ${pastRain.toFixed(1)}mm</p>
 <table><tr><th>Date</th><th>Max/Min °C</th><th>Rain mm</th><th>Rain chance</th></tr>${dy.time.slice(7).map((t,i)=>`<tr><td>${t}</td><td>${dy.temperature_2m_max[i+7]} / ${dy.temperature_2m_min[i+7]}</td><td>${dy.precipitation_sum[i+7]}</td><td>${dy.precipitation_probability_max[i+7]??'-'}%</td></tr>`).join('')}</table>
 <p class="warn">7-day forecast only — full-season outlook needs IMD seasonal data (not connected).</p>`}
 catch(e){$('weather').innerHTML='⚠️ Weather load failed — check internet. No stale data shown.'}}
async function fetchSoilGrids(lat,lon){try{
 const u=`https://rest.isric.org/soilgrids/v2.0/properties/query?lon=${lon}&lat=${lat}&property=phh2o&property=soc&property=clay&property=sand&property=silt&depth=0-5cm&value=mean`;
 const j=await(await fetch(u)).json(),L={};(j.properties.layers||[]).forEach(x=>L[x.name]=x.depths[0].values.mean);
 if(L.phh2o==null)return;const ph=(L.phh2o/10).toFixed(1),oc=L.soc!=null?(L.soc/100).toFixed(2):null;
 const clay=L.clay/10,sand=L.sand/10;let tex=clay>40?'clay':sand>65?'sandy':clay>27?'loam':'red';
 state.soil.ph=parseFloat(ph);if(oc)state.soil.oc=parseFloat(oc);state.soil.texture=tex;save();renderForms();
 $('locBox').innerHTML+='<p>🧪 <b>ISRIC SoilGrids estimate (250m modelled, not lab test):</b> pH '+ph+(oc?', organic carbon '+oc+'%':'')+', clay '+clay.toFixed(0)+'%, sand '+sand.toFixed(0)+'% → texture set to '+tex+' in Soil tab. Confirm with soil lab report.</p>'}
 catch(e){}}
function geoWeather(){if(!navigator.geolocation){alert('GPS not supported in this browser');return}
 $('locBox').innerHTML='📍 Fetching GPS location… allow permission.';
 navigator.geolocation.getCurrentPosition(async p=>{const{latitude:lat,longitude:lon,accuracy}=p.coords;
  let place='';try{const g=await(await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`)).json();
   place=[g.locality,g.city,g.principalSubdivision].filter(Boolean).join(', ');
   if(g.locality)state.farm.village=g.locality;save()}catch(e){}
  $('locBox').innerHTML=`<p>✅ <b>Current location:</b> ${place||'GPS point'}<br>Lat ${lat.toFixed(6)}, Lon ${lon.toFixed(6)} • Accuracy ±${Math.round(accuracy)}m • ${new Date(p.timestamp).toLocaleString('en-IN')}<br>
  <a href="https://www.google.com/maps?q=${lat},${lon}" target="_blank" rel="noopener">🗺️ Open in Google Maps</a></p>`;
  loadWeather(lat,lon,place||'GPS location');fetchSoilGrids(lat,lon)},
  e=>{$('locBox').innerHTML='⚠️ Location permission denied/unavailable — search your village below or pick district.'},
  {enableHighAccuracy:true,timeout:15000,maximumAge:60000})}
async function searchPlace(){const q=$('placeQ').value.trim();if(!q)return;$('locBox').innerHTML='Searching place…';
 try{const j=await(await fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(q)+'&count=5&language=en&format=json')).json();
  const r=(j.results||[]).find(x=>x.country_code==='IN')||(j.results||[])[0];
  if(!r){$('locBox').innerHTML='⚠️ Place not found — try mandal/district name.';return}
  const label=[r.name,r.admin3,r.admin2,r.admin1].filter(Boolean).join(', ');
  $('locBox').innerHTML=`<p>✅ <b>${label}</b> (${r.latitude.toFixed(4)}, ${r.longitude.toFixed(4)}) — source Open-Meteo Geocoding<br><a href="https://www.google.com/maps?q=${r.latitude},${r.longitude}" target="_blank" rel="noopener">🗺️ Open in Google Maps</a></p>`;
  loadWeather(r.latitude,r.longitude,label);fetchSoilGrids(r.latitude,r.longitude)}
 catch(e){$('locBox').innerHTML='⚠️ Place search failed — check internet.'}}
function renderCalendar(){const c=CROPS.find(x=>x.name===$('calCrop').value),start=new Date($('sowDate').value||Date.now());
 const tasks=[[0,'Land preparation & sowing'],[7,'Germination check'],[20,'First weeding / gap filling'],[30,'Nutrient application (expert dose only)'],[45,'Irrigation & pest scouting'],[Math.round(c.days*.6),'Mid-season irrigation, labour planning'],[c.days-10,'Harvest preparation, buyer confirmation'],[c.days,'Harvest & sale — record actuals in Tracker']];
 $('calendar').innerHTML=`<div class="panel"><h3>${c.name} — ${c.days} days, labour ~${c.labour} days/acre, water ~${c.water}mm</h3><table>${tasks.map(([d,t])=>{const dt=new Date(start);dt.setDate(dt.getDate()+d);return `<tr><td>${dt.toLocaleDateString('en-IN')}</td><td>Day ${d}</td><td>${t}</td></tr>`}).join('')}</table><p>Drip/mulching: consider only where suitable &amp; economical. Mechanise/share machinery for peak tasks.</p></div>`}
function reportText(){if(!lastResults.length)analyse();const t=lastResults.find(r=>r.eligible)||lastResults[0];
 return `KhetiIQ Report — ${state.farm.village}, ${state.farm.district}, ${state.farm.acres} acre, ${state.plan.season}. Top crop ${t.c.name}. Expected net ${fmt(t.out.expected.net)}, conservative ${fmt(t.out.conservative.net)}, break-even ${fmt(t.breakEven)} per quintal. Prices: MSP 2026-27 / mandi; yield & cost are planning assumptions, expert validation required.`}
function renderReport(){$('reportBox').innerHTML=`<h3>${reportText()}</h3><p>Soil pH ${state.soil.ph}, texture ${state.soil.texture}, test date ${state.soil.testDate||'not entered ⚠️'} • Budget ${fmt(state.farm.budget)} • Labour ${state.farm.labour} days • Water ${state.farm.water}</p><p>Input shopping list &amp; calendar: see top crop cost breakup and Calendar tab.</p>`}
function speakReport(){const u=new SpeechSynthesisUtterance(reportText());u.lang=$('lang').value==='te'?'te-IN':'en-IN';speechSynthesis.speak(u)}
function askVoice(){const q=$('voiceQ').value.toLowerCase();if(!lastResults.length)analyse();const t=lastResults.find(r=>r.eligible)||lastResults[0];let a=reportText();
 if(q.includes('risk'))a=`Main risk for ${t.c.name}: ${t.c.risk}. Conservative net ${fmt(t.out.conservative.net)}.`;
 else if(q.includes('water'))a=`${t.c.name} needs about ${t.c.water} mm water. Your availability: ${state.farm.water}.`;
 else if(q.includes('market')||q.includes('price'))a=`Price used ${fmt(t.price)} per quintal (${t.priceSrc}). Fetch today's mandi price in Market tab.`;
 else if(q.includes('profit'))a=`Expected net ${fmt(t.out.expected.net)}, break-even ${fmt(t.breakEven)} per quintal. Not guaranteed.`;
 $('voiceAns').innerHTML=`<div class="panel">${a}</div>`;const u=new SpeechSynthesisUtterance(a);u.lang='en-IN';speechSynthesis.speak(u)}
function startListening(){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){alert('Voice recognition not supported in this browser');return}
 const r=new R();r.lang='te-IN';r.onresult=e=>{$('voiceQ').value=e.results[0][0].transcript;askVoice()};r.start()}
function addOutcome(){const cost=parseFloat($('t_cost').value)||0,qty=parseFloat($('t_qty').value)||0,price=parseFloat($('t_price').value)||0;
 const _o={crop:$('t_crop').value,acres:$('t_acres').value,cost,qty,price,buyer:$('t_buyer').value,net:qty*price-cost,date:new Date().toISOString().slice(0,10)};state.outcomes.push(_o);save();renderOutcomes();apiPost('/api/outcomes',_o)}
function renderOutcomes(){$('outcomes').innerHTML=state.outcomes.length?'<div class="panel"><table><tr><th>Date</th><th>Crop</th><th>Cost</th><th>Sale</th><th>Actual net</th></tr>'+state.outcomes.map(o=>`<tr><td>${o.date}</td><td>${o.crop}</td><td>${fmt(o.cost)}</td><td>${o.qty}q × ${fmt(o.price)}</td><td><b>${fmt(o.net)}</b></td></tr>`).join('')+'</table><p>Compare with forecast to improve local data (with your consent).</p></div>':'<p>No outcomes yet.</p>'}
function exportJSON(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({state,results:lastResults.map(r=>({crop:r.c.name,net:r.out.expected.net,eligible:r.eligible}))},null,2)],{type:'application/json'}));a.download='khetiiq-report.json';a.click()}
function shareReport(){navigator.share?navigator.share({title:'KhetiIQ Report',text:reportText()}):alert(reportText())}
function flagExpert(){state.expertFlag=$('expertNote').value;save();$('expertMsg').textContent='✅ Saved locally for expert review'}
const I18N={te:{tag:'పంట వేయకముందే లాభం తెలుసుకోండి',hero:'మీ పొలానికి ఏ పంట సరైనది?',herop:'నేల + నీరు + బడ్జెట్ + కూలీలు + మార్కెట్ — నికర లాభం, బ్రేక్-ఈవెన్, రిస్క్.',start:'పంట విశ్లేషణ మొదలుపెట్టండి →',listen:'తెలుగులో వినండి'},
hi:{tag:'बुवाई से पहले फसल लाभ जानें',hero:'आपके खेत के लिए कौन-सी फसल सही है?',herop:'मिट्टी + पानी + बजट + मजदूरी + बाजार — शुद्ध लाभ और जोखिम।',start:'फसल विश्लेषण शुरू करें →',listen:'सुनें'}};
$('lang').onchange=e=>{const d=I18N[e.target.value];document.querySelectorAll('[data-i]').forEach(el=>{if(!el.dataset.en)el.dataset.en=el.innerHTML;el.innerHTML=d?.[el.dataset.i]||el.dataset.en})};
let deferred;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('installBtn').hidden=false});
$('installBtn').onclick=()=>deferred?.prompt();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
renderForms();analyse();go('home');checkApi();if(location.hash)go(location.hash.slice(1));
