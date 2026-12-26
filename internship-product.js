(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  // The practice examples stay on the page. No learner details pass to checkout.
  const examples = {
    resume: ['Student adjusting a model wind turbine beside a battery pack', 'Sample résumé bullet',
      'Built a model power grid and tested how long the batteries could keep the lights on after sunset.'],
    portfolio: ['Student presenting a dashboard and a scale model of a school', 'Sample portfolio outline',
      'A crowded school entrance. Two layouts. A comparison of wait times and a recommendation.'],
    interview: ['Student explaining a decision tree on a whiteboard', 'Sample interview question',
      '“Which decision did you change after testing your first design?”']
  };
  function practice() {
    const key = document.querySelector('input[name=practice]:checked')?.value || 'interview';
    const [alt, title, sample] = examples[key];
    byId('preview').dataset.focus = key;
    byId('scene').alt = alt;
    byId('tag').textContent = title;
    byId('prompt').textContent = sample;
  }
  byId('choices').hidden = false;
  byId('choices').addEventListener('change', practice);
  practice();

  // Use the booking page's validated times, lead window and expiration rules.
  const time = byId('time'), action = byId('book');
  const rates = {60:250, 90:300};
  function email(minutes,price) {
    return 'mailto:aperturelearning@proton.me?subject='+encodeURIComponent('Internship coaching · $'+price+' USD / '+minutes+' minutes')+
      '&body='+encodeURIComponent('Please send the next times for one paid '+minutes+'-minute internship prep session at $'+price+' USD. My preferred Pacific times are ');
  }
  const clock = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute:'2-digit', timeZoneName:'short'
  });
  let signature,lastMinutes;
  function update() {
    const minutes = Number(document.querySelector('input[name=length]:checked').value);
    const price = rates[minutes];
    const booking = '/book?minutes='+minutes+'&focus=internship';
    if (minutes !== lastMinutes) {
      time.value = '';
      lastMinutes = minutes;
      byId('package').textContent = minutes === 60
        ? 'Covers all three skills. Choose Intensive to add a mock interview with feedback and a second try.'
        : 'Includes all three skills plus a mock interview, follow-up questions, feedback and a second try.';
    }
    const slots = window.apertureTimes?.().filter(item => item.minutes === minutes);
    if (!slots) {
      action.setAttribute('href',booking);
      return;
    }
    const previous = time.value;
    const id = JSON.stringify(slots);
    if (signature !== id) {
      time.replaceChildren(new Option('Select a session time', ''));
      for (const entry of slots) {
        time.add(new Option(clock.format(entry.from), String(entry.from)));
      }
      if ([...time.options].some(option => option.value === previous)) time.value = previous;
      signature = id;
    }
    const selected = slots.find(entry => String(entry.from) === time.value);
    byId('calendar').hidden = !slots.length;
    const url = new URL(booking, location.href);
    if (selected) {
      url.searchParams.set('slot',selected.id);
      url.searchParams.set('start',String(selected.from));
    }
    action.setAttribute('href', slots.length ? url.pathname+url.search : email(minutes,price));
    action.firstElementChild.textContent = !slots.length ? 'Email to schedule' : selected ? 'Review this time' : 'Open booking calendar';
    byId('availability').textContent = !slots.length
      ? 'No '+minutes+'-minute times are listed. Email aperturelearning@proton.me for the next opening at $'+price+' USD.'
      : previous && !selected ? 'That time is no longer available. Choose another time.'
      : 'Review your time and terms before payment.';
  }
  byId('durations').hidden = false;
  byId('durations').addEventListener('change',update);
  time.addEventListener('change',update);
  window.addEventListener('pageshow',update);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
  action.addEventListener('click', e => {
    const target = action.href;
    update();
    if (target !== action.href) e.preventDefault();
  });
  update();
  window.setInterval(update,60000);
})();

// The dossier rotates independently of the paid appointment and practice focus.
(() => {
  'use strict';
  const root = document.getElementById('dossier');
  if (!root) return;
  const volumes = Array.from(root.querySelectorAll('.volume'));
  const samples = [
    ['The résumé bullet',root.querySelector('#volume-copy').textContent],
    ['The portfolio outline','Show the school’s electricity use, then compare sunny and cloudy days. Put the battery test beside the design you chose.'],
    ['The interview answer','“I first sized the battery for an average day. A cloudy-day test showed the lights could go out early, so I tested powering only the occupied rooms.”']
  ];
  let current = 0;
  function show(index,focus) {
    current = (index + volumes.length) % volumes.length;
    root.dataset.engaged = '';
    volumes.forEach((volume,i) => {
      volume.dataset.side = ['front','right','left'][(i-current+volumes.length)%volumes.length];
      volume.setAttribute('aria-pressed',String(i === current));
    });
    root.querySelector('#volume-title').textContent = samples[current][0];
    root.querySelector('#volume-copy').textContent = samples[current][1];
    root.querySelector('#vol-number').textContent = (current+1)+' / '+volumes.length;
    if (focus) volumes[current].focus({preventScroll:true});
  }
  volumes.forEach((book,i) => book.addEventListener('click',() => show(i,false)));
  root.querySelectorAll('[data-turn]').forEach(control => {
    control.addEventListener('click',() => show(current+Number(control.dataset.turn),false));
  });
  root.addEventListener('keydown',e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    show(e.key === 'Home' ? 0 : e.key === 'End' ? volumes.length-1 : current+(e.key === 'ArrowLeft' ? -1 : 1),true);
  });
  root.hidden = false;
})();
