'use strict';
(() => {
  const zone = 'America/Los_Angeles';
  const leadTime = 24 * 60 * 60 * 1000;
  const rates = {60:250, 90:300};
  // Static previews use sibling files. Deployed clean routes keep their original paths.
  if (location.pathname.endsWith('.html')) {
    for (const link of document.querySelectorAll('a[href^="/"]')) {
      const target = link.getAttribute('href').slice(1).split('#')[0] || 'index';
      link.setAttribute('href', './'+target+'.html'+link.hash);
    }
  }
  const byId = id => document.getElementById(id);
  const launch = () => window.BUILDFOLIO_LAUNCH || {};
  const local = options => new Intl.DateTimeFormat('en-US',{timeZone:zone,...options});
  const calendar = local({year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',
    hour:'2-digit',hourCycle:'h23',minute:'2-digit',second:'2-digit'});
  const dayLabel = local({weekday:'long',month:'long',day:'numeric',year:'numeric'});
  const timeLabel = local({hour:'numeric',minute:'2-digit'});
  const exactTimeLabel = local({hour:'numeric',minute:'2-digit',second:'2-digit'});
  const clock = ms => (ms % 60000 ? exactTimeLabel : timeLabel).format(ms);
  function pacific(ms) {
    const v=Object.fromEntries(calendar.formatToParts(ms).map(x=>[x.type,x.value]));
    return {date:[v.year,v.month,v.day].join('-'),day:v.weekday,
      second:Number(v.hour)*3600+Number(v.minute)*60+Number(v.second)};
  }
  function parseStart(raw) {
    // An explicit offset prevents the visitor's local timezone from changing an appointment.
    if(typeof raw!=='string')return NaN;
    const iso=/^(\d{4})-(\d\d)-(\d\d)T([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d(?:\.0+)?)?(?:Z|[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00))$/.exec(raw);
    if(!iso)return NaN;
    const [year,month,day]=iso.slice(1,4).map(Number);
    if(month<1 || month>12 || day<1 || day>new Date(Date.UTC(year,month,0)).getUTCDate())return NaN;
    return Date.parse(raw);
  }
  function scheduled(entry) {
    if(!entry || typeof entry!=='object')return null;
    const {id,start,minutes,url}=entry;
    if(!((typeof id==='string' && id.trim() && id===id.trim()) || Number.isSafeInteger(id)))return null;
    if(minutes!==60 && minutes!==90)return null;
    if(typeof url!=='string' || !/^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+$/.test(url)
       || /^https:\/\/buy\.stripe\.com\/test/i.test(url))return null;
    const from=parseStart(start);
    if(!Number.isFinite(from))return null;
    const to=from+minutes*60000, first=pacific(from), last=pacific(to);
    const saturday=first.day==='Sat' && first.date>='2026-12-19';
    const weekday=['Mon','Tue','Wed','Thu','Fri'].includes(first.day) && first.date>='2026-12-21';
    if((!saturday && !weekday) || first.date!==last.date)return null;
    if(first.second<(saturday?9:16)*3600 || last.second>(saturday?13:19)*3600)return null;
    return {id:String(id),from,to,minutes,url,date:first.date};
  }
  function available(now) {
    const entries=launch().slots;
    if(!Array.isArray(entries))return [];
    // A reused ID or payment destination is ambiguous, even if its older time has elapsed.
    const ids=new Set(), urls=new Set(), repeated=new Set();
    for(const item of entries){
      if(!item || typeof item!=='object')continue;
      if(typeof item.id==='string' || Number.isSafeInteger(item.id)){
        const id=String(item.id);
        if(ids.has(id))repeated.add('id:'+id);
        ids.add(id);
      }
      if(typeof item.url==='string'){
        if(urls.has(item.url))repeated.add('url:'+item.url);
        urls.add(item.url);
      }
    }
    // Compare both durations together. Flag both sides of any overlap, including nested intervals.
    const candidates=entries.map(scheduled).filter(Boolean).filter(s=>s.to>now).sort((a,b)=>a.from-b.from);
    let previousEnd=0;
    return candidates.filter((s,i)=>{
      const overlap=s.from<previousEnd || s.to>candidates[i+1]?.from;
      previousEnd=Math.max(previousEnd,s.to);
      return !overlap && !repeated.has('id:'+s.id) && !repeated.has('url:'+s.url) && s.from>=now+leadTime;
    });
  }
  // Both pages use the same calendar rules. The catalog never receives Stripe URLs.
  if(!byId('slot-list')){
    window.apertureTimes=()=>available(Date.now()).map(({id,from,minutes})=>({id,from,minutes}));
    return;
  }
  // A calendar link may identify a published time, never its price or payment destination.
  const params=new URLSearchParams(location.search);
  const single=key=>params.getAll(key).length===1?params.get(key):null;
  const duration=single('minutes'), focus=single('focus');
  const validFocus=!params.has('focus')||focus==='college'||focus==='internship';
  const requested=params.has('slot')||params.has('start');
  const slotId=single('slot'), start=single('start');
  // Existing catalog links have just minutes and slot. Calendar links also pin the start in epoch ms.
  const initial=slotId && validFocus && (duration==='60'||duration==='90')
    ? available(Date.now()).find(s=>s.id===slotId && s.minutes===Number(duration) &&
        (!params.has('start')||start===String(s.from)))||null
    : null;
  let minutes=duration==='90'?90:60;
  function setSelection(address,slot){
    address.searchParams.set('minutes',String(minutes));
    if(slot){
      address.searchParams.set('slot',slot.id);
      address.searchParams.set('start',String(slot.from));
    }else{
      address.searchParams.delete('slot');
      address.searchParams.delete('start');
    }
    if(validFocus&&focus)address.searchParams.set('focus',focus);
    else address.searchParams.delete('focus');
  }
  if(location.hostname.endsWith('.aperture-technology-group.pages.dev')){
    const link=document.createElement('a');
    const address=new URL('https://aperture-technology-group.pages.dev/book');
    setSelection(address,initial);
    link.href=address.href;
    link.textContent=initial?'Review this time on the live site →':'Choose a time on the live site →';
    link.className='official-form';
    const box=document.querySelector('.layout');
    box.replaceChildren(link);
    document.querySelector('h1').textContent='Booking preview';
    return;
  }
  const college=focus==='college';
  if(focus==='internship')document.querySelector('h1').textContent='Book internship coaching';
  if(college){
    const put=(s,v)=>{const n=document.querySelector(s);if(n)n.textContent=v};
    put('h1','Book college coaching');
    put('.introduction>div:first-child p','Turn a project into a college application story. Bring the program you’re considering and what you made.');
    put('.prep p','One project, a program description and an activities list if you have one.');
    put('.sessions .session-name','College application strategy');
    put('.sessions .deliverable','Draft an activities entry, outline a portfolio project and practice one admissions interview answer.');
    put('.sessions label:nth-child(2) .session-name','College interview intensive');
    document.querySelector('#summary .explain')?.prepend('Tell your coach you chose college preparation when you meet. ');
    const faqs=document.querySelectorAll('main details');
    const replace=(n,s)=>{const e=faqs[n]?.querySelector('p');if(e)e.textContent=s};
    replace(0,'Choose 60 minutes for an activities entry, portfolio outline and a practiced answer. Choose 90 minutes to add a mock interview with feedback and a second try.');
    replace(1,'Your coach meets you one-on-one on Google Meet. Bring a project you can explain and the description of a college program you’re considering.');
    if(faqs.length){const last=faqs[faqs.length-1];if(last.querySelector('summary')?.textContent.includes('internship')){last.querySelector('summary').textContent='Is admission guaranteed?';replace(faqs.length-1,'No. This is coaching. Each school makes its own admissions decisions.')}}
  }
  const radios=[...document.querySelectorAll('input[name="duration"]')];
  const list=byId('slot-list'), terms=byId('accept-terms'), pay=byId('payment-link');
  let chosen=initial, shown=[], expiry, signature='';
  const same=(a,b)=>a && b && a.id===b.id && a.from===b.from && a.minutes===b.minutes && a.url===b.url;
  const taxText=()=>launch().taxMode==='exclusive'?'+ applicable tax':launch().taxMode==='inclusive'?'includes any applicable tax':'';
  let displayedTax=taxText();
  function rememberChoice(){
    if(location.protocol==='file:')return;
    const address=new URL(location.href);
    setSelection(address,chosen);
    history.replaceState(null,'',address.href);
  }

  function showSummary() {
    byId('outcome').textContent=minutes===90?
      'Prepare a résumé bullet, a portfolio outline and an answer. Use the extra 30 minutes for a mock interview and a second attempt.':
      'Prepare a résumé bullet, a portfolio outline and one interview answer.';
    if(college)byId('outcome').textContent=minutes===90?'Prepare your application materials, then practice a college interview with feedback and a second try.':'Prepare an activities entry, a portfolio outline and an admissions interview answer.';
    byId('summary-date').textContent=chosen?dayLabel.format(chosen.from):'No time selected';
    byId('summary-time').textContent=chosen?clock(chosen.from)+' – '+clock(chosen.to)+' Pacific time':'';
    byId('summary-duration').textContent=minutes+' minutes';
    byId('summary-price').textContent='$'+rates[minutes]+' USD';
    for(const el of document.querySelectorAll('.tax')){
      el.textContent=taxText();
      el.hidden=!el.textContent;
    }
    byId('confirmation').hidden=!chosen;
    const allowed=Boolean(chosen && terms.checked);
    if(allowed)pay.href=chosen.url;
    else pay.removeAttribute('href');
    pay.setAttribute('aria-disabled',String(!allowed));
    byId('payment-note').textContent=allowed?'Confirm the amount and session on Stripe.':'Accept the policy to continue.';
  }
  function showSlots(slots) {
    shown=slots.filter(s=>s.minutes===minutes);
    list.replaceChildren();
    byId('empty-slots').hidden=shown.length>0;
    byId('empty-message').textContent=slots.length?'No '+minutes+'-minute appointments are available.':'No times are listed right now.';
    byId('alternative').textContent=slots.length?'Select the other session length to see available times.':'Request a time by email or through our contact form and we’ll reply with the next available openings in Pacific time.';
    const request=byId('request-email');
    if(request){
      const subject='Coaching session request';
      const body='Hi Aperture, I would like to book a '+minutes+'-minute coaching session ($'+rates[minutes]+' USD). Please share your next available times in Pacific time.';
      request.href='mailto:aperturelearning@proton.me?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    }
    let lastDay='', group;
    for(const [index,slot] of shown.entries()){
      const date=dayLabel.format(slot.from);
      if(lastDay!==slot.date){
        const day=document.createElement('div'), heading=document.createElement('h2');
        day.className='day';
        heading.textContent=date;
        group=document.createElement('div');
        group.className='times';
        day.append(heading,group);
        list.append(day);
        lastDay=slot.date;
      }
      const label=document.createElement('label'), radio=document.createElement('input');
      label.className='slot';
      radio.type='radio';
      radio.name='slot';
      radio.value=String(index);
      radio.checked=Boolean(same(chosen,slot));
      radio.setAttribute('aria-label',date+', '+clock(slot.from)+' to '+clock(slot.to)+' Pacific time');
      label.append(radio,clock(slot.from));
      group.append(label);
    }
  }
  function refresh(force=false) {
    const now=Date.now();
    const slots=available(now);
    const next=JSON.stringify([minutes,slots]);
    if(chosen && displayedTax!==taxText()){
      terms.checked=false;
      byId('notice').textContent='Tax information changed. Review the session price again.';
    }
    displayedTax=taxText();
    if(chosen && !slots.some(slot=>same(chosen,slot))){
      chosen=null;
      terms.checked=false;
      byId('notice').textContent='That time is no longer available. Please choose another.';
    }
    if(force || next!==signature){
      signature=next;
      showSlots(slots);
    }
    showSummary();
    clearTimeout(expiry);
    if(slots.length){
      const wait=slots[0].from-leadTime-now+1;
      expiry=setTimeout(()=>refresh(),Math.max(100,Math.min(wait,2147483647)));
    }
  }
  for(const radio of radios){
    radio.checked=Number(radio.value)===minutes;
    radio.addEventListener('change',()=>{
      minutes=Number(radio.value);
      terms.checked=false;
      chosen=null;
      byId('notice').textContent='';
      rememberChoice();
      refresh(true);
    });
  }
  list.addEventListener('change',event=>{
    if(!event.target.matches('input[name="slot"]'))return;
    chosen=shown[Number(event.target.value)]||null;
    rememberChoice();
    terms.checked=false;
    byId('notice').textContent='';
    refresh();
  });
  terms.checked=false;
  terms.addEventListener('change',()=>refresh());
  function guard(event){
    const previous=pay.getAttribute('href');
    refresh();
    if(!chosen || !terms.checked || previous!==chosen.url)event.preventDefault();
  }
  pay.addEventListener('click',guard);
  pay.addEventListener('auxclick',guard);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  window.addEventListener('pageshow',event=>{
    // Returning from payment must not leave an old payment action armed.
    if(event.persisted){chosen=null;terms.checked=false;}
    refresh(event.persisted);
  });
  if(requested&&!chosen)byId('notice').textContent='We couldn’t confirm that time. Please choose another.';
  refresh(true);
})();
