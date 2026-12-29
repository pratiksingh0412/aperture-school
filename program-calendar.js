'use strict';
// One Pacific calendar for the storefront and /schedule. Only /book can authorize a payment.
window.programCalendar = (() => {
  const zone='America/Los_Angeles', dayMs=86400000, firstHour=7, lastHour=22;
  const labels={all:'All programs',camp:'Camps',coding:'Coding',internship:'Internships',college:'College applications'};
  const format=options=>new Intl.DateTimeFormat('en-US',{timeZone:zone,...options});
  const ymd=format({year:'numeric',month:'2-digit',day:'2-digit'});

  const when=format({weekday:'long',month:'long',day:'numeric'});
  const offsetZone=format({timeZoneName:'short'});
  const parts=(fmt,t)=>Object.fromEntries(fmt.formatToParts(t).map(x=>[x.type,x.value]));
  const key=t=>{const p=parts(ymd,t);return `${p.year}-${p.month}-${p.day}`};
  const noon=d=>Date.parse(d+'T12:00:00Z');
  const move=(d,n)=>key(noon(d)+n*dayMs);
  const monday=d=>move(d,-((new Date(noon(d)).getUTCDay()+6)%7));
  const dayName=d=>when.format(noon(d));
  const clock=mins=>`${Math.floor(mins/60)%12||12}${mins%60?':'+String(mins%60).padStart(2,'0'):''} ${mins<720?'AM':'PM'}`;
  const minutes=t=>{const p=parts(wall,t);return Number(p.hour)*60+Number(p.minute)};
  const wall=format({hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  // The entire 07:00–22:00 window is after the Pacific daylight-saving transition.
  const instant=(d,m)=>{const anchor=noon(d)+4*3600000;return anchor+(m-minutes(anchor))*60000};
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const routes='<a href="/camps">Camps</a><a href="/coding-robotics">Coding &amp; robotics</a><a href="/coaching">Internship prep</a><a href="/college-prep">College applications</a>';
  const shell=()=>`<section class="pc" id="program-schedule" tabindex="-1" aria-label="Weekly program schedule">
    <div class="pc-wait"><a href="/schedule">Open the full schedule &amp; payment options →</a>${routes}</div></section>`;
  function mount(){
    const root=document.getElementById('program-schedule');
    if(!root||root.dataset.ready)return;
    root.dataset.ready='1';
    const full=document.body.hasAttribute('data-schedule-page');
    const query=new URLSearchParams(location.search);
    const initial=query.get('program')||'all';
    let filter=full&&Object.hasOwn(labels,initial)&&query.getAll('program').length===1?initial:'all';
    let current=key(Date.now()),week=monday(current),date=current;
    const requested=full&&query.get('date');
    if(requested&&query.getAll('date').length===1&&/^\d{4}-\d{2}-\d{2}$/.test(requested)&&Number.isFinite(noon(requested))&&key(noon(requested))===requested&&requested>=current&&requested<=move(current,366)){
      date=requested;week=monday(date);
    }
    let choice=null, focus=filter==='college'?'college':'internship', track=campSeason.tracks[0].image;
    let selectedHour=10, lastPaint='', poll;
    const find=s=>root.querySelector(s);
    function sessions(){
      const result=[];
      if(['all','camp'].includes(filter)){
        for(const group of campSeason.remaining()){
          for(let i=0;i<3;i++){
            const date=move(group.start,i);
            result.push({id:'camp-'+date+'-'+group.hour,kind:'camp',date,start:group.hour*60,duration:120,group,day:i+1,label:'Camp · '+(i+1)+'/3'});
          }
        }
      }
      if(['all','internship','college'].includes(filter)){
        for(const entry of window.apertureTimes?.()||[]){
          const start=minutes(entry.from);
          if(start<firstHour*60||start+entry.minutes>lastHour*60)continue;
          const label=filter==='college'?'College prep':filter==='internship'?'Internship':'1:1 coaching';
          result.push({id:'coach-'+entry.from,kind:'coach',date:key(entry.from),start,duration:entry.minutes,entry,label});
        }
      }
      return result.sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start);
    }
    const weekItems=()=>sessions().filter(x=>x.date>=week&&x.date<move(week,7));
    const coachingUrl=e=>'/book?'+new URLSearchParams({minutes:e.minutes,slot:e.id,focus,start:e.from});
    const campLink=g=>campSeason.link(track,g.id);
    function setFilter(value){
      filter=value;
      if(value==='internship'||value==='college')focus=value;
      choice=null;
      const next=sessions().find(s=>s.date>=current);
      if(!weekItems().length&&next){date=next.date;week=monday(date)}
      if(filter==='coding'){date=week<current?current:week;setPractice(date,10)}
    }
    function setPractice(d,h){
      const candidate=Math.max(firstHour,Math.min(lastHour-1,h));
      date=d;selectedHour=candidate;
      if(instant(date,selectedHour*60)<=Date.now()){
        const n=Math.floor(minutes(Date.now())/60)+1;
        if(n>=lastHour){date=move(current,1);week=monday(date);selectedHour=firstHour}
        else selectedHour=n;
      }
      choice='practice';
    }
    function details(e,emptyWeek){
      const help='<div class="pc-help"><a href="/reschedule">Reschedule</a><a href="/contact?topic=booking">Payment help</a><a href="/privacy">Terms &amp; privacy</a></div>';
      if(choice==='practice'){
        const from=selectedHour*60;
        return `<p class="pc-k">Self-paced coding</p><h3>Plan a coding hour</h3><p class="pc-date">${dayName(date)}</p>
        <label>Practice time<select data-pc-time>${Array.from({length:15},(_,i)=>i+7).filter(h=>instant(date,h*60)>Date.now()).map(h=>`<option value="${h}" ${h===selectedHour?'selected':''}>${clock(h*60)} – ${clock((h+1)*60)}</option>`).join('')}</select></label>
        <p>Work independently in Scratch, Python or PixelPAD. This reminder is for your own practice.</p>
        <div class="pc-cost"><strong>Free</strong> <span>60 min · No booking</span></div>
        <a class="pc-main" href="/studio">Open Code Studio →</a>
        <button class="pc-text" type="button" data-pc-act="save">Add ${clock(from)} to calendar ↓</button>
        <a class="pc-text" href="/contact?topic=coding">Ask about guided coding →</a>
        <a class="pc-text" href="/coding-robotics">Browse coding projects →</a>`;
      }
      if(!e){
        const next=sessions().find(x=>x.date>=move(week,7));
        return `<p class="pc-k">Schedule update</p><h3>${emptyWeek?'No live times this week':'No live times on this day'}</h3>
        <p>Only published times appear here. A blank hour is not an open appointment.</p>
        ${next?'<button class="pc-main" type="button" data-pc-act="next-live">Next scheduled session →</button>':''}
        ${filter==='camp'?'<a class="pc-text" href="/contact?topic=camps">Ask about camp dates →</a>':'<a class="pc-text" href="/contact?topic=coaching">Ask about coaching →</a>'}
        <a class="pc-text" href="/studio">Start free coding practice →</a>${help}`;
      }
      if(e.kind==='camp'){
        const c=campSeason.tracks.find(c=>c.image===track);
        return `<p class="pc-k">Guided camp · Google Meet</p><h3>${esc(e.group.label)}</h3>
          <p class="pc-date">${e.group.time} Pacific · All three days</p>
          <label>Choose a project<select data-pc-project>${campSeason.tracks.map(t=>`<option value="${esc(t.image)}" ${t.image===track?'selected':''}>${esc(t.name)}</option>`).join('')}</select></label>
          <p>${esc(c.output)}. ${esc(c.level)} · Suggested ages ${esc(c.ages.join('–'))}.</p>
          <div class="pc-cost"><strong>${campSeason.amount(c)}</strong><span>Per learner · 6 hours</span></div>
          <a class="pc-main" data-pc-confirm href="${esc(campLink(e.group))}">Request Your Camp Spot →</a>
          <a class="pc-text" href="mailto:aperturelearning@proton.me?subject=Free%2030-minute%20camp%20introduction">Email for a free 30-minute intro →</a>
          <p class="pc-note">We confirm by email before payment. Switches subject to availability. Refunds follow Terms §7: full refund at least 7 days before the first session; 50% refund or full credit 2–7 days before; credit toward a future camp less than 48 hours before.</p>
          <a class="pc-text" href="/camps?project=${encodeURIComponent(track)}&amp;week=${encodeURIComponent(e.group.id)}">View project &amp; camp details →</a>${help}`;
      }
      const fee=e.duration===60?250:300;
      return `<p class="pc-k">1:1 coaching · Google Meet</p><h3>${dayName(e.date)}</h3>
        <p class="pc-date">${clock(e.start)} – ${clock(e.start+e.duration)} · ${parts(offsetZone,e.entry.from).timeZoneName}</p>
        <label>Coaching focus<select data-pc-focus><option value="internship" ${focus==='internship'?'selected':''}>Internship preparation</option><option value="college" ${focus==='college'?'selected':''}>College applications</option></select></label>
        <p>${focus==='college'?'Turn a project into an activities entry and practice a college interview answer.':'Draft a résumé bullet, outline your portfolio and practice an interview answer.'}${e.duration===90?' Includes a mock interview.':''}</p>
        <div class="pc-cost"><strong>$${fee}</strong><span>USD · ${e.duration} minutes</span></div>
        <a data-pc-confirm class="pc-main" href="${esc(coachingUrl(e.entry))}">Review &amp; pay $${fee} →</a>
        <p class="pc-note">Confirm the time and rescheduling terms before paying through Stripe. An adult books for a minor.</p>
        <a class="pc-text" href="${focus==='college'?'/college-prep':'/coaching'}">See what’s included →</a>${help}`;
    }
    function paint({manual=false,refocus='',announce=''}={}){
      current=key(Date.now());
      if(filter==='coding'&&choice!=='practice')setPractice(date,selectedHour);
      const days=Array.from({length:7},(_,i)=>move(week,i));
      const items=weekItems();
      if(date<week||date>days[6])date=week;
      let active=items.find(e=>e.id===choice);
      if(!active&&!manual&&choice!=='practice'){
        const first=items.find(e=>e.date===date)||items[0];
        active=first?.kind==='camp'?items.find(e=>e.date===first.date&&e.group?.hour===17)||first:first;
        choice=active?.id||null;
        if(active)date=active.date;
      }
      const month=format({month:'short',day:'numeric'});
      const caption=month.format(noon(week))+' – '+month.format(noon(days[6]))+', '+days[6].slice(0,4);
      const weekday=format({weekday:'short'});
      const practice=filter==='coding'||filter==='all';
      const gridEvent=e=>{
        const overlap=items.some(o=>o.kind!==e.kind&&o.date===e.date&&o.start<e.start+e.duration&&o.start+o.duration>e.start);
        const title=`${dayName(e.date)}, ${clock(e.start)} to ${clock(e.start+e.duration)}, ${e.label}`;
        return `<button class="pc-event ${e.kind}${overlap?' pc-pair':''}" type="button" style="--start:${e.start-420};--duration:${e.duration}" data-pc-pick="${e.id}" aria-pressed="${e.id===choice}" title="${esc(title)}"><strong>${e.label}</strong> <span>${clock(e.start)}</span><span class="pc-detail-time"> ${dayName(e.date)}, until ${clock(e.start+e.duration)}</span></button>`;
      };
      const cell=d=>`<div class="pc-col${d===date?' pc-selected':''}${d<current?' pc-past':''}">
        <button type="button" class="pc-day" aria-pressed="${d===date}" ${d<current?'disabled':''} data-pc-date="${d}" ><span>${weekday.format(noon(d))}</span><b>${Number(d.slice(-2))}</b>${d===current?'<i>Today</i>':''}</button>
        <div class="pc-open">${practice&&instant(d,21*60)>Date.now()?`<button type="button" data-pc-code="${d}" aria-label="Coding · plan free practice for ${dayName(d)}" aria-pressed="${choice==='practice'&&date===d}">Coding</button>`:'—'}</div>
        <div class="pc-daygrid">${items.filter(e=>e.date===d).map(gridEvent).join('')}${choice==='practice'&&date===d?`<div class="pc-event practice" style="--start:${selectedHour*60-420};--duration:60"><strong>Practice</strong><span>${clock(selectedHour*60)}</span></div>`:''}</div></div>`;
      const head=full?'h1':'h2';
      const live=items.filter(e=>e.date===date).map(e=>`<button type="button" data-pc-pick="${e.id}" aria-pressed="${e.id===choice}"><span>${weekday.format(noon(e.date))} ${Number(e.date.slice(-2))}</span><strong>${e.label}</strong><span>${clock(e.start)}</span></button>`).join('');
      root.innerHTML=`<div class="pc-header"><div><p class="pc-k">Aperture · Weekly schedule</p><${head}>Schedule &amp; payment</${head}></div><div class="pc-zone"><b>7 AM – 10 PM</b><span>Pacific time · ${parts(offsetZone,noon(week)).timeZoneName}</span></div></div>
       <div class="pc-tabs" role="group" aria-label="Filter schedule">${Object.entries(labels).map(([k,v])=>`<button type="button" data-pc-tab="${k}" aria-pressed="${filter===k}">${v}</button>`).join('')}</div>
       <div class="pc-body"><div class="pc-maincal"><div class="pc-tools">
       <strong aria-live="polite">${caption}</strong><div><button type="button" data-pc-act="prev" aria-label="Previous week" ${week<=monday(current)?'disabled':''}>←</button><button type="button" data-pc-act="now">Today</button><button type="button" data-pc-act="next" aria-label="Next week" ${week>=monday(move(current,366))?'disabled':''}>→</button></div></div>
       <div class="pc-week"><div class="pc-axis"><div class="pc-day">${parts(offsetZone,noon(week)).timeZoneName}</div><div class="pc-open">Anytime</div><div class="pc-daygrid">${Array.from({length:16},(_,i)=>`<span style="--n:${i}">${clock((firstHour+i)*60)}</span>`).join('')}</div></div>${days.map(cell).join('')}</div>
       <div class="pc-mobile">${practice?'<button type="button" data-pc-act="practice">Plan a free coding hour</button>':''}${live||'<p>No live sessions on this day. Choose another date.</p>'}</div>
       <p class="pc-key">${filter==='coding'?'Choose a day and time for independent practice.':'Choose a day and session. Camp times require email confirmation.'}</p></div>
       <div class="pc-side" tabindex="-1" role="region" aria-label="Selected session">${details(active,!items.length)}</div></div>
       <nav class="pc-links" aria-label="Schedule resources">${full?'<a href="/">Home</a>':'<a href="/schedule">Full schedule ↗</a>'}${routes}<a href="/opportunities">Opportunity map</a><a href="/guides">Projects</a><a href="/passport">Progress</a><a href="/sports">Sports</a><a href="/pricing">Tuition</a><a href="/practice-kits">Practice kits</a><a href="/contact">Support</a></nav>
       <span class="pc-sr" role="status"></span>`;
      lastPaint=JSON.stringify([current,items]);
      if(refocus)find(refocus)?.focus({preventScroll:true});
      if(announce)find('.pc-sr').textContent=announce;
      if(full&&location.protocol!=='file:'){
        const u=new URLSearchParams({program:filter,date});
        history.replaceState(null,'',location.pathname+'?'+u);
      }
    }
    function save(){
      if(choice!=='practice')return;
      const from=instant(date,selectedHour*60);
      if(from<=Date.now()){setPractice(current,selectedHour);paint();return}
      const stamp=t=>new Date(t).toISOString().replace(/[-:]|\.\d+/g,'');
      const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Aperture//Practice//EN','BEGIN:VEVENT','UID:practice-'+from+'@aperture-technology-group.pages.dev','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(from),'DTEND:'+stamp(from+3600000),'SUMMARY:Aperture - independent coding practice','URL:https://aperture-technology-group.pages.dev/studio','END:VEVENT','END:VCALENDAR',''].join('\r\n');
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));a.download='coding-practice.ics';a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    }
    root.addEventListener('click',event=>{
      const b=event.target.closest('button,a[data-pc-confirm]');
      if(!b||b.disabled)return;
      if(b.hasAttribute('data-pc-confirm')){
        const item=weekItems().find(x=>x.id===choice);
        if(!item||b.getAttribute('href')!==(item.kind==='coach'?coachingUrl(item.entry):campLink(item.group))){
          event.preventDefault();choice=null;paint({manual:true,refocus:'.pc-side',announce:'This time is no longer listed. Please choose another.'});
        }
        return;
      }
      const {pcTab:tab,pcAct:action,pcDate:day,pcCode:code,pcPick:id}=b.dataset;
      if(action==='save'){save();return}
      root.dataset.engaged='1';
      let manual=false,show=false;
      if(tab)setFilter(tab);
      else if(action==='next-live'){
        const next=sessions().find(x=>x.date>=move(week,7));
        if(next){date=next.date;week=monday(date);choice=next.id;show=true}
      }else if(['prev','now','next'].includes(action)){
        week=action==='now'?monday(current):move(week,action==='next'?7:-7);
        date=week<=current?current:week;choice=null;
      }else if(day){
        date=day;choice=itemsForDay(day);manual=true;
        if(filter==='coding')setPractice(day,selectedHour);
      }else if(code||action==='practice'){
        setPractice(code||date,selectedHour);show=true;
      }else if(id){
        const item=weekItems().find(x=>x.id===id);
        if(!item){paint();return}
        choice=id;date=item.date;show=true;
      }else return;
      const refocus=show?'.pc-side':tab?`[data-pc-tab="${tab}"]`:day?`[data-pc-date="${day}"]`:`[data-pc-act="${action}"]:not(:disabled)`;
      paint({manual,refocus,announce:show?'Session details updated':labels[filter]});
      if(show&&matchMedia('(max-width: 900px)').matches)find('.pc-side').scrollIntoView({block:'nearest'});
      if(!root.contains(document.activeElement))find('[data-pc-act="now"]')?.focus({preventScroll:true});
    });
    function itemsForDay(d){return weekItems().find(x=>x.date===d)?.id||null}
    root.addEventListener('change',event=>{
      const el=event.target;
      if(el.matches('[data-pc-project]')&&campSeason.tracks.some(t=>t.image===el.value)){
        track=el.value;paint({refocus:'[data-pc-project]'});
      }else if(el.matches('[data-pc-focus]')&&['college','internship'].includes(el.value)){
        focus=el.value;if(filter!=='all')filter=focus;paint({refocus:'[data-pc-focus]'});
      }else if(el.matches('[data-pc-time]')){setPractice(date,Number(el.value));paint({refocus:'[data-pc-time]'})}
    });
    function refresh(){
      if(!root.isConnected){clearInterval(poll);return}
      if(lastPaint!==JSON.stringify([key(Date.now()),weekItems()])){
        if(!weekItems().some(x=>x.id===choice))choice=null;
        paint({manual:true,announce:'Schedule updated. Check the time before booking.'});
      }
    }
    paint();
    poll=setInterval(refresh,60000);
    window.addEventListener('pageshow',refresh);
    root.stopCalendar=()=>{clearInterval(poll);window.removeEventListener('pageshow',refresh)};
  }
  function unmount(){document.getElementById('program-schedule')?.stopCalendar?.()}
  return {mount,unmount,shell};
})();
if(document.body.hasAttribute('data-schedule-page'))window.programCalendar.mount();

