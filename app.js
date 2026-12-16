/* Buildless UI. All displayed training metrics come from APEX in training.js. */
(() => {
  'use strict';
  const D=window.APEX, $=s=>document.querySelector(s);
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const numberFormat=new Intl.NumberFormat('en-US',{maximumFractionDigits:4});
  const fmt=x=>numberFormat.format(x);
  const pace=seconds=>D.formatPace(seconds);
  const duration=s=>{s=Math.round(s);return `${Math.floor(s/3600)?Math.floor(s/3600)+':':''}${Math.floor(s/3600)?String(Math.floor(s%3600/60)).padStart(2,'0'):Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;};
  const raceFinish=seconds=>{
    const milliseconds=Math.round(seconds*1000);
    const fraction=String(milliseconds%1000).padStart(3,'0').replace(/0+$/,'');
    return duration(Math.floor(milliseconds/1000))+(fraction?'.'+fraction:'');
  };
  const dateFormats=new Map();
  const date=(iso,options={month:'short',day:'numeric'})=>{
    const key=JSON.stringify(options);
    if(!dateFormats.has(key))dateFormats.set(key,new Intl.DateTimeFormat('en-US',{timeZone:'UTC',...options}));
    return dateFormats.get(key).format(new Date(iso+'T12:00:00Z'));
  };
  const today=()=>D.chicagoDate();
  const week=()=>D.plan[state.week-1];
  const days=D.plan.flatMap(w=>w.days);
  const labels={home:'Overview',calendar:'Calendar',workouts:'Workouts',zones:'HR zones',athlete:'Athlete',strength:'Strength',performance:'Performance & Analytics',settings:'Settings',more:'Your training space'};
  const paths={home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',calendar:'M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2m2 10h2m4 0h2m-8 4h2',workouts:'m13 2-3 8H4l7 5-2 7 11-12h-7Z',zones:'M3 12h4l3-8 4 16 3-8h4',reports:'M4 20h17M7 15v-4m5 4V6m5 9V3',athlete:'M20 21v-2a7 7 0 0 0-14 0v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',strength:'M6 5v14m12-14v14M3 8v8m18-8v8M6 12h12',more:'M4 5h16M4 12h16M4 19h16',arrow:'M5 12h14m-6-6 6 6-6 6',chevron:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',check:'m5 12 4 4L19 6',leaf:'M20 3C8 2 1 10 6 17s17 0 14-14ZM5 20 16 8',clock:'M12 7v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',flag:'M5 22V3m0 1c6-4 8 4 15 0v10c-7 4-9-4-15 0',info:'M12 11v6m0-10h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',search:'m21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0'};
  Object.assign(paths,{settings:'M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',easyRun:'M3 16c4 0 5-4 6-8l4 2 1 4 6 3v3H3Zm7-5 3 1m-4 2 3 1',longRun:'M3 19h18M3 16l6-11 5 8 3-5 5 8M7 9l2 3 2-2'});
  const icon=(name)=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.workouts}"/></svg>`;
  const symbol=d=>{const c=D.categories.find(c=>c.id===D.workoutKinds(d)[0].category);return `<span class="workout-symbol category-${c.id}">${icon(c.icon)}</span>`;};
  let stored={},storageAvailable=true;
  try{stored=JSON.parse(localStorage.getItem('apex-progress-v2')||'{}');if(!stored||typeof stored!=='object'||Array.isArray(stored))stored={};}catch{stored={};storageAvailable=false;}
  const RACING_KEY='apex-racing-v1';
  function loadRacing(value){
    try{const parsed=JSON.parse(value||'{}');return {results:Array.isArray(parsed.results)?parsed.results.slice(0,100).filter(r=>D.validResult(r)):[],races:Array.isArray(parsed.races)?parsed.races.slice(0,100).filter(r=>D.validRace(r)&&!D.raceCalendar.some(base=>base.id===r.id)):[],primaryId:typeof parsed.primaryId==='string'?parsed.primaryId:D.races.primary.id};}catch{return {results:[],races:[],primaryId:D.races.primary.id};}
  }
  let racing;try{racing=loadRacing(localStorage.getItem(RACING_KEY));}catch{racing=loadRacing();storageAvailable=false;}
  const REVIEW_KEY='apex-training-reviews-v1';
  function loadReviews(value){
    try{const rows=JSON.parse(value||'[]');return Array.isArray(rows)?[...new Map(rows.filter(r=>D.validWeekReview(r,today())).map(r=>[r.week,r])).values()]:[];}catch{return [];}
  }
  let weekReviews=[];try{weekReviews=loadReviews(localStorage.getItem(REVIEW_KEY));}catch{storageAvailable=false;}
  const state={weekReviews,heroRace:null,selectedDate:null,arcWeek:null,scenarioAnchor:today(),racing,week:D.currentWeek()||((today()<D.plan[0].from)?1:D.plan.length),phase:'all',route:'home',type:'all',subtype:'all',month:today().slice(0,7),followMonth:true,scope:'week',query:'',done:stored,followToday:true};
  let toastTimer,returnFocus=null,returnSelector=null,pendingStorageRefresh=false,workoutDate=null,workoutBounds=null;
  const results=()=>[...D.athlete.history,...state.racing.results];
  const raceList=()=>[...D.raceCalendar,...state.racing.races];
  const primaryRace=()=>raceList().find(r=>r.id===(state.racing.primaryId==='focus-half'?D.races.primary.id:state.racing.primaryId) && state.racing.primaryId!==D.races.primary.id)||D.campaignRace(today());
  function saveRacing(){try{localStorage.setItem(RACING_KEY,JSON.stringify(state.racing));return true;}catch{storageAvailable=false;return false;}}
  const done=d=>state.done[d.id]===true;
  const modelOptions=()=>({mode:'progressive',asOf:state.scenarioAnchor,today:today(),history:state.racing.results,reviews:state.weekReviews});
  // Only reuse full-week calculations while the coaching inputs are unchanged.
  const plannedStats=new Map();
  let plannedSessions=new WeakMap(),planKey='';
  function refreshCoaching(){
    const context=modelOptions();
    const key=[D.paceAdjustment(16,'goal',context),D.paceAdjustment(25,'easy',context)].join(':');
    if(key!==planKey){planKey=key;plannedSessions=new WeakMap();plannedStats.clear();}
  }
  function session(day){
    if(!plannedSessions.has(day))plannedSessions.set(day,D.sessionStats(day,modelOptions()));
    return plannedSessions.get(day);
  }
  function weekStats(w){
    const key=w.week;
    if(!plannedStats.has(key))plannedStats.set(key,D.stats(w,modelOptions()));
    return plannedStats.get(key);
  }
  function arcData(){
    const date=today(),current=D.currentWeek(date);
    return D.plan.map(w=>{
      const stats=weekStats(w),runs=w.days.filter(d=>d.km>0);
      const completed=w.to<date&&runs.length>0&&runs.every(d=>done(d));
      return {week:w.week,from:w.from,to:w.to,phase:w.phaseName,total:stats.allIn,training:stats.trainingOnly+stats.extra,race:stats.raceKm,
        status:w.week===current?'current':completed?'completed':w.to<date?'past':'upcoming'};
    });
  }
  function biggerPicture(){
    const p=D.weekProgress(today(),state.done,modelOptions());
    return `<section class="panel bigger-picture">${panelHead('The bigger picture','performance','Explore progression')}${volumeChart(false)}<p class="caption">${p?`Current W${p.week} · ${fmt(p.markedMain)} / ${fmt(p.plannedMain)} km main distance manually marked done.`:'No current campaign week.'} Bars show planned mileage, including preparation. Marks are self-reports, not measured activity.</p></section>`;
  }
  function groupedSegments(segments){
    const groups=new Map();
    for(const segment of segments){
      const label=segment.label.replace(/(?: · | )\d+\/\d+$/,'');
      const key=JSON.stringify([label,segment.kind,segment.basis,segment.km,segment.seconds,segment.pace,segment.zone,segment.rpe,segment.hr,segment.hrBelow,segment.extra,segment.purposeful,segment.projected,segment.estimatedPrescription]);
      const group=groups.get(key);
      if(group){group.count++;group.totalKm+=segment.km;group.totalSeconds+=segment.seconds;}
      else groups.set(key,{...segment,label,count:1,totalKm:segment.km,totalSeconds:segment.seconds});
    }
    return [...groups.values()];
  }
  function repeatBlockSummary(groups){
    const work=groups.filter(g=>g.purposeful),jogs=groups.filter(g=>g.kind==='jog');
    if(work.length!==1||jogs.length!==1)return '';
    const w=work[0],j=jogs[0],prescription=g=>g.basis==='time'?duration(g.seconds):fmt(g.km)+' km';
    // Between-rep recoveries are N−1. Never imply a recovery after the final work rep.
    if(j.count!==w.count-1||j.count<1)return '';
    return `${j.count} × (${prescription(w)} work + ${prescription(j)} easy jog), then ${prescription(w)} final work. Finish on work; no extra between-rep jog.`;
  }
  const segmentPhase=g=>g.kind==='warmup'||g.label.startsWith('Easy lead-in')?'preparation':g.kind==='cooldown'?'recovery':'execution';
  const segmentHeartRate=g=>g.hrCap?'HR ≤'+g.hrCap+' bpm':g.hrBelow?'Keep HR below '+g.hrBelow+' bpm':g.hr?g.hr.join('–')+' bpm coaching guide':g.zone?`Z${g.zone} · ${D.zones()[g.zone-1].low}–${D.zones()[g.zone-1].high} bpm reference`:['aerobicInterval','interval'].includes(g.kind)?'Z4–Z5 may occur late; do not chase HR':g.kind==='goal'?'Z3–Z4 may occur; effort first':g.kind==='stride'?'HR lags; no target to chase':'Race effort; no fixed HR-zone target';
  const recoveryCheck='Notice unusual fatigue, poor sleep, persistent soreness, illness, worsening pain, and changes in effort or resting HR. One number cannot diagnose overtraining. Rest or reduce the next session when several signals worsen.';
  function runningInstructions(d,context){
    const cue=d.date>=D.progressiveFrom&&['tempo','aerobicInterval'].includes(d.target)?D.targetFor(d,context).cue:null;
    return {
      preparation:d.warmupStrides?'Jog easily, add dynamic leg swings, and include three relaxed strides within the warm-up distance.':d.warmupKm?'Run easily, then add comfortable dynamic mobility.':'Start gently; no extra running is prescribed.',
      execution:[
        cue||(d.work?'Keep the work repeatable; shorten or run easy if recovery slips.':d.strides?'4 × 15 seconds relaxed strides, with full easy recovery between.':'Follow the prescribed distance at controlled effort.'),
        d.type==='longRun'&&!d.capMinutes&&!d.progressive&&d.date<=D.races.primary.date?'Keep conversational effort; shorten to about 120–130 minutes if needed.':'',
        d.date>=D.progressiveFrom&&d.type!=='race'&&D.currentWeek(d.date)<=22&&D.paceAdjustment(D.currentWeek(d.date),'goal',context)===8?'CP1 fallback active: 8 s/km slower for threshold and HM practice.':'',
        d.target==='goal'?'Goal pace is conditional on supporting training and race evidence.':'',
        d.type==='longRun'&&d.work?'The HM blocks are optional; replace with easy running if needed.':''
      ].filter(Boolean).join(' '),
      recovery:(d.cooldownKm?'Walk afterward if comfortable. ':'')+'Gentle mobility afterward is optional; avoid forcing a stretch. Drink to thirst and eat a normal recovery meal.'+
        (d.km>=10?' For prolonged running around 90 minutes or longer, practice 30–60 g carbohydrate/hour with familiar food or gels; start early and spread intake.':'')
    };
  }
  const nonRunningInstruction=(d,kind)=>kind==='warmup'
    ?(d.type==='race'&&d.km>8?'5–8 minutes comfortable walking and gentle mobility; avoid an extra run.':'5 minutes progressive walking and gentle mobility.')
    :'5–10 minutes if comfortable.';
  function segmentDetails(d,context){
    const s=session(d),groups=groupedSegments(s.segments);
    const instructions=runningInstructions(d,context);
    const preparation=groups.filter(g=>segmentPhase(g)==='preparation');
    const recovery=groups.filter(g=>segmentPhase(g)==='recovery');
    const execution=groups.filter(g=>segmentPhase(g)==='execution');
    const row=g=>{
      if(g.basis==='included-in-easy-remainder')return `<li class="guidance-row nonrunning"><strong>${esc(g.label)}</strong><p>Downhill recovery is included in the estimated easy distance and time.</p></li>`;
      if(g.estimatePace)return `<li class="guidance-row"><strong>${fmt(g.km)} km ceiling · RPE 2–3</strong><p>${segmentHeartRate(g)} · no pace target</p></li>`;
      if(!g.pace)return `<li class="guidance-row nonrunning"><strong>${esc(g.kind==='warmup'?'Walking & mobility':'Easy walking afterward')}</strong><p>${nonRunningInstruction(d,g.kind)} Not running mileage.</p></li>`;
      const prescription=g.basis==='time'?duration(g.seconds):fmt(g.km)+' km';
      const title=g.kind==='jog'&&g.label!=='Easy jog between blocks'?'Easy jog between work reps':g.label;
      return `<li class="guidance-row ${g.purposeful?'work-block':''}" data-segment-count="${g.count}"><div class="guidance-row-title"><strong>${g.count>1?g.count+' × ':''}${prescription} <span>${esc(title)}</span></strong>${g.projected?'<span class="pill coral">Phase target</span>':''}</div><p class="guidance-target">${g.estimatedPrescription&&d.hills?'Uphill by effort':pace(g.pace[0])+(g.pace[0]===g.pace[1]?'':'–'+pace(g.pace[1]))+' /km'+(g.kind==='race'?' official':'')} · ${esc(g.rpe.includes('/ 10')?'RPE '+g.rpe:g.rpe)}</p><p class="guidance-reference">${esc(segmentHeartRate(g))}</p><small>${g.kind==='race'?duration(g.seconds)+' split · ':g.basis==='time'?'≈'+fmt(g.km)+' km each · ':''}${fmt(D.round(g.totalKm))} km ${g.count>1?'across this block':g.extra?'additional to main':'inside main'}${g.estimatedPrescription?' · illustrative estimate; full comfortable recovery governs execution':''}</small></li>`;
    };
    const repeated=execution.filter(g=>g.purposeful||g.kind==='jog'),remainder=execution.filter(g=>!repeated.includes(g));
    const blockSummary=repeatBlockSummary(repeated.filter(g=>g.pace));
    const executionRows=blockSummary?`<div class="repeat-block"><p class="repeat-structure">${blockSummary}</p><ul>${repeated.map(row).join('')}</ul></div><ul>${remainder.map(row).join('')}</ul>`:`<ul>${execution.map(row).join('')}</ul>`;
    const structure=!blockSummary&&d.work?`${d.work.reps} × ${d.work.workKm?fmt(d.work.workKm)+' km':duration(d.work.minutes*60)} work, with ${d.work.recovery} min easy jog between (${d.work.reps-1} recoveries).`:'';
    const weekNumber=D.currentWeek(d.date);
    const showExecutionNote=d.showExecutionNote||weekNumber===21||weekNumber===44||d.hills||d.checkpoint||d.type==='race'||d.type==='recovery'||
      (d.type==='longRun'&&!d.work)||D.planReview?.travelWeeks.includes(weekNumber)||weekNumber===D.planReview?.returnWeek;
    const note=esc(d.note||target(d).cue);
    const campaign=d.type==='race'&&D.raceCalendar.find(r=>r.campaign&&r.id===d.raceId);
    const scenario=campaign&&D.raceOutlook(campaign,{asOf:context?.today,history:context?.history}).scenario;
    const splitGuide=scenario?.seconds?'Full-plan scenario: '+duration(scenario.seconds)+' · '+D.formatPace(scenario.seconds/campaign.km)+'/km official. Splits below are the stretch plan, not a forecast.':'';
    return `<section class="running-guidance" aria-labelledby="running-guidance-title"><div class="guidance-heading"><h3 id="running-guidance-title">Preparation, Execution & Recovery</h3><span class="mini-label">${s.segments.some(x=>x.projected)?'Progressive phase targets':'Workout prescription'}</span></div><section class="protocol guidance-phase" data-phase="preparation"><div class="protocol-heading"><span class="protocol-number">01</span><h3>Preparation</h3></div><p class="guidance-intro">${instructions.preparation}</p><ul>${preparation.map(row).join('')}</ul></section><section class="protocol guidance-phase" data-phase="execution"><div class="protocol-heading"><span class="protocol-number">02</span><h3>Execution</h3></div><p class="guidance-intro">${structure} ${instructions.execution}</p>${splitGuide?`<p class="guidance-intro">${splitGuide}</p>`:''}${showExecutionNote?`<p class="guidance-intro">${note}</p>`:''}${executionRows}</section><section class="protocol guidance-phase" data-phase="recovery"><div class="protocol-heading"><span class="protocol-number">03</span><h3>Recovery</h3></div><ul>${recovery.map(row).join('')}</ul><p class="guidance-intro">${instructions.recovery}</p></section><div class="guidance-total"><strong>${fmt(D.round(s.allInKm))} km total planned</strong><span>${fmt(D.round(s.mainKm))} km main + ${fmt(D.round(s.extraKm))} km preparation · ≈${s.allInMinutes} min running${s.capMinutes?' · '+s.capMinutes+' min cap · ≈'+fmt(s.estimatedCappedKm)+' km at estimated effort':''}</span></div><details class="guidance-notes"><summary>Coaching notes & calculation details</summary>${showExecutionNote?'':'<p>'+note+'</p>'}${d.strides?'<p>Stride estimates use the original illustrative 5:00/km and estimated 90-sec easy recoveries. Extend comfortable recovery or skip strides; these are not measured values.</p>':''}<p>Timed distance = seconds ÷ midpoint seconds/km. Full-precision segments are retained; totals round once to 4 decimals. Walking, mobility and strength are excluded. Training paces are watch guides; use official markers on race day. HR bands are effort references, not measured thresholds.</p></details></section>`;
  }
  const target=d=>D.targetFor(d,modelOptions());
  function displayPace(d){
    if(!d.km)return d.strength?'Technique first':'Recovery day';
    if(d.effortOnly)return 'By feel · HR ≤158 bpm';
    if(d.hills)return 'Uphill by effort';
    if(d.progressive)return 'Easy + prescribed finish';
    if(d.type==='race'&&d.v2Steps)return 'Planned splits · '+duration(session(d).seconds);
    if(d.type==='race')return d.pace?D.formatPaceRange(d.pace)+' /km':'Current effort';
    const t=target(d);
    if(d.type==='longRun'&&d.qualityKm)return 'Easy + prescribed finish';
    const workBlocks=d.work||d.v2Steps?.some(step=>step.purposeful&&step.kind!=='stride');
    const range=D.formatPaceRange(t.pace)+' /km';
    return (t.projected?'Phase target · ':'')+range+(workBlocks?' for work blocks':'');
  }
  const heading=(k,title,sub,actions='')=>`<div class="page-heading"><div>${k?`<span class="eyebrow">${esc(k)}</span>`:''}<h1>${esc(title)}</h1>${sub?`<p>${esc(sub)}</p>`:''}</div>${actions?`<div class="page-actions">${actions}</div>`:''}</div>`;
  const panelHead=(title,link='',text='View all')=>`<div class="panel-header"><h2>${title}</h2>${link?`<a class="text-link" href="#${link}">${text} ${icon('arrow')}</a>`:''}</div>`;
  const notice=(text)=>`<div class="notice">${icon('info')}<p>${text}</p></div>`;
  const stat=(value,label,sub='')=>`<div class="stat-box"><strong>${value}</strong><span>${label}</span>${sub?`<small>${sub}</small>`:''}</div>`;
  let renderedNavRoute=null;
  function toast(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').classList.add('visible');toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),Math.min(10000,Math.max(5000,message.length*55)));}
  function saveProgress(){try{localStorage.setItem('apex-progress-v2',JSON.stringify(state.done));return true;}catch{storageAvailable=false;return false;}}
  function nav(){
    if(renderedNavRoute!==state.route){
    $('#desktop-nav').innerHTML=Object.keys(labels).filter(k=>k!=='more').map(k=>`<a href="#${k}" class="side-link ${state.route===k?'active':''}" ${state.route===k?'aria-current="page"':''}>${icon(k)}<span>${labels[k]}</span></a>`).join('');
    const mobile=[['home','Home'],['calendar','Calendar'],['workouts','Workouts'],['performance','Analytics'],['more','More']];
    $('#mobile-nav').innerHTML=mobile.map(([k,label])=>{const active=state.route===k||(k==='more'&&['zones','strength','athlete','settings'].includes(state.route));return `<a href="#${k}" class="bottom-link ${active?'active':''}" ${active?'aria-current="page"':''}>${icon(k)}<span>${label}</span></a>`;}).join('');
    renderedNavRoute=state.route;
    }
    $('#breadcrumb').textContent=labels[state.route].toUpperCase();
    const primary=primaryRace();
    $('.sidebar-race>span:not(.eyebrow)').textContent=primary.name+' · '+date(primary.date,{month:'short',day:'numeric',year:'numeric'})+' · '+fmt(primary.km)+' km';
  }
  function weekControls(){return `<div class="week-toolbar"><button class="icon-button" data-action="step" data-delta="-1" aria-label="Previous week" ${state.week===1?'disabled':''}>${icon('left')}</button><span>W${state.week}</span><button class="icon-button" data-action="step" data-delta="1" aria-label="Next week" ${state.week===D.plan.length?'disabled':''}>${icon('chevron')}</button></div>`;}
  function workoutRow(d,showDate=false){
    const meta=showDate?date(d.date,{weekday:'short',month:'short',day:'numeric'}):`${d.day} · ${date(d.date)}`;
    const end=d.km?`${fmt(D.round(session(d).allInKm))} <small>km total</small>`:d.strength?`${D.strength[d.strength].minutes}<small>min · strength</small>`:`Rest<small>No running</small>`;
    return `<button class="workout-row" data-action="workout" data-id="${d.id}">${symbol(d)}<span class="row-body"><span class="row-title">${esc(d.title)} ${done(d)?'<span class="sage" aria-label="marked done">✓</span>':''}</span><span class="row-kind">${esc(classificationLabel(d))}</span><span class="row-sub">${meta}${d.strength&&d.km?' · + strength':''}${d.date===today()?' · TODAY':''}</span></span><span class="row-end">${end}</span><span class="row-chevron">›</span></button>`;
  }
  function volumeChart(wide=false){
    const series=arcData(),current=D.currentWeek(today());
    const inspected=state.arcWeek||current||(today()<D.plan[0].from?1:D.plan.length),selected=series[inspected-1];
    const width=wide?860:440,height=170,pad=25,base=140,plot=width-pad-8,bar=plot/series.length;
    const maximum=Math.max(10,Math.ceil(Math.max(...series.map(w=>w.total))/10)*10),scale=112/maximum;
    const statusText={current:'Current week',completed:'All runs marked done',past:'Past · not fully marked',upcoming:'Upcoming'};
    const bars=series.map((w,i)=>{
      const x=pad+i*bar+1,h=w.training*scale,r=w.race*scale;
      return `<g data-arc-week="${w.week}" data-arc-km="${w.total}" class="arc-week arc-${w.status}"><title>W${w.week} · ${w.phase} · ${fmt(w.total)} km planned · ${statusText[w.status]}</title><rect class="arc-bar" x="${x}" y="${base-h}" width="${Math.max(2,bar-3)}" height="${h}" rx="2"/>${r?`<rect class="arc-race" x="${x}" y="${base-h-r}" width="${Math.max(2,bar-3)}" height="${r}" rx="2"/>`:''}${w.week===inspected?`<rect class="arc-inspected" x="${x-1}" y="${base-h-r-4}" width="${Math.max(2,bar-1)}" height="${h+r+7}" rx="3"/>`:''}${w.status==='current'?`<path class="arc-current-marker" d="M${x+(bar-3)/2} ${base+5}l-3 5h6Z"/>`:''}</g>`;
    }).join('');
    return `<div class="training-arc"><svg class="chart arc-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${D.plan.length}-week planned running, including warm-up/cool-down. Current week ${current||'outside campaign'}. Inspect weeks with the accessible slider below. Fully marked weeks are self-reports, not measured mileage.">${[0,maximum/2,maximum].map(n=>`<line class="chart-grid" x1="${pad}" y1="${base-n*scale}" x2="${width-5}" y2="${base-n*scale}"/><text x="0" y="${base-n*scale+4}">${n}</text>`).join('')}${bars}${[1,10,20,31,40,series.length].map(n=>`<text x="${pad+(n-1)*bar}" y="166">W${n}</text>`).join('')}</svg><div class="arc-legend"><span><i class="arc-dot complete"></i>Marked complete</span><span><i class="arc-dot past"></i>Past</span><span><i class="arc-dot current"></i>Current</span><span><i class="arc-dot upcoming"></i>Upcoming</span><span><i class="arc-dot race"></i>Race km</span></div><label class="arc-slider-label" for="arc-week-slider">Inspect week <strong>W${inspected}</strong></label><input class="arc-slider" id="arc-week-slider" type="range" min="1" max="${series.length}" step="1" value="${inspected}" aria-valuetext="Week ${inspected}, ${selected.phase}, ${fmt(selected.total)} km planned, ${statusText[selected.status]}"><div class="arc-detail" aria-live="polite"><div><strong>W${inspected} · ${selected.phase}</strong><span>${date(selected.from)}–${date(selected.to)} · ${statusText[selected.status]}</span></div><strong>${fmt(selected.total)} <small>km</small></strong></div><div class="arc-actions"><button class="text-link plain-button" data-action="arc-current">${current?'Current week':'Campaign boundary'}</button><button class="text-link plain-button" data-action="select-week" data-week="${inspected}">Open week ${icon('arrow')}</button></div></div>`;
  }
  function renderTodayWorkout(){
    const d=D.workoutOn(today());
    const header=heading(date(today(),{weekday:'long',month:'long',day:'numeric'}),"Today's Workout",D.planReview.travelWeeks.includes(D.currentWeek(today()))?'Bangkok · UTC+7':'Chicago time',`<a class="button secondary" href="#calendar">Your plan ${icon('arrow')}</a>`);
    if(!d)return `<section class="today-section" aria-label="Today's workout">${header}<div class="today-empty panel"><h2>${today()<D.plan[0].from?'Your campaign has not started.':'Your campaign has ended.'}</h2><p>No scheduled workout today. The plan runs ${date(D.plan[0].from,{month:'short',day:'numeric',year:'numeric'})}–${date(D.plan.at(-1).to,{month:'short',day:'numeric',year:'numeric'})}. Browse the calendar to review it.</p></div></section>`;
    const t=target(d),z=t.zone?D.zones()[t.zone-1]:null,extra=(d.warmupKm||0)+(d.cooldownKm||0),strength=d.strength?D.strengthFor(d.strength,d.date):null;
    const stats=session(d);
    const guide=d.km?`${displayPace(d)} · ${d.type==='race'?d.raceId===D.races.tuneup.id?'RPE 8':'race effort':t.rpe+' RPE'}${z&&!d.effortOnly&&d.type!=='race'?' · '+(d.date>=D.v2Effective&&z.number===2?D.coaching.operationalZones[2].targetBpm.join('–')+' bpm':d.date>=D.v2Effective&&z.number===1?'below '+(d.hrBelow||D.coaching.operationalZones[1].belowBpm)+' bpm':'Z'+z.number+' '+z.low+'–'+z.high+' bpm'):''}`:strength?strength.focus:'Full rest · no running or strength required';
    const instruction=d.work?`${d.type==='longRun'?'Optional goal blocks. ':''}${d.work.recovery} min easy jog between repetitions; remaining main distance easy. ${d.leadInKm?'Start the main run with '+fmt(d.leadInKm)+' km easy. ':''}Keep effort controlled; shorten or run easy if recovery is incomplete.`:d.note||strength?.focus||'Recover fully and return when comfortable.';
    return `<section class="today-section" aria-label="Today's workout">${header}<button type="button" class="today-workout" data-action="workout" data-origin="today" data-id="${d.id}" aria-label="View today's ${esc(d.title)} details"><span class="today-top">${symbol(d)}<span class="today-title"><span class="eyebrow">${done(d)?'MANUALLY MARKED DONE':'PLANNED'}</span><strong>${esc(d.title)}</strong></span><span class="today-arrow" aria-hidden="true">↗</span></span>${badges(d)}<span class="today-metrics">${d.km?`<strong>${fmt(D.round(stats.allInKm))} <small>km total planned</small></strong><span>≈${stats.allInMinutes} min running${extra?' incl. preparation':''}${extra?'<small>'+fmt(d.km)+' km main + '+fmt(extra)+' km preparation</small>':''}</span>`:strength?`<strong>≈${strength.minutes} <small>min strength</small></strong>`:'<strong>Recovery is the workout.</strong>'}</span><span class="today-guide">${esc(guide)}</span><span class="today-instructions">${esc(instruction)}</span>${d.work?`<span class="today-preparation">Warm-up ${fmt(d.warmupKm||0)} km + cool-down ${fmt(d.cooldownKm||0)} km additional; dynamic mobility after easy running.${d.work.format==='norwegian-style'?' Controlled 4×4 adaptation; no HR target to chase.':''}</span>`:''}${strength?`<span class="today-strength"><strong>${d.km?'+ ':''}${esc(strength.name)}${d.km?' · ≈'+strength.minutes+' min additional':''}</strong><span>${strength.exercises.map(([key,sets])=>esc(key)+' · '+esc(sets)).join(' / ')}</span></span>`:''}<span class="today-footer">${d.km?'Duration is a pace-based estimate, not measured activity.':'A plan, not a completion record.'}<strong>View full details ${icon('arrow')}</strong></span></button></section>`;
  }
  const category=id=>D.categories.find(c=>c.id===id);
  const categoryIcon=id=>`<span class="category-icon category-${id}" aria-hidden="true">${icon(category(id).icon)}</span>`;
  const classificationLabel=d=>D.workoutKinds(d).map(k=>category(k.category).name+(k.subtype!==category(k.category).name?' · '+k.subtype:'')).join(' + ');
  function renderMonth(){
    const dateToday=today(),cells=D.monthGrid(state.month),monthName=date(state.month+'-01',{month:'long',year:'numeric'});
    return `<section class="panel month-panel" aria-labelledby="month-heading"><div class="panel-header"><h2 id="month-heading">Monthly calendar</h2><a class="icon-button month-calendar-link" href="#calendar" aria-label="Open full training calendar">${icon('calendar')}</a></div><div class="month-toolbar"><button class="icon-button" data-action="month-step" data-delta="-1" aria-label="Previous month" ${D.shiftMonth(state.month,-1)?'':'disabled'}>${icon('left')}</button><h3 id="month-label" aria-live="polite">${monthName}</h3><button class="icon-button" data-action="month-step" data-delta="1" aria-label="Next month" ${D.shiftMonth(state.month,1)?'':'disabled'}>${icon('chevron')}</button></div><div class="month-scroll" role="group" aria-labelledby="month-label" tabindex="0"><div class="month-weekdays" aria-hidden="true">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=>`<span>${day}</span>`).join('')}</div><div class="month-grid">${cells.map(cell=>{
      if(!cell)return '<span class="month-blank" aria-hidden="true"></span>';
      const d=cell.day,current=cell.date===dateToday,marked=d&&done(d);
      if(!d)return `<button type="button" data-action="workout" data-origin="month" data-id="${cell.date}" class="month-cell outside-plan ${current?'is-today':''}" ${current?'aria-current="date"':''} aria-label="${date(cell.date,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}; no campaign workout"><span class="month-number">${cell.number}</span><span class="month-no-plan" aria-hidden="true">—</span></button>`;
      return `<button type="button" class="month-cell ${cell.date===state.selectedDate?'is-selected':''} ${current?'is-today':''} ${marked?'is-done':''}" data-action="workout" data-origin="month" data-id="${d.id}" aria-label="${esc(date(d.date,{weekday:'long',month:'long',day:'numeric',year:'numeric'})+'; '+classificationLabel(d)+(d.checkpoint?'; checkpoint '+d.checkpoint:'')+(marked?'; manually marked done':'')+(d.id===state.selectedDate?'; selected date':''))}" ${current?'aria-current="date"':''}><span class="month-number">${cell.number}</span><span class="month-type-icons">${cell.categories.map(categoryIcon).join('')}${d.checkpoint?icon('flag'):''}</span>${marked?'<span class="month-done-dot" aria-hidden="true"></span>':''}</button>`;
    }).join('')}</div></div><div class="month-legend" aria-label="Workout category legend">${D.categories.map(c=>`<span>${categoryIcon(c.id)}${c.name}</span>`).join('')}</div><div class="month-foot"><span><i class="month-legend-dot"></i> Manually marked done</span><button type="button" class="text-link plain-button" data-action="month-today">This month</button></div><p class="caption">Tap a date for details. Multiple icons share one date-based done mark; blank days are outside the campaign.</p></section>`;
  }
  function renderHome(){
    const w=week(),s=weekStats(w),marked=w.days.filter(d=>d.km&&done(d)).length,percent=Math.round(marked/s.runs*100);
    const primary=D.raceCalendar.find(r=>r.id===state.heroRace)||primaryRace(),raceDays=D.countdown(primary);
    const status=D.currentWeek()===w.week?'YOUR CURRENT CHAPTER':D.currentWeek()?'EXPLORING YOUR PLAN':today()<D.plan[0].from?'YOUR CAMPAIGN BEGINS NOVEMBER 2':'CAMPAIGN COMPLETE · REVIEW YOUR PLAN';
    return renderTodayWorkout()+`
      <div class="hero-layout"><section class="race-hero" aria-label="Race Countdown"><span class="eyebrow">${esc(primary.name.toUpperCase())} · ${date(primary.date,{month:'short',day:'numeric',year:'numeric'}).toUpperCase()}</span><h2 class="hero-title">${esc(primary.discipline||primary.name)}</h2><p>${primary.cutoffSeconds?'Goal pace · '+pace(primary.cutoffSeconds/primary.km)+'/km'+(primary.bufferSeconds?' · stretch '+duration(primary.bufferSeconds):''):'Effort-led race'}</p><div class="campaign-tabs" aria-label="Preview a race">${[D.races.primary,D.races.berlin].map(r=>`<button class="button secondary" aria-pressed="${primary.id===r.id}" data-action="hero-race" data-id="${r.id}">${r.campaign}</button>`).join('')}</div><div class="hero-race-row"><div><strong>${primary.cutoffSeconds?duration(primary.cutoffSeconds):fmt(primary.km)+' km'}</strong><small>${primary.cutoffSeconds?'RACE GOAL':'RACE DISTANCE'}</small></div><div class="hero-divider"></div><div><strong>${Math.abs(raceDays)}</strong><small>${raceDays>0?'DAYS TO THE START':raceDays===0?'RACE DAY':'DAYS SINCE RACE'}</small></div></div><a class="button" href="#performance">Performance & analytics ${icon('arrow')}</a></section>
      <section class="panel week-summary"><div class="panel-header"><h2>Week ${w.week} of ${D.plan.length}</h2><span class="pill green">${w.phaseName}</span></div><span class="eyebrow">${status}</span><div class="week-progress"><div><strong>${marked}<span> / ${s.runs}</span></strong><p>Runs manually marked done</p></div><div class="progress-ring"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="33" fill="none" stroke="#34392d" stroke-width="5"/><circle cx="40" cy="40" r="33" fill="none" stroke="#b8c79c" stroke-width="5" stroke-linecap="round" stroke-dasharray="${percent/100*207.35} 207.35"/></svg><span>${percent}%</span></div></div><div class="stats-three"><div><strong>${fmt(s.scheduled)} <small>km</small></strong><span>Scheduled</span></div><div><strong>${fmt(s.longest)} <small>km</small></strong><span>Longest run</span></div><div><strong>${s.strength}<small> sessions</small></strong><span>Strength & core</span></div></div></section></div>
      <div class="content-grid overview-plan-grid">${renderMonth()}${biggerPicture()}</div>`;
  }
  const badges=d=>`<span class="workout-badges">${D.workoutLabels(d).map(l=>`<span class="workout-badge badge-${l.key}">${l.text}</span>`).join('')}</span>`;
  function calendarCard(d){const footer=d.km?`<span class="card-km">${fmt(D.round(session(d).allInKm))} <small>km total</small></span>`:`<span class="card-km">${d.strength?D.strength[d.strength].minutes:'—'} <small>${d.strength?'min':'Rest day'}</small></span>`;return `<button class="calendar-card ${d.id===state.selectedDate?'is-selected':''} ${d.date===today()?'today':''}" data-action="workout" data-id="${d.id}"><span class="card-top"><span class="card-day">${date(d.date,{weekday:'long',month:'short',day:'numeric'})}${d.date===today()?' · Today':''}${d.id===state.selectedDate?' · Selected':''}${done(d)?' · ✓ Done':''}</span>${symbol(d)}</span>${badges(d)}<h3>${d.checkpoint?d.checkpoint+' · ':''}${esc(d.title)}</h3>${raceList().filter(r=>r.date===d.date&&r.id!==d.raceId).map(r=>`<span class="calendar-event">${esc(r.name)} · ${r.role==='primary'?'Primary':'Secondary'} event · schedule needs review</span>`).join('')}<span class="card-bottom">${footer}<span>${esc(d.km?'Effort guide':'Focus')}<br>${esc(displayPace(d))}</span></span><span class="card-note">${d.strength&&d.km?'+ '+esc(D.strength[d.strength].name):d.km?(d.warmupKm||d.cooldownKm?fmt(d.km)+' km main + '+fmt((d.warmupKm||0)+(d.cooldownKm||0))+' km preparation':''):esc(d.type==='strength'?'Form before load · leave 2–3 reps in reserve':'Absorb the work. Come back fresh.')}</span></button>`;}
  function renderCalendar(){
    const w=week(),s=weekStats(w),filtered=state.phase==='all'?D.plan:D.plan.filter(x=>x.phase===state.phase);
    const showFocusFirst=D.planReview.travelWeeks.includes(w.week)||[D.planReview.returnWeek,D.planReview.checkpointWeek].includes(w.week);
    const focus=`<section class="coach-card week-focus"><h3>${showFocusFirst?w.phaseName:'This week’s focus'}</h3><p>${esc(w.focus)}</p></section>`;
    return heading('','Training calendar','',`<button class="button secondary" data-action="today">Today</button>`)+`
      <div class="filter-bar"><label class="field"><span>Training phase</span><select id="phase-select" aria-label="Training phase"><option value="all">All phases</option>${D.phases.map(p=>`<option value="${p.id}" ${state.phase===p.id?'selected':''}>${p.name} · W${p.from}–${p.to}</option>`).join('')}</select></label><label class="field"><span>Training week</span><select id="week-select" aria-label="Training week">${filtered.map(x=>`<option value="${x.week}" ${x.week===state.week?'selected':''}>Week ${x.week} · ${date(x.from)}–${date(x.to)}</option>`).join('')}</select></label></div>
      <div id="calendar-swipe"><section class="week-banner"><div><span class="eyebrow">${w.phaseName.toUpperCase()} ${w.recovery?'· LOWER LOAD':''}</span><h2 style="margin-top:8px">Week ${w.week} <span class="muted" style="font-weight:400">/ ${D.plan.length}</span></h2><p>${date(w.from,{month:'long',day:'numeric',year:'numeric'})} – ${date(w.to,{month:'long',day:'numeric',year:'numeric'})}</p></div>${weekControls()}</section>
      <div class="calendar-stats">${stat(`${fmt(s.allIn)} <small>km</small>`,'Planned all-in',s.extra?`Includes ${fmt(s.extra)} km preparation`:'')}${stat(s.runs,'Runs',s.strength?s.strength+' strength sessions':'')}${stat(`≈${s.cappedMinutes} <small>min</small>`,'Estimated run time')}${stat(`${fmt(s.longest)} <small>km</small>`,'Longest scheduled run',s.raceKm?'Includes race':'')}</div>
      ${showFocusFirst?focus:''}
      ${s.raceKm?`<div class="notice section-space"><p><strong class="accent">Race-week perspective:</strong> ${fmt(s.trainingAllIn??s.allIn)} km outside race day. Race distance: ${fmt(s.raceKm)} km. Race prep is included in the all-in total.</p></div>`:''}
      <div class="calendar-list section-space">${w.days.map(calendarCard).join('')}</div></div>${showFocusFirst?'':focus}<div class="section-space">${notice('These are prescriptions, not completed logs. If pain alters your stride, illness develops, or fatigue persists, drop the hard session and shorten or skip running. Do not make up missed miles. Review both scheduled and all-in distance before increasing load.')}</div>`;
  }
  function workoutMatches(){
    const pool=state.scope==='all'?days:week().days;
    const query=state.query.trim().toLowerCase();
    return pool.filter(day=>{
      const kinds=D.workoutKinds(day);
      const matchesType=kinds.some(k=>(state.type==='all'||k.category===state.type)&&(state.subtype==='all'||k.subtype===state.subtype));
      return matchesType&&(!query||(day.title+' '+classificationLabel(day)).toLowerCase().includes(query));
    });
  }
  function workoutCount(matches){
    return matches.length+' scheduled '+(matches.length===1?'day':'days');
  }
  function workoutResults(matches){
    return matches.length?matches.map(d=>workoutRow(d,true)).join(''):
      '<div class="empty">No matching workouts.<br><button class="button secondary" data-action="reset-workouts">Reset filters</button></div>';
  }
  function renderWorkouts(){
    const filtered=workoutMatches();
    const subtypes=[...new Set(D.categories.filter(c=>state.type==='all'||c.id===state.type).flatMap(c=>c.subtypes))];
    return heading('','Workout library','')+`
      <div class="filter-bar"><label class="field grow"><span>Find a workout</span><input aria-label="Find a workout" id="workout-search" type="search" placeholder="Search your plan…" value="${esc(state.query)}"></label><label class="field"><span>Scope</span><select id="scope-select" aria-label="Scope"><option value="week" ${state.scope==='week'?'selected':''}>Selected week · W${state.week}</option><option value="all" ${state.scope==='all'?'selected':''}>All ${D.plan.length} weeks</option></select></label><label class="field"><span>Workout type</span><select id="type-select" aria-label="Workout type"><option value="all">All types</option>${D.categories.map(c=>`<option value="${c.id}" ${state.type===c.id?'selected':''}>${c.name}</option>`).join('')}</select></label><label class="field"><span>Subtype</span><select id="subtype-select" aria-label="Workout subtype"><option value="all">All subtypes</option>${subtypes.map(name=>`<option value="${esc(name)}" ${state.subtype===name?'selected':''}>${esc(name)}</option>`).join('')}</select></label></div><p class="caption" id="workout-count" role="status" aria-live="polite" aria-atomic="true" >${workoutCount(filtered)}</p><section class="panel" id="workout-results">${workoutResults(filtered)}</section>`;
  }
  function observedPaceReferences(){
    return `<div class="table-wrap"><table><caption>Bevel observations · reported ${date(D.paceReferences.reportedOn)} · min/km</caption><thead><tr><th scope="col">Zone</th><th scope="col">Average</th><th scope="col">Observed range</th></tr></thead><tbody>${D.paceReferences.zones.map(z=>`<tr><th scope="row">Z${z.zone}</th><td>${pace(z.average)}</td><td>${pace(z.pace[0])}–${pace(z.pace[1])}</td></tr>`).join('')}</tbody></table></div><p class="caption">User-supplied observations, not rigid boundaries or a threshold test. Bevel zone settings and observation conditions were not supplied; these are not calibrated to the app’s HRR bands. Overlapping ranges are preserved. Observations never change with the projected scenario.</p>`;
  }
  function trainingEvidenceDetails(){
    return `<details><summary>Recent running · weekly self-reports</summary><div class="table-wrap"><table><caption>Actual totals reported ${date(D.trainingEvidence.reportedOn)} · separate from calendar prescriptions</caption><thead><tr><th scope="col">Week</th><th scope="col">Total km</th><th scope="col">Longest km</th></tr></thead><tbody>${D.trainingEvidence.weeks.map(w=>`<tr><th scope="row">W${w.week}</th><td>${fmt(w.km)}</td><td>${fmt(w.longestKm)}</td></tr>`).join('')}</tbody></table></div><p class="caption">No persistent soreness, unusual fatigue or pain reported on ${date(D.trainingEvidence.reportedOn)}. ${esc(D.trainingEvidence.totalBasis)} These summaries do not mark dates complete, establish future tolerance or provide measured HR/time data.</p></details>`;
  }
  function renderZones(){
    const guides=D.zoneEffortGuides(),colors=['#b2b4a7','#b8c79c','#acbeca','#efa086','#e2b1a6'];
    return heading('','Heart rate zones','')+`<div class="two-columns"><div class="zone-list">${D.zones().map((z,i)=>{const g=guides[i];return `<section class="zone-row zone-guide" style="--zone-color:${colors[i]}"><span class="zone-number">Z${z.number}</span><div class="zone-guide-body"><div class="zone-guide-heading"><div><h3>${g.name}</h3><p>${z.lowPct}–${z.highPct}% HRR</p></div><div class="hr">${z.low}–${z.high}<small>bpm · rounded reference</small></div></div><div class="zone-guide-pace"><span>${g.observed?'Bevel observed pace range':'Recovery pace · coaching estimate'}</span><strong>${pace(g.pace[0])}–${pace(g.pace[1])}<small> min/km ${g.suffix}</small></strong></div>${g.observed?`<p>Observed average <strong>${pace(g.average)} /km</strong></p>`:''}<p>${g.effort} · coaching effort cue</p><p>${g.purpose}</p></div></section>`;}).join('')}</div><div class="stack"><section class="panel">${panelHead('The calculation')}<div class="metric-grid"><div class="metric"><span>Maximum HR</span><strong>${D.athlete.maxHR}<small> bpm</small></strong></div><div class="metric"><span>Resting HR</span><strong>${D.athlete.restingHR}<small> bpm</small></strong></div></div><div class="formula">HRR = ${D.athlete.maxHR} − ${D.athlete.restingHR} = <strong>${D.athlete.maxHR-D.athlete.restingHR} bpm</strong><br><small>Target HR = resting HR + (% HRR × HR reserve)</small></div><p class="caption">Five equal HRR bands are an app convention, not measured lactate or ventilatory thresholds. Rounded endpoints are shared. Practical LT1 is ${D.coaching.lt1} bpm and practical LT2 is ${D.coaching.lt2} bpm. The historical device LTHR of ${D.athlete.lthr} bpm remains in the athlete record.</p></section><section class="coach-card">${panelHead('Effort first. Pace is context.')}<p>Z2–Z5 show your Bevel observations reported ${date(D.paceReferences.reportedOn)}. Ranges overlap; the Bevel zone configuration and observation conditions were not supplied. They do not recalibrate the app’s HRR bands or demonstrate a new threshold. RPE labels are coaching cues, not measured Bevel RPE.</p><p class="caption">Workout Details shows the prescribed effort for each date. Heat, hills, fatigue and sensor lag change HR at a given pace. Slow down or walk when conversational running feels too hard.</p><p class="caption">From Week 6, routine easy effort targets 144–156 bpm. Post-race and Friday recovery jogs stay below 146 bpm (W16 Friday: below 144). Thailand outdoor runs: RPE 2–3, HR ≤158, no pace target. Threshold work follows the prescribed pace and effort, with 181 bpm as a practical reference. On short repetitions, HR lags. Use the listed pace and RPE.</p><a class="text-link" href="https://www.hprc-online.org/physical-fitness/training-performance/find-your-target-heart-rate" target="_blank" rel="noopener noreferrer">HRR method ↗</a></section></div></div>`;
  }
  function checkpointGuidance(checkpoint){
    const actual=D.checkpointResult(checkpoint,results());
    if(checkpoint.id==='CP1'){
      const decision=state.weekReviews.find(r=>r.week===15)?.cp1;
      return '<p>'+esc(checkpoint.success)+'</p><p>'+esc(checkpoint.fallback)+'</p><p>W15 log: '+(decision||'not assessed')+'</p>';
    }
    if(checkpoint.campaign==='berlin'){
      const row=state.weekReviews.find(r=>r.week===checkpoint.week);
      return '<p>'+esc(checkpoint.success)+'</p><p>'+esc(checkpoint.fallback)+'</p><p class="caption">'+esc(D.berlinCheckOutcome(checkpoint,row))+'</p>';
    }
    const preferred=checkpoint.preferred?'<p>'+esc(checkpoint.preferred)+'</p>':'';
    return '<p>'+esc(checkpoint.success)+'</p>'+preferred+'<p>'+esc(checkpoint.fallback)+'</p>'+
      (actual?'<p><strong>Logged result · '+raceFinish(actual.seconds)+(actual.effort?' · '+esc(actual.effort):'')+'</strong><br>'+esc(actual.recommendation)+'</p>':'');
  }
  function renderAthlete(){
    const a=D.athlete,h=a.history.find(r=>r.id==='hot-chocolate-2026');
    const metric=(label,value,unit,sub='')=>`<div class="metric"><span>${label}</span><strong>${value}<small> ${unit}</small></strong>${sub?`<small>${sub}</small>`:''}</div>`;
    return heading('','Athlete profile','')+`<div class="two-columns"><div class="stack"><section class="panel"><div class="athlete-banner"><span class="avatar">B</span><div><h2>Benz</h2><p>Born August 4, 1989 · ${a.height} cm</p><span class="pill green" style="margin-top:10px">${D.plan.length} weeks · a sustainable build</span></div></div><div class="metric-grid">${metric('Body weight',a.weight,'kg')}${metric('Heart-rate reserve',a.maxHR-a.restingHR,'bpm')}${metric('Maximum HR',a.maxHR,'bpm','Reported baseline')}${metric('Resting HR',a.restingHR,'bpm','Reported baseline')}${metric('Practical LT2 / working threshold',D.coaching.lt2,'bpm','Coaching range 177–182')}${metric('Watch auto-detected LTHR',a.lthr,'bpm','Historical watch estimate')}${metric('Aerobic threshold (LT1)',D.coaching.lt1,'bpm','Routine easy HR cap')}${metric('Goal', '&lt;2:00','HM','Aspirational until supported')}</div></section><section class="panel">${panelHead('Current fitness references')}${observedPaceReferences()}<p class="caption">Current steady reference: ${esc(a.current.steady)} (Z3). Earlier Z3 ≈5:30/km remains a historical self-report. Race history is unchanged. Reported recent totals are 28.2/27.2 km with 10/9 km longest runs and normal recovery. Individual-session logs, preparation split and injury history were not supplied.</p>${trainingEvidenceDetails()}<p class="caption">Week summaries stay separate from calendar marks.</p></section></div><div class="stack"><section class="panel">${panelHead('The work you’ve already done')}${results().map(r=>`<div class="history-row"><span class="history-distance">${esc(r.label||fmt(r.km)+'K')}</span><div><h3>${esc(r.name)}</h3><p>${date(r.date,{month:'short',day:'numeric',year:'numeric'})} · ${r.km.toFixed(2)} km</p></div><div class="history-time">${raceFinish(r.seconds)}<small>${esc(r.pace||'Not supplied')} /km reported</small></div></div>`).join('')}<details><summary>View the full 15K telemetry</summary><div class="table-wrap"><table><tbody>${[['Best pace',h.bestPace+' /km'],['Average / max HR',h.avgHR+' / '+h.maxHR+' bpm'],['Average cadence',h.cadence+' spm'],['Average power',h.power+' W'],['Ground contact time',h.contact+' ms']].map(([k,v])=>`<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}</tbody></table></div><p class="caption">No universal cadence or ground-contact target is imposed. These are historical observations, not deficits to fix.</p></details></section><section class="coach-card"><div class="coach-heading">${icon('flag')}<h3>Coached race goals</h3></div><p>Complete the ${D.races.primary.name} on ${date(D.races.primary.date,{month:'long',day:'numeric',year:'numeric'})} in under two hours. Then prepare for ${D.races.berlin.name} on ${date(D.races.berlin.date)} with a sub-4:30 goal.</p><p style="margin-top:13px">Exact 2-hour cutoff: <strong>${(7200/D.races.primary.km/60).toFixed(4)} min/km</strong> (${pace(7200/D.races.primary.km)} rounded). The race buffer target is ${duration(D.races.primary.bufferSeconds)}.</p></section><section class="panel">${panelHead('Completion marks stay in this browser')}<p style="font-size:12px">Optional done marks are stored only in this browser. They are self-reported completion, not measured activity, and are not synced or sent anywhere. On a published site, the athlete profile and training plan are visible to visitors. ${storageAvailable?'Export a copy to keep a backup.':'Storage is unavailable; marks last only for this open page.'}</p><button class="button secondary section-space" data-action="export">${icon('download')}Export completion marks</button></section></div></div>`;
  }
  function renderStrength(){return heading('','Strength training','')+`<div class="two-columns"><section class="panel">${panelHead('Two complementary sessions')}<h3 class="sage">Strength A · squat, hinge & calf</h3><p class="caption">${esc(D.strengthFor('A',week().from).focus)}. Open the session for Week ${state.week} sets, rest and loading guidance. Use comfortable, pain-free range and technique you already control.</p><div class="rule"></div><h3 class="sage">Strength B · hip & trunk stability</h3><p class="caption">Use 10–15 minutes gentle Friday hip/core/calf technique. This is optional: take full rest if tired or sore. No heavy pre-long-run lifting. Deload weeks use gentle core; the final taper removes heavy work.</p><button class="text-link" data-action="strength-session" data-session="A" style="background:none;border:0;margin-top:12px">View session A ${icon('arrow')}</button><button class="text-link" data-action="strength-session" data-session="B" style="background:none;border:0;margin-left:13px">View session B ${icon('arrow')}</button></section><section class="coach-card"><div class="coach-heading">${icon('strength')}<h3>Progress resistance, not soreness.</h3></div><p>Once repetitions are smooth and recovery is normal, increase resistance a small amount. Reduce a set if the next run feels affected. No max-load test, unfamiliar plyometrics, or exercise is required to “prevent” a specific injury.</p><p class="caption">Exercise guides are technique references, not a substitute for individual form assessment. Two-frame guides show setup and controlled movement; muscle maps distinguish front and back regions.</p></section></div><div class="panel-header section-space"><h2>The movement library</h2><span class="mini-label">14 exercises</span></div><div class="library-grid">${Object.entries(window.APEX_EXERCISES).map(([key,ex])=>`<button class="exercise-card" data-action="exercise" data-exercise="${esc(key)}"><span class="exercise-preview" aria-hidden="true">${movementSvg(key,ex,true)}</span><h3>${esc(key)}</h3><p>${esc(ex.primaryLabel)}</p><span class="text-link">Technique & muscle guide ↗</span></button>`).join('')}</div>`;}
  const gapLabel=seconds=>`${seconds>=0?'+':'−'}${duration(Math.abs(seconds))}`;
  function paceComparison(items){
    const min=Math.floor(Math.min(...items.map(i=>i.pace))/30)*30-15,max=Math.ceil(Math.max(...items.map(i=>i.pace))/30)*30+15;
    return `<figure class="pace-comparison"><figcaption>Comparable pace · seconds per kilometre</figcaption><div class="pace-axis"><span>${pace(min)} /km · faster</span><span>${pace(max)} /km</span></div>${items.map(i=>`<div class="pace-compare-row"><div><strong>${esc(i.label)}</strong><span class="mini-label">${esc(i.kind)}</span></div><div class="pace-track"><span class="pace-marker ${i.kind==='Target'?'goal-marker':i.kind==='Model estimate'?'estimate-marker':''}" style="left:${Math.max(0,Math.min(100,(i.pace-min)/(max-min)*100))}%"></span></div><span>${pace(i.pace)}<small> /km</small></span></div>`).join('')}<p class="caption">Distance differs. Faster 5K pace is expected; this chart does not imply equivalent endurance or improved running economy.</p></figure>`;
  }
  function editWeeklyReview(week){
    const w=D.plan[week-1];if(!w||w.to>today()||week<5)return;
    const row=state.weekReviews.find(r=>r.week===week)||{};
    const field=key=>{
      const spec=D.reviewFields[key],value=row[key]??'';
      if(key==='workPace'||key==='easyPace')return `<label class="field">${esc(spec[0].replace('seconds/km','min/km'))}<input name="${key}" type="text" inputmode="text" pattern="[0-9]{1,2}:[0-5][0-9]" placeholder="6:24" value="${value===''?'':pace(value)}"></label>`;
      if(spec)return `<label class="field">${esc(spec[0])}<input name="${key}" type="number" step="any" min="${spec[1]}" max="${spec[2]}" value="${esc(value)}"></label>`;
      const [label,...options]=D.reviewChoices[key];
      return `<label class="field">${esc(label)}<select name="${key}"><option value="">Unrecorded</option>${options.map(v=>`<option ${v===value?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
    };
    const group=(name,keys)=>`<fieldset><legend>${name}</legend><div class="settings-fields">${keys.map(field).join('')}</div></fieldset>`;
    showDialog('Weekly training log',`<div class="dialog-body"><h2>Week ${week} · actual training</h2><p>Use Sunday’s completed weekly totals. Enter measured values only. Leave unavailable fields blank. Enter pace as minutes:seconds per kilometre.</p><form id="weekly-review-form" data-week="${week}">
      ${group('Weekly running',week===15?['km','cp1']:['km'])}${group('One comparable easy run',['easyPace','easyHR','easyRpe'])}
      ${group('Longest run',['longestKm','longMinutes','longHR','longRpe','recovery','carbs','fuel'])}
      ${group(week===30?'Soldier Field 10':'Marathon-pace work',week===30?['cp5','workPeakHR','workKm','workPace','workHR','workRpe']:week===43?['m3Finish','workKm','workPace','workHR','workPeakHR','workRpe']:['workKm','workPace','workHR','workRpe'])}
      <p class="form-error" role="alert"></p><button class="button">Save weekly log</button></form></div>`,'ACTUAL TRAINING');
  }
  document.addEventListener('submit',e=>{
    if(e.target.id!=='weekly-review-form')return;
    e.preventDefault();
    const form=e.target,row={week:Number(form.dataset.week)};
    for(const [key,value] of new FormData(form))if(value!=='')row[key]=key==='easyPace'||key==='workPace'?D.parseDuration(value):D.reviewFields[key]?Number(value):value;
    if(!D.validWeekReview(row,today())){
      form.querySelector('.form-error').textContent='Enter at least one actual value. Run distances must fit within the reported weekly total.';return;
    }
    let rows=state.weekReviews;
    try{const stored=localStorage.getItem(REVIEW_KEY);if(stored)rows=loadReviews(stored);}catch{}
    state.weekReviews=[...rows.filter(r=>r.week!==row.week),row];
    let saved=true;try{localStorage.setItem(REVIEW_KEY,JSON.stringify(state.weekReviews));}catch{saved=false;}
    $('#detail-dialog').close();render();toast(saved?'Weekly training log saved.':'Weekly training log updated for this visit.');
  });
  function analyticsTable(headers,rows){
    return `<div class="table-wrap"><table><thead><tr>${headers.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(cells=>'<tr>'+cells.map((c,i)=>i?'<td>'+c+'</td>':'<th scope="row">'+c+'</th>').join('')+'</tr>').join('')}</tbody></table></div>`;
  }
  function progressPanel(weeks,actuals,selected){
    const metric=state.analyticsMetric||'volume',dateToday=today(),current=D.currentWeek(dateToday);
    const rows=weeks.map(w=>{
      const totals=weekStats(w),day=w.days.find(d=>D.workoutKinds(d).some(k=>k.category==='longRun'));
      const actual=actuals.find(r=>r.week===w.week);
      const runs=w.days.filter(d=>d.km);
      const status=w.week===current?'Current':w.to>=dateToday?'Upcoming':runs.length&&runs.every(done)?'Marked complete':'Past';
      return {w,day,totals,actual,status,planned:metric==='volume'?totals.allIn:metric==='long'?day?session(day).allInKm:null:day?session(day).allInMinutes:null,
        measured:metric==='volume'?actual?.km:metric==='long'?actual?.longestKm:actual?.longMinutes};
    });
    const unit=metric==='minutes'?'min':'km',max=Math.max(1,...rows.flatMap(r=>[r.planned||0,r.measured||0]));
    const row=rows.find(r=>r.w.week===selected.week),{totals,actual,day}=row;
    const bars=rows.map(r=>`<span class="progress-column ${r.status==='Current'?'current':r.status==='Marked complete'?'complete':r.status==='Upcoming'?'upcoming':'past'} ${r.w.week===selected.week?'inspected':''}" title="W${r.w.week} · ${r.status}"><i style="height:${100*(r.planned||0)/max}%"></i>${r.measured!=null?`<b style="bottom:${100*r.measured/max}%"></b>`:''}</span>`).join('');
    const ended=weeks.filter(w=>w.week>=5&&w.to<=today());
    const latest=actuals.filter(r=>r.km!=null&&weeks.some(w=>w.week===r.week)).slice(-4);
    const total=latest.reduce((n,r)=>n+r.km,0),planned=latest.reduce((n,r)=>n+weekStats(D.plan[r.week-1]).allIn,0);
    return `<div class="filter-bar"><label class="field">Chart measure<select id="analytics-metric">${[['volume','Weekly running · km'],['long','Long run · km'],['minutes','Long run · minutes']].map(([v,label])=>`<option value="${v}" ${metric===v?'selected':''}>${label}</option>`).join('')}</select></label></div>
      <div class="progress-chart" aria-hidden="true">${bars}</div><p class="caption">Bars show the plan. Cream markers show reported totals or the longest logged run. Coral marks the current week, sage a fully marked week. A mark records completion only.</p>
      <label class="arc-slider-label" for="analytics-week">Inspect week <strong>W${selected.week} · ${row.status}</strong></label><input class="arc-slider" id="analytics-week" type="range" min="${weeks[0].week}" max="${weeks.at(-1).week}" value="${selected.week}" aria-valuetext="Week ${selected.week}, ${esc(selected.phaseName)}, ${row.status}">
      <div class="arc-detail"><div><strong>${esc(selected.phaseName)}${selected.recovery?' · lower load':''}</strong><span>${date(selected.from)}–${date(selected.to)}</span></div><strong>${row.planned==null?'No long run':fmt(D.round(row.planned))+' '+unit}</strong></div>
      <p>${fmt(totals.allIn)} km planned · ${actual?.km!=null?fmt(actual.km)+' km reported':'Actual volume unreported'} · ${totals.easyPct}% easy distance · ${totals.easyTimePct}% easy time · ${fmt(totals.neuromuscularKm)} km strides. ${day?'Long run: '+fmt(D.round(session(day).allInKm))+' km, about '+session(day).allInMinutes+' min.':''}</p>
      <button class="button secondary" data-action="select-week" data-week="${selected.week}">Open calendar week</button>
      <details><summary>Weekly totals and consistency</summary><p>${latest.length?fmt(D.round(total))+' km reported against '+fmt(D.round(planned))+' km planned across '+latest.map(r=>'W'+r.week).join(', ')+'.':'No actual weekly totals for this campaign yet.'}</p>${analyticsTable(['Week','Phase','Planned km','Actual km','Status'],rows.map(r=>['W'+r.w.week,esc(r.w.phaseName),fmt(r.totals.allIn),r.actual?.km??'—',r.status]))}</details>
      ${ended.length?`<div class="filter-bar"><label class="field">Weekly training log<select id="review-week">${ended.reverse().map(w=>`<option value="${w.week}">W${w.week} · ${date(w.to)}${actuals.some(r=>r.week===w.week)?' · logged':''}</option>`).join('')}</select></label><button class="button secondary" data-action="weekly-review">Log actual training</button></div>`:''}`;
  }
  function renderPerformance(){
    const race=D.raceCalendar.find(r=>r.id===state.analyticsRace&&r.campaign)||D.campaignRace(today());
    const berlin=race.id===D.races.berlin.id,history=results().filter(r=>r.date<=today()&&r.date<=race.date).sort((a,b)=>a.date.localeCompare(b.date));
    const outlook=D.raceOutlook(race,{history,reviews:state.weekReviews,asOf:today()});
    const weeks=D.plan.filter(w=>D.campaignRace(w.from).id===race.id);
    const selected=weeks.find(w=>w.week===state.analyticsWeek)||weeks.find(w=>w.to>=today())||weeks.at(-1);
    const actuals=[...D.trainingEvidence.weeks,...state.weekReviews].sort((a,b)=>a.week-b.week);
    const logs=actuals.filter(r=>weeks.some(w=>w.week===r.week));
    const checks=D.checkpoints.filter(c=>berlin?c.campaign==='berlin':!c.campaign);
    const next=checks.find(c=>c.date>=today());
    const section=(n,title,content)=>`<section class="panel analytics-section" aria-labelledby="analytic-${n}"><div class="analytics-title"><span aria-hidden="true">${n}</span><h2 id="analytic-${n}">${title}</h2></div>${content}</section>`;
    const time=s=>s==null?'Insufficient data':duration(s);
    const paceSpread=outlook.paceRange?[...new Set(outlook.paceRange.map(pace))].join('–')+'/km':'Unavailable';
    const modelBasis=berlin?'Uses the longest eligible verified race. Limited mileage or short races make extrapolation uncertain.':'Uses the longest eligible race with k = 1.07. Mileage describes the plan; it does not change the exponent.';
    const projection=outlook.scenario;
    const benchmark=berlin?'half marathon':'8K';
    const sensitivity=projection.finishRange?[...new Set(projection.finishRange.map(time))].join('–'):'';
    const cpRows=checks.map(c=>`<details><summary>${c.id} · ${date(c.date,{month:'short',day:'numeric'})} · ${esc(c.name)}</summary><p>W${c.week} · ${esc(D.workoutOn(c.date).title)}</p>${checkpointGuidance(c)}${!berlin&&c.id!=='CP1'&&!D.checkpointResult(c,history)?'<p class="caption">No measured checkpoint outcome recorded.</p>':''}<button class="button secondary" data-action="workout" data-id="${c.date}">Workout details</button></details>`).join('');
    const easy=logs.filter(r=>r.easyHR&&r.easyPace);
    const trendRows=history.map(r=>{
      const best=D.personalBest(history,r.km);
      return [date(r.date),esc(r.name)+(best?.id===r.id?' · PB':''),duration(r.seconds),D.resultPace(r)+'/km',r.avgHR??'—',state.racing.results.includes(r)?`<button class="button secondary" data-action="remove-result" data-id="${esc(r.id)}">Remove</button>`:'Verified'];
    });
    const snapshots=history.flatMap(r=>(Array.isArray(r.outlookSnapshots)?r.outlookSnapshots:[]).filter(p=>p?.raceId===race.id&&D.validDate(p.asOf)&&Number.isFinite(p.seconds)).map(p=>[date(p.asOf),esc(r.name),duration(p.seconds)]));
    const recorded=logs.filter(r=>r.km!=null).slice(-4);
    const actualKm=recorded.reduce((n,r)=>n+r.km,0);
    const scheduledKm=recorded.reduce((n,r)=>n+weekStats(D.plan[r.week-1]).allIn,0);
    const variance=actualKm-scheduledKm;
    const volumeInsight=recorded.length?'Across the latest '+recorded.length+' logged weeks you ran '+fmt(D.round(Math.abs(variance)))+' km '+(variance>=0?'above':'below')+' the scheduled total. '+(variance>0?'Check recovery before extending the next long run.':variance<0?'Resume from the last comfortable load and skip catch-up mileage.':'Keep the next cutback as scheduled.'):'Log actual weekly distance before increasing the planned load.';
    const lastLong=logs.filter(r=>r.longestKm!=null).at(-1);
    const actualFinish=history.find(r=>r.raceId===race.id);
    return heading('','Performance & Analytics','')+`<div class="analytics-shell" data-campaign="${race.id}"><label class="field campaign-picker">Race campaign<select id="analytics-race">${[D.races.primary,D.races.berlin].map(r=>`<option value="${r.id}" ${r.id===race.id?'selected':''}>${r===D.races.primary?'Half Marathon':'Full Marathon'}</option>`).join('')}</select></label>
    ${section('01','Race Outlook',`<p class="eyebrow">${esc(race.name)} · ${date(race.date,{month:'short',day:'numeric',year:'numeric'})}</p>
      <div class="outlook-metrics">${stat(time(outlook.seconds),'Current fitness',outlook.seconds?pace(outlook.seconds/race.km)+'/km':'Verified inputs needed')}${stat(time(projection.seconds),'Training scenario',projection.seconds?pace(projection.seconds/race.km)+'/km · 100% plan':'Campaign closed')}${stat(time(race.cutoffSeconds),'Race goal · under',pace(outlook.goalPace)+'/km')}</div>
      <p>Stretch splits: ${time(outlook.bufferSeconds)} · ${pace(outlook.bufferPace)}/km official.${actualFinish?' Verified finish: '+time(actualFinish.seconds)+'.':''}</p>
      ${projection.seconds?`<details open><summary>Full adherence · ${gapLabel(projection.gapSeconds)} vs goal</summary>
      <p>${esc(projection.basis)}: ${time(projection.anchorSeconds)} over ${fmt(projection.anchorKm)} km. W${projection.fromWeek}–${projection.toWeek}: ${fmt(projection.weeklyKm)} km/week. ${esc(projection.assumptions)}</p>
      ${projection.fixedFitnessSeconds!=null?`<p>With current fitness at planned volume: ${time(projection.fixedFitnessSeconds)}. The checkpoint assumes ${Math.abs(projection.requiredAdaptationPct).toFixed(1)}% ${projection.requiredAdaptationPct>=0?'less':'more'} time over the half equivalent.</p>`:''}
      <p>Equivalent ${benchmark} needed: ${time(projection.requiredSeconds)} for the goal · ${time(projection.bufferEquivalentSeconds)} for the buffer.</p>
      <p class="caption">${sensitivity} · ${esc(projection.sensitivity)}${berlin?' Using the broader W36–44 average ('+fmt(D.round(projection.sustainedWeeklyKm))+' km/week): '+time(projection.sustainedSeconds)+'.':''} Completing the plan does not guarantee this response.</p></details>`:''}
      <details><summary>Current fitness · evidence and limits</summary><p>${esc(outlook.model)}. ${modelBasis} ${outlook.weeklyKm!=null?outlook.mileageBasis+' · '+outlook.weeklyKm.toFixed(1)+' km/week.':''}</p><p>${outlook.seconds?'Gap: '+gapLabel(outlook.gapSeconds)+'. Across eligible races: '+paceSpread+'. ':''}${history.filter(r=>outlook.evidenceIds.includes(r.id)).map(r=>esc(r.name)).join(' · ')||'No eligible race evidence.'}</p></details>`)}
    ${section('02','Performance Trends',`<h3>Verified results</h3>${analyticsTable(['Date','Race','Finish','Pace','HR','Record'],trendRows)}<button class="button secondary" data-action="add-result">Add verified result</button>
      <details open><summary>Observed aerobic effort</summary>${paceComparison([D.priorPaceReferences,D.paceReferences].map(p=>({label:date(p.reportedOn),kind:'Observed Bevel Z2 average',pace:p.zones[0].average})))}<p class="caption">Conditions and Bevel zone settings were not supplied. Compare easy runs under similar conditions.</p>
      ${easy.length?analyticsTable(['Week','Easy pace','Average HR','Metres/beat'],easy.map(r=>['W'+r.week,pace(r.easyPace)+'/km',r.easyHR,(60000/(r.easyPace*r.easyHR)).toFixed(2)])):'<p>No paired easy-run pace and HR logged for this campaign.</p>'}</details>
      <details><summary>Progressive pace targets</summary>${analyticsTable(['Weeks','Phase','Easy /km',berlin?'Marathon practice /km':'Goal practice /km'],weeks.filter((w,i)=>!i||w.phase!==weeks[i-1].phase||['goal','easy'].some(k=>String(D.paceScenario(w.week,modelOptions()).targets[k].pace)!==String(D.paceScenario(w.week-1,modelOptions()).targets[k].pace))).map(w=>['From W'+w.week,esc(w.phaseName),D.formatPaceRange(D.paceScenario(w.week,modelOptions()).targets.easy.pace),D.formatPaceRange(D.paceScenario(w.week,modelOptions()).targets.goal.pace)]))}<p>Planned ranges. Explicit workout prescriptions take precedence.</p></details>
      <details><summary>Prediction history</summary>${snapshots.length?analyticsTable(['Recorded','Result entered','Estimate'],snapshots):'<p>No saved forecast for this race yet. Adding a verified result records the estimate available on the entry date.</p>'}</details>`)}
    ${section('03','Training Progression',progressPanel(weeks,actuals,selected))}
    ${section('04','Performance Checkpoints',cpRows)}
    ${section('05','Coach Insights',`<p>${lastLong?'Your latest reported long run in this campaign was '+lastLong.longestKm+' km in W'+lastLong.week+'.':'Long-run tolerance for this campaign is still unmeasured.'} ${next?'Next benchmark: '+esc(next.name)+' on '+date(next.date)+'. '+esc(next.fallback):'Review logged results against the completed campaign.'}</p><p>${esc(volumeInsight)}</p><p>${berlin?'Use the long-run log to compare time on feet, next-day recovery and tolerated fueling before setting Berlin pace.':'Use verified tune-up results and controlled goal-pace work to decide whether to use the Chi Town split plan.'}</p><details><summary>Race preparation and research</summary><p>${esc(berlin?D.workoutOn(race.date).note:D.hmStrategy)}</p>${D.sources.map(s=>`<p><a class="text-link" href="${s.url}">${esc(s.title)}</a></p>`).join('')}</details>`)}
    </div>`;
  }
  function clearEntryError(form){
    const error=form.querySelector('#entry-error');if(error)error.textContent='';
    form.querySelectorAll('[aria-invalid="true"]').forEach(field=>{
      field.removeAttribute('aria-invalid');
      const descriptions=(field.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&id!=='entry-error');
      if(descriptions.length)field.setAttribute('aria-describedby',descriptions.join(' '));else field.removeAttribute('aria-describedby');
    });
  }
  function entryError(form,message,names=[],focus=true){
    clearEntryError(form);
    const error=form.querySelector('#entry-error');if(!error)return;
    error.textContent=message;
    for(const name of names){
      const field=form.elements.namedItem(name);if(!field)continue;
      field.setAttribute('aria-invalid','true');
      field.setAttribute('aria-describedby',[...new Set((field.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean).concat('entry-error'))].join(' '));
    }
    if(focus)error.focus();
  }
  const formField=(label,name,type='text',attrs='')=>`<label class="field"><span>${label}</span><input name="${name}" type="${type}" ${attrs}></label>`;
  function openResultForm(){
    showDialog('Add verified result',`<div class="dialog-body"><h2>Add verified result</h2><p class="caption">Enter an actual completed race, not a target. Stored only in this browser. For a 5K/10K PB, enter 5 or 10 km unless you have a supplied measured distance; other distances still appear as evidence.</p><form id="result-form" class="entry-form">${formField('Race name','name','text','required maxlength="100"')}${formField('Race date','date','date',`required max="${today()}"`)}${formField('Distance (km)','km','number','required min="1" max="100" step="0.00001"')}<label class="field"><span>Distance basis</span><select name="distanceBasis"><option value="nominal">Nominal race distance</option><option value="measured">Supplied measured distance</option></select></label>${formField('Finish time (MM:SS or H:MM:SS, decimals optional)','finish','text','required pattern="([0-9]{1,3}:)?[0-9]{1,2}:[0-5][0-9](\\.[0-9]{1,3})?" placeholder="26:41"')}${formField('Reported average pace (optional, M:SS)','pace','text','pattern="[0-9]{1,2}:[0-5][0-9]" placeholder="5:20"')}${formField('Best pace (optional, M:SS)','bestPace','text','pattern="[0-9]{1,2}:[0-5][0-9]"')}${[['Average HR (bpm)','avgHR',30,240],['Maximum HR (bpm)','maxHR',30,240],['Cadence (spm)','cadence',60,260],['Power (W)','power',1,1000],['Ground contact (ms)','contact',100,600]].map(([label,name,min,max])=>formField(label+' · optional',name,'number',`min="${min}" max="${max}" step="1"`)).join('')}<label class="field"><span>Link to race (optional)</span><select name="raceId"><option value="">None</option>${D.raceCalendar.map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select></label><label class="field"><span>Actual effort (required for secondary races)</span><select name="effort"><option value="">Unspecified</option><option value="all-out">All-out</option><option value="controlled">Controlled</option></select></label><label class="check-field"><input name="verified" type="checkbox" required> I confirm this is a verified completed result.</label><p class="form-error" id="entry-error" role="alert" aria-atomic="true" tabindex="-1"></p><button class="button" type="submit">Save verified result</button></form></div>`,'RACE EVIDENCE');
  }
  function openRaceForm(){
    showDialog('Add upcoming race',`<div class="dialog-body"><h2>Add upcoming race</h2><p class="caption">Add an event and countdown focus. Existing workouts are not automatically replaced. Review the coached plan before changing the primary objective.</p><form id="race-form" class="entry-form">${formField('Race name','name','text','required maxlength="100"')}${formField('Race date','date','date',`required min="${today()}"`)}${formField('Distance (km)','km','number','required min="1" max="100" step="0.00001"')}<label class="field"><span>Race priority</span><select name="role"><option value="secondary">Secondary / tune-up</option><option value="primary">Primary</option></select></label>${formField('Goal time (optional, MM:SS or H:MM:SS)','finish','text','pattern="([0-9]{1,3}:)?[0-9]{1,2}:[0-5][0-9]"')}<p class="form-error" id="entry-error" role="alert" aria-atomic="true" tabindex="-1"></p><button class="button" type="submit">Save race</button></form></div>`,'RACE CALENDAR');
  }
  document.addEventListener('invalid',e=>{
    const form=e.target.closest('.entry-form');if(!form)return;
    const fields=[...form.elements].filter(field=>field.willValidate&&!field.validity.valid),first=fields[0];
    if(!first)return;
    const label=first.labels?.[0]?.querySelector('span')?.textContent||first.labels?.[0]?.textContent.trim()||first.name;
    entryError(form,label+': '+first.validationMessage,fields.map(field=>field.name),false);
  },true);
  document.addEventListener('input',e=>{const form=e.target.closest('.entry-form');if(form)clearEntryError(form);});
  document.addEventListener('change',e=>{const form=e.target.closest('.entry-form');if(form)clearEntryError(form);});
  document.addEventListener('submit',e=>{
    if(!['result-form','race-form'].includes(e.target.id))return;e.preventDefault();
    const form=e.target,values=new FormData(form),get=key=>String(values.get(key)||'').trim();
    clearEntryError(form);
    const seconds=D.parseDuration(get('finish'));
    const base={id:'local-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),name:get('name'),date:get('date'),km:Number(get('km'))};
    const fail=(message,names=[])=>entryError(form,message,names);
    if(form.id==='result-form'){
      const result={...base,seconds,verified:values.get('verified')==='on',distanceBasis:get('distanceBasis'),pace:get('pace'),bestPace:get('bestPace'),label:fmt(base.km)+'K'};
      if(get('effort'))result.effort=get('effort');
      if(get('raceId')){
        result.raceId=get('raceId');
        const event=D.raceCalendar.find(r=>r.id===result.raceId);
        if(!event||result.date!==event.date||Math.abs(result.km-event.km)>.05)
          return fail('Use the checkpoint race date and distance.',['raceId','date','km']);
        if(event.role==='secondary'&&!result.effort)return fail('Choose your actual race effort.',['effort']);
        if(results().some(item=>item.raceId===result.raceId))return fail('A result is already linked to this checkpoint. Remove it before entering a correction.',['raceId']);
      }
      for(const key of ['avgHR','maxHR','cadence','power','contact'])if(get(key))result[key]=Number(get(key));
      if(result.avgHR&&result.maxHR&&result.avgHR>result.maxHR)return fail('Average HR must not exceed maximum HR. Check both heart-rate values.',['avgHR','maxHR']);
      if(!D.validResult(result)||result.date>today())return fail('Check the race date, finish time and distance. The finish pace must be 2:00–20:00/km.',['date','finish','km']);
      if(results().some(r=>r.date===result.date&&r.name.toLowerCase()===result.name.toLowerCase()&&r.km===result.km))return fail('That race and date already exist. Remove an added entry before correcting it.',['name','date','km']);
      if(state.racing.results.length>=100)return fail('This browser already has 100 added results. Keep a private copy and remove an old local entry first.');
      result.outlookSnapshots=[D.races.primary,D.races.berlin].filter(r=>today()<=r.date).map(r=>{
        const {raceId,asOf,seconds}=D.raceOutlook(r,{history:[...results(),result],reviews:state.weekReviews,asOf:today()});
        return {raceId,asOf,seconds};
      });
      state.racing.results.push(result);
    }else{
      const race={...base,role:get('role'),discipline:'Added race',...(get('finish')?{cutoffSeconds:seconds}:{})};
      if(!D.validRace(race)||race.date<today()||(get('finish')&&!seconds))return fail('Check the upcoming date, distance and optional goal time. Goal pace must be 2:00–20:00/km.',['date','km','finish']);
      if(raceList().some(r=>r.date===race.date&&r.name.toLowerCase()===race.name.toLowerCase()))return fail('That event and date already exist.',['name','date']);
      if(state.racing.races.length>=100)return fail('This browser already has 100 added events.');
      state.racing.races.push(race);if(race.role==='primary')state.racing.primaryId=race.id;
    }
    const saved=saveRacing();$('#detail-dialog').close();render(true);toast(saved?'Saved in this browser; estimates recalculated.':'Saved for this visit only; browser storage is unavailable.');
  });

  const exportSections={
    athlete:'Athlete profile & fitness baseline',raceResults:'Personal bests & race history',
    upcomingRaces:'Upcoming races & goals',heartRate:'HR zones & effort guide paces',
    paceTargets:'Pace targets & progression',workouts:'Training plan & workout details',
    strengthRecovery:'Strength & recovery guidance',actualPerformance:'Completion records & actual performance',
    analytics:'Training statistics & weekly mileage',methodology:'Methodology & calculations'
  };
  const exportDefaults=()=>({format:'json',range:'entire',start:D.plan[0].from,end:D.plan.at(-1).to,sections:Object.keys(exportSections)});
  function exportRange(config){
    if(!config.sections.some(key=>Object.hasOwn(exportSections,key)))throw Error('Select at least one data section.');
    if(config.range==='entire')return null;
    if(!D.validDate(config.start)||!D.validDate(config.end))throw Error('Enter a valid start and end date.');
    if(config.start>config.end)throw Error('Start date must be on or before end date.');
    return {start:config.start,end:config.end};
  }

  function buildTrainingExport(config,{now=new Date(),context=modelOptions()}={}){
    const range=exportRange(config),within=date=>!range||(date>=range.start&&date<=range.end);
    const weeks=D.plan.map(w=>({...w,days:w.days.filter(d=>within(d.date))})).filter(w=>w.days.length);
    const sections=Object.keys(exportSections).filter(key=>config.sections.includes(key));
    const data={
      schema:'apex.training-plan',schemaVersion:3,exportedAt:now.toISOString(),timeZone:D.planReview.travelWeeks.includes(D.currentWeek(context.today))?'Asia/Bangkok':'America/Chicago',
      units:{distance:'km',duration:'seconds unless labeled minutes',pace:'seconds/km',heartRate:'bpm',weight:'kg',height:'cm',power:'W',cadence:'steps/min',groundContact:'ms',rpe:'0–10'},
      scope:{mode:config.range,customDatesInclusive:range,planStart:D.plan[0].from,planEnd:D.plan.at(-1).to,sections},
      interpretation:'Workouts and analytics describe the plan. Completion marks are self-reports. Race results and reported weekly summaries describe actual performance. Progressive paces are coaching prescriptions, with race readiness subject to checkpoint results.',
      paceMode:'progressive'
    };
    const {history:_,...profile}=D.athlete;
    const weekScope=w=>({week:w.week,campaign:D.campaignRace(w.from).campaign,phase:w.phaseName,from:w.days[0].date,to:w.days.at(-1).date,partial:w.from!==w.days[0].date||w.to!==w.days.at(-1).date});
    if(sections.includes('athlete'))data.athlete={...profile,watchAutoDetectedLthrBpm:profile.lthr,practicalLt1Bpm:D.coaching.lt1,practicalLt2Bpm:D.coaching.lt2};
    if(sections.includes('raceResults')){
      const matches=results().filter(r=>within(r.date)).sort((a,b)=>a.date.localeCompare(b.date));
      data.raceResults={results:matches.map(r=>({...r,...(Array.isArray(r.outlookSnapshots)?{outlookSnapshots:r.outlookSnapshots.filter(p=>p&&D.validDate(p.asOf)&&within(p.asOf))}:{}),calculatedPace:D.resultPace(r),calculatedPaceSecondsPerKm:r.seconds/r.km})),
        checkpointRecommendations:D.checkpoints.map(c=>({checkpointId:c.id,assessment:D.checkpointResult(c,matches)})).filter(c=>c.assessment),
        campaignOutlooks:[D.races.primary,D.races.berlin].map(r=>D.raceOutlook(r,{history:matches,reviews:sections.includes('actualPerformance')?state.weekReviews:[],asOf:[context.today||D.chicagoDate(now),range?.end||'9999'].sort()[0],from:range?.start})),weightedHalfMarathon:D.weightedHalfMarathon(matches),bestsWithinScope:D.performance(matches).estimates.map(e=>({resultId:e.race.id,distanceKm:e.race.km,finishSeconds:e.race.seconds,estimatedHalfMarathonSeconds:e.seconds}))};
    }
    if(sections.includes('upcomingRaces'))data.upcomingRaces=raceList().filter(r=>within(r.date)&&r.date>=(context.today||D.chicagoDate(now))).sort((a,b)=>a.date.localeCompare(b.date))
      .map(r=>({...r,priority:r.role}));
    if(sections.includes('heartRate'))data.heartRate={
      restingBpm:profile.restingHR,maximumBpm:profile.maxHR,reserveBpm:profile.maxHR-profile.restingHR,reportedThresholdBpm:profile.lthr,watchAutoDetectedLthrBpm:profile.lthr,practicalLt1Bpm:D.coaching.lt1,
      zones:D.zones(),operationalZones:D.coaching.operationalZones,practicalLt2Bpm:D.coaching.lt2,effortGuides:D.zoneEffortGuides(),observations:D.paceReferences,previousObservations:[D.priorPaceReferences]
    };
    if(sections.includes('paceTargets'))data.paceTargets={
      historicalByDate:[{effectiveFrom:D.plan[0].from,through:D.plan[3].to,targets:D.targets},{effectiveFrom:D.revision.effective,through:D.plan[5].to,targets:D.targetsForDate(D.revision.effective)}],
      scenario:{label:'Phase-calibrated pace references',anchor:context.asOf,asOfDate:context.today,weeks:weeks.map(w=>{
        const date=w.days.at(-1).date;
        const endOfSelectionTargets=Object.fromEntries(Object.keys(D.targets).map(key=>{
          const target=D.targetFor({date,id:date,type:key,target:key},{...context,mode:'progressive'});
          return [key,{pace:target.pace,projected:target.projected}];
        }));
        return {...weekScope(w),...D.paceScenario(w.week,context),endOfSelectionTargets};
      })}
    };
    if(sections.includes('workouts'))data.workouts=weeks.map(w=>({...weekScope(w),focus:w.focus,days:w.days.map(d=>{
      const {strength,...prescription}=d;
      const {segments,...totals}=D.sessionStats(d,context);
      const checkpoint=D.checkpoints.find(c=>c.id===d.checkpoint);
      const campaign=d.type==='race'&&D.raceCalendar.find(r=>r.campaign&&r.id===d.raceId);
      if(campaign){
        const outlook=D.raceOutlook(campaign,{asOf:context.today,history:results().filter(r=>within(r.date))});
        prescription.racePlan={bufferSeconds:campaign.bufferSeconds,scenarioSeconds:outlook.scenario.seconds};
      }
      // Keep the schema v3 recipe and resolved segments in agreement.
      if(d.date>=D.progressiveFrom)prescription.qualityKm=totals.qualityKm;
      if(d.v2Steps){
        const steps=segments.filter(s=>!s.extra);
        prescription.v2Steps=d.v2Steps.map((step,i)=>({...step,pace:steps[i].pace}));
      }
      if(d.km&&d.date>=D.progressiveFrom)prescription.pace=d.hills?null:D.targetFor(d,context).pace;
      return {...prescription,categories:D.workoutKinds(d),totals,...(checkpoint?{checkpointDetails:{...checkpoint,...(checkpoint.campaign==='berlin'&&sections.includes('actualPerformance')?{outcome:D.berlinCheckOutcome(checkpoint,(state.weekReviews||[]).find(r=>r.week===w.week&&within(D.plan[w.week-1].from)&&within(D.plan[w.week-1].to)))}:{})}}:{}),
        ...(strength?{strengthSession:strength,strengthPrescription:D.strengthFor(strength,d.date)}:{}),
        ...(d.raceId===D.races.primary.id?{raceSplits:D.hmSplits}:{}),
        ...(d.km?{instructions:runningInstructions(d,context),segments:segments.map(segment=>({...segment,phase:segmentPhase(segment),
          heartRateReference:segment.pace||segment.estimatePace?segmentHeartRate(segment):null,
          instruction:segment.estimatePace?"Effort only; no pace target":segment.pace||segment.basis==='included-in-easy-remainder'?null:nonRunningInstruction(d,segment.kind)}))}:{})};
    })}));
    if(sections.includes('strengthRecovery'))data.strengthRecovery={
      sessions:D.strength,exercises:Object.fromEntries(Object.keys(window.APEX_EXERCISES).map(key=>[key,reviewedExercise(key)])),
      scheduled:weeks.flatMap(w=>w.days.filter(d=>d.strength||d.type==='rest'||d.type==='recovery').map(d=>({date:d.date,title:d.title,strength:d.strength??null,note:d.note??null,...(d.strength?{prescription:D.strengthFor(d.strength,d.date)}:{})}))),
      recoveryGuidance:recoveryCheck
    };
    if(sections.includes('actualPerformance')){
      const {weeks:actualWeeks,...evidence}=D.trainingEvidence;
      data.actualPerformance={
        weeklyReviews:(state.weekReviews||[]).filter(r=>within(D.plan[r.week-1].from)&&within(D.plan[r.week-1].to)),
        marks:Object.entries(state.done).filter(([date,marked])=>D.validDate(date)&&within(date)&&typeof marked==='boolean')
          .sort(([a],[b])=>a.localeCompare(b)).map(([date,markedDone])=>({date,markedDone})),
        reportedWeeklySummaries:{...evidence,weeks:actualWeeks.filter(w=>within(w.from)&&within(w.to))},
        coverage:'Weekly actual totals are included only when the full reported week fits. Daily run telemetry is unavailable. Race results are in the race history section.'
      };
    }
    if(sections.includes('analytics'))data.analytics=weeks.map(w=>({
      ...weekScope(w),...D.stats(w,context),categoryDays:D.categoryDays(w)
    }));
    if(sections.includes('methodology'))data.methodology={
      phases:D.phases,revision:{...D.revision,label:'Historical · '+D.revision.label},planReview:D.planReview,sources:D.sources,
      calculations:[
        'HRR = maximum HR − resting HR. Zone endpoint = resting HR + HRR × fraction, rounded to bpm.',
        'Timed segment distance = seconds ÷ midpoint of prescribed pace range. Distance-based segment duration = km × midpoint pace.',
        'Scheduled km includes work, between-rep jogs, lead-in and easy remainder. All-in adds running warm-up and cool-down once.',
        'Weekly duration rounds after summing unrounded running seconds. Distance display rounds to four decimals.',
        'Category days give each date one primary category: Race > Long Run > Speed > Easy > Strength > Rest. Run and strength session counts remain independent.',
        'All weeks: Z1/Z2 distance and time include preparation, jogs and easy portions. Strides ≤20 s are neuromuscular. Totals use distance ceilings; stop at time caps. Berlin Model 1 uses the longest recent eligible race and typical mileage; W40–43 is a scenario only.',
        'Riegel equivalent: finish seconds × (target distance / result distance)^1.07. Current fitness uses the longest eligible recent race. Course difficulty unknown.',
        'Progressive mode uses explicit phase pace ranges from Week 7, with session-specific overrides. Full adherence assumes successful checkpoints, never infers results from completion marks. Historical PB blend is descriptive only.'
      ]
    };
    return data;
  }

  function trainingMarkdown(data){
    const clean=value=>String(value??'').replace(/[\r\n]+/g,' ').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))
      .replace(/[\\|`*_\[\]~!#]/g,c=>'\\'+c);
    const label=key=>key.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,c=>c.toUpperCase());
    const scalar=value=>value==null||typeof value!=='object'||Array.isArray(value)&&value.every(v=>v==null||typeof v!=='object');
    const cell=value=>clean(Array.isArray(value)?value.join(' · '):value);
    const table=(headers,rows)=>[
      '| '+headers.map(clean).join(' | ')+' |',
      '| '+headers.map(()=>'---').join(' | ')+' |',
      ...rows.map(row=>'| '+row.map(cell).join(' | ')+' |')
    ].join('\n');
    function describe(value,depth=3){
      if(scalar(value))return Array.isArray(value)?value.map(item=>'- '+cell(item)).join('\n'):cell(value);
      if(Array.isArray(value)){
        if(value.every(row=>row&&typeof row==='object'&&!Array.isArray(row)&&Object.values(row).every(scalar))){
          const keys=[...new Set(value.flatMap(Object.keys))];
          return table(keys.map(label),value.map(row=>keys.map(key=>row[key])));
        }
        return value.map((row,index)=>headingFor(row.name||row.title||row.week&&'Week '+row.week||String(index+1),depth)+describe(row,depth+1)).join('\n\n');
      }
      const entries=Object.entries(value),flat=entries.filter(([,v])=>scalar(v));
      const keep=flat.filter(([,v])=>!Array.isArray(v)||v.length<4);
      return [
        keep.length?table(['Field','Value'],keep.map(([key,v])=>[label(key),v])):'',
        ...entries.filter(entry=>!scalar(entry[1])||Array.isArray(entry[1])&&entry[1].length>=4)
          .map(([key,v])=>headingFor(label(key),depth)+describe(v,depth+1))
      ].filter(Boolean).join('\n\n');
    }
    function headingFor(title,depth){return '#'.repeat(Math.min(depth,6))+' '+clean(title)+'\n\n';}
    function workoutWeek(week){
      return headingFor('Week '+week.week+' · '+week.phase,3)+clean(week.from+' to '+week.to+(week.partial?' (partial week)':''))+'\n\n'+clean(week.focus)+'\n\n'+week.days.map(d=>{
        const lines=[headingFor(d.date+' · '+d.title,4).trimEnd(),d.categories.map(k=>clean(k.subtype)).join(' · ')];
        if(d.note)lines.push(clean(d.note));
        if(d.racePlan)lines.push(clean('Official stretch splits: '+d.racePlan.bufferSeconds+' seconds. '+(d.racePlan.scenarioSeconds?'Training scenario: '+d.racePlan.scenarioSeconds+' seconds.':'No forward scenario.')));
        if(d.checkpointDetails)lines.push(clean([d.checkpointDetails.id+' · '+d.checkpointDetails.success,d.checkpointDetails.preferred,d.checkpointDetails.fallback,d.checkpointDetails.outcome].filter(Boolean).join(' ')));
        if(d.raceSplits)lines.push(table(['km','Official min/km','Watch min/km','HR bpm','Fuel'],
          d.raceSplits.map(split=>[split.km,pace(split.pace),pace(split.watchPace),split.hr,split.gel])));
        if(d.strengthPrescription)lines.push(clean(d.strengthPrescription.name),clean(d.strengthPrescription.focus),table(['Exercise','Dose'],d.strengthPrescription.exercises));
        if(d.segments){
          lines.push(clean(D.round(d.totals.allInKm)+' km all-in · approximately '+d.totals.allInMinutes+' min running'));
          for(const phase of ['preparation','execution','recovery']){
            lines.push(headingFor(label(phase),5).trimEnd(),clean(d.instructions[phase]));
            const rows=d.segments.filter(s=>s.phase===phase).map(s=>[
              s.instruction?s.label+' · '+s.instruction:s.label,s.basis,s.km?D.round(s.km):null,s.km?Math.round(s.seconds):null,
              s.pace?s.pace.map(pace).join('–'):null,s.heartRateReference,s.rpe,
              s.projected?'Phase target':s.estimatedPrescription?'Illustrative estimate' :'Prescribed'
            ]);
            if(rows.length)lines.push(table(['Step','Basis','km','Seconds','min/km','HR reference','RPE','Target status'],rows));
          }
        }
        return lines.filter(Boolean).join('\n\n');
      }).join('\n\n');
    }
    const {scope,units,schema,schemaVersion,exportedAt,timeZone,interpretation,paceMode}=data;
    const range=scope.customDatesInclusive;
    const top=['# Apex Training Plan',interpretation,table(['Metadata','Value'],[
      ['Schema',schema+' v'+schemaVersion],['Exported at',exportedAt],['Calendar time zone',timeZone],
      ['Date scope',range?range.start+' to '+range.end+' (inclusive)':'Entire plan and available history'],
      ['Campaign',scope.planStart+' to '+scope.planEnd],['Workout pace mode',paceMode]
    ]),'### Units',table(['Measure','Unit'],Object.entries(units))];
    for(const key of scope.sections){
      const value=data[key];
      top.push(headingFor(exportSections[key],2).trimEnd(),key==='workouts'&&value.length?value.map(workoutWeek).join('\n\n'):describe(value)||'No records in this selection.');
    }
    return top.join('\n\n')+'\n';
  }

  let exportConfig;
  const settingsOpen=new Set();
  function trainingExportPanel(){
    const config=exportConfig??=exportDefaults();
    return `<section class="panel settings-card" aria-labelledby="export-plan-title">
      <div class="settings-card-heading"><span class="settings-icon">${icon('download')}</span><div>
        <h2 id="export-plan-title">Export Training Plan</h2>
        <p>Download your plan and selected fitness records.</p>
      </div></div>
      <form id="training-export-form" novalidate>
        <div class="settings-fields">
          <label class="field"><span>File format</span><select id="export-format" name="format" aria-describedby="export-format-note">
            <option value="json"${config.format==='json'?' selected':''}>JSON (.json)</option>
            <option value="md"${config.format==='md'?' selected':''}>Markdown (.md)</option>
          </select><small id="export-format-note"></small></label>
          <label class="field"><span>Date range</span><select id="export-range" name="range">
            <option value="entire"${config.range==='entire'?' selected':''}>Entire Training Plan</option>
            <option value="custom"${config.range==='custom'?' selected':''}>Custom Date Range</option>
          </select></label>
        </div>
        <div class="settings-fields export-dates" id="export-dates"${config.range==='entire'?' hidden':''}>
          <label class="field"><span>Start date</span><input type="date" id="export-start" name="start" value="${esc(config.start)}" aria-describedby="export-date-note"></label>
          <label class="field"><span>End date</span><input type="date" id="export-end" name="end" value="${esc(config.end)}" aria-describedby="export-date-note"></label>
          <p class="caption" id="export-date-note">Dates are inclusive. Weekly actual totals require a full week. Profile and reference data apply across dates.</p>
        </div>
        <details class="settings-disclosure" id="settings-export-data"${settingsOpen.has('settings-export-data')?' open':''}>
          <summary><span>Data to include</span><span id="export-data-count" class="settings-summary-value"></span></summary>
          <div class="settings-disclosure-body">
            <fieldset class="export-sections" aria-label="Data to include">
              <div class="export-shortcuts">
                <button class="button secondary" id="export-select-all" type="button" data-action="export-select-all">Select All</button>
                <button class="button secondary" id="export-deselect-all" type="button" data-action="export-deselect-all">Deselect All</button>
              </div>
              <div class="export-options">${Object.entries(exportSections).map(([key,label])=>`<label class="check-field"><input type="checkbox" id="export-section-${key}" name="section" value="${key}"${config.sections.includes(key)?' checked':''}> <span>${esc(label)}</span></label>`).join('')}</div>
            </fieldset>
          </div>
        </details>
        <p class="form-error" id="export-error" role="alert" tabindex="-1"></p>
        <div class="export-footer">
          <p id="export-summary" role="status"></p>
          <button class="button" id="export-submit" type="submit">${icon('download')} <span id="export-button-label">Export</span></button>
        </div>
      </form>
      <details class="settings-disclosure" id="settings-export-help"${settingsOpen.has('settings-export-help')?' open':''}>
        <summary>Sharing and Bevel</summary>
        <div class="settings-disclosure-body"><p class="caption">Files are generated on this device. Review the selected personal data before sharing. Direct JSON or Markdown import into Bevel is unverified.</p>
        <a class="text-link" href="https://help.bevel.health/en/articles/14207169">Bevel’s training plan guide ${icon('arrow')}</a></div>
      </details>
    </section>`;
  }
  function updateExportSummary(form){
    const fields=new FormData(form);
    exportConfig={format:fields.get('format'),range:fields.get('range'),start:fields.get('start'),end:fields.get('end'),sections:fields.getAll('section')};
    const custom=exportConfig.range==='custom';
    const markdown=exportConfig.format==='md';
    $('#export-dates').hidden=!custom;
    $('#export-data-count').textContent=exportConfig.sections.length+' of '+Object.keys(exportSections).length+' selected';
    $('#export-format-note').textContent=markdown?'Readable notes and workout tables.':'Structured data for apps and analysis.';
    $('#export-button-label').textContent=markdown?'Export Markdown':'Export JSON';
    $('#export-summary').textContent=[exportConfig.format==='md'?'Markdown':'JSON',
      exportConfig.sections.length+' of '+Object.keys(exportSections).length+' sections',
      custom?(exportConfig.start||'Start')+' to '+(exportConfig.end||'End'):'Entire plan and available history'
    ].join(' · ');
    $('#export-error').textContent='';
  }
  document.addEventListener('change',e=>{
    const form=e.target.closest('#training-export-form');
    if(form)updateExportSummary(form);
  });
  document.addEventListener('submit',e=>{
    if(e.target.id!=='training-export-form')return;
    e.preventDefault();
    updateExportSummary(e.target);
    try{
      const data=buildTrainingExport(exportConfig),markdown=exportConfig.format==='md';
      const content=markdown?trainingMarkdown(data):JSON.stringify(data,null,2)+'\n';
      const blob=new Blob([content],{type:markdown?'text/markdown;charset=utf-8':'application/json;charset=utf-8'});
      const url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;
      link.download='apex-training-plan-'+today()+(markdown?'.md':'.json');
      document.body.append(link);
      try{link.click();}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
      toast('Export prepared for download.');
    }catch(error){
      if(!exportConfig.sections.length)$('#settings-export-data').open=true;
      const message=$('#export-error');
      message.textContent=error.message||'Unable to prepare the export.';
      message.focus();
    }
  });

  function renderSettings(){
    return heading('','Settings','Export your training plan and review your fitness references.')+`<div class="settings-stack">
      <section class="panel settings-card"><h2>Race calendar</h2><details class="settings-disclosure" id="settings-races"${settingsOpen.has('settings-races')?' open':''}><summary>Events and countdown</summary><label class="field">Countdown focus<select id="primary-race-select"><option value="auto" ${['auto',D.races.primary.id].includes(state.racing.primaryId)?'selected':''}>Follow training campaign</option>${raceList().map(r=>{const id=r===D.races.primary?'focus-half':r.id;return `<option value="${esc(id)}" ${state.racing.primaryId===id?'selected':''}>${esc(r.name)}</option>`;}).join('')}</select></label>${raceList().sort((a,b)=>a.date.localeCompare(b.date)).map(r=>`<p>${esc(r.name)} · ${date(r.date)} · ${esc(r.role)} ${state.racing.races.includes(r)?`<button class="button secondary" data-action="remove-race" data-id="${esc(r.id)}">Remove</button>`:''}</p>`).join('')}<button class="button secondary" data-action="add-race">Add upcoming race</button></details></section>
      <section class="panel settings-card"><details class="settings-disclosure" id="settings-watch"><summary>Progressive watch targets</summary>
      <p>W12–13 outdoors: RPE 2–3, HR ≤158, no pace. W23–24: recover before rebuilding.</p><p>Practice ranges are watch paces. Official splits use course markers. GPS offsets vary. Workout overrides and heat limits come first.</p>
      <p>W16–22 threshold and HM: ${D.paceAdjustment(16,'goal',modelOptions())?'+8 s/km fallback':'conditional on CP1'}. W25+ general paces: +${D.paceAdjustment(25,'easy',modelOptions())} s/km based on a linked verified Chi Town finish (excluding controlled efforts) versus the half equivalent for sub-4:30.</p>
      ${analyticsTable(['Watch','W7–9','W10–15','W16–22','W25–47'],['recovery','easy','steady','tempo','aerobicInterval','interval','goal','stride'].map((key,i)=>[['Recovery','Easy / long','Steady','Tempo','4 min','≤3 min','HM → MP','Strides'][i],...[7,10,16,25].map(w=>D.formatPaceRange(D.progressiveTargets(w,modelOptions())[key].pace))]))}</details></section>
      ${trainingExportPanel()}
      <section class="panel settings-card" aria-labelledby="settings-references-title">
        <div class="settings-card-heading"><span class="settings-icon">${icon('athlete')}</span><div>
          <h2 id="settings-references-title">Fitness References</h2>
          <p>${D.athlete.restingHR} bpm resting · ${D.athlete.maxHR} bpm max · ${D.athlete.maxHR-D.athlete.restingHR} bpm HR reserve</p>
        </div></div>
        <details class="settings-disclosure" id="settings-bevel"${settingsOpen.has('settings-bevel')?' open':''}>
          <summary>Observed Bevel paces</summary>
          <div class="settings-disclosure-body">${observedPaceReferences()}</div>
        </details>
        <div class="settings-links"><a class="text-link" href="#zones">View HR zones ${icon('arrow')}</a>
          <a class="text-link" href="#performance">Review race evidence ${icon('arrow')}</a></div>
      </section>
    </div>`;
  }
  function renderMore(){return heading('','More','')+`<div class="more-grid">${['settings','zones','strength','athlete','calendar','workouts'].map(k=>`<a href="#${k}">${icon(k)}<span style="flex:1">${labels[k]}</span>↗</a>`).join('')}</div>`;}
  const renderers={home:renderHome,calendar:renderCalendar,workouts:renderWorkouts,zones:renderZones,athlete:renderAthlete,strength:renderStrength,performance:renderPerformance,settings:renderSettings,more:renderMore};
  function prepareTables(root){
    root.querySelectorAll('.table-wrap').forEach(wrap=>{
      if(wrap.scrollWidth<=wrap.clientWidth){wrap.removeAttribute('tabindex');wrap.removeAttribute('role');wrap.removeAttribute('aria-label');return;}
      wrap.tabIndex=0;wrap.setAttribute('role','region');
      wrap.setAttribute('aria-label',wrap.querySelector('caption')?.textContent.trim()||'Scrollable data table');
    });
  }
  function render(focus=false){
    refreshCoaching();
    const active=document.activeElement;
    const focusId=!focus&&active?.id&&$('#main').contains(active)?active.id:null;
    const stepDelta=!focus&&active?.dataset?.action==='step'?active.dataset.delta:null;
    for(const disclosure of document.querySelectorAll('.settings-stack details[id]')){
      if(disclosure.open)settingsOpen.add(disclosure.id);
      else settingsOpen.delete(disclosure.id);
    }
    const oldAnalytics=$('.analytics-shell');
    const openSections=new Map();
    if(oldAnalytics&&!focus){
      for(const detail of oldAnalytics.querySelectorAll('details')){
        openSections.set(detail.querySelector('summary').textContent,detail.open);
      }
    }
    pendingStorageRefresh=false;nav();$('#main').innerHTML=renderers[state.route]();document.title=`${labels[state.route]} · Apex`;
    const newAnalytics=$('.analytics-shell');
    if(newAnalytics&&oldAnalytics?.dataset.campaign===newAnalytics.dataset.campaign){
      for(const detail of newAnalytics.querySelectorAll('details')){
        const key=detail.querySelector('summary').textContent;
        if(openSections.has(key))detail.open=openSections.get(key);
      }
    }
    if(focus){$('#main').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
    if(focusId)document.getElementById(focusId)?.focus({preventScroll:true});
    else if(stepDelta)document.querySelector(`[data-action="step"][data-delta="${stepDelta}"]`)?.focus({preventScroll:true});
    const exportForm=$('#training-export-form');if(exportForm)updateExportSummary(exportForm);
    prepareTables($('#main'));bindSwipe();
  }
  function route(){
    const key=location.hash.slice(1)||'home';
    const canonical=key==='reports'?'performance':key;
    state.route=Object.hasOwn(renderers,canonical)?canonical:'home';
    if($('#detail-dialog').open)$('#detail-dialog').close();
    render(true);
  }
  function setWeek(n){state.week=Math.max(1,Math.min(D.plan.length,n));state.followToday=false;if(state.phase!=='all'&&week().phase!==state.phase)state.phase='all';render();}
  function showDialog(title,html,context='WORKOUT DETAILS',dayId=null){
    const dialog=$('#detail-dialog');
    if(!dialog.open){
      returnFocus=document.activeElement;
      returnSelector=returnFocus?.dataset?.action==='workout'?'[data-action="workout"][data-id="'+returnFocus.dataset.id+'"]'+(returnFocus.dataset.origin?'[data-origin="'+returnFocus.dataset.origin+'"]':''):returnFocus?.id?'#'+CSS.escape(returnFocus.id):returnFocus?.dataset?.action?'[data-action="'+returnFocus.dataset.action+'"]':null;
    }
    workoutDate=dayId;
    $('#dialog-content').innerHTML=html;$('#dialog-context').textContent=context;
    $('#dialog-context').hidden=!!dayId;$('#dialog-day-nav').hidden=!dayId;
    if(dayId){
      $('#dialog-date').dateTime=dayId;$('#dialog-date').textContent=date(dayId,{weekday:'short',month:'short',day:'numeric',year:'numeric'});
      $('#previous-day').disabled=dayId<=workoutBounds.from;$('#next-day').disabled=dayId>=workoutBounds.to;
    }
    // Every panel supplies its own unique title to the native dialog.
    const titleEl=$('#dialog-content h2');if(titleEl)titleEl.id='dialog-title';
    if(!dialog.open)dialog.showModal();
    prepareTables($('#dialog-content'));
    document.body.style.overflow='hidden';dialog.scrollTop=0;$('#close-dialog').focus({preventScroll:true});
  }
  const protocol=(number,title,body,sub='')=>`<section class="protocol"><div class="protocol-heading"><span class="protocol-number">${number}</span><h3>${title}</h3></div><p>${body}</p>${sub?`<span class="subline">${sub}</span>`:''}</section>`;
  function shiftWorkoutDate(iso,delta){
    if(!D.validDate(iso)||![-1,1].includes(delta))return null;
    const next=new Date(Date.parse(iso+'T12:00:00Z')+delta*86400000).toISOString().slice(0,10);
    return D.validDate(next)?next:null;
  }
  function syncWorkoutDate(id){
    const number=D.currentWeek(id);
    state.selectedDate=id;state.week=number||(id<D.plan[0].from?1:D.plan.length);
    state.followToday=false;state.month=id.slice(0,7);state.followMonth=false;state.arcWeek=number||state.week;
    if(state.phase!=='all'&&week().phase!==state.phase)state.phase='all';
    render();
  }
  function showWorkoutDate(id,html,{focusId=null}={}){
    showDialog('',html,'WORKOUT DETAILS',id);
    syncWorkoutDate(id);
    // Restore to the selected date when closing after background rerender or week/month crossing.
    returnSelector='[data-action="workout"][data-id="'+id+'"]'+(state.route==='home'?'[data-origin="month"]':'');
    if(focusId){const control=document.getElementById(focusId);(control&&!control.disabled?control:$('#'+(focusId==='next-day'?'previous-day':'next-day'))).focus({preventScroll:true});}
  }
  function openWorkout(id,options={}){
    if(!D.validDate(id))return;
    if(!options.navigating||!workoutBounds)workoutBounds={from:id<D.plan[0].from?id:D.plan[0].from,to:id>D.plan.at(-1).to?id:D.plan.at(-1).to};
    if(id<workoutBounds.from||id>workoutBounds.to)return;
    const d=D.workoutOn(id),events=raceList().filter(r=>r.date===id&&r.id!==d?.raceId);
    const eventNotes=events.length?`<section class="protocol"><h3>Events on this date</h3>${events.map(r=>`<p>${esc(r.name)} · ${fmt(r.km)} km · ${r.role==='primary'?'Primary':'Secondary'} event. This event does not replace or add to the coached workout; review your schedule.</p>`).join('')}</section>`:'';
    if(!d){
      showWorkoutDate(id,`<div class="dialog-body"><h2>No scheduled activities</h2><p class="caption">${date(id,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</p><p>No training session is prescribed for this date. The coached calendar runs ${date(D.plan[0].from)}–${date(D.plan.at(-1).to,{month:'short',day:'numeric',year:'numeric'})}. No running distance or completion mark is added.</p>${eventNotes}</div>`,options);return;
    }
    const t=target(d),strength=d.strength?D.strengthFor(d.strength,d.date):null;
    const estimate=d.km?session(d).allInMinutes:strength?.minutes;
    const header=`<div class="dialog-hero"><span class="pill">${d.checkpoint?d.checkpoint+' · ':''}${esc(classificationLabel(d))} · ${date(d.date,{weekday:'short',month:'short',day:'numeric'})}</span><h2 id="dialog-title">${esc(d.title)}</h2><div class="stats-three"><div><strong>${d.km?fmt(D.round(session(d).allInKm)):strength?strength.minutes:'—'} <small>${d.km?'km':strength?'min':''}</small></strong><span>${d.km?'Total planned running':strength?'Approx. session':'No running'}</span></div><div><strong>${d.km?(d.type==='race'?(d.raceId===D.races.primary.id?raceFinish(D.races.primary.bufferSeconds):d.raceId==='berlin'?raceFinish(D.races.berlin.bufferSeconds):'Assess'):estimate):'—'} <small>${d.km&&d.type!=='race'?'min':''}</small></strong><span>${d.type==='race'?(d.raceId==='berlin'?'Even-paced plan':d.raceId===D.races.primary.id?'Goal, not prediction':'Effort-led tune-up'):d.km?'All-in running estimate':'Recovery focus'}</span></div><div><strong>${d.km?d.type==='race'?'Effort':d.work?'Blocks':t.rpe.split(' /')[0]:'Easy'}</strong><span>${d.km?'Effort-led execution':'Leave energy in reserve'}</span></div></div></div>`;
    let body='';
    if(d.type==='rest')body=protocol('01','Make space for recovery',esc(d.note))+protocol('02','Check the whole picture',recoveryCheck);
    else if(d.type==='strength')body=strengthBody(d.strength,id,d.note);
    else body=segmentDetails(d,modelOptions())+(strength?strengthBody(d.strength,id):'');
    const checkpoint=D.checkpoints?.find(item=>item.id===d.checkpoint);
    const content=body+eventNotes+(checkpoint?`<section class="protocol"><h3>${checkpoint.id} · Checkpoint criteria</h3>${checkpointGuidance(checkpoint)}</section>`:'');
    showWorkoutDate(id,header+`<div class="dialog-body">${content}<button class="button dialog-action" data-action="toggle-done" data-id="${d.id}">${icon(done(d)?'check':'calendar')}${done(d)?'Marked done · undo':'Mark this session done'}</button><p class="caption" style="text-align:center">Optional manual mark · saved only in this browser</p></div>`,options);
  }

  function strengthBody(key,id='',note='',trainingDate=id||today()){
    const s=D.strengthFor(key,trainingDate);return `<section class="protocol"><div class="protocol-heading"><span class="protocol-number">${icon('strength')}</span><h3>${esc(s.name)}</h3></div><p>${esc(s.focus)} ${esc(note||'Stop if form deteriorates or pain increases.')}</p><div class="exercise-tabs">${s.exercises.map(([key,sets])=>`<button data-action="exercise" data-exercise="${esc(key)}" data-return="${id}">${esc(key)}<small class="muted" style="display:block">${sets}</small></button>`).join('')}</div><p class="caption">${key==='reset'?'Gentle bodyweight technique only.':key==='A'?'Use the listed dose. Choose gentle mobility or rest if the prior run leaves fatigue.':'Keep this session light; do not chase fatigue before the long run.'}</p></section>`;
  }
  function movementSvg(key,ex,compact=false){
    // Shared proportions, separate limb positions, two static teaching frames. No animation/assets.
    const stand={head:[130,40],shoulder:[130,64],hip:[130,123],nearLeg:[[130,123],[147,161],[149,199],[171,199]],farLeg:[[130,123],[113,161],[110,199],[132,199]],nearArm:[[136,67],[147,102],[148,133]],farArm:[[124,67],[112,102],[111,133]]};
    const squat={head:[145,60],shoulder:[134,84],hip:[109,134],nearLeg:[[109,134],[157,155],[149,199],[172,199]],farLeg:[[108,134],[137,155],[127,199],[149,199]],nearArm:[[139,88],[152,115],[164,99]],farArm:[[130,88],[143,118],[159,99]]};
    const hinge={head:[171,81],shoulder:[150,94],hip:[102,125],nearLeg:[[102,125],[135,161],[135,199],[159,199]],farLeg:[[101,125],[114,162],[111,199],[133,199]],nearArm:[[153,98],[154,128],[148,156]],farArm:[[146,99],[142,130],[133,154]]};
    let start={...stand},finish={...squat},propsStart='',propsFinish='',arrow='M190 92v33m-5-5 5 5 5-5';
    const weight=(x,y)=>`<g stroke="#b8c79c" stroke-width="3" fill="#34392d"><path d="M${x-10} ${y}h20"/><rect x="${x-15}" y="${y-9}" width="6" height="18" rx="2"/><rect x="${x+9}" y="${y-9}" width="6" height="18" rx="2"/></g>`;
    const gobletWeight=(x,y)=>`<g stroke="#b8c79c" stroke-width="3" fill="#34392d"><path d="M${x} ${y-10}v20"/><rect x="${x-9}" y="${y-16}" width="18" height="7" rx="2"/><rect x="${x-9}" y="${y+9}" width="18" height="7" rx="2"/></g>`;
    if(ex.pose==='squat'){
      if(key==='single-leg bodyweight squats'){
        start={...stand,nearLeg:[[130,123],[130,162],[126,199],[149,199]],farLeg:[[130,123],[168,149],[182,177],[203,177]],nearArm:[[135,68],[158,94],[180,94]],farArm:[[126,68],[148,98],[170,98]]};
        finish={...squat,nearLeg:[[109,134],[148,158],[133,199],[155,199]],farLeg:[[109,134],[154,143],[185,161],[207,161]],nearArm:[[139,88],[165,111],[189,111]],farArm:[[130,88],[153,115],[177,115]]};
        propsStart=propsFinish='<path d="M63 155h49m-45 0v45m41-45v45" stroke="#747c68" stroke-width="4" fill="none"/>';
      }else if(key==='dumbbell squats'){
        finish={...squat,nearArm:[[140,88],[155,118],[164,147]],farArm:[[130,88],[124,121],[124,149]]};propsStart=weight(111,139)+weight(148,139);propsFinish=weight(124,154)+weight(164,152);
      }else{
        start={...stand,nearArm:[[136,67],[154,104],[152,83]],farArm:[[124,67],[141,106],[149,83]]};propsStart=gobletWeight(153,82);propsFinish=gobletWeight(163,98);
      }
    }else if(ex.pose==='lunge'){
      start={head:[117,37],shoulder:[117,61],hip:[117,123],nearLeg:[[117,123],[151,155],[170,199],[193,199]],farLeg:[[117,123],[84,159],[59,194],[82,199]],nearArm:[[122,65],[140,100],[142,131]],farArm:[[112,65],[103,100],[101,131]]};
      finish={...start,head:[119,67],shoulder:[119,91],hip:[119,144],nearLeg:[[119,144],[157,147],[158,199],[181,199]],farLeg:[[119,144],[90,187],[57,188],[79,199]],nearArm:[[124,94],[139,127],[141,158]],farArm:[[114,94],[103,129],[101,159]]};
    }else if(ex.pose==='hinge'){
      if(key==='deadlifts'){
        start={...hinge,head:[158,82],shoulder:[139,100],hip:[99,143],nearLeg:[[99,143],[141,163],[133,199],[158,199]],farLeg:[[99,143],[119,167],[110,199],[133,199]],nearArm:[[144,103],[149,138],[150,172]],farArm:[[135,104],[132,138],[131,172]]};finish=stand;propsStart=weight(131,179)+weight(150,179);propsFinish=weight(111,139)+weight(148,139);arrow='M191 141V101m-5 5 5-5 5 5';
      }else{finish=hinge;propsStart=weight(111,139)+weight(148,139);propsFinish=weight(133,160)+weight(148,162);arrow='M190 93q18 26 2 47m-4-6 4 6 6-4';}
    }else if(ex.pose==='calf'){
      finish={...stand,head:[130,28],shoulder:[130,52],hip:[130,111],nearLeg:[[130,111],[147,149],[151,185],[170,199]],farLeg:[[130,111],[113,149],[112,185],[131,199]],nearArm:[[136,55],[148,90],[150,121]],farArm:[[124,55],[112,90],[111,121]]};arrow='M190 177v-32m-5 5 5-5 5 5';
    }else if(key==='dead-bugs'){
      start={head:[45,175],shoulder:[68,178],hip:[132,180],nearLeg:[[132,180],[132,130],[171,130],[184,130]],farLeg:[[132,180],[119,132],[155,132]],nearArm:[[72,175],[75,136],[76,102]],farArm:[[76,176],[96,138],[98,107]]};
      finish={...start,nearLeg:[[132,180],[173,184],[211,190],[229,190]],farArm:[[76,176],[41,144],[15,135]]};arrow='M192 119q28 25 22 51m-4-6 4 6 6-4';
    }else if(key==='bird-dogs'){
      start={head:[65,110],shoulder:[92,119],hip:[168,121],nearLeg:[[168,121],[169,194],[213,194],[230,199]],farLeg:[[168,122],[180,194],[218,194]],nearArm:[[92,119],[88,160],[85,199]],farArm:[[98,119],[103,160],[106,199]]};
      finish={...start,farLeg:[[168,121],[208,118],[247,118],[257,118]],nearArm:[[92,119],[52,109],[17,108]]};arrow='M205 91h32m-5-5 5 5-5 5';
    }else if(key==='forearm planks'){
      start={head:[52,143],shoulder:[77,148],hip:[146,157],nearLeg:[[146,157],[169,194],[215,194],[231,199]],farLeg:[[146,157],[177,194],[218,194]],nearArm:[[77,148],[81,194],[43,194]],farArm:[[83,149],[92,194],[55,194]]};
      finish={...start,head:[54,128],shoulder:[78,136],hip:[153,160],nearLeg:[[153,160],[193,177],[232,190],[241,199]],farLeg:[[153,160],[196,176],[235,190],[244,199]],nearArm:[[78,136],[81,194],[43,194]],farArm:[[84,138],[92,194],[55,194]]};arrow='M187 150l15-13m-7-1 7 1-1 7';
    }else if(key==='side-planks'){
      start={head:[41,161],shoulder:[65,166],hip:[132,180],nearLeg:[[132,180],[187,187],[233,194],[251,194]],farLeg:[[132,180],[188,190],[234,197]],nearArm:[[65,166],[66,194],[36,194]],farArm:[[69,167],[103,175],[133,173]]};
      finish={...start,head:[60,128],shoulder:[84,137],hip:[152,162],nearLeg:[[152,162],[193,177],[233,193],[251,193]],farLeg:[[152,163],[193,181],[233,197]],nearArm:[[84,137],[87,194],[56,194]],farArm:[[84,137],[92,100],[100,58]]};arrow='M157 137v-28m-5 5 5-5 5 5';
    }else if(key==='clamshells'){
      start={head:[39,161],shoulder:[65,175],hip:[130,185],nearLeg:[[130,185],[176,181],[162,199],[144,199]],farLeg:[[130,188],[176,184],[162,199],[144,199]],nearArm:[[65,175],[45,200],[39,177]],farArm:[[69,177],[105,186],[139,187]]};
      finish={...start,nearLeg:[[130,185],[175,143],[162,199],[144,199]]};arrow='M202 175q10-23-1-38m-4 6 4-6 6 4';
    }else if(key==='russian twists'){
      start={head:[100,93],shoulder:[115,113],hip:[160,169],nearLeg:[[160,169],[201,159],[226,196],[247,196]],farLeg:[[160,171],[197,164],[222,199],[243,199]],nearArm:[[119,117],[135,142],[166,141]],farArm:[[111,117],[128,148],[161,146]]};
      finish={...start,nearArm:[[119,117],[111,139],[79,142]],farArm:[[111,117],[118,148],[84,148]]};arrow='M161 101q-22-23-44-5m1-7-1 7 7 1';
    }
    const poly=(points,width,color)=>`<polyline points="${points.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const figure=(p,prop)=>`${poly(p.farLeg,12,'#737a70')}${poly(p.farArm,9,'#737a70')}${poly([p.shoulder,p.hip],23,'#e09b83')}${poly(p.nearLeg,14,'#d4d8c9')}${poly(p.nearArm,10,'#d4d8c9')}${poly([p.hip,p.nearLeg[1]],16,'#9ba98e')}${poly([[p.head[0],p.head[1]+10],p.shoulder],8,'#d4d8c9')}<circle cx="${p.head[0]}" cy="${p.head[1]}" r="12" fill="#eadaca"/>${prop}`;
    const points=[start,finish].flatMap(p=>[p.head,...p.nearArm,...p.farArm,...p.nearLeg,...p.farLeg]);
    const top=Math.min(...points.map(p=>p[1]))-17;
    const center=(Math.min(...points.map(p=>p[0]))+Math.max(...points.map(p=>p[0])))/2;
    const view=`${Math.min(5,center-140)} ${top} 280 ${215-top}`;
    const frame=(p,prop,x,motion)=>`<svg x="${x}" y="6" width="270" height="188" viewBox="${view}" preserveAspectRatio="xMidYMid meet"><g class="movement-frame"><path d="M15 204h248" stroke="#555e4b" stroke-width="2"/>${figure(p,prop)}${motion?`<path d="${arrow}" fill="none" stroke="#f4b19b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`:''}</g></svg>`;
    return compact?`<svg viewBox="0 0 280 200" aria-hidden="true" focusable="false">${frame(finish,propsFinish,5,false)}</svg>`:`<svg viewBox="0 0 560 200" role="img" aria-label="${esc(key)}: setup on the left, controlled movement on the right; follow the written technique cues"><path d="M280 18v164" stroke="#485043"/>${frame(start,propsStart,4,false)}${frame(finish,propsFinish,286,true)}</svg>`;
  }
  function anatomyGroups(key){
    const groups={
      'dumbbell goblet squats':[['quad','gluteMax'],['deepCore','upperBack']],
      'dumbbell squats':[['quad','gluteMax'],['deepCore']],
      'goblet squats':[['quad','gluteMax'],['deepCore']],
      'lunge progressions':[['quad','gluteMax','gluteMed'],['hamstring','deepCore','ankle']],
      'deadlifts':[['hamstring','gluteMax'],['back','deepCore']],
      'calf raises':[['calf'],[]],
      'russian twists':[['obliques','deepCore'],['abs','hipFlexor']],
      'dead-bugs':[['abs','deepCore'],['hipFlexor']],
      'single-leg bodyweight squats':[['quad','gluteMed'],['ankle','deepCore']],
      'dumbbell romanian deadlifts':[['hamstring','gluteMax'],['back','forearm']],
      'bird-dogs':[['back','deepCore'],['gluteMax','deltoidPost']],
      'side-planks':[['obliques','ql','gluteMed'],['shoulder']],
      'clamshells':[['gluteMed'],['deepCore']],
      'forearm planks':[['abs','deepCore'],['back','quad']]
    };
    return groups[key]||[[],[]];
  }
  function anatomySvg(ex,key){
    const [primary,secondary]=anatomyGroups(key);
    const role=group=>primary.includes(group)?'primary':secondary.includes(group)?'secondary':'neutral';
    const color=group=>role(group)==='primary'?'#efa086':role(group)==='secondary'?'#b8c79c':'#394232';
    const shape=(group,d,deep=false)=>`<path data-muscle="${group}" data-role="${role(group)}" d="${d}" fill="${color(group)}" stroke="#20271d" stroke-width="1.4" ${deep?'stroke-dasharray="3 2" opacity=".8"':''}/>`;
    const mirror=html=>html+`<g transform="translate(300,0) scale(-1,1)">${html}</g>`;
    const silhouette=()=>`<g fill="#2b3326" stroke="#69725f" stroke-width="1.3"><ellipse cx="150" cy="35" rx="20" ry="25"/><rect x="140" y="57" width="20" height="20" rx="6"/>${mirror('<path d="M112 79Q101 80 97 89L84 141 73 203Q74 211 82 213L97 151 123 98Z"/><ellipse cx="77" cy="218" rx="7" ry="12" transform="rotate(12 77 218)"/>')}<path d="M113 78Q150 63 187 78L178 128 172 155Q184 179 179 198 176 212 160 216H140Q124 212 121 198 116 179 128 155L122 128Z"/>${mirror('<path d="M128 199Q118 224 123 261L130 303 126 353 125 377Q130 384 141 380L151 306 149 228 150 212Z"/><path d="M126 374Q125 383 115 389L114 394H141L144 379Z"/>')}</g>`;
    const shoulder=back=>mirror(shape(back?(primary.includes('shoulder')||secondary.includes('shoulder')?'shoulder':'deltoidPost'):'shoulder','M113 80Q103 80 99 89L96 109 108 112 120 91Z'));
    const forearms=()=>mirror(shape('forearm','M88 150L78 192 82 194 96 155Z'));
    const quads=()=>mirror(shape('quad','M127 215Q135 205 145 216L145 272Q142 288 136 289L128 273 124 239Z')+shape('quad','M135 214Q141 209 144 218L144 267 138 281 134 261Z')+shape('quad','M145 257L145 279 139 291 136 282Z'));
    const abdomen=()=>mirror(shape('abs','M140 113Q144 110 148 113V170L142 183 136 168Z')+shape('obliques','M125 115L136 120 134 159 139 181 126 169 122 144Z')+shape('hipFlexor','M133 179L145 187 145 211 136 224 130 211Z',true))+shape('deepCore','M128 148Q150 160 172 148L170 158Q150 171 130 158Z',true);
    const posterior=()=>mirror(shape('upperBack','M148 75L119 82 126 111 147 122Z')+shape('back','M141 115Q137 132 140 151L137 178 143 185 148 169 147 126Z')+shape('ql','M128 145L137 147 139 171 129 179 125 163Z',true)+shape('gluteMax','M129 183Q137 178 148 187L148 213Q135 224 124 208 119 196 129 183Z')+shape('gluteMed','M127 173Q121 179 121 190L130 185 143 181 147 183Q136 169 127 173Z')+shape('hamstring','M129 221Q139 216 147 224L145 267 139 292 131 284 124 249Z')+shape('calf','M132 302Q125 307 128 329L136 345 142 334Q150 311 141 302Z')+shape('calf','M128 326Q126 347 133 363L137 375 140 361 146 338 143 326 138 345Z'));
    const ankles=()=>mirror(shape('ankle','M128 366Q138 361 145 370L143 382 128 382Z',true));
    return `<svg viewBox="0 0 600 430" role="img" aria-label="Front and back muscle-region map. Primary: ${esc(ex.primaryLabel)}. Secondary: ${esc(ex.secondaryLabel)}. Deep muscles are not individually outlined."><g data-view="front" transform="translate(0,6)">${silhouette()}${shoulder(false)}${forearms()}${mirror(shape('neutral','M118 85Q131 78 148 85V108Q130 114 118 102Z'))}${abdomen()}${quads()}${ankles()}<path d="M150 114v68m-12-54h10m-11 17h11m-10 17h10m-14 146 3 48" fill="none" stroke="#1e271c" stroke-width="1.5"/></g><g data-view="back" transform="translate(300,6)">${silhouette()}${shoulder(true)}${forearms()}${posterior()}${ankles()}<path d="M150 81v97m-13 126 1 24m-1 35v14" fill="none" stroke="#1e271c" stroke-width="1.6"/></g></svg>`;
  }
  function reviewedExercise(key){
    const ex={...window.APEX_EXERCISES[key]};
    if(!ex.cues)return null;
    ex.cues=ex.cues.replace(/below parallel/g,'to a comfortable controlled depth').replace(/keep chest high/gi,'keep torso controlled');
    if(key==='lunge progressions')ex.mistakes='Losing balance, lifting the front heel, or allowing uncontrolled knee collapse. Forward knee travel can be normal when controlled.';
    if(key==='single-leg bodyweight squats'){ex.benefits='Develops single-leg strength and control for running; no exercise guarantees pain prevention.';ex.prog='Use a slightly lower box or light external load once control is consistent.';}
    if(key==='calf raises'){ex.secondaryKeys=[];ex.secondaryLabel='Foot and ankle stabilizers (not separately drawn)';ex.benefits='Builds calf strength and controlled ankle loading for running.';}
    if(key==='side-planks')ex.benefits='Builds lateral trunk and hip control; individual injury risk depends on more than one exercise.';
    return ex;
  }
  function openExercise(key,back=''){
    const ex=reviewedExercise(key);if(!ex)return;
    const section=(title,text)=>`<section><h3>${title}</h3><p>${esc(text)}</p></section>`;
    showDialog(key,`<div class="dialog-body">${back?`<button class="button secondary dialog-back" data-action="workout" data-id="${back}">← Back to session</button>`:''}<span class="eyebrow">MOVEMENT LIBRARY</span><h2 id="dialog-title" style="margin-top:10px;text-transform:capitalize">${esc(key)}</h2><figure class="exercise-visual">${movementSvg(key,ex)}<figcaption><span class="movement-steps"><span>1 · Setup</span><span>2 · Controlled movement</span></span>Follow the written cues; range and resistance remain individual.</figcaption></figure><figure class="exercise-visual">${anatomySvg(ex,key)}<figcaption><span class="anatomy-directions"><span>FRONT</span><span>BACK</span></span><span class="accent">● Primary muscles</span> &nbsp; <span class="sage">● Secondary groups</span><br>Muscle regions; deep structures are not individually outlined.</figcaption></figure><div class="modal-copy">${section('Technique cues',ex.cues)}${section('Primary muscles',ex.primaryLabel)}${section('Secondary stabilizers',ex.secondaryLabel)}${section('Why it supports running',ex.benefits)}${section('Watch for',ex.mistakes)}${section('Make it easier',ex.mod)}${section('Progress when ready',ex.prog)}</div><p class="caption">Use a comfortable pain-free range and leave 2–3 reps in reserve. Begin light; stop if symptoms worsen. Written muscle lists include deep stabilizers beyond the illustrated regions.</p></div>`,'STRENGTH & MOVEMENT');
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('.skip-link')){e.preventDefault();$('#main').focus();return;}
    const el=e.target.closest('[data-action]');if(!el)return;
    const action=el.dataset.action;
    if(action==='export-select-all'||action==='export-deselect-all'){
      const form=el.closest('form');
      for(const checkbox of form.querySelectorAll('input[name="section"]'))checkbox.checked=action==='export-select-all';
      updateExportSummary(form);
    }
    if(action==='arc-current'){state.arcWeek=null;render();$('#arc-week-slider')?.focus({preventScroll:true});}
    if(action==='add-result')openResultForm();
    if(action==='reset-workouts'){state.type='all';state.subtype='all';state.scope='all';state.query='';render();$('#workout-search').focus({preventScroll:true});}
    if(action==='add-race')openRaceForm();
    if(action==='remove-result'){state.racing.results=state.racing.results.filter(r=>r.id!==el.dataset.id);const saved=saveRacing();render();document.querySelector('[data-action="add-result"]').focus();toast(saved?'Added result removed from this browser.':'Updated for this visit only.');}
    if(action==='remove-race'){state.racing.races=state.racing.races.filter(r=>r.id!==el.dataset.id);if(state.racing.primaryId===el.dataset.id)state.racing.primaryId=D.races.primary.id;const saved=saveRacing();render();document.querySelector('[data-action="add-race"]').focus();toast(saved?'Added race removed from this browser.':'Updated for this visit only.');}
    if(action==='month-step'){const month=D.shiftMonth(state.month,Number(el.dataset.delta));if(month){state.month=month;state.followMonth=false;render();document.querySelector('[data-action="month-step"][data-delta="'+el.dataset.delta+'"]')?.focus({preventScroll:true});}}
    if(action==='month-today'){state.month=today().slice(0,7);state.followMonth=true;render();document.querySelector('[data-action="month-today"]')?.focus({preventScroll:true});}
    if(action==='weekly-review')editWeeklyReview(Number($('#review-week').value));
    if(action==='hero-race'){state.heroRace=el.dataset.id;render();document.querySelector('[data-action="hero-race"][aria-pressed="true"]')?.focus();}
    if(action==='workout')openWorkout(el.dataset.id);
    if(action==='workout-day'&&workoutDate){
      const next=shiftWorkoutDate(workoutDate,Number(el.dataset.delta));
      if(next&&workoutBounds&&next>=workoutBounds.from&&next<=workoutBounds.to)openWorkout(next,{navigating:true,focusId:el.id});
    }
    if(action==='step')setWeek(state.week+Number(el.dataset.delta));
    if(action==='select-week'){state.week=Number(el.dataset.week);state.phase='all';state.followToday=false;location.hash='calendar';if(state.route==='calendar')render(true);}
    if(action==='today'){state.week=D.currentWeek()||(today()<D.plan[0].from?1:D.plan.length);state.phase='all';state.followToday=true;render();document.querySelector('[data-action="today"]')?.focus({preventScroll:true});if(!D.currentWeek())toast(today()<D.plan[0].from?'The campaign has not started. Showing week 1.':'The campaign has ended. Showing race week.');}
    if(action==='exercise')openExercise(el.dataset.exercise,el.dataset.return||'');
    if(action==='strength-session')showDialog(D.strength[el.dataset.session].name,`<div class="dialog-body"><h2 id="dialog-title" style="margin-bottom:20px">${D.strength[el.dataset.session].name}</h2>${strengthBody(el.dataset.session,'','',week().from)}</div>`,'STRENGTH SESSION');
    if(action==='toggle-done'){
      const id=el.dataset.id;state.done[id]=!state.done[id];const saved=saveProgress();render();openWorkout(id,{navigating:true});toast(saved?(state.done[id]?'Session manually marked done.':'Done mark removed.'):'Marked for this visit only; browser storage is unavailable.');
    }
    if(action==='export'){
      const blob=new Blob([JSON.stringify({version:2,exportedAt:new Date().toISOString(),note:'Manual completion marks, not measured activity.',marks:state.done},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='apex-completion-marks.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Completion marks exported.');
    }
  });
  document.addEventListener('change',e=>{
    if(e.target.id==='arc-week-slider'){state.arcWeek=Number(e.target.value);render();}
    if(e.target.id==='analytics-race'){state.analyticsRace=e.target.value;state.analyticsWeek=null;render();}
    if(e.target.id==='analytics-metric'){state.analyticsMetric=e.target.value;render();}
    if(e.target.id==='analytics-week'){state.analyticsWeek=Number(e.target.value);render();}
    if(e.target.id==='primary-race-select'){state.heroRace=null;state.racing.primaryId=e.target.value;const saved=saveRacing();render();toast(saved?'Primary focus updated. Review the coached calendar before changing training.':'Primary focus updated for this visit only.');}
    if(e.target.id==='phase-select'){state.phase=e.target.value;if(state.phase!=='all'&&week().phase!==state.phase)state.week=D.phases.find(p=>p.id===state.phase).from;state.followToday=false;render();}
    if(e.target.id==='week-select')setWeek(Number(e.target.value));
    if(e.target.id==='scope-select'){state.scope=e.target.value;render();}
    if(e.target.id==='type-select'){state.type=e.target.value;state.subtype='all';render();}
    if(e.target.id==='subtype-select'){state.subtype=e.target.value;render();}
  });
  document.addEventListener('input',e=>{
    if(e.target.id!=='workout-search')return;
    state.query=e.target.value;
    const matches=workoutMatches();
    $('#workout-count').textContent=workoutCount(matches);
    $('#workout-results').innerHTML=workoutResults(matches);
  });
  $('#close-dialog').addEventListener('click',()=>$('#detail-dialog').close());
  $('#detail-dialog').addEventListener('click',e=>{const r=e.currentTarget.getBoundingClientRect();if(e.target===e.currentTarget&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))e.currentTarget.close();});
  $('#detail-dialog').addEventListener('close',()=>{document.body.style.overflow='';workoutDate=null;workoutBounds=null;if(pendingStorageRefresh)render();refreshDate();const focusTarget=returnFocus?.isConnected?returnFocus:returnSelector?document.querySelector(returnSelector):null;(focusTarget||$('#main')).focus({preventScroll:false});});
  function bindSwipe(){
    const area=$('#calendar-swipe');if(!area)return;let start=null;
    area.addEventListener('touchstart',e=>{if(e.touches.length===1&&!e.target.closest('button,select,input'))start=[e.touches[0].clientX,e.touches[0].clientY];else start=null;},{passive:true});
    area.addEventListener('touchcancel',()=>{start=null;},{passive:true});
    area.addEventListener('touchend',e=>{if(!start||e.changedTouches.length!==1)return;const x=e.changedTouches[0].clientX-start[0],y=e.changedTouches[0].clientY-start[1];start=null;if(matchMedia('(max-width: 639px)').matches&&Math.abs(x)>70&&Math.abs(x)>Math.abs(y)*1.8)setWeek(state.week+(x<0?1:-1));},{passive:true});
  }
  document.addEventListener('toggle',e=>{if(e.target.matches('details[open]'))prepareTables(e.target);},true);
  let layoutFrame;window.addEventListener('resize',()=>{cancelAnimationFrame(layoutFrame);layoutFrame=requestAnimationFrame(()=>{prepareTables($('#main'));if($('#detail-dialog').open)prepareTables($('#dialog-content'));});});
  window.addEventListener('hashchange',route);
  function syncStorage(e){
    if(e.key!==null&&!['apex-progress-v2',RACING_KEY,REVIEW_KEY].includes(e.key))return;
    // Ignore session-storage events; only same-origin local data is shared.
    if(e.storageArea){try{if(e.storageArea!==localStorage)return;}catch{return;}}
    if(e.key===null||e.key==='apex-progress-v2'){
      try{const next=JSON.parse(e.key===null?'{}':e.newValue||'{}');state.done=next&&typeof next==='object'&&!Array.isArray(next)?next:{};}catch{return;}
    }
    if(e.key===null||e.key===RACING_KEY)state.racing=loadRacing(e.key===null?null:e.newValue);
    if(e.key===null||e.key===REVIEW_KEY)state.weekReviews=loadReviews(e.newValue);
    pendingStorageRefresh=true;
    if(!$('#detail-dialog').open)render();
  }
  window.addEventListener('storage',syncStorage);
  let previousDate=today(),pendingDateRefresh=false;
  function refreshDate(){
    const current=today();
    if(current!==previousDate){state.heroRace=null;state.analyticsRace=null;state.analyticsWeek=null;previousDate=current;pendingDateRefresh=true;if(state.followMonth)state.month=current.slice(0,7);if(state.followToday)state.week=D.currentWeek()||(current<D.plan[0].from?1:D.plan.length);}
    if(pendingDateRefresh&&!$('#detail-dialog').open){pendingDateRefresh=false;render();}
  }
  setInterval(refreshDate,60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDate();});
  window.addEventListener('focus',refreshDate);
  route();
})();
