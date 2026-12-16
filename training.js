/* Training prescriptions are a conservative coaching proposal, not completed activity. */
(function (root) {
  'use strict';
  const DAY = 86400000;
  const START = Date.UTC(2026, 10, 2);
  const athlete = {
    name: 'Benz', born: '1989-08-04', weight: 56.5, height: 170,
    maxHR: 201, restingHR: 63, lthr: 190,
    current: { easy: '≈6:40 /km', steady: '≈6:18 /km', source: 'Current effort references; steady aligned with observed Bevel Zone 3' },
    history: [
      { id: 'mag-mile-2026', name: 'Run Mag Mile 10K', date: '2026-09-12', km: 10, seconds: 3454, pace: '5:40', label: '10K', distanceBasis: 'nominal', verified: true, bestPace: '3:57', avgHR: 183, maxHR: 196, cadence: 169, power: 242, contact: 262 },
      { id: 'beer-2026', name: 'Will Run for Beer 5K', date: '2026-10-24', km: 5, seconds: 1601, pace: '5:20', label: '5K', distanceBasis: 'nominal', verified: true, bestPace: '3:46', avgHR: 185, maxHR: 199, cadence: 177, power: 261, contact: 259 },
      { id: 'hot-chocolate-2026', verified: true, distanceBasis: 'measured', name: 'Hot Chocolate 15K', date: '2026-11-01', km: 15.10, seconds: 5397, pace: '5:57', label: '15K', bestPace: '4:47', avgHR: 174, maxHR: 187, cadence: 170, power: 223, contact: 264 }
    ]
  };
  const races = {
    primary: {id:'chi-town', campaign:'Half marathon', role:'primary', name:'Chi Town Half Marathon', discipline:'Half marathon', date:'2027-04-03', km:21.0975, cutoffSeconds:7200, bufferSeconds:7085, allInKm:22.2975, targetPace:[335,338], url:'https://allcommunityevents.com/chitownhalfmarathon10k'},
    berlin: { id:'berlin', role:'primary', campaign:'Marathon', name:'GENERALI BERLIN-MARATHON', discipline:'Marathon', date:'2027-09-26', km:42.195, cutoffSeconds:16200, bufferSeconds:16035, get targetPace(){const pace=this.bufferSeconds/this.km;return [pace,pace];}, url:'https://www.generali-berlin-marathon.com/en/preparation/faq' },
    tuneup: { id: 'shamrock', role: 'secondary', pace:[330,330], allInKm:11, name: 'Shamrock Shuffle', discipline: '8K tune-up', date: '2027-03-21', km: 8, url: 'https://www.shamrockshuffle.com/event-info/participant-information/event-faqs/' },
    cinco: { id: 'cinco', role: 'secondary', name: 'Cinco de Miler', discipline: '5 mile tune-up', date: '2027-05-08', km: 8.04672, pace:[350,365], allInKm:10.54672, url: 'https://cincodemiler.com/race-details/' },
    soldier:{id:'soldier-field',role:'secondary',name:'Soldier Field 10',discipline:'10 mile endurance run',date:'2027-05-29',km:16.09344,pace:[358,380],allInKm:16.09344,url:'https://soldierfield10.com/10-mile/'},
  };
  const raceCalendar=Object.values(races).sort((first,second)=>first.date.localeCompare(second.date));
  const campaignRace=(date=chicagoDate())=>date<=races.primary.date?races.primary:races.berlin;
  const sources = [
    {id:'riegel',title:'Athletic records and human endurance',author:'Riegel · 1981',url:'https://pubmed.ncbi.nlm.nih.gov/7235349/',finding:'Power-law distance equivalence, not a forecast of individual training response. Use the recreational study’s 1.07 and sensitivity checks.'},
    {id:'chi-town',title:races.primary.name,author:'All Community Events',url:races.primary.url,finding:'Saturday, April 3, 2027 in Chicago.'},
    {id:'soldier-field',title:races.soldier.name,author:'Ventures Endurance',url:races.soldier.url,finding:'Saturday, May 29, 2027. Ten miles at 7 AM in Chicago.'},
    {id:'marathon-volume',title:'Training volume and longest endurance run',author:'Fokkema et al.',url:'https://pure.eur.nl/ws/portalfiles/portal/48365842/Repub_127621_O-A.pdf',finding:'In recreational marathoners, longer endurance runs and weekly volume were associated with performance. Exact mileage remains individual.'},
    { id: 'four-minute', title: 'Four-minute intervals: repeatable effort', author: 'NTNU CERG · guidance reviewed November 14, 2026', url: 'https://www.ntnu.edu/cerg/advice', finding: 'Four 4-minute efforts with active recovery are an established interval format. Four-minute repeats are one option. Following travel, controlled threshold work provides the next benchmark.' },
    { id: 'cinco', title: 'Cinco de Miler official race details', author: 'Organizer · checked November 14, 2026', url: races.cinco.url, finding: 'May 8, 2027; five miles (8.04672 km). Organizer notes that details may change.' },
    { id: 'reduced-training', title: 'Reduced training and running performance', author: 'Houmard et al. · 1990', url: 'https://pubmed.ncbi.nlm.nih.gov/2318562/', finding: 'Ten trained runners maintained 5K performance across three weeks with less training. This supports a short reduction in workload, with limited transfer to first-half-marathon preparation or travel fatigue.' },
    { id: 'distribution', title: 'Intensity distribution in recreational runners', author: 'Muñoz et al. · 2014', url: 'https://pubmed.ncbi.nlm.nih.gov/23752040/', finding: 'Supports substantial easy running. Small trials do not establish a universal optimal 80/20 split; study zones differ from five HRR bands.' },
    { id: 'progression', title: 'Single-session distance spikes & injury', author: 'Frandsen et al. · 2025', url: 'https://doi.org/10.1136/bjsports-2024-109380', finding: 'Observational association with distance spikes beyond the recent longest run. A weekly 10% guideline is not a safety guarantee.' },
    { id: 'taper', title: 'Tapering in endurance athletes', author: 'Wang et al. · 2023 · meta-analysis', url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0282838', finding: 'Supports reducing volume over a taper of up to 21 days while retaining brief intensity and frequency. Exact individual response varies.' },
    { id: 'strength', title: 'Strength training & running economy', author: 'Llanos-Lagos et al. · 2024 · meta-analysis', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11052887/', finding: 'Resistance training can support running economy; certainty and individual effects vary. Start with technique and progress resistance gradually.' },
    { id: 'readiness', title: 'Race-time models in recreational runners', author: 'Vickers & Vertosick · 2016', url: 'https://doi.org/10.1186/s13102-016-0052-y', finding: 'Riegel-style estimates provide context up to the half marathon, not proof of individual race readiness.' },
    { id: 'hrr', title: 'Find your target heart rate', author: 'HPRC · training guidance', url: 'https://www.hprc-online.org/physical-fitness/training-performance/find-your-target-heart-rate', finding: 'Heart-rate reserve uses resting and maximum HR. Five equal HRR bands are this app’s convention, not measured metabolic thresholds.' },
    { id: 'recovery', title: 'Load in sport & injury risk', author: 'IOC consensus · 2016', url: 'https://doi.org/10.1136/bjsports-2016-096581', finding: 'Interpret training load with recovery and well-being. A resting-HR change alone cannot diagnose overtraining.' },
    { id: 'nutrition', title: 'Fueling for performance', author: 'USADA · 2026 nutrition guide', url: 'https://www.usada.org/wp-content/uploads/2026-TS-Nutrition-Guide.pdf', finding: 'Match daily carbohydrate to actual training demand; practice 30–60 g/hour during prolonged running.' },
    { id: 'loading', title: 'Carbohydrate loading', author: 'HPRC · 2026 guidance', url: 'https://www.hprc-online.org/nutrition/performance-nutrition/carb-loading-right-way', finding: 'For events over 90 minutes, 10–12 g/kg/day over the final 36–48 hours is a loading guideline to rehearse for tolerance.' }
  ];
  const phases = [
    { id: 'recovery', name: 'Recover & reset', short: 'Recovery', from: 1, to: 2, note: 'Absorb the November 1 race. Resume only when soreness and daily energy have settled.' },
    { id: 'base', name: 'Build your foundation', short: 'Aerobic base', from: 3, to: 8, note: 'Four comfortable runs, small long-run steps, and technique-first strength. No need to chase pace.' },
    { id: 'endurance', name: 'Develop endurance', short: 'Endurance', from: 9, to: 15, note: 'Introduce controlled work in short blocks. Keep the long run easy and protect recovery weeks.' },
    {id:'specific',name:'Chi Town preparation',short:'HM specific',from:16,to:19,note:'Build aerobic endurance and rehearse fueling. Keep goal effort conditional.'},
    {id:'taper',name:'Shamrock and Chi Town',short:'HM taper',from:20,to:22,note:'Reduce running volume and preserve brief familiar efforts.'},
    {id:'rebuild',name:'Recover after Chi Town',short:'Post-HM recovery',from:23,to:24,note:'Resume easy movement as energy returns.'},
    {id:'bridge',name:'Spring aerobic development',short:'Aerobic bridge',from:25,to:35,note:'Keep secondary races controlled. Build easy running and fueling tolerance.'},
    {id:'berlin-build',name:'Berlin endurance',short:'Marathon build',from:36,to:44,note:'Practice fueling and build time on feet. Shorten runs when recovery lags.'},
    {id:'berlin-taper',name:'Taper for Berlin',short:'Marathon taper',from:45,to:47,note:'Reduce volume, keep brief familiar efforts and recover between runs.'}
  ];
  const targets = {
    easy: { name: 'Easy aerobic', pace: [405, 450], zone: 2, rpe: '2–3 / 10', cue: 'Full sentences. Slow down for hills, heat, or rising effort; pace is a guide.' },
    recovery: { name: 'Recovery', pace: [435, 480], zone: 1, rpe: '1–2 / 10', cue: 'Gentle and restorative. Walk or rest if the jog does not feel easier as you go.' },
    steady: { name: 'Controlled steady', pace: [365, 380], zone: 3, rpe: '4–5 / 10', cue: 'Comfortably controlled, never a time trial. These provisional paces are a coaching starting point.' },
    tempo: { name: 'Controlled tempo', pace: [350, 365], zone: 4, rpe: '6 / 10', cue: '5K speed is ahead of endurance evidence. Short phrases, even effort, one repetition left. Slow down if this feels like racing.' },
    interval: { name: 'Short intervals', pace: [325, 340], zone: null, rpe: '7 / 10', cue: 'Controlled current 5K/10K effort. HR lags: do not accelerate to reach Zone 5.' },
    aerobicInterval: { name: 'Controlled four-minute intervals', pace: [335,350], zone: null, rpe: '6–7 / 10', cue: 'Repeatable current-fitness effort, not a time trial. Keep one repetition in reserve. HR lags: never accelerate to chase a percentage. Start slower, reduce a repetition, or run easy if recovery or form deteriorates.' },
    goal: { name: 'Goal-HM practice', pace: [338, 340], zone: null, rpe: '5–6 / 10', cue: 'Conditional target, not confirmed fitness. Use controlled steady effort instead if recovery or recent results do not support it.' },
    longRun: { name: 'Easy long run', pace: [405, 450], zone: 2, rpe: '3 / 10', cue: 'Mostly conversational. Shorten to about 120–130 minutes if fatigue or pace makes the full distance excessive.' }
  };
  // Reported November 29; these overlapping Bevel observations are not HRR thresholds.
  const priorPaceReferences={reportedOn:'2026-11-29',source:'User-supplied Bevel HR-zone observations',zones:[
    {zone:2,average:403,pace:[388,418]}, {zone:3,average:382,pace:[367,397]},
    {zone:4,average:352,pace:[337,367]}, {zone:5,average:332,pace:[317,347]}
  ]};
  const paceReferences={reportedOn:'2026-12-12',source:priorPaceReferences.source,zones:[
    {zone:2,average:400,pace:[385,415]}, {zone:3,average:378,pace:[363,393]},
    {zone:4,average:351,pace:[336,366]}, {zone:5,average:324,pace:[309,339]}
  ]};
  const trainingEvidence={reportedOn:'2026-11-29',source:'User-reported actual weekly running summaries',
    totalBasis:'Reported total running; warm-up/cool-down split and individual run dates were not supplied.',
    recovery:{persistentSoreness:false,unusualFatigue:false,pain:false},
    weeks:[
      {week:1,from:'2026-11-02',to:'2026-11-08',km:21.6,longestKm:5.6},
      {week:2,from:'2026-11-09',to:'2026-11-15',km:21.3,longestKm:6.1},
      {week:3,from:'2026-11-16',to:'2026-11-22',km:28.2,longestKm:10},
      {week:4,from:'2026-11-23',to:'2026-11-29',km:27.2,longestKm:9}
    ]
  };
  const revision={effective:'2026-11-30',week:5,label:'Bevel-informed Week 5 revision',
    note:'Conditional proposal based on reported 28.2/27.2 km recent weeks, 10/9 km longest runs and normal recovery on November 29. Later tolerance remains to establish. Repeat or reduce the last comfortable week if needed; do not catch up. Build aerobic durability for a possible autumn 2027 marathon; no marathon block is scheduled.'};
  // Retain legacy targets for historical days. Observation ranges are context, not prescriptions.
  const revisedTargets={...targets,
    easy:{...targets.easy,pace:[403,450],cue:'Full sentences, RPE 2–3. Start near the observed Z2 average or slower; the faster edge of the observed range is not a requirement. Slow down for heat, hills or fatigue.'},
    longRun:{...targets.longRun,pace:[403,450],cue:'Conversational throughout; start toward the slower end. Shorten to about 120–130 minutes if needed. No fast finish is required.'},
    steady:{...targets.steady,pace:[377,397],cue:'Controlled conversation, RPE 4–5. Use the middle/slower part of the observed Z3 range; keep one repetition in reserve.'},
    tempo:{...targets.tempo,pace:[352,367],cue:'Controlled short phrases, RPE 6. Start toward 6:07/km and only approach the observed Z4 average if repeatable; this is not a threshold test.'},
    interval:{...targets.interval,pace:[327,347],cue:'Repeatable short work at RPE 7, not sprinting. The observed Z5 range is context only; HR lags and must not be chased.'},
    aerobicInterval:{...targets.aerobicInterval,pace:[337,352],cue:'Repeatable 3–4 minute work at RPE 6–7. Start toward 5:52/km; reduce a repetition or run easy if form or recovery slips. HR lags: never accelerate to enter a zone.'}
  };
  function targetsForDate(date=chicagoDate()){return validDate(date)&&date>=revision.effective?revisedTargets:targets;}
  // Columns: Thu easy, Tue main, Sat easy, Sun long scheduled km; session; recovery week.
  // Warm-up/cool-down running is extra and has its own numeric fields.
  const rows = [
    [0,3.5,4,4.5,'recovery',true], [4,4.5,3.5,6,'strides',false],
    [4.5,5,4,6.5,'fartlek4',false], [5,5,5,7,'fartlek6',false],
    [6,6,5.5,9,'steady9',false]
  ];
  const quality={
    fartlek4:{kind:'steady',type:'fartlek',title:'Fartlek · 4 × 1 min relaxed steady',reps:4,minutes:1,recovery:2},
    fartlek6:{kind:'steady',type:'fartlek',title:'Fartlek · 6 × 1 min relaxed steady',reps:6,minutes:1,recovery:2},
    steady9:{kind:'steady',title:'3 × 3 min relaxed steady',reps:3,minutes:3,recovery:2}
  };
  const strength = {
    A: { name: 'Strength A · durable legs', focus: 'Squat, hinge, calf strength & trunk control', minutes: 30,
      exercises: [ ['dumbbell goblet squats','2–3 × 6–8'], ['dumbbell romanian deadlifts','2–3 × 8'], ['calf raises','2–3 × 10–12'], ['dead-bugs','2 × 8 / side'] ] },
    B: { name: 'Strength B · stability & core', focus: 'Light Friday hip/core/calf technique; keep loading comfortable', minutes: 15,
      exercises: [ ['clamshells','2 × 12 / side'], ['bird-dogs','2 × 8 / side'], ['side-planks','2 × 20–30 sec / side'], ['calf raises','2 × 10'] ] },
    reset: { name: 'Mobility & gentle core', focus: 'Comfortable movement; bodyweight only during recovery', minutes: 12,
      exercises: [ ['bird-dogs','1–2 × 6 / side'], ['dead-bugs','1–2 × 6 / side'], ['clamshells','1–2 × 10 / side'] ] }
  };
  const dateAt = offset => new Date(START + offset * DAY).toISOString().slice(0,10);
  const round = x => Math.round(x * 10000) / 10000;
  const avg = range => (range[0] + range[1]) / 2;
  function formatPace(seconds, decimals=0){
    const scale=10**decimals,ticks=Math.round(seconds*scale);
    return Math.floor(ticks/(60*scale))+':'+(ticks%(60*scale)/scale).toFixed(decimals).padStart(decimals?3+decimals:2,'0');
  }
  const formatPaceRange=range=>range?range.map(value=>formatPace(value)).join('–'):'—';
  const resultPace=result=>formatPace(result.seconds/result.km,result.distanceBasis==='nominal'?0:1);
  function workoutCue(key, pace){
    const start='Start toward '+formatPace(pace[1])+'/km';
    if(key==='tempo')return start+' at controlled threshold effort. Keep the reps even and slow down if short phrases become difficult.';
    if(key==='aerobicInterval')return start+' at repeatable effort. Leave one rep in reserve and let heart rate rise naturally.';
    return null;
  }
  const zones = () => Array.from({length:5}, (_,i) => ({
    number:i+1, lowPct:50+i*10, highPct:60+i*10,
    low: Math.round(athlete.restingHR + (athlete.maxHR-athlete.restingHR)*(.5+i*.1)),
    high: Math.round(athlete.restingHR + (athlete.maxHR-athlete.restingHR)*(.6+i*.1))
  }));
  function running(day, km, kind='easy', extra={}) {
    return { day, km, type:kind, title:targets[kind].name, target:kind, qualityKm:0,
      warmupKm:0, cooldownKm:0, note:targets[kind].cue, ...extra };
  }
  function mainSession(km, code, week) {
    if(code==='recovery') return running('Tue',km,'recovery');
    const q=quality[code];
    if(!q) return running('Tue',km,'easy',code==='strides'?{
      title:'Easy run + relaxed strides', qualityKm:round(4*15/300),
      strides:true, note:'Within the scheduled run, include 4 × 15 seconds relaxed strides on flat ground, with full easy recovery. Smooth, not sprinting; skip if sore.'
    }:{});
    const t=targetsForDate(dateAt((week-1)*7))[q.kind];
    return running('Tue',km,q.kind,{
      type:q.type||q.kind, title:q.title, work:{...q}, leadInKm:0, qualityKm:round(q.reps*q.minutes*60/avg(t.pace)),
      warmupKm:1, cooldownKm:.5,
      note:`${q.title}. ${q.recovery} min easy jog between repetitions. Complete the remaining scheduled distance easy; recoveries are included. ${t.cue}`
    });
  }
  const planReview={date:'2026-12-15',travelWeeks:[12,13],returnWeek:14,checkpointWeek:15};
  const v2Effective='2026-12-07', progressiveFrom='2026-12-14';
  const coaching={lt1:156,lt2:181,lt2Range:[177,182],reportedBaseKm:28,
    operationalZones:{1:{belowBpm:146},2:{targetBpm:[144,156]},4:{sustainedBpm:[180,183]}},
    carbLoad:'Final 36–48 hours: 395–450 g carbohydrate/day (about 7–8 g/kg), using familiar low-fiber foods.'};
  // Recovery, easy, steady, tempo, goal, short, aerobic, strides (watch seconds/km).
  const phasePaces=[[[435, 480], [400, 450], [372, 385], [350, 360], null, [326, 336], [336, 346], [295, 305]],
    [[435, 480], [400, 445], [365, 380], [345, 355], [350, 360], [324, 334], [334, 344], [290, 305]],
    [[430, 475], [400, 440], [360, 375], [338, 346], [340, 348], [322, 332], [330, 340], [290, 305]],
    [[430, 475], [398, 442], [362, 378], [342, 352], [375, 380], [324, 334], [332, 342], [290, 305]]];
  function paceAdjustment(w,key,options={}){
    if(w>=16&&w<=22&&['tempo','goal'].includes(key)){
      const decision=options.reviews?.find(r=>r.week===15)?.cp1;
      return decision==='missed'||(!decision&&options.today>='2027-02-15')?8:0;
    }
    if(w<25||key==='stride')return 0;
    const hm=options.history?.find(r=>r.raceId===races.primary.id&&validResult(r)&&r.date<=(options.today||chicagoDate()));
    if(!hm||hm.effort==='controlled')return 0;
    // Do not penalize missing a stretch buffer. Slow only when evidence trails
    // the half-equivalent needed for the marathon cutoff at planned mileage.
    const equivalent=requiredHalf(races.berlin.cutoffSeconds,berlinVolume.weeklyKm);
    return Math.max(0,Math.round((hm.seconds-equivalent)/races.primary.km));
  }
  function progressiveTargets(w,options={}){
    const [recovery,easy,steady,tempo,goal,interval,aerobicInterval,stride]=phasePaces[w<=9||w===23||w===24?0:w<=15?1:w<=22?2:3];
    const bank={
      recovery:{...revisedTargets.recovery,pace:recovery},easy:{...revisedTargets.easy,pace:easy},longRun:{...revisedTargets.longRun,pace:easy},
      steady:{...revisedTargets.steady,pace:steady},tempo:{...revisedTargets.tempo,pace:tempo,rpe:'6–7 / 10'},
      goal:{...revisedTargets.goal,pace:goal,...(w>=25?{name:'Marathon practice',rpe:'4–5 / 10',cue:'Controlled marathon effort.'}:{})},interval:{...revisedTargets.interval,pace:interval,rpe:'7–8 / 10'},
      aerobicInterval:{...revisedTargets.aerobicInterval,pace:aerobicInterval,rpe:'7–8 / 10'},
      stride:{name:'Relaxed stride',pace:stride,zone:null,rpe:'6–7 / 10',cue:'Smooth and relaxed. Take full easy recovery.'}
    };
    if(w>=23)bank.longRun.cue='Conversational; respect the workout time cap.';
    for(const [key,t] of Object.entries(bank)){
      const delta=paceAdjustment(w,key,options);
      if(t.pace)t.pace=t.pace.map(x=>x+delta);
      if(['tempo','aerobicInterval'].includes(key))t.cue=workoutCue(key,t.pace);
    }
    return bank;
  }
  const checkpointTime=seconds=>formatPace(seconds);
  function checkpointBandText(band,index,group){
    const after=group[index-1]?.throughSeconds,through=band.throughSeconds;
    const range=[after==null?'':'>'+checkpointTime(after),through==null?'':'≤'+checkpointTime(through)].filter(Boolean).join(' to ');
    return range+': '+band.recommendation;
  }
  function checkpointRuleCopy(rules){
    const entries=Object.entries(rules);
    const describeBand=(key,group,index)=>(key==='any'?'':key==='controlled'?'Controlled: ':'All-out: ')+checkpointBandText(group[index],index,group);
    return {
      success:entries.map(([key,group])=>describeBand(key,group,0)).join(' '),
      fallback:entries.map(([key,group])=>group.slice(1).map((_,i)=>describeBand(key,group,i+1)).join(' ')).join(' ')
    };
  }
  const rehearsalRules={any:[
    {throughSeconds:races.tuneup.pace[0]*races.tuneup.km,recommendation:'Chip-time criterion met. Review RPE 8 and recovery before choosing race pace.'},
    {throughSeconds:null,recommendation:'Use a conservative start and reassess effort; do not chase the buffer.'}
  ]};
  const checkpoints=[
    {id:'CP1',week:15,date:'2027-02-09',name:'Threshold check',success:'3 × 8 min at 5:45–5:50/km watch. Last five minutes HR ≤180 bpm. Record pass in W15 log.',fallback:'Missed or unconfirmed after W15: add 8 s/km to W16–22 threshold and HM practice.'},
    {id:'CP2',week:18,date:'2027-03-02',name:'Goal rhythm',success:'3 × 2 km at 5:40–5:46/km watch, 90 s jogs, HR ≤182 bpm and RPE ≤6. This tests control, not sub-2 readiness.',fallback:'Slow or stop above the cap. Fallback work does not confirm goal pace.'},
    {id:'CP3',week:19,date:'2027-03-14',name:'Fast finish',success:'14 km easy + 4 km continuous at 5:40–5:46/km watch with practiced fueling and normal recovery.',fallback:'Finish easy if strained. Skip intensity if recovery lags.'},
    {id:'CP4',week:20,date:races.tuneup.date,raceId:races.tuneup.id,name:'Shamrock Shuffle',rules:rehearsalRules,...checkpointRuleCopy(rehearsalRules),preferred:'Official 44:00 or faster, about 5:25/km watch at RPE 8.'},
    {id:'CP5',week:30,date:races.soldier.date,raceId:races.soldier.id,campaign:'berlin',name:'Soldier Field progression',success:'10 km at 6:20 then 6.09344 km at 5:58 official, HR ≤170 bpm. Record split execution and peak HR in W30.',fallback:'Stay easy instead of accelerating above the cap.'}
  ];
  const berlinChecks=[
    {id:'M1',week:37,day:1,name:'Marathon effort calibration',success:'Complete 2 × 3 km at 6:16–6:20/km with controlled breathing, RPE 4–5 and work HR below 177 bpm.',fallback:'Slow the next pace session or replace it with easy running if effort approaches threshold.'},
    {id:'M2',week:41,day:6,name:'Endurance and fueling',success:'Run up to 24 km or 172 minutes, whichever comes first, conversationally, routine HR near or below 156 bpm, RPE 2–3. Rehearse 30–60 g carbohydrate/hour and familiar fluids. Review next-day fatigue.',fallback:'Stop by 172 minutes or earlier when effort rises. Repeat a tolerated duration and adjust the fueling routine.'},
    {id:'M3',week:43,day:6,name:'Marathon dress rehearsal',success:'Run 19 km easy then 7 km continuously at 6:15–6:19/km. Keep MP heart rate ≤175 bpm and RPE ≤5, tolerate rehearsed gels and fluids, and recover normally by Monday.',fallback:'Shorten or finish easy if effort rises. If fueling or Monday recovery is poor, shorten the next long run and reassess the Berlin pace.'},
    {id:'M4',week:44,day:6,name:'Specificity step-down',success:'Use race kit, breakfast and fluids for up to 21 km at easy effort, HR near or below 156 bpm and RPE 2–3. Repeat tolerated fueling and check next-day recovery.',fallback:'If recovery or fueling breaks down, shorten the run. Preserve the taper and choose an effort-led or run/walk race plan.'}
  ].map(c=>({...c,date:dateAt((c.week-1)*7+c.day),campaign:'berlin'}));
  checkpoints.push(...berlinChecks);
  function checkpointRecommendation(id,seconds,effort){
    const rules=checkpoints.find(checkpoint=>checkpoint.id===id)?.rules;
    const bands=rules?.any||rules?.[effort];
    if(!Array.isArray(bands)||!Number.isFinite(seconds)||seconds<=0)return null;
    return bands.find(band=>band.throughSeconds===null||seconds<=band.throughSeconds);
  }
  function checkpointResult(checkpoint,history){
    const result=checkpoint.raceId&&history.findLast(item=>item.raceId===checkpoint.raceId&&validResult(item));
    if(!result)return null;
    const band=checkpointRecommendation(checkpoint.id,result.seconds,result.effort);
    return band?{resultId:result.id,seconds:result.seconds,effort:result.effort||null,...band}:null;
  }
  const finalHmPace=(races.primary.bufferSeconds-5*(338+336+335))/(races.primary.km-15);
  const hmSplits=[
    {km:5,pace:338,watchPace:333,hr:[160,174]},
    {km:5,pace:336,watchPace:331,hr:[166,178],gel:'Practiced gel with water near 6 km'},
    {km:5,pace:335,watchPace:330,hr:[166,180],gel:'Practiced gel with water near 12 km'},
    {km:5,pace:finalHmPace,watchPace:330,hr:[170,182],gel:'Optional familiar gel near 17 km'},
    {km:1.0975,pace:finalHmPace,watchPace:330,hr:null}
  ];
  const hmStrategy='Stretch splits · 1:58:05 only with race evidence and controlled CP2–3. Check Race Outlook for the required 8K equivalent. A CP4 pass alone does not justify the buffer. Eat a familiar breakfast 2–3 hours before. Include three relaxed strides in the 1.2 km warm-up. Open at 5:38/km official, then 5:36 and about 5:35 if controlled. Watch ~5:33 → 5:31 → 5:30 is illustrative. Check elapsed time at course markers. Use rehearsed gels with water, targeting 30–60 g/hour. If checkpoints were difficult, start at 5:55–6:05/km (about 2:05–2:08). Slow further in heat or fatigue.';
  // Tue, Thu, Fri, Sat, Sun all-in km. Weekly totals are derived from segments.
  const v2Rows=[
    [5,4.5,0,4.5,8],
    [7.5, 6.5, 0, 5.5, 10.0],
    [7.5, 7.5, 0, 6.5, 10.5],
    [6.5, 5.5, 0, 5.0, 9.5],
    [8.5, 7.5, 0, 6.0, 11.5],
    [9.0, 8.0, 0, 6.5, 13.0],
    [7.0, 7.5, 0, 0, 10.5],
    [6.0, 6.0, 0, 0, 9.0],
    [6.5, 5.0, 0, 5.5, 11.5],
    [9.0, 7.5, 0, 5.0, 13.5],
    [9.5, 6.0, 3.0, 3.0, 15.0],
    [7.5, 6.0, 0, 5.0, 12.0],
    [11.0, 7.0, 3.0, 3.0, 16.0],
    [8.5, 7.5, 3.5, 5.0, 18.0],
    [7.0, 8.0, 0, 6.0, 11.0],
    [5, 6, 0, 4.0, 10.0],
    [5, 4.0, 0, 22.2975, 0],
    [0,3,0,3,6],[5,5,0,4,9],
    [6,6,0,5,11],[7,7,0,5,12],[6,6,0,10.54672,3],[7,6,0,5,13],
    [7,7,0,5,14],[6,5,0,16.09344,0],[5,6,0,5,11]
  ];
  const v2PhaseNames=[
    'Cutback','Aerobic Base','Aerobic Base','Cutback','Endurance','Endurance','Travel','Travel','Return','Threshold Check','HM Specific',
    'Cutback','Goal rhythm','Fast finish','Shamrock Shuffle','HM taper','Chi Town','Recovery','Easy return',
    'Aerobic bridge','Steady endurance','Cinco de Miler','Aerobic bridge','Aerobic bridge','Soldier Field 10','Recovery'
  ];
  const weekFocus={
    11:'Finish the pre-travel week at its normal load. Keep the intervals repeatable and leave the weekend aerobic.',
    12:'Thailand · UTC+7. Allow for jet lag. A/C treadmill Thursday or Friday, never both.',
    13:'Thailand · UTC+7. Stay easy and stop Sunday at 65 minutes.',
    14:'Allow for a 13-hour time change. Make Thursday easy and skip Saturday if sleep or energy is poor.',
    15:'Test after a comfortable return. Record CP1 in the weekly log.',
    16:'Use the slower fallback unless CP1 passed. Skip Friday if needed.',
    17:'Cutback. Keep goal work controlled.',
    18:'Protect recovery. Respect the 90-second jogs and HR cap.',
    19:'Save quality for Sunday. If tired, keep the finish easy.',
    20:'Shamrock is 13 days before Chi Town. Recover on Tuesday. Do not race to force a prediction.',
    21:'Reduce distance. Skip the Thursday pace reminder if still tired from Shamrock.',
    22:'Rest Friday. Run Chi Town on Saturday and rest Sunday.',
    23:'All three jogs are optional. Rest or walk until stairs and normal activity feel comfortable.',
    24:'Resume easy running only when comfortable. Repeat the recovery week if needed.',
    27:'Controlled Cinco effort. Skip Sunday if sore.',
    30:'Soldier Field replaces the long run. Rehearse breakfast, gels and fluids.',
    31:'Keep all runs easy and shorten for lingering fatigue.'
  };
  const hill=count=>['interval',count,1,'min',null,0];
  const qualityV2={
    7:['steady',4,4,'min',[372,385],2],8:hill(8),
    10:['tempo',3,7,'min',[348,355],2],11:['interval',4,3,'min',[324,334],2],
    12:['steady',3,4,'min',[375,385],2],14:['steady',5,2,'min',[365,375],1.5],
    15:['tempo',3,8,'min',[345,350],2],16:['goal',2,2.5,'km',[344,348],2],
    17:['goal',2,1.5,'km',[342,348],2],18:['goal',3,2,'km',[340,346],1.5],

    21:['goal',2,1,'km',[340,348],2],22:['goal',2,.8,'km',[340,348],2],
    26:['steady',3,5,'min',null,2],28:hill(6),29:['steady',2,8,'min',null,2]
  };
  const v2Strength={
    A:{...strength.A,exercises:[strength.A.exercises[0],['dumbbell romanian deadlifts','2–3 × 8 · 3 s lowering'],['calf raises','3 × 10 / side · single-leg weighted on a step · 1 s up, 3 s down'],strength.A.exercises[3]]},
    B:{...strength.B,exercises:[...strength.B.exercises.slice(0,2),['side-planks','2 × 25–30 sec / side'],['calf raises','2 × 10 · double- or single-leg']]}
  };
  const splitSquatWeeks=new Set([7,10,12,15,18,22,25]);
  function strengthFor(key,date){
    const w=currentWeek(date);
    const session=w>=6?v2Strength[key]||strength[key]:strength[key];
    if(w<7||!w)return session;
    const lower=plan[w-1].recovery||w===44;
    const five=key==="A"&&plan[w-1].days.filter(d=>d.km).length===5;
    const light=lower||key!=='A';
    const exercises=session.exercises.map(([name,dose],i)=>{
      if(key==='A'&&i===0&&(splitSquatWeeks.has(w)||w>=34&&w%2===0))name='lunge progressions';
      if(key==='A'&&i<3){
        const sets=lower?'1–2':w<10||w>=34?'2':'2–3';
        const reps=i===2?'10–12':lower?'6':w>=17?'5–7':'6–8';
        dose=sets+' × '+reps+(name==='lunge progressions'?' / side':'');
      }else if(lower)dose=dose.replace(/^\d+(?:–\d+)? ×/,'1 ×');
      if(five)dose=dose.replace(/^\d+(?:–\d+)? ×/,"2 ×");
      return [name,dose];
    });
    const focus=five&&!lower?'Use familiar resistance. Reduce the load if recovery lags.':lower?'Reduce sets and use familiar light resistance. Skip if still sore.':key==='A'?'Keep 2–3 reps in reserve. After two comfortable sessions at the upper rep count, increase the weight by the smallest available step and restart at the lower count.':'Keep hip and trunk work comfortable. Use controlled range and stop before fatigue affects the next run.';
    return {...session,focus:(five?'3 RIR · leave three reps in reserve. ':'')+focus+' Rest '+(light?'45–90 seconds':'2–3 minutes after loaded lifts and 45–90 seconds after core work')+' between sets.',exercises};
  }
  function block([kind,count,quantity,unit,pace,recovery]){
    const steps=[];
    for(let i=1;i<=count;i++){
      steps.push({kind,label:kind==='interval'?'Interval '+i+'/'+count:kind==='goal'?'HM effort '+i+'/'+count:kind+' '+i+'/'+count,pace,
        ...(unit==='km'?{km:quantity}:{minutes:quantity}),purposeful:true});
      if(i<count){
        if(recovery)steps.push({kind:'jog',label:'Easy jog between reps',minutes:recovery});
        else steps.push({kind:'jog',label:'Jog downhill by effort · within easy remainder',unmeasured:true});
      }
    }
    return steps;
  }
  function addStrides(d,week,count=4,seconds=15){
    const stridePace=progressiveTargets(week).stride.pace;
    d.v2Steps=block(['stride',count,seconds/60,'min',stridePace,seconds===20?1.5:1.25]);
    d.title+=' + relaxed strides';
    d.note='Relaxed '+count+' × '+seconds+' s strides with '+(seconds===20?90:75)+' s easy jog between. Complete the remaining distance easy.';
  }
  function revisedWeek(row, week){
    const [tue,thu,fri,sat,sun]=row;
    const phase=phases.find(p=>week>=p.from&&week<=p.to),lower=[6,9,12,13,14,17,20,21,22,23,24,27,30,31].includes(week);
    const rest=day=>({day,type:'rest',title:'Rest & recharge',km:0,note:'Rest or comfortable mobility. No catch-up mileage.'});
    const strengthDay=(day,key)=>({day,type:'strength',title:strength[key].name,km:0,strength:key,note:'Keep technique controlled and leave repetitions in reserve.'});
    const easy=(day,km,kind='easy')=>km?running(day,km,kind,{note:kind==='recovery'?'Very easy. Keep HR below 146 bpm, RPE 1–2.':'Keep the easy portions conversational, with routine HR at or below 156 bpm.'}):rest(day);
    const days=[rest('Mon'),easy('Tue',tue,[24,31].includes(week)?'recovery':'easy'),rest('Wed'),easy('Thu',thu),rest('Fri'),easy('Sat',sat),easy('Sun',sun,'longRun')];
    if([6,9,12,13,14,17,21,24,27,30,31].includes(week))days[2]=strengthDay('Wed','reset');
    else if(![22,23].includes(week))days[2]=strengthDay('Wed','A');
    if(fri)days[4]={...easy('Fri',fri,'recovery'),strength:'B'};
    else if([7,8,10,11,25,26,28,29].includes(week))days[4]=strengthDay('Fri','B');
    if([7,8,10,11,15,16,17,18,21,25,26,28,29].includes(week))addStrides(days[5],week);
    if(week===9)addStrides(days[1],week,4,20);
    if(week===21)days[1].note='Easy recovery after Shamrock. Rest if sore.';
    if(week===22)addStrides(days[3],week,3);
    if([27,30].includes(week))addStrides(days[1],week,3);
    const recipe=qualityV2[week];
    if(recipe){
      const idx=[12,14,21].includes(week)?3:1;
      days[idx]=qualityRun(days[idx],recipe,week);
    }
    if(week===10||week===16)days[1].showExecutionNote=true;
    if(week===10)days[1].note+=' If effort builds early, stop each rep at six minutes and finish easy.';
    if(week===16)days[1].note+=' Extend beyond 2 km per rep only after a comfortable CP1. Otherwise keep both at 2 km at the fallback pace and finish easy.';
    if(week===12)days[3].title='A/C treadmill · '+days[3].title;
    if(week===21)days[3].note='Only if recovered from Shamrock; otherwise keep Thursday easy.';
    if(week===15)days[1].note='CP1 is optional after travel. '+days[1].note;
    if(week===16)Object.assign(days[4],{hrBelow:144,note:'Very easy, HR below 144 bpm.'});
    if(planReview.travelWeeks.includes(week)){
      days[2].note='Optional mobility. Rest after poor sleep.';
      for(const d of days.filter(d=>d.km)){
        d.timeZone='Asia/Bangkok';
        d.note=(d.v2Steps?'A/C treadmill at 1% grade. Thursday or Friday, not both. Skip if jet-lagged.':
          'Before 7 AM if practical. No outdoor pace target. RPE 2–3, HR ≤158 bpm.')+
          ' Consider 500 mL electrolyte drink'+(week===12?' and 500 mg sodium total':'')+' adjusted to sweat loss, thirst and conditions. Do not force intake.';
        if(!d.v2Steps)Object.assign(d,{effortOnly:true,hrCap:158,title:'Heat · '+d.title});
      }
      if(week===13)capRun(days[6],65);
    }
    const fuel={10:'Two 22 g GU gels at 30 and 60 minutes.',11:'Two 22 g GU gels.',15:'22 g GU gels at −10, 30 and 60 minutes.',16:'Three 22 g GU gels.',18:'Three 22 g GU gels.'};
    if(fuel[week])days[6].note+=' '+fuel[week];
    if(week===19)Object.assign(days[6],{progressive:true,title:'Fast-finish long run',
      v2Steps:[{kind:'easy',label:'Easy',km:days[6].km-4},{kind:'goal',label:'Continuous HM finish',km:4,pace:[340,346],purposeful:true}],
      note:'Four 22 g GU gels at −10 minutes, 5.5, 11 and 15.5 km. Finish easy if tired.'});
    if(week===20)days[2].note='One light Strength A only. Reduce volume or skip if fatigued.';
    if(week===23)for(const index of [3,5,6])days[index]=running(days[index].day,days[index].km,'recovery',{note:weekFocus[23]});
    const event=raceCalendar.find(race=>race.date>=dateAt((week-1)*7)&&race.date<=dateAt(week*7-1));
    if(event){
      const index=(Date.parse(event.date)-START)/DAY%7;
      const raceDay=running(days[index].day,event.km,'goal',{type:'race',title:event.name,raceId:event.id,pace:event.pace||event.targetPace});
      days[index]=raceDay;
      if(event===races.primary){
        raceDay.warmupKm=1.2;
        raceDay.note=hmStrategy;
        raceDay.warmupStrides={count:3,seconds:15};
        raceDay.v2Steps=hmSplits.map((split,i)=>({kind:'race',label:'Race split '+(i+1)+(split.gel?' · '+split.gel:''),km:split.km,pace:[split.pace,split.pace],hr:split.hr,purposeful:true}));
        days[3].note+=' '+coaching.carbLoad;
        days[4].note=coaching.carbLoad;
        days[6].note='Full rest after Chi Town. Walk only if comfortable.';
      }else if(event===races.soldier){
        raceDay.note='Official splits · HR ≤170 bpm. Three 22 g GU gels. Stay easy if HR rises. Rest Sunday.';
        raceDay.v2Steps=[380,358].map((p,i)=>({kind:'race',label:i?'Official finish':'Official opening',km:i?event.km-10:10,pace:[p,p],hrCap:170,rpe:'4–5 / 10',purposeful:true}));
      }else{
        raceDay.warmupKm=1.5;
        raceDay.cooldownKm=event===races.tuneup?1.5:1;
        raceDay.note=event===races.tuneup?weekFocus[20]+' Official 44:00 (5:30/km), approximately 5:25/km watch. RPE 8.':'Controlled aerobic tune-up, RPE 5–6. Slow down if still recovering from April.';
        if(event===races.cinco)days[6]=easy('Sun',sun,'recovery');
      }
    }
    const from=dateAt((week-1)*7),to=dateAt(week*7-1);
    for(const [i,d] of days.entries()){
      d.date=dateAt((week-1)*7+i);d.id=d.date;
      const checkpoint=checkpoints.find(c=>c.date===d.date);
      if(checkpoint)d.checkpoint=checkpoint.id;
    }
    const qualityReason=weekFocus[week]||'Follow the listed efforts. Shorten if recovery is poor and skip catch-up mileage.';
    return {week,phase:phase.id,phaseName:v2PhaseNames[week-6],from,to,recovery:lower,qualityReason,focus:qualityReason,days};
  }

  const historicalPlan=rows.map((r,i)=>{
    const week=i+1, phase=phases.find(p=>week>=p.from&&week<=p.to);
    const rest=(day,title='Rest & recharge',note='Rest or comfortable walking. No catch-up mileage. Prioritize sleep and regular meals.')=>({day,type:'rest',title,km:0,note});
    const main=mainSession(r[1],r[4],week);
    const lightWeek=r[5]||week<=2;
    const midweekStrength=lightWeek||main.type==='interval'?'reset':'A';
    const days=[rest('Mon'),main,{day:'Wed',type:'strength',title:strength[midweekStrength].name,strength:midweekStrength,km:0,note:'Technique only; reduce to gentle mobility or full rest if the quality session leaves fatigue.'},running('Thu',r[0]),lightWeek?rest('Fri'):{day:'Fri',type:'strength',title:strength.B.name,strength:'B',km:0,note:'Optional gentle technique, not heavy lifting. Rest instead if fatigue, pain or soreness persists; no need to fill six days.'},running('Sat',r[2]),running('Sun',r[3],'longRun')];
    if(week===1){
      days[0]=rest('Mon','Post-15K complete rest','Recovery after the November 1 Hot Chocolate 15K; prescribed, not logged activity.');
      days[1]=rest('Tue','Mobility & easy walking');
      days[2]={day:'Wed',type:'strength',title:strength.reset.name,strength:'reset',km:0};
      days[3]=running('Thu',r[1],'recovery');
      days[5]=running('Sat',r[2],'recovery');
      days[6]=running('Sun',r[3],'recovery');
    }
    const qualityReason=week<=2?'Post-15K recovery: no structured speed in Weeks 1–2; Week 2 strides are optional only after soreness settles.':'One Tuesday quality session only. Repeat a stage or run easy if prior weeks, sleep or soreness do not support progression.';
    days.forEach((d,j)=>{d.date=dateAt(i*7+j);d.id=d.date;});
    return {week,phase:phase.id,phaseName:phase.short,from:dateAt(i*7),to:dateAt(i*7+6),recovery:r[5],qualityReason,focus:phase.note+' '+qualityReason+(week>=revision.week?' '+revision.note:''),days};
  });
  function capRun(d,minutes){
    d.capMinutes=minutes;
    d.note+=' Stop at '+minutes+' minutes even if short of the distance ceiling.';
  }
  function qualityRun(day,recipe,w){
    const [kind,count,quantity,unit,pace]=recipe;
    const hills=kind==='interval'&&!pace;
    const label=hills?'Uphill':kind==='goal'?(w>=25?'Marathon pace':'HM effort'):
      kind==='tempo'?'Threshold':kind==='interval'?'VO₂max':w===33?'Steady / MP':'Steady';
    const roomy=[7,8,10,11,12,28,35,36,38,40,42].includes(w);
    const warmupKm=roomy?2:w<=14?1:1.5;
    const cooldownKm=roomy?1.5:(w<=14||w>=32) ? 0.5 : 1;
    const v2Steps=block(recipe);
    for(const step of v2Steps.filter(s=>s.purposeful)){
      if(hills){step.label='Uphill rep';step.rpe='7–8 / 10';}
      if(w===18)step.hrCap=182;
      if(w>=32&&kind==='goal')step.label=label;
    }
    return running(day.day,day.km-warmupKm-cooldownKm,kind,{
      title:count+' × '+(hills?'60 s':w===22?'800 m':quantity+' '+unit)+' · '+label,
      warmupKm,cooldownKm,v2Steps,pace,hills,
      note:hills?'Uphill at RPE 7–8. Jog downhill by effort within the easy distance. Flat pace estimates distance only.':
        'Keep reps repeatable. Jog between and finish the remaining distance easy.'});
  }
  // Tuesday, Thursday, Saturday, Sunday, optional Friday.
  const berlinRows=[
    [7,7,5,13],[8,7,5,14.5],[6,6.5,5,12],[7.5,6,4,15.5,3],
    [8.5,7,4,17,3],[9.5,8,4.5,18.5,3],[7.5,7.5,5.5,15],[9,10.5,5.5,20.5,3],
    [10.5,12,5,22.5,3.5],[13,11.5,4,24,3],[8.5,9.5,7,18],[10,12,5.5,26,3.5],
    [8,11,4,21,3],[9,8.5,5.5,15],[7,5.5,4,11],[5,4,2,races.berlin.km]
  ];
  const threshold=minutes=>['tempo',3,minutes,'min',null,2];
  const marathon=(km,slow)=>['goal',2,km,'km',[375,slow],km===5?3:2];
  const berlinQuality={
    33:['steady',4,5,'min',[375,382],2],35:hill(6),36:threshold(6),37:['goal',2,3,'km',[376,380],2],
    38:threshold(5),40:threshold(8),41:marathon(5,379),
    45:marathon(3,378),46:marathon(2,378)
  };
  function berlinWeek(row,i){
    const week=32+i, phase=phases.find(p=>week>=p.from&&week<=p.to);
    const focus=({
      32:'Rebuild after Soldier Field at conversational effort. Repeat the recovery week if needed.',
      35:'Advance if the easy long run is conversational and next-day recovery is normal. Otherwise repeat the last comfortable week.',
      41:'Check marathon effort, fueling tolerance and recovery after the long run. If effort drifts or fatigue persists, shorten the next build and use an effort-led race goal.',
      44:'Specificity step-down. Easy Tuesday, optional Thursday marathon blocks. Review the last month of actual running, fueling and next-day recovery before confirming the Berlin time goal. If preparation was interrupted, use a finish or run/walk goal.'
    })[week]||phase.note;
    const rest=day=>({day,type:'rest',title:'Full rest',km:0,note:'Rest or walk comfortably. Skip missed mileage.'});
    const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(rest);
    for(const [j,index] of [1,3,5,6].entries()){
      if(!row[j])continue;
      const kind=index===6?'longRun':'easy';
      days[index]=running(days[index].day,row[j],kind,{note:index===6?'Conversational effort. For long outings practice 30–60 g carbohydrate/hour and drink to thirst using familiar fluids. Shorten if recovery suffers.':focus});
    }
    if(week<=45)days[2]={day:'Wed',type:'strength',title:strength.A.name,strength:'A',km:0,note:'Familiar technique. Reduce sets or skip if sore.'};
    if(week<=44&&![38,42].includes(week)){
      const key=week<=34||week===44?'reset':'B';
      days[4]=row[4]?running('Fri',row[4],'recovery',{strength:key,note:'Very easy, below 146 bpm at RPE 1–2. Keep the accompanying strength or mobility light.'})
        :{day:'Fri',type:'strength',title:strength[key].name,strength:key,km:0,note:'Keep this session light ahead of the weekend.'};
    }
    if([35,36,37,39,40,41,43,44,45,46].includes(week))addStrides(days[5],week);
    if(week===47)addStrides(days[1],week,3);
    if(week===39||week===43){
      const workKm=week===39?4.5:7,pace=week===39?[376,380]:[375,379];
      Object.assign(days[6],{progressive:true,title:week===39?'Progressive long run':'Marathon dress rehearsal long run',
        v2Steps:[{kind:'easy',label:'Conversational Z2',km:days[6].km-workKm},{kind:'goal',label:'Continuous marathon pace',km:workKm,pace,purposeful:true}],
        note:'Start conversationally and finish at controlled marathon effort. Rehearse familiar gels and fluids. Shorten near three hours or finish easy if needed.'});
    }
    if(berlinQuality[week])days[1]=qualityRun(days[1],berlinQuality[week],week);
    if([36,37,39,40,41,43].includes(week)){
      days[3].showExecutionNote=true;
      days[3].note+=' Keep Thursday conversational. If still tired, shorten by 2 km and skip Friday running. Do not make up the distance.';
    }
    if(week===36)days[6].note+=' Practice one 22 g GU every 25 minutes (~53 g/hour).';
    if(week===41||week===43)capRun(days[6],week===41?172:180);
    if(week===44){
      days[1].note='Recover from M3. Keep this easy or rest if still tired.';
      days[3]=qualityRun(days[3],marathon(4,380),week);
      days[3].note='Only if fully recovered from M3. Otherwise run easy.';
    }
    if(week===42)days[1].note='Easy cutback after M2. No threshold work.';
    if(week===43)days[3].title='Medium-long easy run';
    if(week===47)days[6]=running('Sun',races.berlin.km,'goal',{type:'race',title:races.berlin.name,raceId:races.berlin.id,pace:races.berlin.targetPace,
      v2Steps:[5,10,15,20,25,30,35,40,races.berlin.km].map((end,i)=>{
        const start=i*5,km=end-start,pace=(Math.round(end*races.berlin.targetPace[0])-Math.round(start*races.berlin.targetPace[0]))/km;
        return {kind:'race',label:start+'–'+end+' km',km,pace:[pace,pace],purposeful:true};
      }),note:'Conditional even-paced 4:27:15 plan only with supporting half fitness, fueling and M1–M4. If marginal, open easier than goal pace and reassess. Sub-4:30 needs slightly faster than 6:24/km. Start controlled, use rehearsed fueling and hydration, and reassess effort after 30 km. Switch to run/walk if needed.'});
    days.forEach((d,j)=>{d.id=d.date=dateAt((week-1)*7+j);const cp=berlinChecks.find(c=>c.date===d.date);if(cp)d.checkpoint=cp.id;});
    return {week,phase:phase.id,phaseName:({34:"Cutback",38:"Cutback",42:"Cutback",43:"Peak",44:"Specificity step-down",45:"Taper 1",46:"Taper 2"})[week]||phase.short,from:days[0].date,to:days[6].date,recovery:[34,38,42,45,46,47].includes(week),qualityReason:focus,focus,days};
  }
  const plan=[...historicalPlan,...v2Rows.map((row,i)=>revisedWeek(row,i+6)),...berlinRows.map(berlinWeek)];
  // Screen proposed long runs against prior schedules and known full-week reports.
  const runs=plan.flatMap(w=>w.days.filter(d=>d.km));
  for(const day of runs.filter(d=>d.date>=progressiveFrom&&d.type==='longRun')){
    const since=dateAt((Date.parse(day.date)-START)/DAY-30);
    const prior=Math.max(...runs.filter(d=>d.date>=since&&d.date<day.date).map(d=>d.km+d.warmupKm+d.cooldownKm),
      ...trainingEvidence.weeks.filter(w=>w.from>=since&&w.to<day.date).map(w=>w.longestKm));
    if(day.km>prior*1.1){
      const shorterKm=Math.floor(prior*1.1*2)/2;
      day.note+=' Load check: over 10% above the prior 30-day plan/reference high. If recent runs do not support this, run '+shorterKm+' km or less, all easy. Skip any fast finish.';
    }
  }
  function paceScenario(weekNumber,options={}){
    const progressive=weekNumber>=7;
    return {week:weekNumber,mode:progressive?'progressive':'historical',label:'Phase-calibrated training targets',targets:progressive?progressiveTargets(weekNumber,options):targetsForDate(plan[weekNumber-1]?.to)};
  }
  function targetFor(d,options={}){
    const key=d.target||'easy',week=currentWeek(d.date);
    const progressive=d.date>=progressiveFrom;
    const bank=progressive?progressiveTargets(week,options):targetsForDate(d.date);
    const base=bank[key]||bank.easy;
    const delta=d.type!=='race'&&week<=22?paceAdjustment(week,key,options):0;
    const pace=d.pace?d.pace.map(x=>x+delta):base.pace;
    if(!pace)return {...base,pace:null,projected:false};
    if(d.effortOnly)return {...base,pace:null,estimatePace:pace,rpe:'2–3 / 10',projected:false};
    if(d.type==='race'&&d.raceId!==races.primary.id&&d.raceId!==races.berlin.id)return {...base,name:d.title,pace,rpe:d.raceId===races.tuneup.id?'8 / 10':d.raceId===races.soldier.id?'4–5 / 10':'5–6 / 10',cue:d.note,projected:false};
    const cue=d.date>=progressiveFrom?workoutCue(key,pace):null;
    return {...base,pace,cue:cue||base.cue,projected:progressive&&!d.pace&&d.type!=='race'};
  }
  function sessionSegments(d,options={}){
    if(!(d.km>0))return [];
    const segments=[],primary=targetFor(d,options),easy=targetFor({...d,type:'easy',target:'easy',effortOnly:false,pace:undefined},options);
    const preparationBase=d.date>=v2Effective?easy:targetsForDate(d.date).easy;
    const preparation={...preparationBase,pace:[...preparationBase.pace],projected:false};
    const add=(kind,label,{km,minutes,target=easy,extra=false,purposeful=false,estimatedPrescription=false}={})=>{
      if(target.estimatePace)target={...target,pace:target.estimatePace};
      const timed=minutes!=null,seconds=timed?minutes*60:km*avg(target.pace);
      const distance=timed?seconds/avg(target.pace):km;
      if(!Number.isFinite(distance)||distance<0)throw Error('Invalid segment: '+d.id+' '+label);
      const segment={kind,label,basis:timed?'time':'distance',km:distance,seconds,pace:[...target.pace],zone:target.zone,rpe:target.rpe,extra,purposeful,projected:target.projected===true,estimatedPrescription,
        distanceRange:timed?[seconds/target.pace[1],seconds/target.pace[0]]:[distance,distance]};
      segments.push(segment);return segment;
    };
    const nonRunning=(kind,label)=>segments.push({kind,label,basis:'non-running',km:0,seconds:0,pace:null,zone:null,rpe:'1–2 / 10',extra:true,purposeful:false,projected:false,distanceRange:[0,0]});
    if(d.warmupStrides){
      const {count,seconds}=d.warmupStrides, target=progressiveTargets(currentWeek(d.date)).stride;
      add('warmup','Warm-up · easy jog',{km:d.warmupKm-count*seconds/avg(target.pace),target:{...preparation,pace:[420,420]},extra:true});
      for(let i=1;i<=count;i++)add('warmup','Relaxed warm-up stride '+i+'/'+count,{minutes:seconds/60,target,extra:true,purposeful:true});
    }else if(d.warmupKm)add('warmup','Warm-up · easy running',{km:d.warmupKm,target:preparation,extra:true});
    else nonRunning('warmup','Warm-up · walking / mobility, no running prescribed');
    const lead=d.leadInKm||0;if(lead)add('easy','Easy lead-in · inside main distance',{km:lead});
    const mainStart=segments.length;
    if(d.v2Steps){
      for(const step of d.v2Steps){
        if(step.unmeasured){nonRunning(step.kind,step.label);Object.assign(segments.at(-1),{extra:false,basis:'included-in-easy-remainder'});continue;}
        const target=step.kind==='stride'?progressiveTargets(currentWeek(d.date)).stride
          :step.kind==='race'?{...primary,pace:step.pace,rpe:'Race effort'}:targetFor({date:d.date,type:step.kind,target:step.kind==='jog'?'easy':step.kind,pace:step.pace},options);
        const segment=add(step.kind,step.label,{...step,target,estimatedPrescription:!!d.hills&&step.kind==='interval'});
        if(step.hrCap)segment.hrCap=step.hrCap;
        if(step.hr!==undefined)segment.hr=step.hr;
        if(step.rpe)segment.rpe=step.rpe;
      }
    }else if(d.work){
      const q=d.work;
      if(!Number.isInteger(q.reps)||q.reps<1||!(q.workKm>0||q.minutes>0)||!(q.recovery>=0))throw Error('Invalid repetitions: '+d.id);
      for(let rep=1;rep<=q.reps;rep++){
        add(q.kind,`${primary.name} · ${rep}/${q.reps}`,{...(q.workKm?{km:q.workKm}:{minutes:q.minutes}),target:primary,purposeful:true});
        if(rep<q.reps&&q.recovery)add('jog',`Easy jog recovery · ${rep}/${q.reps-1}`,{minutes:q.recovery,target:preparation});
      }
    }else if(d.strides){
      for(let rep=1;rep<=4;rep++){
        add('stride',`Relaxed stride · ${rep}/4`,{minutes:.25,target:{...targets.interval,pace:[300,300],zone:null,projected:false},purposeful:true,estimatedPrescription:true});
        if(rep<4)add('jog',`Full easy recovery · ${rep}/3`,{minutes:1.5,target:preparation,estimatedPrescription:true});
      }
    }else add(d.type,d.type==='race'?'Race · fixed official distance':primary.name,{km:d.km-lead,target:primary,purposeful:d.type==='race'});
    const allocated=segments.slice(mainStart).reduce((n,s)=>n+s.km,lead);
    const remainder=d.km-allocated;
    if(remainder<-.0000001)throw Error('Work and recovery exceed main distance: '+d.id);
    if(remainder>1e-9)add('easy','Easy remainder · fills prescribed main distance',{km:remainder});
    if(d.cooldownKm)add('cooldown','Cool-down · easy running',{km:d.cooldownKm,target:preparation,extra:true});
    else nonRunning('cooldown','Cool-down · optional walking, no running prescribed');
    if(d.date>=v2Effective)for(const segment of segments){
      if(d.effortOnly&&segment.km){
        segment.estimatePace=segment.pace;segment.pace=null;segment.hrCap=d.hrCap;segment.projected=false;
      }else if(segment.zone===2)segment.hr=coaching.operationalZones[2].targetBpm;
      if(segment.zone===1)segment.hrBelow=d.hrBelow||coaching.operationalZones[1].belowBpm;
    }
    return segments;
  }
  function sessionStats(d,options={}){
    if(!d.km)return {mainMinutes:0,allInMinutes:0,seconds:0,extraSeconds:0,mainKm:0,extraKm:0,allInKm:0,qualityKm:0,segments:[]};
    const segments=sessionSegments(d,options),main=segments.filter(s=>!s.extra),extra=segments.filter(s=>s.extra);
    const sum=(items,key)=>items.reduce((n,s)=>n+s[key],0);
    const seconds=sum(main,'seconds'),extraSeconds=sum(extra,'seconds');
    // Remove floating-point noise only when the segments match the prescribed budget.
    const segmentKm=sum(segments,'km'),budgetKm=d.km+(d.warmupKm||0)+(d.cooldownKm||0);
    const allInKm=Math.abs(segmentKm-budgetKm)<1e-9?budgetKm:segmentKm;
    const cap=d.capMinutes;
    // Segment budgets remain the distance ceiling; execution stops at the time cap.
    let remaining=cap?cap*60:Infinity,expectedKm=0;
    for(const segment of segments){
      if(segment.seconds)expectedKm+=segment.km*Math.min(1,remaining/segment.seconds);
      remaining=Math.max(0,remaining-segment.seconds);
    }
    return {...(cap?{capMinutes:cap,estimatedCappedKm:round(expectedKm),distanceCeilingMinutes:(seconds+extraSeconds)/60}:{}),mainMinutes:Math.round(seconds/60),allInMinutes:Math.round(Math.min(cap||Infinity,(seconds+extraSeconds)/60)),seconds,extraSeconds,mainKm:sum(main,'km'),extraKm:sum(extra,'km'),allInKm,qualityKm:sum(main.filter(s=>s.purposeful),'km'),segments};
  }
  function stats(w,options={}){
    const runningDays=w.days.filter(d=>d.km>0),sessions=runningDays.map(d=>sessionStats(d,options));
    const sum=key=>sessions.reduce((n,s)=>n+s[key],0);
    const scheduled=round(sum('mainKm')),extra=round(sum('extraKm'));
    const racing=sessions.filter((session,i)=>runningDays[i].type==='race');
    const raceKm=round(racing.reduce((n,session)=>n+session.mainKm,0));
    const result={scheduled,extra,allIn:round(sum('allInKm')),raceKm,trainingOnly:round(scheduled-raceKm),runs:runningDays.length,strength:w.days.filter(d=>d.strength).length,longest:Math.max(0,...runningDays.map(d=>d.km)),minutes:Math.round(sessions.reduce((n,s)=>n+s.seconds+s.extraSeconds,0)/60),cappedMinutes:Math.round(sessions.reduce((n,s)=>n+Math.min(s.seconds+s.extraSeconds,(s.capMinutes||Infinity)*60),0)/60)};
    const groups={easy:{km:0,seconds:0},neuromuscular:{km:0,seconds:0},faster:{km:0,seconds:0}};
    for(const {segments} of sessions)for(const s of segments){
      const stride=s.kind==='stride'||(s.kind==='warmup'&&s.purposeful);
      const group=stride&&s.seconds<=20?'neuromuscular':[1,2].includes(s.zone)?'easy':'faster';
      groups[group].km+=s.km;
      groups[group].seconds+=s.seconds;
    }
    for(const [name,group] of Object.entries(groups)){
      result[name+'Km']=round(group.km);
      result[name+'Seconds']=round(group.seconds);
    }
    const seconds=sum('seconds')+sum('extraSeconds');
    result.faster=result.fasterKm;
    result.trainingAllIn=round(sum('allInKm')-racing.reduce((n,session)=>n+session.allInKm,0));
    result.easyPct=result.allIn?Math.round(100*groups.easy.km/sum('allInKm')):0;
    result.easyMinutes=round(groups.easy.seconds/60);
    result.easyTimePct=seconds?Math.round(100*groups.easy.seconds/seconds):0;
    return result;
  }
  const chicagoFormatter=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'});
  function chicagoDate(now=new Date()) {
    const bangkok=new Date(now.getTime()+7*3600000).toISOString().slice(0,10);
    if(bangkok>=dateAt(77)&&bangkok<=dateAt(90))return bangkok;
    const p=Object.fromEntries(chicagoFormatter.formatToParts(now).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
    return `${p.year}-${p.month}-${p.day}`;
  }
  function currentWeek(date=chicagoDate()){
    if(date<plan[0].from||date>plan.at(-1).to)return null;
    return Math.floor((Date.parse(date+'T00:00:00Z')-START)/DAY/7)+1;
  }
  function workoutOn(date=chicagoDate()){const number=validDate(date)?currentWeek(date):null;return number?plan[number-1].days.find(d=>d.date===date)||null:null;}
  // Vickers–Vertosick recreational validation: k=1.07, sensitivity 1.06–1.08.
  const exponent=1.07;
  const predict=(seconds,fromKm,toKm=races.primary.km,k=exponent)=>seconds*(toKm/fromKm)**k;
  const model1={intercept:.16018617,velocity:.83076202,mileage:.06423826};
  function marathonSeconds(seconds,km,weeklyKm){
    if(!(weeklyKm>0&&seconds>0&&km>0&&km<races.berlin.km))return null;
    const metres=races.berlin.km*1000;
    const speed=metres/predict(seconds,km,races.berlin.km);
    return metres/(model1.intercept+model1.velocity*speed+model1.mileage*weeklyKm/16.09344);
  }
  function requiredHalf(finish,weeklyKm){
    const metres=races.berlin.km*1000;
    const speed=(metres/finish-model1.intercept-model1.mileage*weeklyKm/16.09344)/model1.velocity;
    return predict(metres/speed,races.berlin.km);
  }
  function parseDuration(text){if(typeof text!=='string'||!/^([0-9]{1,3}:)?[0-9]{1,2}:[0-5][0-9](?:\.\d{1,3})?$/.test(text))return null;const parts=text.split(':').map(Number);if(parts.length===3&&parts[1]>=60)return null;return parts.length===3?parts[0]*3600+parts[1]*60+parts[2]:parts[0]*60+parts[1];}
  function validDate(value){return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value+'T00:00Z'))&&new Date(value+'T00:00Z').toISOString().slice(0,10)===value;}
  function validResult(r){
    if(!r||typeof r!=='object'||typeof r.id!=='string'||!/^[a-zA-Z0-9-]{1,60}$/.test(r.id)||typeof r.name!=='string'||!r.name.trim()||r.name.length>100||!validDate(r.date)||!Number.isFinite(r.km)||r.km<1||r.km>100||!Number.isFinite(r.seconds)||r.seconds/r.km<120||r.seconds/r.km>1200||r.verified!==true||!['nominal','measured'].includes(r.distanceBasis))return false;
    if(r.effort!=null&&!['all-out','controlled'].includes(r.effort))return false;
    if(r.raceId!=null){
      const race=raceCalendar.find(event=>event.id===r.raceId);
      if(!race||r.date!==race.date||Math.abs(r.km-race.km)>.05||(race.role==='secondary'&&!r.effort))return false;
    }
    if(r.pace!=null&&r.pace!==''&&!/^\d{1,2}:[0-5]\d$/.test(r.pace))return false;
    if(r.bestPace!=null&&r.bestPace!==''&&!/^\d{1,2}:[0-5]\d$/.test(r.bestPace))return false;
    for(const [key,min,max]of [['avgHR',30,240],['maxHR',30,240],['cadence',60,260],['power',1,1000],['contact',100,600]])if(r[key]!=null&&(!Number.isFinite(r[key])||r[key]<min||r[key]>max))return false;
    return !(r.avgHR&&r.maxHR&&r.avgHR>r.maxHR);
  }
  function validRace(r){return !!(r&&typeof r.id==='string'&&/^[a-zA-Z0-9-]{1,60}$/.test(r.id)&&typeof r.name==='string'&&r.name.trim()&&r.name.length<=100&&validDate(r.date)&&Number.isFinite(r.km)&&r.km>=1&&r.km<=100&&['primary','secondary'].includes(r.role)&&(r.cutoffSeconds==null||(Number.isFinite(r.cutoffSeconds)&&r.cutoffSeconds>=r.km*120&&r.cutoffSeconds<=r.km*1200)));}
  const personalBest=(history,km)=>history.filter(r=>validResult(r)&&Math.abs(r.km-km)<.00001).reduce((best,r)=>!best||r.seconds<best.seconds?r:best,null);
  const bestsWithinScope=history=>[5,10,15.1].map(km=>personalBest(history,km)).filter(Boolean);
  function weightedHalfMarathon(history=athlete.history){
    // Retained for schema v3 PB comparison only. Never substitute PBs for current fitness.
    const evidence=bestsWithinScope(history.filter(r=>r.effort!=='controlled'));
    const total=evidence.reduce((n,r)=>n+r.km,0);
    const components=evidence.map(r=>({id:r.id,km:r.km,weight:r.km/total,seconds:predict(r.seconds,r.km)}));
    return {seconds:total?components.reduce((n,r)=>n+r.weight*r.seconds,0):null,b:exponent,components,
      basis:'Historical PB comparison only; no mileage adjustment'};
  }
  function performance(history=athlete.history){
    const pbs=bestsWithinScope(history);
    const estimates=pbs.map(r=>{
      const seconds=predict(r.seconds,r.km),gap=seconds-races.primary.cutoffSeconds;
      return {race:r,seconds,pace:seconds/races.primary.km,gap,paceGap:gap/races.primary.km};
    });
    return {weighted:weightedHalfMarathon(history),pbs,estimates,low:estimates.length?Math.min(...estimates.map(e=>e.seconds)):null,high:estimates.length?Math.max(...estimates.map(e=>e.seconds)):null};
  }
  const countdown=(race,date=chicagoDate())=>Math.round((Date.parse(race.date+'T00:00Z')-Date.parse(date+'T00:00Z'))/DAY);
  // Presentation projections only. Existing day objects and training calculations stay untouched.
  const categories=[
    {id:'easy',name:'Easy Run',icon:'easyRun',subtypes:['Easy Run','Recovery Run']},
    {id:'longRun',name:'Long Run',icon:'longRun',subtypes:['Long Run','Progressive Long Run']},
    {id:'speed',name:'Speed',icon:'workouts',subtypes:['Steady','Fartlek','Tempo','Intervals','Race Practice']},
    {id:'strength',name:'Strength',icon:'strength',subtypes:Object.values(strength).map(s=>s.name)},
    {id:'rest',name:'Rest',icon:'moon',subtypes:['Full Rest','Active Recovery']},
    {id:'race',name:'Race',icon:'flag',subtypes:['Marathon','Half marathon','8K tune-up','5 mile tune-up','10 mile endurance run','Race']}
  ];
  function workoutKinds(d){
    const mapping={easy:['easy','Easy Run'],recovery:['easy','Recovery Run'],longRun:['longRun','Long Run'],progressiveLongRun:['longRun','Progressive Long Run'],steady:['speed','Steady'],fartlek:['speed','Fartlek'],tempo:['speed','Tempo'],interval:['speed','Intervals'],goal:['speed','Race Practice'],strength:['strength',strength[d.strength]?.name||'Strength'],rest:['rest',d.activeRecovery||d.title==='Mobility & easy walking'?'Active Recovery':'Full Rest'],activeRecovery:['rest','Active Recovery'],race:['race',raceCalendar.find(r=>r.id===d.raceId)?.discipline||'Race']};
    const pair=mapping[d.type];if(!pair)throw Error('Unrecognized workout type: '+d.type);
    const result=[{category:pair[0],subtype:d.progressive&&pair[0]==='longRun'?'Progressive Long Run':pair[1]}];
    if(pair[0]==='longRun'&&d.v2Steps?.some(s=>s.purposeful))result.push({category:'speed',subtype:d.v2Steps.some(s=>s.kind==='goal')?'Race Practice':'Steady'});
    if(pair[0]==='longRun'&&d.work)result.push({category:'speed',subtype:d.work.kind==='goal'?'Race Practice':({tempo:'Tempo',interval:'Intervals',steady:'Steady'})[d.work.kind]||'Intervals'});
    if(d.strength&&pair[0]!=='strength')result.push({category:'strength',subtype:strength[d.strength]?.name||'Strength'});
    return result;
  }
  const categoryPriority=['race','longRun','speed','easy','strength','rest'];
  function categoryDays(week){
    const counts=Object.fromEntries(categories.map(category=>[category.id,0]));
    for(const day of week.days){
      const kinds=workoutKinds(day);
      const primary=categoryPriority.find(category=>kinds.some(kind=>kind.category===category));
      counts[primary||'rest']++;
    }
    return counts;
  }
  const validMonth=month=>typeof month==='string'&&/^(?!0000)\d{4}-(?:0[1-9]|1[0-2])$/.test(month);
  function shiftMonth(month,delta){
    if(!validMonth(month)||!Number.isInteger(delta))return null;
    const first=new Date(month+'-01T12:00Z');first.setUTCMonth(first.getUTCMonth()+delta);
    if(!Number.isFinite(first.getTime()))return null;const result=first.toISOString().slice(0,7);return validMonth(result)?result:null;
  }
  function monthGrid(month){
    if(!validMonth(month))return [];
    const first=new Date(month+'-01T12:00Z'),end=new Date(first);end.setUTCMonth(end.getUTCMonth()+1);end.setUTCDate(0);
    const offset=(first.getUTCDay()+6)%7,cells=Array(offset).fill(null);
    for(let number=1;number<=end.getUTCDate();number++){
      const iso=month+'-'+String(number).padStart(2,'0'),day=workoutOn(iso);
      cells.push({date:iso,number,day,categories:day?[...new Set(workoutKinds(day).map(k=>k.category))]:[]});
    }
    while(cells.length%7)cells.push(null);
    return cells;
  }
  function zoneEffortGuides(){
    const descriptions=[
      {name:'Recovery',target:'recovery',effort:'RPE 1–2 · very gentle',purpose:'No Bevel Z1 pace was supplied. This is a coaching recovery guide, not an observation.',suffix:'or slower'},
      {name:'Aerobic base',target:'easy',effort:'RPE 2–3 · full sentences',purpose:'Observed range only. Easy and long runs may be slower; conversational effort governs.',suffix:''},
      {name:'Controlled steady',target:'steady',effort:'RPE 4–5 · controlled conversation',purpose:'Overlaps adjacent observed zones. Use the separate steady prescription for scheduled blocks.',suffix:''},
      {name:'Controlled tempo',target:'tempo',effort:'RPE 6 · short phrases',purpose:'A field observation, not measured lactate threshold. Scheduled tempo starts toward the slower end.',suffix:''},
      {name:'Brief faster work',target:'interval',effort:'RPE 7 · repeatable short reps',purpose:'HR lags: do not accelerate to enter Z5. Longer repetitions use the separate, slower controlled-interval target.',suffix:''}
    ];
    return descriptions.map((guide,i)=>{
      const observed=paceReferences.zones.find(z=>z.zone===i+1);
      return {...guide,zone:i+1,pace:[...(observed?.pace||revisedTargets.recovery.pace)],average:observed?.average??null,observed:!!observed};
    });
  }

  const workoutLabels=d=>[...new Set(workoutKinds(d).map(k=>k.category))].map(key=>({key,text:categories.find(c=>c.id===key).name}));
  for(const week of plan.slice(5))for(const day of week.days.filter(day=>day.km)){
    day.qualityKm=sessionStats(day).qualityKm;
  }

  // Numeric fields are optional. A reported zero is different from a missing measurement.
  const reviewFields={
    km:['Total running (km)',0,250],longestKm:['Longest run (km)',0,100],
    longMinutes:['Longest run (minutes)',1,900],longHR:['Long run average HR (bpm)',40,201],longRpe:['Long run RPE (1–10)',1,10],easyPace:['Comparable easy run (seconds/km)',120,1200],
    easyHR:['Easy run average HR (bpm)',40,201],easyRpe:['Easy run RPE (1–10)',1,10],
    workKm:['Marathon-pace work only (km)',0,42.195],workPace:['Work average (seconds/km)',120,1200],
    workPeakHR:['Work segment peak HR (bpm)',40,201],workHR:['Work average HR (bpm)',40,201],workRpe:['Work RPE (1–10)',1,10],
    carbs:['Long-run carbohydrate (g/hour)',0,150]
  };
  const reviewChoices={cp5:['CP5 · official 6:20 then 5:58/km','both splits met','adjusted or shortened'],cp1:['CP1 · all reps and final five minutes HR ≤180','passed','missed'],m3Finish:['7 km finish after 19 km easy','completed continuously','shortened or interrupted'],recovery:['Long run next-day recovery','normal','lingering fatigue','pain'],fuel:['Long-run fueling and fluids','both tolerated','GI upset','fluids untested']};
  function validWeekReview(row,asOf=chicagoDate()){
    const w=plan[row?.week-1];
    if((row?.cp5&&row.week!==30)||(row?.cp1&&row.week!==15))return false;
    if(!row||!w||!Number.isInteger(row.week)||row.week<5||w.to>asOf)return false;
    if(!Object.keys(row).some(k=>k!=='week'))return false;
    for(const [key,value] of Object.entries(row)){
      if(key==='week')continue;
      if(reviewChoices[key]?.slice(1).includes(value))continue;
      const spec=reviewFields[key];
      if(!spec||!Number.isFinite(value)||value<spec[1]||value>spec[2])return false;
    }
    return !(row.workHR>row.workPeakHR||row.longestKm>row.km||row.workKm>row.km||row.workKm>row.longestKm||row.longestKm===0&&row.longMinutes!=null);
  }
  function berlinCheckOutcome(checkpoint,row){
    if(checkpoint.id==='CP5'){
      if(row?.week!==30||!row.cp5||row.workPeakHR==null)return 'Insufficient Data · record official split execution and peak HR in W30.';
      return row.cp5==='both splits met'&&row.workPeakHR<=170?'On Track · splits and HR cap met.':'Needs Improvement · '+checkpoint.fallback;
    }
    if(!row||row.week!==checkpoint.week)return 'Insufficient Data · log this completed week to assess the checkpoint.';
    if(checkpoint.id==='M3'){
      if(row.recovery==='pain')return 'At Risk · '+checkpoint.fallback;
      const required=['longMinutes','longestKm','m3Finish','workKm','workPace','workPeakHR','workRpe','fuel','recovery'];
      if(required.some(k=>row[k]==null))return 'Insufficient Data · log the continuous finish, segment effort, fueling and Monday recovery.';
      const finish=workoutOn(checkpoint.date).v2Steps.at(-1);
      const met=row.longMinutes<=180&&row.longestKm>=26&&row.m3Finish==='completed continuously'&&row.workKm>=finish.km&&row.workPace>=finish.pace[0]&&row.workPace<=finish.pace[1]&&row.workPeakHR<=175&&row.workRpe<=5&&row.fuel==='both tolerated'&&row.recovery==='normal';
      return met?'On Track · reported rehearsal met the coaching criteria.':'Needs Improvement · '+checkpoint.fallback;
    }
    const quality=checkpoint.day===1;
    const required=quality?['workKm','workHR','workRpe','workPace']:['longestKm','longMinutes','longHR','longRpe','carbs','fuel','recovery'];
    if(required.some(k=>row[k]==null))return 'Insufficient Data · complete the measured fields for this workout.';
    if(!quality&&row.recovery==='pain')return 'At Risk · pause progression and review pain before the next long run.';
    const recipe=berlinQuality[row.week];
    const met=quality?row.workKm>=recipe[1]*recipe[2]&&row.workPace>=recipe[4][0]&&row.workPace<=recipe[4][1]&&row.workHR<coaching.lt2Range[0]&&row.workRpe<=5:
      row.longMinutes<=(plan[row.week-1].days[6].capMinutes||180)&&(row.longestKm>=plan[row.week-1].days[6].km||row.longMinutes===(plan[row.week-1].days[6].capMinutes||180))&&row.longHR<=coaching.lt1&&row.longRpe<=3&&row.carbs>=30&&row.fuel==='both tolerated'&&row.recovery==='normal';
    return met?'On Track · reported workout met the coaching criteria.':'Needs Improvement · '+checkpoint.fallback;
  }
  function raceSelection(events,date,selectedId){
    const ordered=[...events].sort((a,b)=>a.date.localeCompare(b.date));
    const next=ordered.find(r=>r.date>=date);
    const race=ordered.find(r=>r.id===selectedId)||next;
    const i=race?ordered.indexOf(race):ordered.length;
    return {race,next,previous:ordered[i-1],following:race?ordered[i+1]:null};
  }
  // For added events, hold the latest supported fitness milestone. Never infer
  // a percentage gain from elapsed weeks or turn a workout pace into a goal.
  function eventScenario(race,asOf,history,current){
    const marathon=race.km===races.berlin.km;
    const anchor=history.filter(r=>validResult(r)&&r.raceId!==race.id&&r.effort!=='controlled'&&
      r.date<=asOf&&r.date>=races.tuneup.date&&r.km>=5&&r.km<=races.primary.km)
      .sort((a,b)=>b.date.localeCompare(a.date))[0];
    const before=race.date<races.tuneup.date;
    const seconds=anchor?.seconds??checkpoints.find(c=>c.id==='CP4').rules.any[0].throughSeconds;
    const km=anchor?.km??races.tuneup.km;
    const build=marathon?plan.filter(w=>w.to<race.date).slice(-4):[];
    const weeklyKm=build.length===4?build.reduce((n,w)=>n+stats(w).allIn,0)/4:null;
    const equivalent=predict(seconds,km,race.km);
    const projected=marathon?marathonSeconds(seconds,km,weeklyKm):equivalent;
    // Hold shorter-distance fitness before CP4, independent of reported training volume.
    const value=before&&marathon?marathonSeconds(current?.seconds,current?.km,weeklyKm):
      before&&current?predict(current.seconds,current.km,race.km):before?null:projected;
    return {...projection(race,asOf<=race.date&&value?[value]:[]),adherencePct:100,
      basis:before?'Hold current fitness before CP4':anchor?'Verified result after CP4':'Hold CP4 equivalent fitness',
      anchorId:before?null:anchor?.id??null,weeklyKm,
      assumptions:'Race equivalent only. Follow the scheduled effort. No added gain beyond supported checkpoints.'};
  }
  function raceOutlook(race,{history=athlete.history,reviews=[],asOf=chicagoDate(),from='0001-01-01'}={}){
    const berlin=race.km===races.berlin.km;
    const campaign=race.id===races.primary.id||race.id===races.berlin.id;
    if(asOf>race.date)asOf=race.date;
    const finished=plan.filter(w=>w.to<=asOf&&w.from>=from);
    const last=finished.at(-1)?.week||0;
    const recent=[...trainingEvidence.weeks,...reviews.filter(r=>validWeekReview(r,asOf))]
      .filter(r=>r.km!=null&&r.week>last-4&&finished.some(w=>w.week===r.week));
    const weeklyKm=recent.length>=3?recent.reduce((n,r)=>n+r.km,0)/recent.length:null;
    const eligible=history.filter(r=>validResult(r)&&r.raceId!==race.id&&r.effort!=='controlled'&&r.date>=from&&r.date<=asOf&&r.date<=race.date&&
      (Date.parse(asOf)-Date.parse(r.date))/DAY<=180&&r.km>=5&&(!campaign&&!berlin||r.km<race.km))
      .sort((a,b)=>campaign||berlin?b.km-a.km||b.date.localeCompare(a.date):
        Math.abs(Math.log(a.km/race.km))-Math.abs(Math.log(b.km/race.km))||b.date.localeCompare(a.date));
    // Use the longest recent distance and show the spread across other race inputs.
    const evidence=eligible.filter((r,i)=>eligible.findIndex(t=>Math.abs(t.km-r.km)<.001)===i);
    const baseKm=weeklyKm??(evidence.length&&from<=trainingEvidence.reportedOn&&asOf>=trainingEvidence.reportedOn?coaching.reportedBaseKm:null);
    const current=evidence.map(r=>berlin?marathonSeconds(r.seconds,r.km,baseKm):predict(r.seconds,r.km,race.km)).filter(Number.isFinite);
    return {raceId:race.id,asOf,goalSeconds:race.cutoffSeconds??null,goalPace:race.cutoffSeconds?race.cutoffSeconds/race.km:null,
      bufferSeconds:race.bufferSeconds??null,bufferPace:race.bufferSeconds?race.bufferSeconds/race.km:null,
      model:berlin?'Vickers–Vertosick Model 1':campaign?'Riegel · longest eligible race':'Riegel · nearest distance',exponent,
      ...projection(race,current),weeklyKm:baseKm,
      mileageBasis:weeklyKm!=null?'Reported recent weeks':baseKm!=null?'Reported base reference':'Insufficient mileage',
      evidenceIds:evidence.map(r=>r.id),referenceId:evidence[0]?.id??null,
      scenario:campaign?trainingScenario(race,asOf,evidence):eventScenario(race,asOf,history.filter(r=>r.date>=from),evidence[0])};
  }
  function projection(race,estimates){
    const seconds=estimates.length?Math.round(estimates[0]):null;
    const bounds=seconds?[Math.min(...estimates),Math.max(...estimates)]:null;
    return {seconds,paceSecondsPerKm:seconds?seconds/race.km:null,gapSeconds:seconds==null||!race.cutoffSeconds?null:seconds-race.cutoffSeconds,
      paceRange:bounds?.map(t=>t/race.km)??null,finishRange:bounds?.map(Math.round)??null};
  }
  // A conditional performance test, not a reward for logged kilometres.
  // No completion marks, training logs, goal times or buffers enter the estimate.
  function buildVolume(first,last){
    const build=plan.slice(first-1,last);
    const weeklyKm=build.reduce((n,w)=>n+stats(w).allIn,0)/build.length;
    return {weeklyKm,build};
  }
  function trainingScenario(race,asOf,evidence){
    const berlin=race.id===races.berlin.id;
    const {weeklyKm,build}=berlin?berlinVolume:halfVolume;
    const cp4=checkpoints.find(c=>c.id==='CP4');
    const half=evidence.find(r=>r.raceId===races.primary.id);
    const shuffle=evidence.find(r=>r.raceId===cp4.raceId);
    const anchor=half||shuffle;
    const km=anchor?.km??races.tuneup.km;
    const time=anchor?.seconds??cp4.rules.any[0].throughSeconds;
    const basis=half?'Verified Chi Town':shuffle?'Verified all-out Shamrock':'Hypothetical CP4 race-equivalent';
    const halves=half?[time]:[exponent,1.06,1.08].map(k=>predict(time,km,races.primary.km,k));
    const sustained=berlin?sustainedVolume.weeklyKm:null;
    const estimates=berlin?halves.map(h=>marathonSeconds(h,races.primary.km,weeklyKm)):halves;
    const baseline=evidence[0];
    const baselineEquivalent=baseline?predict(baseline.seconds,baseline.km,races.primary.km):null;
    const required=t=>berlin?requiredHalf(t,weeklyKm):predict(t,race.km,races.tuneup.km);
    return {...projection(race,asOf<=race.date?estimates:[]),weeklyKm,fromWeek:build[0].week,toWeek:build.at(-1).week,
      sustainedWeeklyKm:sustained,sustainedSeconds:berlin&&asOf<=race.date?Math.round(marathonSeconds(halves[0],races.primary.km,sustained)):null,
      requiredAdaptationPct:baselineEquivalent&&asOf<=race.date?round(100*(1-halves[0]/baselineEquivalent)):null,
      fixedFitnessSeconds:baselineEquivalent&&asOf<=race.date?Math.round(berlin?marathonSeconds(baselineEquivalent,races.primary.km,weeklyKm):baselineEquivalent):null,
      adherencePct:100,basis,anchorKm:km,anchorSeconds:time,anchorId:anchor?.id??null,
      halfEquivalentSeconds:Math.round(halves[0]),requiredKm:berlin?races.primary.km:races.tuneup.km,
      requiredSeconds:Math.ceil(required(race.cutoffSeconds))-1,bufferEquivalentSeconds:Math.floor(required(race.bufferSeconds)),
      assumptions:berlin?'CP5 and M1–M4 successful; hold half fitness, use planned mileage as a proxy for typical volume. No extra fitness bonus.':'CP1–3 successful; CP4 represents equivalent race fitness, not a conversion from RPE.',
      sensitivity:half?'Uses the verified half directly.': 'Riegel k 1.06–1.08 on the 8K conversion only. Not a confidence interval.'};
  }
  const halfVolume=buildVolume(16,19),berlinVolume=buildVolume(40,43),sustainedVolume=buildVolume(36,44);
  const api={paceAdjustment,berlinCheckOutcome,raceOutlook,validWeekReview,reviewFields,reviewChoices,berlinChecks,priorPaceReferences,campaignRace,formatPace,formatPaceRange,resultPace,checkpointRecommendation,checkpointResult,planReview,coaching,checkpoints,hmSplits,hmStrategy,progressiveFrom,v2Effective,progressiveTargets,strengthFor,weightedHalfMarathon,marathonSeconds,trainingEvidence,paceReferences,revision,targetsForDate,paceScenario,targetFor,sessionSegments,raceSelection,categories,workoutKinds,categoryDays,validMonth,shiftMonth,monthGrid,zoneEffortGuides,workoutOn,parseDuration,validDate,validRace,validResult,personalBest,performance,countdown,workoutLabels,raceCalendar,athlete,races,sources,phases,targets,plan,strength,zones,stats,sessionStats,dateAt,chicagoDate,currentWeek,predict,round};
  root.APEX=api;
  if(typeof module!=='undefined') module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
