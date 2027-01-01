/* Aperture hero A/B test — zero external services.
 * Assignment: a random UUID is stored in localStorage and hashed (FNV-1a,
 * mod 3) to pick one of three hero headlines. The chosen variant is stored so
 * it stays stable across reloads. Assignment and CTA clicks are logged to
 * localStorage, logged to the console, and dispatched as `aperture:ab`
 * CustomEvents. See README.md ("Hero A/B test") for aggregation. */
(() => {
  'use strict';
  if (window.__apertureAB) return;

  const ID_KEY = 'aperture_ab_id_v1';
  const VARIANT_KEY = 'aperture_ab_variant_v1';
  const EVENTS_KEY = 'aperture_ab_events_v1';
  const MAX_EVENTS = 500;

  const VARIANTS = {
    current: { headline: 'Build it. Test it.<br>Show how it works.' },
    outcome: { headline: 'Your child ships a working project in 3 days.' },
    proof: { headline: 'Live camps from $149 — taught by a former coding-school director.' },
    spark: { headline: 'Turn screen time into code they are proud of.' },
    future: { headline: 'Code your future today — camps from $149.' },
    fan86266: { headline: 'Kids coding projects from $149 at Aperture School of Technology' },
    fan88083: { headline: 'Hands-on coding camps for kids from $149' },
    fan88230: { headline: 'Turn Curious Kids Into Confident Coders at Aperture School of Technology' },
    fan90083: { headline: 'Code Your Future with Hands-On Kids Coding Camps' },
    fan90476: { headline: 'Ignite your child\'s creativity through code at Aperture School of Technology' },
    fan92301: { headline: 'Unlock Your Childs Creative Potential at Aperture School of Technology' },
    fan94226: { headline: 'Build your future one line of code at a time at Aperture School of Technology' },
    fan96154: { headline: 'Aperture School of Technology empowers young minds to build the future through code' },
    fan98062: { headline: 'Unlock your childs potential with coding camps at Aperture School of Technology' },
    fan99986: { headline: 'Unlock Your Child\'s Potential at Aperture School of Technology' },
    fan1842: { headline: 'Unlock your child\'s creativity through code at Aperture School of Technology' },
    fan3686: { headline: 'Ignite your child\'s creativity with hands-on coding at Aperture School of Technology' },
    fan5562: { headline: 'Aperture School of Technology Where Kids Build Through Coding' },
    fan7426: { headline: 'Build the Future One Line of Code at a Time at Aperture School of Technology' },
    fan9282: { headline: 'Unlock Your Child\'s Potential at Aperture School of Technology from $149' },
    fan11202: { headline: 'Empower Your Child to Build the Future at Aperture School of Technology' },
    fan13054: { headline: 'Build Tomorrow\'s Skills Today at Aperture School of Technology from $149' },
    fan14887: { headline: 'Build the Future One Line of Code at a Time with Aperture School of Technology' },
    fan16842: { headline: 'Unlock Your Childs Digital Potential At Aperture School of Technology' },
    fan18702: { headline: 'Turn Screen Time Into Skill Time at Aperture School of Technology' },
    fan20562: { headline: 'Level up your child\'s future with Aperture School of Technology' },
    fan22462: { headline: 'Turn screen time into skill time with Aperture School of Technology' },
    fan24282: { headline: 'Code Your Child\'s Future with Aperture School of Technology' },
    fan26146: { headline: 'Turn screen time into skill time with expert-led coding camps at Aperture School of Technology' },
    fan28003: { headline: 'Aperture School of Technology Makes Coding Fun for Kids' },
    fan29906: { headline: 'Start Coding Adventures at Aperture School of Technology' },
    fan31789: { headline: 'Aperture School of Technology: Ignite Your Child\'s Passion for Coding' },
    fan33633: { headline: 'Unlock Your Child\'s Potential at Aperture School of Technology' },
    fan35557: { headline: 'Turn Your Child Into a Creator at Aperture School of Technology' },
    fan39286: { headline: 'Unlock your child\'s digital potential at Aperture School of Technology' },
    fan42976: { headline: 'Start Your Coding Journey at Aperture School of Technology' },
    fan46726: { headline: 'Turn Your Curiosity Into Code at Aperture School of Technology' },
    fan48586: { headline: 'Unlock Your Potential at Aperture School of Technology Coding Camp' },
    fan52426: { headline: 'Unlock your childs potential with hands-on coding camps starting at 149' },
    fan54299: { headline: 'Aperture School of Technology: Ignite Your Child\'s Digital Potential' },
    fan58010: { headline: 'Turn Your Child\'s Imagination Into Real Apps at Aperture School of Technology' },
    fan59838: { headline: 'Build Your First Game at Aperture School of Technology Starting at $149' },
    fan61727: { headline: 'Empower your child to build tomorrow with Aperture School of Technology' },
    fan63643: { headline: 'Turn screen time into tech skills at Aperture School of Technology' },
    fan65562: { headline: 'Empower Your Child to Create Their Own Digital World at Aperture School of Technology' },
    fan67457: { headline: 'Unlock Your Child\'s Potential at Aperture School of Technology' },
    fan69263: { headline: 'Unlock your child\'s creativity through code at Aperture School of Technology' },
    fan71078: { headline: 'Unlock your childs potential with coding at Aperture School of Technology' },
    fan72937: { headline: 'Build the Future with Coding Courses at Aperture School of Technology' },
    fan74782: { headline: 'Unlock Your Child\'s Potential Through Coding at Aperture School of Technology' },
    fan76620: { headline: 'Empower Your Child With Coding Skills at Aperture School of Technology' },
    fan78462: { headline: 'Unlock Your Potential with Code at Aperture School of Technology' },
    fan82182: { headline: 'Unlock your child\'s digital potential at Aperture School of Technology' },
    fan84033: { headline: 'Unlock Your Child\'s Potential at Aperture School of Technology' },
    fan85902: { headline: 'Unlock your child\'s creativity through code at Aperture School of Technology' },
    fan87728: { headline: 'Turn screen time into serious skills at Aperture School of Technology' },
    fan89562: { headline: 'Build Your Child\'s Future Through Code at Aperture School of Technology' },
    fan91482: { headline: 'Build the future with hands-on coding at Aperture School of Technology' },
    fan93308: { headline: 'Unlock Your Child\'s Potential at Aperture School of Technology Starting at $149' },
    fan95262: { headline: 'Unlock your childs potential with coding camps from Aperture School of Technology' },
    fan97187: { headline: 'Unlock your childs potential with hands-on coding camps' },
    fan98986: { headline: 'Aperture School of Technology: Empowering Kids Through Code' },
    fan951: { headline: 'Unlock your child\'s creativity through code at Aperture School of Technology' },
    fan2796: { headline: 'Spark Your Child\'s Creativity with Coding at Aperture School of Technology' },
    fan4746: { headline: 'Coding Camps Kids Love at Aperture School of Technology' },
    fan6602: { headline: 'Turn screen time into coding skills at Aperture School of Technology starting at $149' },
    fan8453: { headline: 'Turn Your Child\'s Screen Time Into Real Coding Skills' },
    fan10322: { headline: 'Turn Screen Time Into Future Skills With Aperture School of Technology' },
    fan12242: { headline: 'Unlock Your Child\'s Future at Aperture School of Technology' },
    fan14161: { headline: 'Empower your child to code the future at Aperture School of Technology' },
    fan16075: { headline: 'Turn Screen Time Into Real Tech Skills at Aperture School of Technology' },
    fan17916: { headline: 'Turn screen time into valuable coding skills at Aperture School of Technology' },
    fan19743: { headline: 'Turn your child\'s passion into digital skills at Aperture School of Technology' },
    fan21662: { headline: 'Interactive coding camps for kids at Aperture School of Technology' },
    fan23522: { headline: 'Build real-world projects and master coding at Aperture School of Technology' },
    fan25382: { headline: 'Unlock your childs potential with project-based coding at Aperture School of Technology' },
    fan27242: { headline: 'Inspire Your Child Through Hands-On Coding at Aperture School of Technology' },
    fan29092: { headline: 'Unlock Your Child\'s Creativity Through Code at Aperture School of Technology' },
    fan30957: { headline: 'Turn your child\'s imagination into code at Aperture School of Technology' },
    fan32882: { headline: 'Unlock Your Child\'s Potential at Aperture School of Technology' },
    fan34742: { headline: 'Unlock your childs potential with Aperture School of Technology coding camps' },
    fan36602: { headline: 'Spark Your Child\'s Creativity at Aperture School of Technology' },
    fan38463: { headline: 'Turn curiosity into code with Aperture School of Technology' },
    fan42175: { headline: 'Learn to Code and Create at Aperture School of Technology' },
    fan43998: { headline: 'Turn Screen Time Into Coding Skills at Aperture School of Technology' },
    fan45886: { headline: 'Turn Screen Time into Skills at Aperture School of Technology' },
    fan47758: { headline: 'Build Your Future One Line of Code at a Time' },
    fan49681: { headline: 'Turn your childs curiosity into code at Aperture School of Technology' },
    fan51548: { headline: 'Aperture School of Technology Teaches Kids to Build and Create with Code' },
    fan53466: { headline: 'Unlock your childs potential with hands-on coding at Aperture School of Technology' },
    fan55323: { headline: 'Build Projects and Master Coding at Aperture School of Technology' },
    fan57238: { headline: 'Aperture School of Technology: Where Kids Turn Imagination into Code' },
    fan59134: { headline: 'Turn screen time into lifelong skills at Aperture School of Technology' },
    fan61023: { headline: 'Unlock Your Child\'s Potential Through Code at Aperture School of Technology' },
    fan62939: { headline: 'Aperture School of Technology: Empowering Young Creators Through Code' },
    fan64798: { headline: 'Unlock your childs potential at Aperture School of Technology' },
    fan66719: { headline: 'Unlock Your Child\'s Potential at Aperture School of Technology' },
    fan68559: { headline: 'Aperture School of Technology: Turning Curious Kids into Creative Coders' },
    fan70375: { headline: 'Ignite your childs potential with coding camps at Aperture School of Technology' },
    fan72299: { headline: 'Unlock Your Child\'s Potential at Aperture School of Technology. Programs start at $149' },
    fan76084: { headline: 'Master New Skills With Hands-On Coding at Aperture School of Technology' },
    fan77935: { headline: 'Turn Screen Time Into Skill Building at Aperture School of Technology' },
    fan79774: { headline: 'Transform Screen Time Into Skill Time at Aperture School of Technology' },
    fan81621: { headline: 'Aperture School of Technology: Turning Curiosity Into Code' },
    fan85366: { headline: 'Start Your Coding Journey Today at Aperture School of Technology' },
    fan89109: { headline: 'Turn your childs curiosity into real code at Aperture School of Technology' },
    fan90958: { headline: 'Turn Screen Time Into Real Coding Skills at Aperture School of Technology' },
    fan92879: { headline: 'Aperture School of Technology: Kids Code with Confidence' },
    fan94809: { headline: 'Aperture School of Technology: Code Your Child\'s Future' },
    fan96726: { headline: 'Kids Code Confidently with Aperture School of Technology' },
    fan98528: { headline: 'Turn Screen Time Into Real Skills at Aperture School of Technology' },
    fan440: { headline: 'Aperture School of Technology: Code Your Future Today' },
    fan4263: { headline: 'Aperture School of Technology: Ignite Your Child\'s Imagination Through Code' },
    fan6144: { headline: 'Master Real Skills with Hands-On Coding at Aperture School of Technology' },
    fan8011: { headline: 'Unlock Your Child\'s Potential at Aperture School of Technology' },
    fan9828: { headline: 'Aperture School of Technology: Empowering Young Creators Through Hands-On Coding' },
    fan13638: { headline: 'Turn Your Child Into a Creator at Aperture School of Technology Starting at $149' },
    fan15494: { headline: 'Transform Screen Time Into Real World Skills at Aperture School of Technology' },
    fan17415: { headline: 'Start Your Coding Adventure with Aperture School of Technology' },
    fan19229: { headline: 'Unlock Creative Potential Through Code at Aperture School of Technology' },
    fan21136: { headline: 'Turn passion into progress with coding classes at Aperture School of Technology' },
    fan26835: { headline: 'Build Your Child\'s Future Through Coding at Aperture School of Technology' },
    fan28694: { headline: 'Unlock Your Childs Potential Through Code at Aperture School of Technology' },
    fan32438: { headline: 'Transform Creativity into Code at Aperture School of Technology' },
    fan34305: { headline: 'Unlock your child\'s potential through coding at Aperture School of Technology' },
    fan36194: { headline: 'Empower Your Child to Create the Future at Aperture School of Technology' },
    fan38119: { headline: 'Turn playtime into powerful coding skills at Aperture School of Technology' },
    fan40038: { headline: 'Build the Future One Line of Code at a Time' },
    fan41954: { headline: 'Aperture School of Technology: Ignite Your Child\'s Imagination Through Code' },
    fan43814: { headline: 'Build Your First Project at Aperture School of Technology' },
    fan45717: { headline: 'Build Real Projects and New Skills at Aperture School of Technology' },
    fan47632: { headline: 'Unlock Your Childs Potential Through Coding at Aperture School of Technology' },
  };
  const ORDER = ['current', 'outcome', 'proof', 'spark', 'future', 'fan86266', 'fan88083', 'fan88230', 'fan90083', 'fan90476', 'fan92301', 'fan94226', 'fan96154', 'fan98062', 'fan99986', 'fan1842', 'fan3686', 'fan5562', 'fan7426', 'fan9282', 'fan11202', 'fan13054', 'fan14887', 'fan16842', 'fan18702', 'fan20562', 'fan22462', 'fan24282', 'fan26146', 'fan28003', 'fan29906', 'fan31789', 'fan33633', 'fan35557', 'fan39286', 'fan42976', 'fan46726', 'fan48586', 'fan52426', 'fan54299', 'fan58010', 'fan59838', 'fan61727', 'fan63643', 'fan65562', 'fan67457', 'fan69263', 'fan71078', 'fan72937', 'fan74782', 'fan76620', 'fan78462', 'fan82182', 'fan84033', 'fan85902', 'fan87728', 'fan89562', 'fan91482', 'fan93308', 'fan95262', 'fan97187', 'fan98986', 'fan951', 'fan2796', 'fan4746', 'fan6602', 'fan8453', 'fan10322', 'fan12242', 'fan14161', 'fan16075', 'fan17916', 'fan19743', 'fan21662', 'fan23522', 'fan25382', 'fan27242', 'fan29092', 'fan30957', 'fan32882', 'fan34742', 'fan36602', 'fan38463', 'fan42175', 'fan43998', 'fan45886', 'fan47758', 'fan49681', 'fan51548', 'fan53466', 'fan55323', 'fan57238', 'fan59134', 'fan61023', 'fan62939', 'fan64798', 'fan66719', 'fan68559', 'fan70375', 'fan72299', 'fan76084', 'fan77935', 'fan79774', 'fan81621', 'fan85366', 'fan89109', 'fan90958', 'fan92879', 'fan94809', 'fan96726', 'fan98528', 'fan440', 'fan4263', 'fan6144', 'fan8011', 'fan9828', 'fan13638', 'fan15494', 'fan17415', 'fan19229', 'fan21136', 'fan26835', 'fan28694', 'fan32438', 'fan34305', 'fan36194', 'fan38119', 'fan40038', 'fan41954', 'fan43814', 'fan45717', 'fan47632'];

  // FNV-1a 32-bit hash. UUIDs are uniform, so hash % 3 is uniform too.
  function hash(text) {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  function newId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
  }

  function variantFor(id) {
    return ORDER[hash(id) % ORDER.length];
  }

  // localStorage can throw (private mode, blocked storage); keep going in memory.
  function read(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function write(key, value) {
    try { window.localStorage.setItem(key, value); return true; } catch (e) { return false; }
  }

  let id = read(ID_KEY);
  let isNew = false;
  if (!id) {
    id = newId();
    isNew = true;
    write(ID_KEY, id);
  }

  let variant = read(VARIANT_KEY);
  if (!variant || !VARIANTS[variant]) {
    variant = variantFor(id);
    write(VARIANT_KEY, variant);
  }

  function events() {
    try {
      const list = JSON.parse(read(EVENTS_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function log(type, extra) {
    const event = Object.assign({ type: type, variant: variant, id: id, ts: Date.now(), path: location.pathname }, extra || {});
    const list = events();
    list.push(event);
    if (list.length > MAX_EVENTS) list.splice(0, list.length - MAX_EVENTS);
    write(EVENTS_KEY, JSON.stringify(list));
    try { console.info('[aperture-ab]', event); } catch (e) { /* console unavailable */ }
    try { document.dispatchEvent(new CustomEvent('aperture:ab', { detail: event })); } catch (e) { /* CustomEvent unavailable */ }
    return event;
  }

  function report() {
    const rows = {};
    ORDER.forEach((name) => { rows[name] = { impressions: 0, visitors: 0, clicks: 0, ctr: 0, ctas: {} }; });
    const seen = {};
    const list = events();
    list.forEach((event) => {
      const row = rows[event.variant];
      if (!row) return;
      if (event.type === 'assign') {
        row.impressions += 1;
        const key = event.variant + ':' + event.id;
        if (event.id && !seen[key]) { seen[key] = true; row.visitors += 1; }
      } else if (event.type === 'cta_click') {
        row.clicks += 1;
        const cta = event.cta || 'cta';
        row.ctas[cta] = (row.ctas[cta] || 0) + 1;
      }
    });
    ORDER.forEach((name) => {
      const row = rows[name];
      row.ctr = row.impressions ? Math.round((row.clicks / row.impressions) * 10000) / 10000 : 0;
    });
    return { variant: variant, id: id, events: list.length, variants: rows };
  }

  function apply() {
    const hero = document.querySelector('#enroll');
    if (hero) hero.setAttribute('data-ab-variant', variant);
    const headline = document.querySelector('[data-ab-headline]') || document.querySelector('#enroll .en-story h1, #enroll .en-story h2');
    if (headline) headline.innerHTML = VARIANTS[variant].headline;
  }

  function wireCtas() {
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target.closest('[data-ab-cta]') : null;
      if (!target) return;
      log('cta_click', { cta: target.getAttribute('data-ab-cta') || 'cta', href: target.getAttribute('href') || '' });
    }, true);
  }

  document.documentElement.setAttribute('data-ab-variant', variant);
  window.__apertureVariant = variant;
  window.__apertureAB = {
    variant: variant,
    id: id,
    variants: ORDER.slice(),
    events: events,
    report: report,
  };

  function init() {
    apply();
    wireCtas();
    log('assign', { new: isNew });
  }

  // Swap the headline as soon as the hero markup exists (the script sits right
  // after the hero), then wire CTAs and log the assignment once the DOM is ready.
  apply();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();