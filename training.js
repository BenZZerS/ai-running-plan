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
    primary: { id: 'north-shore', campaign:'Half marathon', role: 'primary', name: 'North Shore Classic', discipline: 'Half marathon', date: '2027-06-06', km: 21.0975, cutoffSeconds: 7200, bufferSeconds:7075, allInKm:22.2975, targetPace: [334, 337], url: 'https://northshoreclassic.com/half-marathon/' },
    berlin: { id:'berlin', role:'primary', campaign:'Marathon', name:'GENERALI BERLIN-MARATHON', discipline:'Marathon', date:'2027-09-26', km:42.195, cutoffSeconds:16200, targetPace:[382,383], url:'https://www.generali-berlin-marathon.com/en/preparation/faq' },
    tuneup: { id: 'shamrock', role: 'secondary', pace: [325,325], cutoffSeconds:2600, allInKm:13, name: 'Shamrock Shuffle', discipline: '8K tune-up', date: '2027-03-21', km: 8, url: 'https://www.shamrockshuffle.com/event-info/participant-information/event-faqs/' },
    cinco: { id: 'cinco', role: 'secondary', name: 'Cinco de Miler', discipline: '5 mile tune-up', date: '2027-05-08', km: 8.04672, pace: [322,326], cutoffSeconds:2550, controlledSeconds:[2595,2625], allInKm:13.04672, url: 'https://cincodemiler.com/race-details/' }
  };
  const raceCalendar=Object.values(races);
  const campaignRace=(date=chicagoDate())=>date<=races.primary.date?races.primary:races.berlin;
  const sources = [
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
    { id: 'endurance', name: 'Develop endurance', short: 'Endurance', from: 9, to: 16, note: 'Introduce controlled work in short blocks. Keep the long run easy and protect recovery weeks.' },
    { id: 'tuneup', name: 'Sharpen & assess', short: '8K preparation', from: 17, to: 21, note: 'Build after travel, then ease into the 8K and recover. Use the result alongside long-run tolerance.' },
    { id: 'specific', name: 'Make it race specific', short: 'HM specific', from: 22, to: 28, note: 'Conditional goal-pace practice, fueling rehearsal, and easy long runs up to 18.5 km. Repeat a week if recovery slips.' },
    { id: 'taper', name: 'Freshen up & race', short: 'Taper', from: 29, to: 31, note: 'A lighter third week leads into two clear taper weeks. Keep brief pace reminders and arrive rested.' },
    {id:'rebuild', name:'Recover and rebuild',short:'Post-HM recovery',from:32,to:35,note:'Resume easy running as everyday energy and comfort return.'},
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
  const formatPaceRange=range=>range.map(value=>formatPace(value)).join('–');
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
  const planReview={date:'2026-12-12',travelWeeks:[12,13],returnWeek:14,checkpointWeek:15};
  const v2Effective='2026-12-07', progressiveFrom='2026-12-14';
  const coaching={lt1:156,lt2:181,lt2Range:[177,182],reportedBaseKm:28,hmReferenceSeconds:7620,weeklyTolerancePct:5,
    operationalZones:{1:{belowBpm:146},2:{targetBpm:[144,156]},4:{sustainedBpm:[180,183]}},
    carbLoad:'Final 36–48 hours: 395–450 g carbohydrate/day (about 7–8 g/kg), using familiar low-fiber foods.'};
  // Column order: recovery, easy, steady, tempo, goal HM, intervals, strides.
  const phasePaces=[
    [[435,480],[400,450],[372,393],[351,366],[355,364],[335,350],[295,305]],
    [[435,480],[400,445],[365,380],[333,347],[338,342],[322,335],[290,305]],
    [[430,475],[400,440],[358,372],[332,348],[338,342],[322,335],[285,300]],
    [[430,470],[400,435],[350,367],[330,342],[334,338],[318,332],[285,300]]
  ];
  const phaseIndex=w=>w<=9?0:w<=16?1:w<=21?2:3;
  function progressiveTargets(w){
    const [recovery,easy,steady,tempo,goal,interval,stride]=phasePaces[phaseIndex(w)];
    if(w>=32)return {...progressiveTargets(7),
      longRun:{...revisedTargets.longRun,pace:[400,450],cue:'Keep conversation easy. Cap longer outings near three hours and shorten in heat.'},
      goal:{name:'Marathon pace practice',pace:[382,390],zone:null,rpe:'4–5 / 10',cue:'Run evenly at controlled effort. Slow down if breathing or fueling becomes difficult.'}
    };
    return {
      recovery:{...revisedTargets.recovery,pace:recovery},easy:{...revisedTargets.easy,pace:easy},longRun:{...revisedTargets.longRun,pace:easy},
      steady:{...revisedTargets.steady,pace:steady},tempo:{...revisedTargets.tempo,pace:tempo,rpe:'6–7 / 10',cue:workoutCue('tempo',tempo)},
      goal:{...revisedTargets.goal,pace:goal,...(w<=9?{name:'Goal preparation',cue:'Use controlled aerobic work to prepare for later goal-pace sessions.'}:{})},interval:{...revisedTargets.interval,pace:interval,rpe:'7–8 / 10'},
      aerobicInterval:{...revisedTargets.aerobicInterval,pace:interval,rpe:'7–8 / 10',cue:workoutCue('aerobicInterval',interval)},
      stride:{name:'Relaxed stride',pace:stride,zone:null,rpe:'6–7 / 10',cue:'Smooth and relaxed. Take full easy recovery.'}
    };
  }
  const dressRehearsalPace=[336,340];
  const week26Fallback={
    km:8.5,recipe:['goal',2,3,'km',[338,341],2.5],
    condition:'Fallback if CP2 was >44:00 or CP3 was missed'
  };
  const bufferPlan='Retain the 1:57:55 buffer plan.';
  const cp4Moderate='Target 1:58:45–1:59:30. Run the first 10 km at 5:38–5:40/km.';
  const cp4Drop='Drop the buffer. Hold 5:40/km through km 15, targeting 1:59:45.';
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
  const cp2Rules={any:[
    {throughSeconds:2600,recommendation:'On track for the 1:57:55 buffer plan.'},
    {throughSeconds:2640,recommendation:'Acceptable. '+bufferPlan},
    {throughSeconds:2730,recommendation:'Target 1:59:30 (about 5:40/km). Use the Week 26 fallback.',useWeek26Fallback:true},
    {throughSeconds:null,recommendation:'Recalibrate the HM goal to 2:02–2:04. Use the Week 26 fallback.',useWeek26Fallback:true}
  ]};
  const cp4Rules=Object.fromEntries([['all-out',2550,2655],['controlled',2625,2670]].map(([effort,green,moderate])=>[effort,[
    {throughSeconds:green,recommendation:'Full green light for the 1:57:55 split plan.'},
    {throughSeconds:moderate,recommendation:cp4Moderate},
    {throughSeconds:null,recommendation:cp4Drop}
  ]]));
  const checkpoints=[
    {id:'CP1',week:15,date:'2027-02-09',name:'Return-to-training threshold check',success:'After a comfortable easy return week, run 3 × 8 min at 5:42–5:48/km. Look for even reps, average work HR ≤180 bpm and RPE ≤6.5.',fallback:'If the return week was disrupted or fatigue persists, run easy and skip the test. If the effort is too high, keep the next threshold work near 5:50–5:55/km or easier. Do not make up the test in Week 16.'},
    {id:'CP2',week:20,date:races.tuneup.date,raceId:races.tuneup.id,name:'Shamrock Shuffle 8K',rules:cp2Rules,...checkpointRuleCopy(cp2Rules)},
    {id:'CP3',week:25,date:'2027-04-25',name:'17 km dress rehearsal',success:'12 km easy, then up to 5 km at '+formatPaceRange(dressRehearsalPace)+'/km if recent training supports it. Look for HR ≤182 bpm, even effort and two gels tolerated.',fallback:'If pace is slower than 5:41/km or HR > 185 bpm, cap W26 long run at 18 km and open the HM at 5:40/km. Review other missed criteria manually.'},
    {id:'CP4',week:27,date:races.cinco.date,raceId:races.cinco.id,name:'Cinco de Miler 5M',rules:cp4Rules,...checkpointRuleCopy(cp4Rules),preferred:'Preferred controlled effort: 43:15–43:45.'}

  ];
  const berlinChecks=[
    {id:'M1',week:37,day:1,name:'Marathon effort calibration',success:'Complete 2 × 2 km at 6:22–6:30/km with controlled breathing, RPE 4–5 and work HR below 177 bpm.',fallback:'Slow the next pace session or replace it with easy running if effort approaches threshold.'},
    {id:'M2',week:41,day:6,name:'Endurance and fueling',success:'Run up to 24.5 km conversationally, routine HR near or below 156 bpm, RPE 2–3. Rehearse 30–60 g carbohydrate/hour and familiar fluids. Review next-day fatigue.',fallback:'Shorten near three hours or earlier when effort rises. Repeat a tolerated duration and adjust the fueling routine.'},
    {id:'M3',week:43,day:1,name:'Sustained marathon effort',success:'Complete 3 × 2 km at 6:22–6:30/km with 2 min easy between. Look for RPE ≤5 and work HR below 177 bpm.',fallback:'Keep the taper easy if these blocks require threshold effort. Review the race target with the long-run evidence.'},
    {id:'M4',week:44,day:6,name:'Berlin dress rehearsal',success:'Use race kit, breakfast and fluids for up to 28 km or about three hours at easy effort, HR near or below 156 bpm and RPE 2–3. Repeat tolerated fueling and check next-day recovery.',fallback:'If recovery or fueling breaks down, shorten the run. Preserve the taper and choose an effort-led or run/walk race plan.'}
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
  const hmSplits=[
    {km:5,pace:340,watchPace:338,hr:[166,174]},{km:5,pace:335,watchPace:333,hr:[174,179],gel:'25–30 g with water at 6 km'},
    {km:5,pace:334,watchPace:332,hr:[178,182],gel:'25–30 g with water at 12 km'},
    {km:5,pace:334,watchPace:332,hr:[181,186],gel:'20–25 g with water at 16.5 km; optional 50 mg caffeine if practiced'},
    {km:1.0975,pace:328,watchPace:326,hr:null}
  ];
  const hmStrategy='Race morning: 85–110 g familiar low-fiber carbs and 400–500 mL fluid (300–500 mg sodium) 2.5–3 hours before. About 20 minutes before: roughly 8 minutes of very easy jogging (~7:00/km), dynamic leg swings and 3 × 15 s strides within the 1.2 km warm-up. About 10 minutes before: 15–20 g carbohydrate. For 16–21°C or humid conditions, allow 3–4 s/km more and pace by effort.';
  // Tue, Thu, Fri, Sat, Sun all-in km. Weekly totals are derived from segments.
  const v2Rows=[
    [5,4.5,0,4.5,8],[8,6,0,5.5,9.5],[8.5,6,0,6.5,10],[6,5,0,5,8.5],
    [9,7,0,6.5,11],[9.5,7.5,0,7,11.5],[7.5,7,0,0,11],[6,6,0,0,9],
    [7,6,0,5,10],[8.5,7,0,6,11.5],[7,6,0,5,11],
    [9.5,6,3.5,5.5,12.5],[10.5,7,3.5,6,13.5],[8.5,7,0,6.5,13],[5,5,0,4,13],
    [6,6,0,5,13],[10.5,6.5,3.5,4,14.5],[11,7,4,5.5,15.5],[7,7,0,6.5,13.5],
    [10.5,7.5,4,6,17],[11.5,7,4,5.5,18.5],[6.5,5.5,0,13.04672,6],
    [6,9.5,4,5.5,17.5],[8,6.5,0,5.5,14],[8.5,4.5,0,4.5,10],[5,4,0,2.5,22.2975]
  ];
  const v2PhaseNames=[
    'Cutback','Aerobic Base','Aerobic Base','Cutback','Endurance','Endurance','Travel','Travel','Easy Return','Threshold Check','Cutback',
    'Build / 8K','Build / 8K','8K Cutback','8K Race','Post-8K Bridge','HM Specific','HM Specific','Cutback',
    'HM Specific','Peak HM','5M Tune-Up','HM Specific','Transition','Taper 1','Race Week'
  ];
  const weekFocus={
    11:'Finish the pre-travel week at its normal load. Keep the intervals repeatable and leave the weekend aerobic.',
    12:'Travel priorities: one easy 8–11 km run, then one short easy run. Add the controlled session only if rested. After a poor night or flight, run easy or skip it.',
    13:'Travel priorities: a comfortable 7–9 km run and one short easy run. The third run is optional. Move runs to suit the trip and leave a day between them. No catch-up runs.',
    14:'Easy return. If travel mileage was at the low end or recovery is still off, skip the Saturday run (23 km for the week) and shorten Sunday if needed.',
    15:'Run CP1 only after a comfortable return week. Otherwise make Tuesday easy or rest. Keep Sunday conversational either way.',
    16:'Absorb the return and CP1. Four easy runs and light mobility. Skip any benchmark missed in Week 15.',
    17:'Resume harder work and Friday recovery only if the return block was comfortable. If it was not, keep four runs and repeat the last comfortable load.',
    21:'Recover from the 8K before building again. Shorten the long run if fatigue persists.',
    22:'Practice goal effort only if the spring race and recovery support it. Rehearse fueling on the easy long run.',
    25:'Keep Tuesday easy and save the week’s quality for the dress rehearsal. An easy long run is the alternative if training or conditions do not support goal pace.',
    26:'Repeatable HM blocks and an easy long run. Cap Sunday at 18 km after a missed CP3 or at the longest recently tolerated distance if returning from a setback.',
    27:'Treat Cinco as a controlled rehearsal unless you are well recovered and deliberately choose the all-out benchmark.',
    30:'Keep Tuesday as the only quality session. Run Sunday easy and protect the taper.'
  };
  // Kind, count, quantity (minutes or km), unit, pace range, jog minutes.
  const qualityV2={
    7:['steady',3,4,'min',[375,390],2],8:['interval',6,1,'min',null,0],
    10:['tempo',3,6,'min',[348,355],2],11:['interval',5,3,'min',[322,332],2],
    12:['steady',3,4,'min',[375,390],2],15:['tempo',3,8,'min',[342,348],2],
    17:['tempo',2,2,'km',[342,350],2],18:['tempo',2,10,'min',[337,345],2.5],19:['interval',4,1,'km',[328,335],2],
    22:['goal',2,2.5,'km',[339,343],2],23:['tempo',2,3,'km',[335,345],2.5],
    26:['goal',2,3.5,'km',[335,338],2.5],28:['goal',2,3,'km',[335,338],2],29:['goal',2,2,'km',[334,337],1.5]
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
    const light=lower||key!=='A';
    const exercises=session.exercises.map(([name,dose],i)=>{
      if(key==='A'&&i===0&&(splitSquatWeeks.has(w)||w>=34&&w%2===0))name='lunge progressions';
      if(key==='A'&&i<3){
        const sets=lower?'1–2':w<10||w>=34?'2':'2–3';
        const reps=i===2?'10–12':lower?'6':w>=17?'5–7':'6–8';
        dose=sets+' × '+reps+(name==='lunge progressions'?' / side':'');
      }else if(lower)dose=dose.replace(/^\d+(?:–\d+)? ×/,'1 ×');
      return [name,dose];
    });
    const focus=lower?'Reduce sets and use familiar light resistance. Skip if still sore.':key==='A'?'Keep 2–3 reps in reserve. After two comfortable sessions at the upper rep count, increase the weight by the smallest available step and restart at the lower count.':'Keep hip and trunk work comfortable. Use controlled range and stop before fatigue affects the next run.';
    return {...session,focus:focus+' Rest '+(light?'45–90 seconds':'2–3 minutes after loaded lifts and 45–90 seconds after core work')+' between sets.',exercises};
  }
  function block([kind,count,quantity,unit,pace,recovery]){
    const steps=[];
    for(let i=1;i<=count;i++){
      steps.push({kind,label:kind==='interval'?'Interval '+i+'/'+count:kind==='goal'?'HM buffer '+i+'/'+count:kind+' '+i+'/'+count,pace,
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
    const phase=phases.find(p=>week>=p.from&&week<=p.to),lower=[6,9,12,13,14,16,19,20,21,24,27,29,30,31].includes(week);
    const rest=day=>({day,type:'rest',title:'Rest & recharge',km:0,note:'Rest or comfortable mobility. No catch-up mileage.'});
    const strengthDay=(day,key)=>({day,type:'strength',title:strength[key].name,km:0,strength:key,note:'Keep technique controlled and leave repetitions in reserve.'});
    const easy=(day,km,kind='easy')=>km?running(day,km,kind,{note:kind==='recovery'?'Very easy. Keep HR below 146 bpm, RPE 1–2.':'Keep the easy portions conversational, with routine HR at or below 156 bpm.'}):rest(day);
    const days=[rest('Mon'),easy('Tue',tue,[21].includes(week)?'recovery':'easy'),rest('Wed'),easy('Thu',thu),rest('Fri'),easy('Sat',sat),easy('Sun',sun,'longRun')];
    if([6,9,12,13,14,16,19,24,28].includes(week))days[2]=strengthDay('Wed','reset');
    else if(![20,27,30,31].includes(week))days[2]=strengthDay('Wed','A');
    if(fri)days[4]={...easy('Fri',fri,'recovery'),pace:[430,470],strength:'B'};
    else if([7,8,10,11].includes(week))days[4]=strengthDay('Fri','B');
    if(week===28){days[1].strength='A';days[2]=rest('Wed');}
    if([7,8,10,11,17,18,19,22,23,28,29,30].includes(week))addStrides(days[5],week,4,[17,18,22,23].includes(week)?20:15);
    if([20,27,31].includes(week))addStrides(days[1],week,4,week===31?20:15);
    if([21,24,31].includes(week))addStrides(days[3],week,week===31?2:4);
    if(qualityV2[week]||week===30){
      const recipe=qualityV2[week]||['goal',2,2,'km',[335,338],2];
      const [kind,count,quantity,unit,pace]=recipe,idx=week===28?3:1;
      const warmupKm=week<=14?1:1.5,cooldownKm=week<=14?.5:1;
      const title=week===8?'6 × 60 s uphill':week===30?'2 × 2 km HM + 2 × 200 m':count+' × '+quantity+' '+unit+' · '+({steady:'Steady',tempo:'Threshold',interval:'Intervals',goal:'HM buffer'}[kind]);
      const v2Steps=block(recipe);
      if(week===30)v2Steps.push({kind:'jog',label:'Easy jog between blocks',minutes:3},...block(['interval',2,.2,'km',[310,310],1]));
      if(week===8)for(const step of v2Steps.filter(step=>step.kind==='interval')){
        step.label=step.label.replace('Interval','Uphill rep');
        step.rpe='7 / 10';
      }
      days[idx]=running(days[idx].day,days[idx].km-warmupKm-cooldownKm,kind,{title,warmupKm,cooldownKm,v2Steps,pace,
        note:week===8?'Run at 4–5% grade, RPE 7. Jog back downhill by effort within the easy remainder. Flat-equivalent pace is used only to estimate uphill distance.':'Keep work repeatable, with easy jogs between reps. Finish the remaining distance easy.'});
    }
    if(planReview.travelWeeks.includes(week))days[2].note='Optional bodyweight mobility. Take a full rest day if travel or sleep leaves you tired.';
    if(week===12)days[1].note='Optional if rested. Run 3 × 4 min at RPE 4–5 with 2 min easy jogs. After a long flight, poor sleep or heat, keep the whole session easy or skip it. A 7.5 km session is about 52 minutes.';
    if(week===13)days[3].note='Optional third run. Keep it easy or skip it if time, sleep or recovery are limited.';
    if([12,13].includes(week))days[6].note=week===12?'Priority aerobic run. Choose 8–11 km at conversational effort and shorten for heat or fatigue.':'Priority aerobic run. Choose 7–9 km at conversational effort and shorten for heat or fatigue.';
    if(week===14)days[5].note='Optional easy run. Skip if travel running was limited or recovery remains poor.';
    if(week===15)days[1].note='CP1 is optional after a well-tolerated return week. If sleep, energy or easy-run effort are still off, use the distance for an easy run or rest.';
    if(week===25){
      const [easyKm,workKm]=[12,5];
      Object.assign(days[6],{
        progressive:true,title:'HM dress rehearsal long run',
        v2Steps:[{kind:'easy',label:'Easy aerobic',km:easyKm},{kind:'goal',label:'Conditional HM finish',km:workKm,pace:dressRehearsalPace,purposeful:true}],
        note:'Run 12 km easy, then up to 5 km at '+formatPaceRange(dressRehearsalPace)+'/km if recovered and supported by prior training. Rehearse two gels. Otherwise finish easy.'
      });
    }
    if(week===22)days[6].note+=' Rehearse two gels.';
    if(week===17)days[6].note+=' Use rolling terrain and hold effort uphill.';
    if(week===26){
      days[1].alternative=week26Fallback;
      days[1].note+=' '+alternativeNote(days[1]);
      days[6].note+=' Rehearse race fueling. Shorten to at most 18 km if CP3 was missed.';
    }
    if(week===20||week===27||week===31){
      const race=week===20?races.tuneup:week===27?races.cinco:races.primary,idx=week===27?5:6;
      days[idx]=running(days[idx].day,race.km,'goal',{type:'race',title:race.name+(week===31?' Half Marathon':''),raceId:race.id,
        warmupKm:week===31?1.2:2.5,cooldownKm:week===31?0:2.5,pace:race.pace||race.targetPace,
        note:week===31?hmStrategy:week===20?'Use CP2 criteria to review your HM target.':'Use CP4 criteria for the effort you actually ran. '+checkpoints.find(c=>c.id==='CP4').preferred});
      if(week===31){
        days[idx].warmupStrides={count:3,seconds:15};
        days[idx].v2Steps=hmSplits.map((split,i)=>({kind:'race',label:'Race split '+(i+1)+(split.gel?' · '+split.gel:''),km:split.km,pace:[split.pace,split.pace],hr:split.hr,purposeful:true}));
        days[4].note=coaching.carbLoad;days[5].note+=' '+coaching.carbLoad;
      }
      if(week===27)days[6]=easy('Sun',sun,'recovery');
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
    const lightWeek=r[5]||week<=2||week===28;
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
  // Tuesday, Thursday, Saturday and Sunday all-in distances. Zero is a full rest day.
  const berlinRows=[
    [0,3,3,6],[5,5,4,10],[6,6,5,14],[7,7,5,16],
    [8,8,6,17.5],[9,8,6,19],[7,7,5,15],[9,9,6,20.5],
    [9,10,6,22.5],[10,10,6,24.5],[8,8,5,19],[10,11,6,26.5],
    [10,11,7,28],[9,9,6,22],[7,7,5,14],[5,4,2,races.berlin.km]
  ];
  const berlinQuality={
    36:['tempo',3,4,'min',[351,366],2],37:['goal',2,2,'km',[382,390],2],
    39:['goal',3,1.5,'km',[382,390],2],40:['tempo',3,5,'min',[351,366],2],
    41:['goal',2,3,'km',[382,390],3],43:['goal',3,2,'km',[382,390],2],
    45:['goal',2,2,'km',[382,390],2],46:['goal',2,1,'km',[382,390],2]
  };
  function berlinWeek(row,i){
    const week=32+i, phase=phases.find(p=>week>=p.from&&week<=p.to);
    const focus=({
      32:'Review the actual half-marathon result and how you recover. All three jogs are optional. Walk or rest until stairs and easy movement feel comfortable.',
      35:'Advance if the easy long run is conversational and next-day recovery is normal. Otherwise repeat the last comfortable week.',
      41:'Check marathon effort, fueling tolerance and recovery after the long run. If effort drifts or fatigue persists, shorten the next build and use an effort-led race goal.',
      44:'Final endurance rehearsal. Review the last month of actual running, fueling and next-day recovery before confirming the Berlin time goal. If preparation was interrupted, use a finish or run/walk goal.'
    })[week]||phase.note;
    const rest=day=>({day,type:'rest',title:'Full rest',km:0,note:'Rest or walk comfortably. Skip missed mileage.'});
    const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(rest);
    for(const [j,index] of [1,3,5,6].entries()){
      if(!row[j])continue;
      const kind=index===6?'longRun':week===32?'recovery':'easy';
      days[index]=running(days[index].day,row[j],kind,{note:index===6?'Conversational effort. For long outings practice 30–60 g carbohydrate/hour and drink to thirst using familiar fluids. Shorten near three hours or earlier if recovery suffers.':focus});
    }
    if(week>=34&&week<=45)days[2]={day:'Wed',type:'strength',title:strength.A.name,strength:'A',km:0,note:'Familiar technique. Reduce sets or skip if sore.'};
    const recipe=berlinQuality[week];
    if(recipe){
      const [kind,count,quantity,unit,pace]=recipe;
      const steps=block(recipe);
      if(kind==='goal')for(const step of steps.filter(s=>s.kind==='goal'))step.label='Marathon pace';
      days[1]=running('Tue',row[0]-2,kind,{title:count+' × '+quantity+' '+unit+' · '+(kind==='goal'?'Marathon pace':'Controlled threshold'),pace,warmupKm:1.5,cooldownKm:.5,v2Steps:steps,note:'Start at the slower end. Jog between repetitions and finish the remaining distance easy. Substitute easy running if recovery is incomplete.'});
    }
    if(week===47)days[6]=running('Sun',races.berlin.km,'goal',{type:'race',title:races.berlin.name,raceId:races.berlin.id,pace:races.berlin.targetPace,note:'Sub-4:30 needs slightly faster than 6:24/km. Start controlled, use rehearsed fueling and hydration, and reassess effort after 30 km. Switch to run/walk if needed.'});
    days.forEach((d,j)=>{d.id=d.date=dateAt((week-1)*7+j);const cp=berlinChecks.find(c=>c.date===d.date);if(cp)d.checkpoint=cp.id;});
    return {week,phase:phase.id,phaseName:phase.short,from:days[0].date,to:days[6].date,recovery:[32,33,38,42,45,46,47].includes(week),qualityReason:focus,focus,days};
  }
  const plan=[...historicalPlan,...v2Rows.map((row,i)=>revisedWeek(row,i+6)),...berlinRows.map(berlinWeek)];
  function paceScenario(weekNumber){
    const progressive=weekNumber>=7;
    return {week:weekNumber,mode:progressive?'progressive':'historical',label:'Phase-calibrated training targets',targets:progressive?progressiveTargets(weekNumber):targetsForDate(plan[weekNumber-1]?.to)};
  }
  function targetFor(d,options={}){
    const key=d.target||'easy',week=currentWeek(d.date);
    const progressive=d.date>=progressiveFrom;
    const bank=progressive?progressiveTargets(week):targetsForDate(d.date);
    const base=bank[key]||bank.easy;
    const pace=[...(d.pace||base.pace)];
    const cue=d.date>=progressiveFrom?workoutCue(key,pace):null;
    return {...base,pace,cue:cue||base.cue,projected:progressive&&!d.pace&&d.type!=='race'};
  }
  function alternativeNote(d){
    const {km,recipe,condition}=d.alternative;
    const [,count,workKm,,pace]=recipe;
    return condition+': run '+count+' × '+workKm+' km @ '+formatPaceRange(pace)+'/km ('+(km+d.warmupKm+d.cooldownKm).toFixed(1)+' km all-in).';
  }
  function alternativeWorkout(d){
    if(!d.alternative)return null;
    const {alternative,...day}=d;
    return {...day,km:alternative.km,pace:alternative.recipe[4],v2Steps:block(alternative.recipe)};
  }
  function sessionSegments(d,options={}){
    if(!(d.km>0))return [];
    const segments=[],primary=targetFor(d,options),easy=targetFor({...d,type:'easy',target:'easy',pace:undefined},options);
    const preparationBase=d.date>=v2Effective?easy:targetsForDate(d.date).easy;
    const preparation={...preparationBase,pace:[...preparationBase.pace],projected:false};
    const add=(kind,label,{km,minutes,target=easy,extra=false,purposeful=false,estimatedPrescription=false}={})=>{
      const timed=minutes!=null,seconds=timed?minutes*60:km*avg(target.pace);
      const distance=timed?seconds/avg(target.pace):km;
      if(!Number.isFinite(distance)||distance<0)throw Error('Invalid segment: '+d.id+' '+label);
      const segment={kind,label,basis:timed?'time':'distance',km:distance,seconds,pace:[...target.pace],zone:target.zone,rpe:target.rpe,extra,purposeful,projected:target.projected===true,estimatedPrescription,
        distanceRange:timed?[seconds/target.pace[1],seconds/target.pace[0]]:[distance,distance]};
      segments.push(segment);return segment;
    };
    const nonRunning=(kind,label)=>segments.push({kind,label,basis:'non-running',km:0,seconds:0,pace:null,zone:null,rpe:'1–2 / 10',extra:true,purposeful:false,projected:false,distanceRange:[0,0]});
    if(d.warmupStrides){
      const {count,seconds}=d.warmupStrides, target=progressiveTargets(31).stride;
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
        const segment=add(step.kind,step.label,{...step,target,estimatedPrescription:d.date==='2026-12-22'&&step.kind==='interval'});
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
      if(segment.zone===2)segment.hr=coaching.operationalZones[2].targetBpm;
      if(segment.zone===1)segment.hrBelow=coaching.operationalZones[1].belowBpm;
    }
    return segments;
  }
  function sessionStats(d,options={}){
    if(!d.km)return {mainMinutes:0,allInMinutes:0,seconds:0,extraSeconds:0,mainKm:0,extraKm:0,allInKm:0,qualityKm:0,segments:[]};
    const segments=sessionSegments(d,options),main=segments.filter(s=>!s.extra),extra=segments.filter(s=>s.extra);
    const sum=(items,key)=>items.reduce((n,s)=>n+s[key],0);
    const seconds=sum(main,'seconds'),extraSeconds=sum(extra,'seconds');
    return {mainMinutes:Math.round(seconds/60),allInMinutes:Math.round((seconds+extraSeconds)/60),seconds,extraSeconds,mainKm:sum(main,'km'),extraKm:sum(extra,'km'),allInKm:sum(segments,'km'),qualityKm:sum(main.filter(s=>s.purposeful),'km'),segments};
  }
  function stats(w,options={}){
    const runningDays=w.days.filter(d=>d.km>0),sessions=runningDays.map(d=>sessionStats(d,options));
    const sum=key=>sessions.reduce((n,s)=>n+s[key],0);
    const scheduled=round(sum('mainKm')),extra=round(sum('extraKm')),faster=round(sum('qualityKm'));
    const racing=sessions.filter((session,i)=>runningDays[i].type==='race');
    const raceKm=round(racing.reduce((n,session)=>n+session.mainKm,0));
    const result={scheduled,extra,allIn:round(sum('allInKm')),faster,raceKm,trainingOnly:round(scheduled-raceKm),runs:runningDays.length,strength:w.days.filter(d=>d.strength).length,longest:Math.max(0,...runningDays.map(d=>d.km)),minutes:Math.round(sessions.reduce((n,s)=>n+s.seconds+s.extraSeconds,0)/60),easyPct:scheduled?Math.round((scheduled-faster)/scheduled*100):0};
    if(w.week>=6){
      const segments=sessions.flatMap(session=>session.segments);
      const easy=segments.filter(segment=>!segment.purposeful);
      const totalSeconds=segments.reduce((n,segment)=>n+segment.seconds,0);
      const easySeconds=easy.reduce((n,segment)=>n+segment.seconds,0);
      const easyKm=easy.reduce((n,segment)=>n+segment.km,0);
      result.trainingAllIn=round(sum('allInKm')-racing.reduce((n,session)=>n+session.allInKm,0));
      result.easyPct=result.allIn?Math.round(100*easyKm/sum('allInKm')):0;
      result.easyMinutes=round(easySeconds/60);
      result.easyTimePct=totalSeconds?Math.round(100*easySeconds/totalSeconds):0;
    }
    return result;
  }
  function weekProgress(date=chicagoDate(),marks={},options={}){
    const number=validDate(date)?currentWeek(date):null;if(!number)return null;
    const w=plan[number-1],total=stats(w,options);
    // A done mark is not measured mileage or proof that optional preparation was performed.
    const marked=w.days.filter(d=>d.km>0&&marks[d.id]===true&&d.date<=date);
    const markedMain=round(marked.reduce((n,d)=>n+d.km,0));
    return {week:number,from:w.from,to:w.to,plannedMain:total.scheduled,plannedAllIn:total.allIn,extra:total.extra,markedMain,markedRuns:marked.length,runs:total.runs,percent:total.scheduled?Math.min(100,Math.round(100*markedMain/total.scheduled)):0};
  }
  const chicagoFormatter=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'});
  function chicagoDate(now=new Date()) {
    const p=Object.fromEntries(chicagoFormatter.formatToParts(now).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
    return `${p.year}-${p.month}-${p.day}`;
  }
  function currentWeek(date=chicagoDate()){
    if(date<plan[0].from||date>plan.at(-1).to)return null;
    return Math.floor((Date.parse(date+'T00:00:00Z')-START)/DAY/7)+1;
  }
  function workoutOn(date=chicagoDate()){const number=validDate(date)?currentWeek(date):null;return number?plan[number-1].days.find(d=>d.date===date)||null:null;}
  const predict=(seconds,fromKm,toKm=races.primary.km)=>seconds*Math.pow(toKm/fromKm,1.06);
  function parseDuration(text){if(typeof text!=='string'||!/^([0-9]{1,3}:)?[0-9]{1,2}:[0-5][0-9](?:\.\d{1,3})?$/.test(text))return null;const parts=text.split(':').map(Number);if(parts.length===3&&parts[1]>=60)return null;return parts.length===3?parts[0]*3600+parts[1]*60+parts[2]:parts[0]*60+parts[1];}
  function validDate(value){return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value+'T00:00Z'))&&new Date(value+'T00:00Z').toISOString().slice(0,10)===value;}
  function validResult(r){
    if(!r||typeof r!=='object'||typeof r.id!=='string'||!/^[a-zA-Z0-9-]{1,60}$/.test(r.id)||typeof r.name!=='string'||!r.name.trim()||r.name.length>100||!validDate(r.date)||!Number.isFinite(r.km)||r.km<1||r.km>100||!Number.isFinite(r.seconds)||r.seconds/r.km<120||r.seconds/r.km>1200||r.verified!==true||!['nominal','measured'].includes(r.distanceBasis))return false;
    if(r.effort!=null&&!['all-out','controlled'].includes(r.effort))return false;
    if(r.raceId!=null){
      const race=raceCalendar.find(event=>event.id===r.raceId);
      if(!race||r.date!==race.date||Math.abs(r.km-race.km)>.05||(race===races.cinco&&!r.effort))return false;
    }
    if(r.pace!=null&&r.pace!==''&&!/^\d{1,2}:[0-5]\d$/.test(r.pace))return false;
    if(r.bestPace!=null&&r.bestPace!==''&&!/^\d{1,2}:[0-5]\d$/.test(r.bestPace))return false;
    for(const [key,min,max]of [['avgHR',30,240],['maxHR',30,240],['cadence',60,260],['power',1,1000],['contact',100,600]])if(r[key]!=null&&(!Number.isFinite(r[key])||r[key]<min||r[key]>max))return false;
    return !(r.avgHR&&r.maxHR&&r.avgHR>r.maxHR);
  }
  function validRace(r){return !!(r&&typeof r.id==='string'&&/^[a-zA-Z0-9-]{1,60}$/.test(r.id)&&typeof r.name==='string'&&r.name.trim()&&r.name.length<=100&&validDate(r.date)&&Number.isFinite(r.km)&&r.km>=1&&r.km<=100&&['primary','secondary'].includes(r.role)&&(r.cutoffSeconds==null||(Number.isFinite(r.cutoffSeconds)&&r.cutoffSeconds>=r.km*120&&r.cutoffSeconds<=r.km*1200)));}
  const personalBest=(history,km)=>history.filter(r=>validResult(r)&&Math.abs(r.km-km)<.00001).reduce((best,r)=>!best||r.seconds<best.seconds?r:best,null);
  const bestsWithinScope=history=>[5,10,15.1].map(km=>personalBest(history,km)).filter(Boolean);
  const enduranceExponent=weeklyKm=>1.09-.03*Math.max(0,Math.min(1,(weeklyKm-30)/15));
  function weightedHalfMarathon(history=athlete.history,weeklyKm=coaching.reportedBaseKm){
    const b=enduranceExponent(weeklyKm);
    const evidence=bestsWithinScope(history);
    const totalWeight=evidence.reduce((n,r)=>n+r.km,0);
    const components=evidence.map(r=>({id:r.id,km:r.km,weight:r.km/totalWeight,seconds:r.seconds*(races.primary.km/r.km)**b}));
    return {seconds:totalWeight?components.reduce((n,r)=>n+r.weight*r.seconds,0):null,b,weeklyKm,components,coachingReferenceSeconds:coaching.hmReferenceSeconds};
  }
  function performance(history=athlete.history){
    const pbs=bestsWithinScope(history);
    const estimates=pbs.map(r=>({race:r,seconds:predict(r.seconds,r.km),pace:predict(r.seconds,r.km)/races.primary.km,gap:predict(r.seconds,r.km)-7200,paceGap:(predict(r.seconds,r.km)-7200)/races.primary.km}));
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
    {id:'race',name:'Race',icon:'flag',subtypes:['Marathon','Half marathon','8K tune-up','5 mile tune-up','Race']}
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
    workHR:['Work average HR (bpm)',40,201],workRpe:['Work RPE (1–10)',1,10],
    carbs:['Long-run carbohydrate (g/hour)',0,150]
  };
  const reviewChoices={recovery:['Long run next-day recovery','normal','lingering fatigue','pain'],fuel:['Long-run fueling and fluids','both tolerated','GI upset','fluids untested']};
  function validWeekReview(row,asOf=chicagoDate()){
    const w=plan[row?.week-1];
    if(!row||!w||!Number.isInteger(row.week)||row.week<5||w.to>asOf)return false;
    if(!Object.keys(row).some(k=>k!=='week'))return false;
    for(const [key,value] of Object.entries(row)){
      if(key==='week')continue;
      if(reviewChoices[key]?.slice(1).includes(value))continue;
      const spec=reviewFields[key];
      if(!spec||!Number.isFinite(value)||value<spec[1]||value>spec[2])return false;
    }
    return !(row.longestKm>row.km||row.workKm>row.km||row.workKm>row.longestKm||row.longestKm===0&&row.longMinutes!=null);
  }
  function berlinCheckOutcome(checkpoint,row){
    if(!row||row.week!==checkpoint.week)return 'Insufficient Data · log this completed week to assess the checkpoint.';
    const quality=checkpoint.day===1;
    const required=quality?['workKm','workHR','workRpe','workPace']:['longestKm','longMinutes','longHR','longRpe','carbs','fuel','recovery'];
    if(required.some(k=>row[k]==null))return 'Insufficient Data · complete the measured fields for this workout.';
    if(!quality&&row.recovery==='pain')return 'At Risk · pause progression and review pain before the next long run.';
    const recipe=berlinQuality[row.week];
    const met=quality?row.workKm>=recipe[1]*recipe[2]&&row.workPace>=recipe[4][0]&&row.workPace<=recipe[4][1]&&row.workHR<coaching.lt2Range[0]&&row.workRpe<=5:
      (row.longestKm>=plan[row.week-1].days[6].km||row.longMinutes>=180)&&row.longHR<=coaching.lt1&&row.longRpe<=3&&row.carbs>=30&&row.fuel==='both tolerated'&&row.recovery==='normal';
    return met?'On Track · reported workout met the coaching criteria.':'Needs Improvement · '+checkpoint.fallback;
  }
  function raceOutlook(race,{history=athlete.history,reviews=[],asOf=chicagoDate(),from='0001-01-01'}={}){
    const berlin=race.id===races.berlin.id;
    if(asOf>race.date)asOf=race.date;
    const finished=plan.filter(w=>w.to<=asOf&&w.from>=from);
    const last=finished.at(-1)?.week||0;
    const recent=[...trainingEvidence.weeks,...reviews.filter(r=>validWeekReview(r,asOf))]
      .filter(r=>r.km!=null&&r.week>last-4&&finished.some(w=>w.week===r.week));
    const weeklyKm=recent.length>=3?recent.reduce((n,r)=>n+r.km,0)/recent.length:null;
    const eligible=history.filter(r=>validResult(r)&&r.date>=from&&r.date<=asOf&&r.date<=race.date&&
      (Date.parse(asOf)-Date.parse(r.date))/DAY<=180&&r.km>=5&&r.km<race.km)
      .sort((a,b)=>b.km-a.km||b.date.localeCompare(a.date));
    // One recent result per distance prevents frequently raced distances dominating the HM blend.
    const evidence=eligible.filter((r,i)=>eligible.findIndex(t=>Math.abs(t.km-r.km)<.001)===i);
    const totalKm=evidence.reduce((n,r)=>n+r.km,0);
    const baseKm=weeklyKm??(!berlin&&asOf>=trainingEvidence.reportedOn?coaching.reportedBaseKm:null);
    const build=plan.filter(w=>berlin?w.week>=41&&w.week<=44:w.week>=25&&w.week<=28);
    const scenarioKm=build.reduce((n,w)=>n+stats(w).allIn,0)/build.length;
    function equivalent(r,km){
      if(!berlin)return r.seconds*(race.km/r.km)**enduranceExponent(km);
      const metres=race.km*1000,riegel=r.seconds*(race.km/r.km)**1.07;
      return metres/(.16018617+.83076202*metres/riegel+.06423826*km/16.09344);
    }
    function estimate(km){
      if(!evidence.length||!(km>0))return null;
      return Math.round(berlin?equivalent(evidence[0],km):evidence.reduce((n,r)=>n+r.km/totalKm*equivalent(r,km),0));
    }
    const seconds=estimate(baseKm);
    const paces=seconds?evidence.map(r=>equivalent(r,baseKm)/race.km):[];
    return {raceId:race.id,asOf,goalSeconds:race.cutoffSeconds,goalPace:race.cutoffSeconds/race.km,
      model:berlin?'Vickers–Vertosick Model 1':'Distance-weighted HM equivalents',seconds,
      gapSeconds:seconds==null?null:seconds-race.cutoffSeconds,paceRange:paces.length?[Math.min(...paces),Math.max(...paces)]:null,
      weeklyKm:baseKm,mileageBasis:weeklyKm!=null?'Reported recent weeks':baseKm!=null?'Reported base reference':'Insufficient mileage',
      evidenceIds:evidence.map(r=>r.id),referenceId:evidence[0]?.id??null,
      scenario:{seconds:seconds&&asOf<race.date?estimate(scenarioKm):null,weeklyKm:scenarioKm,fromWeek:build[0].week,toWeek:build.at(-1).week}};
  }
  const api={berlinCheckOutcome,raceOutlook,validWeekReview,reviewFields,reviewChoices,berlinChecks,priorPaceReferences,campaignRace,formatPace,formatPaceRange,resultPace,checkpointRecommendation,checkpointResult,alternativeWorkout,planReview,coaching,checkpoints,hmSplits,hmStrategy,progressiveFrom,v2Effective,progressiveTargets,strengthFor,weightedHalfMarathon,enduranceExponent,trainingEvidence,paceReferences,revision,targetsForDate,paceScenario,targetFor,sessionSegments,weekProgress,categories,workoutKinds,categoryDays,validMonth,shiftMonth,monthGrid,zoneEffortGuides,workoutOn,parseDuration,validDate,validRace,validResult,personalBest,performance,countdown,workoutLabels,raceCalendar,athlete,races,sources,phases,targets,plan,strength,zones,stats,sessionStats,dateAt,chicagoDate,currentWeek,predict,round};
  root.APEX=api;
  if(typeof module!=='undefined') module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
