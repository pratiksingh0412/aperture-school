(() => {
  'use strict';
  // Static previews use sibling files. Deployed clean routes keep their original paths.
  if (location.pathname.endsWith('.html')) {
    for (const link of document.querySelectorAll('a[href^="/"]')) {
      const target = link.getAttribute('href').slice(1).split('#')[0] || 'index';
      link.setAttribute('href', './'+target+'.html'+link.hash);
    }
  }
  const byId = id => document.getElementById(id);
  const form = byId('request');
  const support=form.hasAttribute('data-support');
  const requestedTopic=new URLSearchParams(location.search).get('topic');
  const prefill=support&&['school','kits','camps','coding','coaching','business'].includes(requestedTopic)?requestedTopic:'';
  if(prefill)byId('topic').value=prefill;
  const selection=new URLSearchParams(location.search);
  const kit=support&&byId('kit-name');
  if(kit&&prefill==='kits'&&[...kit.options].some(o=>o.value===selection.get('kit')))kit.value=selection.get('kit');
  const sponsor=support&&byId('cohort-option');
  if(sponsor&&prefill==='business'&&selection.getAll('offer').length===1&&selection.get('offer')==='cohort')sponsor.value='cohort';
  const isGroup=()=>support&&byId('topic').value==='business'&&sponsor?.value==='cohort';
  const isCamp=()=>support&&byId('topic').value==='camps';
  let receiptText='';
  if(support&&byId('camp-project')){
    const topic=byId('topic'),project=byId('camp-project'),cohort=byId('camp-group'),container=byId('camp-preferences'),heading=document.querySelector('h1'),intro=document.querySelector('.introduction p');
    const legend=byId('request-heading');
    const defaults=[heading.textContent,intro.textContent,legend?.textContent,document.title];
    const views=document.querySelectorAll('[data-contact-view]');
    const fill=(el,items,chosen)=>{el.replaceChildren(...items.map(([key,title])=>new Option(title,key,key===chosen,key===chosen)))};
    const weeks=campSeason.remaining();
    fill(project,[['','Select a project'],...campSeason.tracks.map(c=>[c.image,c.name])],selection.getAll('camp').length===1?selection.get('camp'):'');
    const dates=selection.getAll('week');
    const unavailable=dates.length && (dates.length!==1 || !weeks.some(w=>w.id===dates[0]) && !(dates[0]==='new'&&!weeks.length));
    const options=weeks.length?weeks.map(d=>[d.id,d.label+' · '+d.time]):[['new','Ask for the next session']];
    if(unavailable){
      options.unshift(['','Choose a new session']);
      const notice=document.createElement('p');
      notice.id='session-change';notice.setAttribute('role','status');
      notice.textContent=weeks.length?'The requested dates are no longer available. Choose another week.':'That session has closed. You can ask about the next session.';
      cohort.insertAdjacentElement('afterend',notice);
      cohort.setAttribute('aria-describedby',notice.id);
      cohort.addEventListener('change',()=>{notice.hidden=Boolean(cohort.value)});
    }
    fill(cohort,options,unavailable?'':dates[0]||campSeason.featured(weeks)?.id);
    function update(){
      const requested=isCamp(),c=campSeason.tracks.find(c=>c.image===project.value);
      container.hidden=!requested;project.required=cohort.required=requested;
      if(sponsor){byId('cohort-interest').hidden=topic.value!=='business';sponsor.disabled=topic.value!=='business'}
      const kitHelp=!!kit&&topic.value==='kits';
      if(kit){byId('kit-preferences').hidden=!kitHelp;kit.disabled=!kitHelp}
      for(const view of views)view.hidden=view.dataset.contactView!==(requested?'camp':'general');
      if(legend){
        legend.textContent=requested?'Choose a project and time':defaults[2];
        byId('summary').setAttribute('aria-labelledby',requested?'camp-help-heading':'help-heading');
      }
      byId('submit').textContent=requested?'Request Your Camp Spot':'Request a reply';
      heading.textContent=requested?'Request a winter camp spot':kitHelp?'Ask about a project kit':defaults[0];
      document.title=requested?'Winter camp request · Aperture School of Technology':defaults[3];
      intro.textContent=requested?campSeason.amount()+' per learner for three days on Google Meet, two hours each day. An adult can request a spot below. We’ll confirm availability by email before you pay.':kitHelp?'Choose a kit and leave an adult email for one private reply. Kit sales are not open yet.':defaults[1];
      const school=topic.value==='school',tests=selection.get('path')==='tests';
      const schoolPanel=byId('school-panel');
      if(schoolPanel) {
        schoolPanel.hidden=!school;
        if(school){
          for(const view of views)if(view.closest('aside')||view.id==='questions'||view.matches('header a'))view.hidden=true;
          byId('summary').setAttribute('aria-labelledby','school-heading');
          heading.textContent=tests?'Ask about test prep':'Ask about tutoring';
          document.title=heading.textContent+' · Aperture School of Technology';
          intro.textContent=tests?'Request a reply about your exam, timing and rates. To include the exam name and date right away, use the email link below.':'Request a reply about math through calculus, English, writing or debate. We’ll discuss your goals, schedule and rates by email.';
          byId('school-email').href='mailto:aperturelearning@proton.me?subject='+encodeURIComponent('Free 30-minute introduction — '+(tests?'Test prep':'Tutoring'))+'&body='+encodeURIComponent((tests?'Exam and date: ':'Grade and subject: ')+'\nGoal: \nTwo possible times and time zone: ');
          byId('school-info').textContent=tests?'Include the exam, date and one skill you want to practice. We’ll confirm whether the assessment is covered.':'Include a grade level, one topic and two times that work for you.';
          byId('school-sample').href=tests?'/school-help#subjects/reading/9-12':'/school-help#subjects/math/6-8';
        }
      }
      if(isGroup()){
        heading.textContent='Request a cohort proposal';
        intro.textContent='10 students · $1,490 proposed total. Request dates and terms for a six-hour coding studio on Google Meet.';
        byId('submit').textContent='Request a cohort proposal'
      }
      const block=weeks.find(d=>d.id===cohort.value);
      byId('camp-summary').textContent=(block?block.label+' · '+block.time+' Pacific · 6 hours total':'Choose a session')+' · '+campSeason.amount(c)+' per learner'+(c?' · Ages '+c.ages.join('–')+' · '+c.level+' · '+c.output:'');
    }
    sponsor?.addEventListener('change',update);topic.addEventListener('change',update);project.addEventListener('change',update);cohort.addEventListener('change',update);update()
  }
  const help=byId('form-help');
  const fields = byId('fields');
  const retry = byId('retry');
  const encoder = new TextEncoder();
  const timeZone = 'America/Los_Angeles';
  const pacific = new Intl.DateTimeFormat('en-US', {
    timeZone, year:'numeric', month:'2-digit', day:'2-digit',
    hour:'2-digit', minute:'2-digit', hourCycle:'h23'
  });
  let recipient;
  let pending;
  let busy = false;

  function show(title, text, reference = '', again = null, button = 'Try again') {
    fields.disabled = true;
    form.hidden = true;
    byId('status-title').textContent = title;
    byId('status-copy').textContent = text;
    byId('reference').textContent = reference;
    byId('receipt').hidden = !reference;
    byId('update').hidden = false;
    if(help) help.hidden=!again;
    retry.textContent = button;
    retry.hidden = !again;
    retry.onclick = again;
    byId('update').focus({preventScroll:false});
  }

  // A missing endpoint can answer with an HTML error page. Read JSON only when the reply is JSON.
  async function readJson(response) {
    const type = (response.headers.get('content-type') || '').toLowerCase();
    const text = await response.text().catch(() => '');
    if (type.includes('application/json') || /^\s*[{[]/.test(text)) {
      try { return {data: JSON.parse(text), isJson: true}; } catch {}
    }
    return {data: null, isJson: false};
  }

  async function endpoint(path, body) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const options = {
        mode:'same-origin', credentials:'omit', redirect:'error', cache:'no-store',
        referrerPolicy:'no-referrer', signal:controller.signal,
        headers:{Accept:'application/json'}
      };
      if (body) {
        options.method = 'POST';
        options.headers['Content-Type'] = 'application/json';
        options.body = body;
      }
      const response = await fetch(path, options);
      const {data, isJson} = await readJson(response);
      return {status:response.status, data, isJson};
    } finally { clearTimeout(timer); }
  }

  const nowPT = () => {
    const parts = Object.fromEntries(pacific.formatToParts(new Date()).map(x=>[x.type,x.value]));
    return parts.year+'-'+parts.month+'-'+parts.day+'T'+parts.hour+':'+parts.minute;
  };

  // Some copies of this site serve the key file but have no endpoint to take requests.
  // Probe once with empty data, so the form never appears when it cannot send.
  const probeKey = 'aperture-request-endpoint';
  let endpointAvailable;
  function cachedAvailability() {
    try {
      const value = sessionStorage.getItem(probeKey);
      if (value === 'yes') return true;
      if (value === 'no') return false;
    } catch {}
    return undefined;
  }
  async function checkEndpoint() {
    if (endpointAvailable !== undefined) return endpointAvailable;
    const cached = cachedAvailability();
    if (cached !== undefined) return (endpointAvailable = cached);
    // Preview hosts on the old Pages domain are handled by the preview guard at the end of this file.
    if (location.hostname.endsWith('.aperture-technology-group.pages.dev')) return true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    let result;
    try {
      const response = await fetch('/api/reschedule', {
        method:'POST', mode:'same-origin', credentials:'omit', redirect:'error', cache:'no-store',
        referrerPolicy:'no-referrer', signal:controller.signal,
        headers:{'Content-Type':'application/json', Accept:'application/json'}, body:'{}'
      });
      const {isJson} = await readJson(response);
      if (response.status === 404 || response.status === 405 || response.status === 501) result = false;
      else if (isJson) result = true;
      else if (response.status >= 200 && response.status < 300) result = false;
      // Any other reply is unclear. Let the form try; send() still stops on a missing endpoint.
    } catch {} finally { clearTimeout(timer); }
    if (result !== undefined) {
      endpointAvailable = result;
      try { sessionStorage.setItem(probeKey, result ? 'yes' : 'no'); } catch {}
    }
    return result;
  }

  function showUnavailable() {
    pending = null;
    show('Online requests are not available on this copy of the site',
      support
        ? 'Nothing has been sent. Email aperturelearning@proton.me with your question, and we will reply by email.'
        : 'Nothing has been sent, and your original booking is unchanged. Email aperturelearning@proton.me with your booking email and two times that work for you.');
    const copy = byId('status-copy');
    const link = document.createElement('a');
    link.className = 'official-form request-email';
    link.href = 'mailto:aperturelearning@proton.me?subject=' + encodeURIComponent(support ? 'Aperture support request' : 'Reschedule request');
    link.textContent = support ? 'Email support' : 'Email a reschedule request';
    copy.append(link);
    byId('receipt').hidden = true;
    byId('reference').textContent = '';
    retry.hidden = true;
    if (help) help.hidden = true;
  }

  async function prepare() {
    if (busy || pending) return;
    if(help)help.hidden=true;
    if (location.protocol !== 'https:' || !window.isSecureContext || !window.crypto?.subtle || !window.crypto?.randomUUID) {
      show('Private form unavailable', 'Open this page over HTTPS in an up-to-date browser. No request has been sent.');
      return;
    }
    busy = true;
    recipient = null;
    retry.hidden = true;
    byId('status-title').textContent = 'Checking the private form…';
    byId('status-copy').textContent = '';
    try {
      const available = await checkEndpoint();
      if (available === false) { showUnavailable(); return; }
      const {status, data} = await endpoint('/api/reschedule-key');
      const {keyId, publicKey} = data;
      if (status !== 200 || typeof keyId !== 'string' || !/^[\w-]{24}$/.test(keyId) ||
          publicKey?.kty !== 'RSA' || publicKey.d !== undefined) throw Error('Invalid public key');
      const key = await crypto.subtle.importKey('jwk', publicKey,
        {name:'RSA-OAEP', hash:'SHA-256'}, false, ['wrapKey']);
      if (key.type !== 'public' || ![2048,3072,4096].includes(key.algorithm.modulusLength)) throw Error('Invalid public key');
      recipient = {keyId, key};
      const today = nowPT().slice(0,10);
      for (const input of form.querySelectorAll('[type=date]')) input.min = today;
      byId('update').hidden = true;
      byId('error').hidden = true;
      fields.disabled = false;
      form.hidden = false;
    } catch {
      show('Private form unavailable', support?'We couldn’t verify the encryption key. No request has been sent. If you have a Meet invitation, contact its organizer.':'We couldn’t verify the encryption key. No request has been sent. Your booking is unchanged.', '', prepare);
    } finally { busy = false; }
  }

  function invalid(field, message) {
    byId('error').textContent = message;
    byId('error').hidden = false;
    field.setAttribute('aria-invalid','true');
    field.setAttribute('aria-describedby','error');
    field.focus();
    return null;
  }

  function clearError() {
    byId('error').hidden = true;
    for (const field of form.querySelectorAll('[aria-invalid]')) {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    }
  }

  function details() {
    clearError();
    if (!form.reportValidity()) return null;
    if(support){
      const email=byId('email').value.trim();
      if(!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)||email.length>254)return invalid(byId('email'),'Enter a complete email address.');
      const topic=byId('topic').value;
      if(!['coaching','booking','camps','coding','school','kits','business','privacy','website'].includes(topic)||!byId('adult').checked)return null;
      const message={kind:'support',topic,email,adult:true,permission:'reply-to-this-request-only'};
      if(isGroup())message.offer='cohort';
      if(topic==='kits'&&kit?.value)message.kit=kit.value;
      if(isCamp()&&byId('camp-project')){
        const project=byId('camp-project').value,group=byId('camp-group').value;
        if(!campSeason.tracks.some(c=>c.image===project))return invalid(byId('camp-project'),'Choose a project.');
        const weeks=campSeason.remaining();
        if(!group)return invalid(byId('camp-group'),'Choose another session before requesting a spot.');
        if(!weeks.some(d=>d.id===group)&&!(group==='new'&&!weeks.length))return invalid(byId('camp-group'),'This session has begun. Refresh to choose another date.');
        Object.assign(message,{project,group});
      }
      return message;
    }
    const minutes = Number(form.elements.minutes.value);
    if (![60,90].includes(minutes) || !byId('adult').checked) return null;
    const email = byId('email').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return invalid(byId('email'), 'Enter the full email address used for the booking.');
    }
    const now = nowPT();
    const slots = [];
    for (const name of ['original','first','second']) {
      const date = byId(name+'-date');
      const time = byId(name+'-time');
      const slot = date.value+'T'+time.value;
      if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(slot) || slot <= now) {
        return invalid(date, 'Choose a future date and time in Pacific time.');
      }
      if (slots.includes(slot)) return invalid(time, 'Choose two different alternatives, both different from the original time.');
      if (name !== 'original') {
        const day = new Date(date.value+'T00:00:00Z').getUTCDay();
        if (day === 0) return invalid(date, 'Choose a weekday or Saturday. Sunday is unavailable.');
        const start = time.valueAsNumber / 60000;
        const [opens,closes] = day === 6 ? [540,780] : [960,1140];
        if (start < opens || start + minutes > closes) {
          return invalid(time, 'Allow all '+minutes+' minutes within '+(day === 6 ? 'Saturday’s 9 AM – 1 PM' : 'the weekday 4 PM – 7 PM')+' Pacific hours.');
        }
      }
      slots.push(slot);
    }
    return {email, minutes, original:slots[0], alternatives:slots.slice(1), timeZone, adult:true};
  }

  function base64url(bytes) {
    return btoa(String.fromCharCode(...new Uint8Array(bytes)))
      .replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  }

  async function seal(values) {
    const {keyId,key} = recipient;
    const id = crypto.randomUUID();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const aes = await crypto.subtle.generateKey({name:'AES-GCM',length:256}, true, ['encrypt']);
    const wrapped = await crypto.subtle.wrapKey('raw', aes, key, {name:'RSA-OAEP'});
    const additionalData = encoder.encode('aperture-reschedule:v1:'+keyId+':'+id);
    const data = encoder.encode(JSON.stringify({v:1,id,...values}));
    const encrypted = await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData,tagLength:128}, aes, data);
    return {id,body:JSON.stringify({v:1,keyId,id,wrappedKey:base64url(wrapped),iv:base64url(iv),ciphertext:base64url(encrypted)})};
  }

  // A lost acknowledgement may follow a successful write. Resend only the exact same envelope.
  async function send() {
    if (!pending || busy) return;
    busy = true;
    const {id,body} = pending;
    show(receiptText?'Sending camp request…':'Sending encrypted request…', 'Keep this page open until you see a receipt.');
    try {
      const {status,data,isJson} = await endpoint('/api/reschedule', body);
      if (status === 404 || status === 405 || status === 501 || !isJson) {
        endpointAvailable = false;
        showUnavailable();
        return;
      }
      if (status === 201 && data?.accepted === true && data.reference === id) {
        pending = null;
        if(receiptText){show('Camp request received',receiptText,id);return}
        show('Request queued for review', support?'Save your reference. The organizer will review your topic and reply by email. No booking has been made or changed.':'Save your reference. Your original Google Meet booking remains in place until our team confirms the change.', id);
        return;
      }
      if ([400,403,405,413,415,422].includes(status) ||
          (status === 409 && ['stale_key','reference_conflict'].includes(data?.error))) {
        pending = null;
        show('Request wasn’t accepted', support?'Open a fresh form and try again.':'Your original booking is unchanged. Open a fresh form and enter the booking details again.', '', prepare, 'Open a fresh form');
        return;
      }
      if (status === 429) {
        show('Request limit reached', 'Wait before retrying. Keep this page open to retry the same encrypted request.', id, send, 'Retry same request');
        return;
      }
    } catch { /* The server may already have received this request. */ }
    finally { busy = false; }
    show('Receipt unconfirmed', 'Keep this page open and retry the same request. Your original booking is unchanged. Save this reference if you need to follow up.', id, send, 'Retry same request');
  }

  form.addEventListener('input',clearError);
  form.addEventListener('submit',async event => {
    event.preventDefault();
    if (busy || pending || !recipient || fields.disabled) return;
    const values = details();
    if (!values) return;
    busy = true;
    fields.disabled = true;
    try {
      receiptText=values.group?campSeason.tracks.find(c=>c.image===values.project).name+' · '+((d)=>d?d.label+' · '+d.time+' Pacific':'New dates')(campSeason.dates.find(d=>d.id===values.group))+'. Save your reference. We’ll reply with availability and payment details. Your place is pending confirmation.':'';
      pending = await seal(values);
      recipient = null;
      form.reset();
    } catch {
      show('Encryption unavailable', 'No request has been sent. Try verifying the private form again.', '', prepare);
      return;
    } finally { busy = false; }
    await send();
  });
  window.addEventListener('pagehide', () => form.reset());
  if(location.hostname.endsWith('.aperture-technology-group.pages.dev')){
    show('You’re viewing a preview','Use the live site to send a private request. Nothing has been submitted.');
    const link=document.createElement('a');
    link.className='official-form';
    link.href='https://aperture-technology-group.pages.dev/'+(support?'contact':'reschedule')+(prefill?'?topic='+prefill:'')+(prefill==='school'&&selection.get('path')==='tests'?'&path=tests':'');
    if(isGroup())link.href+='&offer=cohort';
    if(prefill==='kits'&&kit?.value)link.href+='&kit='+encodeURIComponent(kit.value);
    if(isCamp()&&byId('camp-project')?.value)link.href='https://aperture-technology-group.pages.dev'+campSeason.link(byId('camp-project').value,byId('camp-group').value);
    link.textContent=isCamp()?'Open the live camp request form →':support?'Open live support →':'Open the live rescheduling form →';
    byId('update').append(link);
  }else prepare();
})();
