// Program finder for /find. Four questions, then matched programs with public prices.
(() => {
  'use strict';
  const panel = document.getElementById('fpanel');
  if (!panel) return;
  const stepEl = document.getElementById('fstep');
  const barEl = document.getElementById('fbar');
  const restartEl = document.getElementById('frestart');
  const card = panel.closest('.fcard');

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const LABELS = {
    who: { child: 'For my child', self: 'For myself', org: 'For a team, school or business' },
    goal: {
      code: 'Games and apps', robotics: 'Robots and engineering', ai: 'AI, data and vision', prep: 'College and internships',
      school: 'School subject help', project: 'Deliver a real project',
      workshop: 'A team workshop or clinic', schoolprog: 'A school program', business: 'Plan a business project'
    },
    level: {
      new: 'New to coding', some: 'Some experience', advanced: 'Confident builder',
      team: 'Up to 10 people', cohort: 'A class or cohort', school: 'A whole school or company'
    },
    start: { camp: 'Start with a 3-day camp', coach: 'Start with 1:1 coaching', free: 'Start with a free project', unsure: 'Show the best fit', call: 'Book a short call', proposal: 'See partnership options', brief: 'Try the project planner' }
  };

  const STEPS = [
    {
      key: 'who',
      title: () => 'Who are you choosing for?',
      hint: () => 'This sets the right age range and format.',
      opts: () => [
        ['child', 'My child', 'Ages 7–17. Live online in a small group.'],
        ['self', 'Myself', 'A student choosing a next project.'],
        ['org', 'A team, school or business', 'Workshops, school programs or project planning.']
      ]
    },
    {
      key: 'goal',
      title: (a) => (a.who === 'org' ? 'What do you need?' : 'What do you want to build or achieve?'),
      hint: (a) => (a.who === 'org' ? 'We shape each program around your team or school.' : 'Pick the closest goal. You can compare every option after.'),
      opts: (a) => a.who === 'org' ? [
        ['workshop', 'A team workshop or clinic', 'A working session or interview practice for a team.'],
        ['schoolprog', 'A school program', 'A year of projects for a school or district.'],
        ['business', 'Plan a business project', 'A decision brief for a real launch, pilot or supplier choice.']
      ] : [
        ['code', 'Games and apps', 'Scratch, Python, PixelPAD and web projects.'],
        ['robotics', 'Robots and engineering', 'Rovers, satellites, smart cities and sensors.'],
        ['ai', 'AI, data and vision', 'Classifiers, signals and computer vision.'],
        ['prep', 'College and internships', 'Turn projects into strong applications and interviews.'],
        ['school', 'School subject help', 'Practice and tutoring for a skill gap.'],
        ['project', 'Deliver a real project', 'Planning, decisions and evidence.']
      ]
    },
    {
      key: 'level',
      title: (a) => (a.who === 'org' ? 'How many people are you planning for?' : 'How much coding experience is there?'),
      hint: (a) => (a.who === 'org' ? 'This helps us suggest the right format.' : 'There is no wrong answer. Every program starts with a working example.'),
      opts: (a) => a.who === 'org' ? [
        ['team', 'Up to 10 people', 'A small team or a single class.'],
        ['cohort', 'A class or cohort', 'A larger group with a shared goal.'],
        ['school', 'A whole school or company', 'A multi-class program or a wider rollout.']
      ] : [
        ['new', 'New to coding', 'First steps with blocks or a simple editor.'],
        ['some', 'Some experience', 'Finished a few Scratch or Python projects.'],
        ['advanced', 'Confident builder', 'Ready for data, algorithms or hardware.']
      ]
    },
    {
      key: 'start',
      title: (a) => (a.who === 'org' ? 'What is the next step?' : 'How would you like to start?'),
      hint: (a) => (a.who === 'org' ? 'Choose the closest option. You can change it after you see the matches.' : 'Pick the format that fits your week and your budget.'),
      opts: (a) => a.who === 'org' ? [
        ['call', 'Book a short call', 'Talk through your goal with Pratik.'],
        ['proposal', 'See partnership options', 'Compare pilots and school plans.'],
        ['brief', 'Try the project planner', 'A free planning tool for your team.']
      ] : [
        ['camp', 'A 3-day camp', 'From $149 · live online in a small group.'],
        ['coach', '1:1 coaching', 'From $250 · 60 or 90 minutes.'],
        ['free', 'A free project', 'Try a lab, studio or guide now.'],
        ['unsure', 'Show my best fit', 'Let the answers decide.']
      ]
    }
  ];

  const STUDENT_GOALS = ['code', 'robotics', 'ai', 'prep', 'school', 'project'];
  const ALL_LEVELS = ['new', 'some', 'advanced'];
  const ORG_LEVELS = ['team', 'cohort', 'school'];

  // Public program catalog. Prices match /pricing and the program pages.
  const PROGRAMS = [
    { kind: 'camp', kindLabel: 'Camp · 3 days', title: 'Scratch Arcade camp', href: '/camps?project=game', cta: 'See camps & dates', alt: ['Choose dates', '/pricing?camp=game#choose'],
      meta: 'Ages 7–11 · Beginner · $149 · Live online', desc: 'Build a three-level game a friend can play, test it and fix the first spot where a player gets stuck.', aud: 'student', goal: ['code'], level: ['new', 'some'], start: ['camp'], rank: 4 },
    { kind: 'camp', kindLabel: 'Camp · 3 days', title: 'Robot Delivery camp', href: '/camps?project=robot', cta: 'See camps & dates', alt: ['Choose dates', '/pricing?camp=robot#choose'],
      meta: 'Ages 9–14 · Intermediate · $179 · Live online', desc: 'Program a simulated rover to finish a delivery route, then test ten runs to find the turn that misses.', aud: 'student', goal: ['robotics', 'code'], level: ['new', 'some', 'advanced'], start: ['camp'], rank: 3 },
    { kind: 'camp', kindLabel: 'Camp · 3 days', title: 'AI Signal Lab camp', href: '/camps?project=ai', cta: 'See camps & dates', alt: ['Choose dates', '/pricing?camp=ai#choose'],
      meta: 'Ages 13–17 · Advanced · $199 · Live online', desc: 'Train a Python classifier, test how it handles missing data and investigate its false alarms.', aud: 'student', goal: ['ai', 'code'], level: ['some', 'advanced'], start: ['camp'], rank: 3 },
    { id: 'campsAll', kind: 'camp', kindLabel: 'Camp catalog', title: 'All 35 camp projects', href: '/camps?catalog=all', cta: 'Browse all 35 projects', alt: ['Compare camp prices', '/pricing#choose'],
      meta: 'Ages 7–17 · From $149 · 3 days live online', desc: 'Filter the full catalog by age, level and interest. Every project ends with a working demo and a short explanation.', aud: 'student', generic: true, goal: STUDENT_GOALS, level: ALL_LEVELS, start: ['camp'], rank: 1 },
    { kind: 'camp', kindLabel: 'Camp path · 12–18 hours', title: 'Two or three camp paths', href: '/pricing#paths', cta: 'Compare camp paths', alt: ['See membership', '/pricing#membership'],
      meta: '$328–$547 · Two or three camps', desc: 'Combine two or three projects that build on each other. Choose separate dates for each camp.', aud: 'student', goal: ['code', 'robotics', 'ai'], level: ['some', 'advanced'], start: ['camp'], rank: 0 },
    { kind: 'coach', kindLabel: 'Membership · Monthly', title: 'Project membership', href: '/pricing#membership', cta: 'See membership details', alt: ['Browse projects', '/guides'],
      meta: 'From $349/month · One project at a time', desc: 'Stay with one project and keep testing it with a coach each month instead of a single three-day camp.', aud: 'student', goal: ['code', 'robotics', 'ai', 'prep'], level: ALL_LEVELS, start: ['coach', 'unsure'], rank: 0 },
    { kind: 'coach', kindLabel: '1:1 coaching · 60 or 90 min', title: 'Internship prep', href: '/internship-prep', cta: 'See internship prep', alt: ['Book a session', '/book'],
      meta: '$250 · 60 min / $300 · 90 min · 1:1', desc: 'Turn a student project into a résumé bullet, a portfolio outline and a practiced interview answer.', aud: 'student', goal: ['prep'], level: ALL_LEVELS, start: ['coach', 'unsure'], rank: 2 },
    { kind: 'coach', kindLabel: '1:1 coaching · 60 min', title: 'College prep', href: '/college-prep', cta: 'See college prep', alt: ['Book a session', '/book?minutes=60&focus=college'],
      meta: '$250 · 60 min · 1:1', desc: 'Plan an activities entry, tell the story of a project and prepare for college application questions.', aud: 'student', goal: ['prep'], level: ALL_LEVELS, start: ['coach', 'unsure'], rank: 2 },
    { kind: 'coach', kindLabel: '1:1 session', title: 'Coaching session with Pratik', href: '/book', cta: 'Book a session', alt: ['See coaching', '/coaching'],
      meta: '$250 · 60 min / $300 · 90 min', desc: 'Bring a project, a school topic or an interview question. Choose a time and get a meeting link by email.', aud: 'student', goal: ['prep', 'school', 'project'], level: ALL_LEVELS, start: ['coach'], rank: 1 },
    { kind: 'free', kindLabel: 'School help', title: 'School subject help', href: '/school-help', cta: 'See school subject help', alt: ['Ask about tutoring', '/contact?topic=school'],
      meta: 'Free practice · Tutoring by request', desc: 'Try K–12 math, reading, writing, science and social studies practice, then ask about tutoring for a specific gap.', aud: 'student', goal: ['school'], level: ALL_LEVELS, start: ['coach', 'free', 'unsure'], rank: 2 },
    { id: 'studio', kind: 'free', kindLabel: 'Free · In the browser', title: 'Code Studio', href: '/studio', cta: 'Open Code Studio', alt: ['Try the six studios', '/studios'],
      meta: 'Free · Scratch, Python and PixelPAD', desc: 'Edit Scratch blocks, run Python and build PixelPAD projects in the browser. No account needed.', aud: 'student', goal: ['code', 'ai'], level: ALL_LEVELS, start: ['free', 'unsure'], rank: 2 },
    { id: 'guides', kind: 'free', kindLabel: 'Free · Self-paced', title: 'Project catalog', href: '/guides', cta: 'Open the project catalog', alt: ['See your learning map', '/school-map'],
      meta: 'Free · 143 project guides', desc: 'Search every Aperture project by subject and level. Each guide has a task, a test and a way to show your work.', aud: 'student', generic: true, goal: STUDENT_GOALS, level: ALL_LEVELS, start: ['free', 'unsure'], rank: 1 },
    { kind: 'free', kindLabel: 'Free · 3D robot lab', title: 'Skyline Robotics', href: '/robotics', cta: 'Drive the robot', alt: ['See all studios', '/studios'],
      meta: 'Free · Runs in your browser', desc: 'Drive a six-wheeled delivery robot across a rooftop city, adjust a route and explain what changed.', aud: 'student', goal: ['robotics'], level: ALL_LEVELS, start: ['free'], rank: 1 },
    { kind: 'free', kindLabel: 'Free · 45-minute lab', title: 'Rover Rescue Mission', href: '/engineering', cta: 'Open the rover lab', alt: ['Try it in 3D', '/rover-lab'],
      meta: 'Free · Engineering lab', desc: 'Trace a path on a changing map, add up terrain costs and compare a Python run with a simulated drive.', aud: 'student', goal: ['robotics', 'code'], level: ['some', 'advanced'], start: ['free'], rank: 1 },
    { kind: 'free', kindLabel: 'Free · No account', title: 'Project planner', href: '/project-planner', cta: 'Open the project planner', alt: ['Try the launch simulator', '/launch-simulator'],
      meta: 'Free · Plan, track and export', desc: 'Set a pace, choose working days and plan milestones. Export the plan when it is ready.', aud: 'student', goal: ['project', 'prep'], level: ALL_LEVELS, start: ['free', 'unsure'], rank: 1 },
    { id: 'workshop', kind: 'team', kindLabel: 'Team session · Custom quote', title: 'Team workshops and interview clinics', href: '/programs', cta: 'Plan a team session', alt: ['Work with Aperture', '/partnerships'],
      meta: 'Custom quote · Small group or team', desc: 'Plan a working session for your team, practice interviews in a small group or set up a weekly coding coach.', aud: 'org', goal: ['workshop'], level: ORG_LEVELS, start: ['call', 'proposal', 'unsure'], rank: 3 },
    { id: 'schoolPartner', kind: 'team', kindLabel: 'School program · Annual', title: 'School and industry partnerships', href: '/partnerships', cta: 'Explore partnerships', alt: ['See school pricing', '/pricing#schools'],
      meta: 'Schools from $4,800/year · Pilots by quote', desc: 'Explore a project pilot for your school, district or company. Compare example projects and choose a review plan.', aud: 'org', goal: ['schoolprog'], level: ORG_LEVELS, start: ['call', 'proposal', 'unsure'], rank: 3 },
    { id: 'businessPlan', kind: 'team', kindLabel: 'Project brief · By request', title: 'Business project brief', href: '/project-management', cta: 'See project planning', alt: ['Try the launch simulator', '/launch-simulator'],
      meta: 'Decision brief · By request', desc: 'Compare timelines, estimate the cost of a delay, check the evidence and export a recommendation for a real project.', aud: 'org', goal: ['business'], level: ORG_LEVELS, start: ['brief', 'call', 'proposal', 'unsure'], rank: 3 }
  ];

  const answers = {};
  let step = 0;
  let showingResults = false;

  function validOpts(def) {
    return typeof def.opts === 'function' ? def.opts(answers) : def.opts;
  }

  function prune() {
    for (let i = 0; i < STEPS.length; i++) {
      const def = STEPS[i];
      if (!(def.key in answers)) continue;
      if (!validOpts(def).some((o) => o[0] === answers[def.key])) delete answers[def.key];
    }
  }

  function syncUrl() {
    const p = new URLSearchParams();
    for (const def of STEPS) if (def.key in answers) p.set(def.key, answers[def.key]);
    const q = p.toString();
    history.replaceState(null, '', location.pathname + (q ? '?' + q : ''));
  }

  function focusAndReveal(reveal = true) {
    const h = panel.querySelector('.fq-title');
    if (h) h.focus({ preventScroll: true });
    if (reveal && card && card.scrollIntoView) card.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  function renderQuestion(reveal = true) {
    showingResults = false;
    const def = STEPS[step];
    const opts = validOpts(def);
    const title = typeof def.title === 'function' ? def.title(answers) : def.title;
    const hint = typeof def.hint === 'function' ? def.hint(answers) : def.hint;
    const current = answers[def.key];
    stepEl.textContent = 'Question ' + (step + 1) + ' of 4';
    barEl.className = 's' + (step + 1);
    restartEl.hidden = step === 0;
    panel.innerHTML =
      '<h2 class="fq-title" tabindex="-1">' + esc(title) + '</h2>' +
      '<p class="fhint">' + esc(hint) + '</p>' +
      '<div class="fopts" role="group" aria-label="' + esc(title) + '">' +
      opts.map(([v, label, desc], i) =>
        '<button type="button" class="fopt" data-v="' + esc(v) + '" aria-pressed="' + (current === v) + '">' +
          '<span class="fkey" aria-hidden="true">' + String.fromCharCode(65 + i) + '</span>' +
          '<span class="ftxt"><strong>' + esc(label) + '</strong><small>' + esc(desc) + '</small></span>' +
          '<span class="farr" aria-hidden="true">→</span>' +
        '</button>').join('') +
      '</div>' +
      '<div class="fnav">' + (step > 0 ? '<button type="button" class="fback" id="fback">← Previous question</button>' : '') + '</div>' +
      (step === 0 ? '<p class="fnote">No email. Nothing is saved. Your answers stay in this browser.</p>' : '');
    focusAndReveal(reveal);
  }

  function recommend(a) {
    const aud = a.who === 'org' ? 'org' : 'student';
    const scored = [];
    for (const p of PROGRAMS) {
      if (p.aud !== aud) continue;
      const goalHit = p.goal.includes(a.goal);
      const startHit = p.start.includes(a.start);
      // A specific camp only shows for its own goal. Other formats may still appear as a different way to start.
      if (!goalHit && (!startHit || p.kind === 'camp')) continue;
      // Catalog entries are a fallback: they only show when the user asked for that kind of start.
      if (p.generic && !startHit) continue;
      // Goal and start are the main signals. Level is a small bonus. Generic catalogs score at half weight,
      // so a specific program that fits the goal and the start always comes first.
      // Entries that only match the start (not the goal) are shown as a different way to start, at lower weight.
      const w = p.generic ? 0.5 : goalHit ? 1 : 0.6;
      const s = w * ((goalHit ? 12 : 0) + (startHit ? 8 : 0) + (p.level.includes(a.level) ? 3 : 0));
      scored.push([s + p.rank, p]);
    }
    scored.sort((x, y) => y[0] - x[0] || x[1].title.localeCompare(y[1].title));
    const out = [];
    for (const [, p] of scored) {
      if (out.length >= 3) break;
      if (p.kind === 'camp' && out.filter((o) => o.kind === 'camp').length >= 2) continue;
      if (out.includes(p)) continue;
      out.push(p);
    }
    if (out.length < 2) {
      const fallbackIds = aud === 'org' ? ['workshop', 'schoolPartner', 'businessPlan'] : ['campsAll', 'guides', 'studio'];
      for (const id of fallbackIds) {
        const p = PROGRAMS.find((x) => x.id === id);
        if (p && !out.includes(p)) out.push(p);
        if (out.length >= 3) break;
      }
    }
    return out.slice(0, 3);
  }

  function showResults() {
    showingResults = true;
    const picks = recommend(answers);
    stepEl.textContent = 'Your matches';
    barEl.className = 's4';
    restartEl.hidden = false;
    const chips = STEPS.map((def) => [def.key, LABELS[def.key][answers[def.key]]]).filter(([, c]) => Boolean(c));
    panel.innerHTML =
      '<h2 class="fq-title" tabindex="-1">' + (picks.length === 1 ? 'One program fits.' : 'Programs that fit your answers.') + '</h2>' +
      '<p class="fhint" id="fyour">Your answers. Select one to change it.</p>' +
      '<div class="fchips" aria-labelledby="fyour">' + chips.map(([key, c]) => '<button type="button" class="fchip fchip-btn" data-edit="' + key + '" title="Change this answer">' + esc(c) + '</button>').join('') + '</div>' +
      '<ol class="fresults">' +
      picks.map((p, i) =>
        '<li class="fmatch">' +
          '<div class="fmatch-top">' + (i === 0 ? '<span class="fbest">Best match</span>' : '') + '<span class="fkind">' + esc(p.kindLabel) + '</span></div>' +
          '<h3>' + esc(p.title) + '</h3>' +
          '<p class="fblurb">' + esc(p.desc) + '</p>' +
          '<p class="fmeta">' + esc(p.meta) + '</p>' +
          '<div class="fmatch-actions"><a class="fgo" href="' + esc(p.href) + '">' + esc(p.cta) + ' →</a>' +
          (p.alt ? '<a class="falt" href="' + esc(p.alt[1]) + '">' + esc(p.alt[0]) + '</a>' : '') + '</div>' +
        '</li>').join('') +
      '</ol>' +
      '<div class="fnext"><h3>Compare before you choose</h3><div class="fnext-links">' +
      '<a href="/pricing">All prices →</a><a href="/camps">All 35 camp projects →</a><a href="/guides">Project catalog →</a><a href="/book">Book a session →</a>' +
      '</div></div>';
    focusAndReveal();
  }

  function advance() {
    prune();
    const next = STEPS.findIndex((def) => !(def.key in answers));
    if (next === -1) { step = STEPS.length - 1; syncUrl(); showResults(); }
    else { step = next; syncUrl(); renderQuestion(); }
  }

  function reset() {
    for (const def of STEPS) delete answers[def.key];
    step = 0;
    showingResults = false;
    syncUrl();
    renderQuestion();
  }

  panel.addEventListener('click', (e) => {
    const opt = e.target.closest('.fopt');
    if (opt) {
      answers[STEPS[step].key] = opt.dataset.v;
      advance();
      return;
    }
    const edit = e.target.closest('[data-edit]');
    if (edit) {
      const i = STEPS.findIndex((def) => def.key === edit.dataset.edit);
      if (i >= 0) {
        // Clear only this answer. Later answers stay, so picking a new one returns to the matches.
        delete answers[edit.dataset.edit];
        step = i;
        syncUrl();
        renderQuestion();
      }
      return;
    }
    if (e.target.closest('#fback')) { step = Math.max(0, step - 1); renderQuestion(); return; }
  });
  restartEl.addEventListener('click', reset);

  // Deep links: /find?who=child&goal=robotics&level=new&start=camp
  (function init() {
    const params = new URLSearchParams(location.search);
    for (let i = 0; i < STEPS.length; i++) {
      const def = STEPS[i];
      const v = params.get(def.key);
      if (!v) break;
      if (!validOpts(def).some((o) => o[0] === v)) break;
      answers[def.key] = v;
    }
    prune();
    const firstOpen = STEPS.findIndex((def) => !(def.key in answers));
    if (firstOpen === -1) { showResults(); }
    else { step = firstOpen; renderQuestion(false); }
    const query = params.get('q');
    if (query && window.aperturePlus && typeof window.aperturePlus.open === 'function') window.aperturePlus.open(query);
  })();
})();
