// Assemble only the short film. No binding for booking data is used here.
// The build fills in the measured file size and a versioned basename.

// Standalone Cloudflare Pages advanced-mode module. Only public RSA material belongs here.
const LIMIT = 4096;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const KEY_ID = /^[A-Za-z0-9_-]{24}$/;
const KEYS = ['v','keyId','id','wrappedKey','iv','ciphertext'];

function reply(status, value, headers={}) {
  return new Response(JSON.stringify(value), {status,headers:{
    'Content-Type':'application/json; charset=utf-8',
    'Cache-Control':'private, no-store',
    'Referrer-Policy':'no-referrer',
    'Strict-Transport-Security':'max-age=31536000',
    'Content-Security-Policy':"default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
    'X-Frame-Options':'DENY',
    'X-Content-Type-Options':'nosniff',
    'Cross-Origin-Resource-Policy':'same-origin',
    ...headers
  }});
}
// Only fixed categories. Never log a request, origin, identifier, payload or exception.
const fail = (status,error) => {
  if (status===503 || status===403 || status===413) {
    console.warn(JSON.stringify({event:'booking_boundary',status,
      outcome:status===503?'unavailable':status===403?'denied':'oversize'}));
  }
  return reply(status,{error});
};
const unavailable = () => fail(503,'unavailable');

function exact(obj,keys) {
  return obj && typeof obj==='object' && !Array.isArray(obj)
    && Object.keys(obj).length===keys.length && keys.every(key=>Object.hasOwn(obj,key));
}

function decode(s,min,max=min) {
  if (typeof s!=='string' || s.length>Math.ceil(max*4/3) || !/^[A-Za-z0-9_-]+$/.test(s)) return null;
  try {
    const data=atob(s.replace(/-/g,'+').replace(/_/g,'/'));
    if (data.length<min || data.length>max) return null;
    const canonical=btoa(data).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    return canonical===s ? data : null;
  } catch {return null;}
}

async function configure() {
  // The placeholder is resolved inside this function so missing provisioning fails closed.
  const config = {"keyId":"OWoAa_vRXVl2MvbGqT3LWN-_","publicKey":{"kty":"RSA","n":"iDF5WeyM527WgqWBKfoxhu9uCUFrTmRlV5n8tvbUpcwl1m1oRvc8vcX9OpnAIl4MIhR_whwTtmMsNwR9nrZpvvTpjW9pf4k7fo_vXojsA9I1M0FUL2ujxOAs2hDDmcUuWfSwL_pBxoYai2TFFzUSeBIr51XyVKoDW1WpEO2L2LC8wbiSIZmMDTC1d1_o4J9L3QMqro2FZqWW3BMpHEEyysCtQKUVqMkxvP7qhjaAJ6TZJ_JQQB6JtLpBrFGA-Hyiv6bjovw5pxBhkujrUxdg_OtPRFvcamF5KgG6xy3miRLRpb-sMZldphK9YV2oafI1-OUH6OwbRY6Z5boakm6A-F8RlaF3KMRAOyLwJmZ1rruLb5-6XY4XA19RL7O4ib2c_QdtBNT3_K5tWaptO_PINxiEzmZs4Hwf1EGEzP5qZM_XaMGcvQ5Tf0K4K2xx3qgAppbTyi-qo9w8s8-9huMQmwAmSFFYenGYhKg27lJpazAg6fZni_ZY9gbBn4TsvFm9","e":"AQAB"}};
  if (!exact(config,['keyId','publicKey']) || typeof config.keyId!=='string' || !KEY_ID.test(config.keyId)) return null;
  const jwk=config.publicKey;
  if (!jwk || typeof jwk!=='object' || jwk.kty!=='RSA' || jwk.e!=='AQAB') return null;
  if (!Object.keys(jwk).every(k=>['kty','n','e','alg','use','key_ops','ext','kid'].includes(k))) return null;
  if (jwk.alg!==undefined && jwk.alg!=='RSA-OAEP-256') return null;
  if (jwk.use!==undefined && jwk.use!=='enc') return null;
  if (jwk.key_ops!==undefined && (!Array.isArray(jwk.key_ops) || !jwk.key_ops.includes('wrapKey')
      || jwk.key_ops.some(op=>!['encrypt','wrapKey'].includes(op)))) return null;
  const n=decode(jwk.n,256,512);
  if (!n || ![256,384,512].includes(n.length) || n.charCodeAt(0)<128 || !(n.charCodeAt(n.length-1)&1)) return null;
  const publicKey={kty:'RSA',n:jwk.n,e:'AQAB'};
  await crypto.subtle.importKey('jwk',publicKey,{name:'RSA-OAEP',hash:'SHA-256'},false,['wrapKey']);
  return {keyId:config.keyId, publicKey, modulusBytes:n.length};
}
let keyPromise;

async function readEnvelope(request) {
  const type=request.headers.get('content-type')||'';
  if (!/^application\/json(?:\s*;\s*charset\s*=\s*(?:utf-8|"utf-8"))?$/i.test(type.trim()) ||
      !/^(?:identity)?$/i.test(request.headers.get('content-encoding')||'')) return fail(415,'json_required');
  const length=request.headers.get('content-length');
  if (length!==null && (!/^\d+$/.test(length)||Number(length)>LIMIT)) return fail(413,'too_large');
  if (!request.body) return fail(400,'invalid_request');
  const reader=request.body.getReader();
  const buffer=new Uint8Array(LIMIT);
  let offset=0;
  try {
    for (;;) {
      const {done,value}=await reader.read();
      if (done) break;
      if (offset+value.byteLength>LIMIT) {
        reader.cancel().catch(()=>{});
        return fail(413,'too_large');
      }
      buffer.set(value,offset);
      offset+=value.byteLength;
    }
    const raw=new TextDecoder('utf-8',{fatal:true}).decode(buffer.subarray(0,offset));
    // The only accepted values are v=1 and URL-safe strings. No value contains ':'.
    // Six separators plus strict keys also rule out duplicate member names.
    const message=JSON.parse(raw);
    if (!exact(message,KEYS) || raw.split(':').length!==KEYS.length+1) return fail(400,'invalid_request');
    return message;
  } catch {return fail(400,'invalid_request');}
  finally {reader.releaseLock();}
}

async function store(db,body,key) {
  if (body.v!==1 || typeof body.id!=='string' || !UUID.test(body.id) ||
      typeof body.keyId!=='string' || !KEY_ID.test(body.keyId)) return fail(422,'invalid_envelope');
  const current=body.keyId===key.keyId;
  const wrapped=decode(body.wrappedKey,256,512);
  if (!wrapped || ![256,384,512].includes(wrapped.length) || (current && wrapped.length!==key.modulusBytes)
      || !decode(body.iv,12) ||
      !decode(body.ciphertext,128,2048)) return fail(422,'invalid_envelope');

  // One D1 transaction puts the duplicate check and the quota check in the same serialization order.
  // Identical retries still succeed after intake fills. The first accepted envelope wins.
  const insert=db.prepare(`
    INSERT INTO reschedule_requests (id,v,key_id,wrapped_key,iv,ciphertext)
    SELECT ?,1,?,?,?,?
    WHERE NOT EXISTS (SELECT 1 FROM reschedule_requests WHERE id=?)
      AND (SELECT count(*) FROM reschedule_requests WHERE received_at > unixepoch()-60) < 12
      AND (SELECT count(*) FROM reschedule_requests WHERE received_at > unixepoch()-86400) < 120
    ON CONFLICT(id) DO NOTHING
  `).bind(body.id,body.keyId,body.wrappedKey,body.iv,body.ciphertext,body.id);
  const verify=db.prepare(`
    SELECT CASE WHEN v=1 AND key_id=? AND wrapped_key=? AND iv=? AND ciphertext=?
                THEN 1 ELSE 0 END AS same_envelope
      FROM reschedule_requests WHERE id=?
  `).bind(body.keyId,body.wrappedKey,body.iv,body.ciphertext,body.id);
  // A confirmation can be lost across a key rotation. Confirm old, identical accepted
  // requests but never insert a new request encrypted under a retired key.
  const statements=current?[insert,verify]:[verify];
  const result=await db.batch(statements);
  if (!Array.isArray(result) || result.length!==statements.length || result.some(r=>r?.success!==true)
      || !Array.isArray(result.at(-1).results)) return unavailable();
  const rows=result.at(-1).results;
  if (!current && !rows.length) return fail(409,'stale_key');
  if (!rows.length && result[0].meta?.changes===0)
    return reply(429,{error:'intake_busy'},{'Retry-After':'60'});
  if (rows.length!==1) return unavailable();
  if (rows[0].same_envelope===0) return fail(409,'reference_conflict');
  if (rows[0].same_envelope!==1) return unavailable();
  return reply(201,{accepted:true,reference:body.id});
}

// Lead intake: stores the email in LEADS_DB. No IP, user agent or log line is
// kept; the honeypot field and a global per-minute cap reject bots before any
// write. Only the email, source tag and a timestamp are stored.
const EMAIL=/^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;
let leadsReady=null;
async function subscribe(request,db){
  if(typeof db?.prepare!=='function'||typeof db.batch!=='function')return unavailable();
  if(request.method!=='POST')return reply(405,{error:'method_not_allowed'},{Allow:'POST'});
  const origin=request.headers.get('origin');
  const site=request.headers.get('sec-fetch-site');
  if((origin!==null&&origin!==url_origin(request))||(site&&site!=='same-origin'))return fail(403,'same_origin_required');
  let body;
  try{body=await request.json()}catch{return fail(400,'invalid_json')}
  if(!exact(body,['email','website','source']))return fail(400,'invalid_request');
  if(typeof body.website!=='string'||body.website.trim()!=='')return fail(403,'spam_detected');
  const email=body.email;
  if(typeof email!=='string'||email.length>254||!EMAIL.test(email))return fail(400,'invalid_email');
  const source=body.source;
  if(typeof source!=='string'||source.length>32||!/^[a-z0-9][a-z0-9_-]{0,31}$/i.test(source))return fail(400,'invalid_request');
  leadsReady||=db.prepare('CREATE TABLE IF NOT EXISTS leads(email TEXT PRIMARY KEY,source TEXT,created_at TEXT NOT NULL)').run();
  if(!await leadsReady.then(()=>true).catch(()=>false))return unavailable();
  const minute=new Date(Date.now()-60000).toISOString();
  const flood=await db.prepare('SELECT COUNT(*) AS n FROM leads WHERE created_at>?').bind(minute).first().catch(()=>null);
  if(!flood)return unavailable();
  if(flood.n>=30)return fail(429,'intake_busy');
  const stored=await db.prepare('INSERT INTO leads(email,source,created_at) VALUES(?,?,?) ON CONFLICT(email) DO NOTHING')
    .bind(email,source,new Date().toISOString()).run().catch(()=>null);
  if(!stored?.success)return unavailable();
  return reply(200,{ok:true});
}
function url_origin(request){try{return new URL(request.url).origin}catch{return ''}}

export default {
  async fetch(request,env,ctx) {
    try {
      const url=new URL(request.url);
      const path=url.pathname;
      if(path==='/passport.js'&&url.protocol==='https:'&&(request.method==='GET'||request.method==='HEAD'))
        return await publicGraph(request,url,env.GRAPH_DB);
      if (path!=='/api' && !path.startsWith('/api/')) return await env.ASSETS.fetch(request);
      if (url.protocol!=='https:') return fail(403,'https_required');
      if(path==='/api/graph'||path==='/api/graph/status'||path==='/api/graph/passport.js')return await publicGraph(request,url,env.GRAPH_DB);
      if(path==='/api/subscribe')return await subscribe(request,env.LEADS_DB);
      const publicKey=path==='/api/reschedule-key';
      if (!publicKey && path!=='/api/reschedule') return fail(404,'not_found');
      if (url.search || url.hash) return fail(400,'invalid_request');
      const method=publicKey?'GET':'POST';
      if (request.method!==method) return reply(405,{error:'method_not_allowed'},{Allow:method});
      const origin=request.headers.get('origin');
      const site=request.headers.get('sec-fetch-site');
      if ((!publicKey && origin!==url.origin) || (origin!==null && origin!==url.origin)
          || (site && site!=='same-origin' && !(publicKey && site==='none'))) return fail(403,'same_origin_required');

      const db=env?.BOOKING_DB;
      if (typeof db?.prepare!=='function' || typeof db.batch!=='function') return unavailable();
      const key=await (keyPromise ||= configure());
      if (!key) return unavailable();
      if (publicKey) {
        const check=await db.prepare('SELECT id,v,key_id,wrapped_key,iv,ciphertext,received_at FROM reschedule_requests LIMIT 0').all();
        if (check?.success!==true) return unavailable();
        return reply(200,{keyId:key.keyId,publicKey:key.publicKey});
      }
      const body=await readEnvelope(request);
      if (body instanceof Response) return body;
      return await store(db,body,key);
    } catch {return unavailable();}
  }
};

const GRAPH_VERSION="school-80d17b6e484253", SCHOOL_SCHEMA={"courses":{"robot":["predict","diagnose","transfer","placement","round1","round2","round3"],"game":["predict","diagnose","transfer","placement","cue"],"python":["predict","diagnose","transfer","placement","flight"],"basketball":["predict","diagnose","transfer","placement","round1","round2","round3"],"blocks":["predict","diagnose","transfer","placement"],"racing":["predict","diagnose","transfer","placement"],"space":["predict","diagnose","transfer","placement","round1","round2","round3"],"ai":["predict","diagnose","transfer","placement"],"bridge":["predict","diagnose","transfer","placement"],"city":["predict","diagnose","transfer","placement"],"godot":["predict","diagnose","transfer","placement"],"teams":["predict","diagnose","transfer","placement"],"lego-drive":["predict","diagnose","transfer","placement","return"],"lego-park":["predict","diagnose","transfer","placement"],"lego-sound":["predict","diagnose","transfer","placement"],"minecraft-rail":["predict","diagnose","transfer","placement"],"minecraft-water":["predict","diagnose","transfer","placement"],"minecraft-code":["predict","diagnose","transfer","placement"],"concert":["predict","diagnose","transfer","placement","round1","round2","round3"],"ocean":["predict","diagnose","transfer","placement","round1","round2","round3"],"replay":["predict","diagnose","transfer","placement"],"museum":["predict","diagnose","transfer","placement","round1","round2","round3"],"stadium":["predict","diagnose","transfer","placement"],"weather":["predict","diagnose","transfer","placement"],"arduino":["predict","diagnose","transfer","placement","sample"],"teachable":["predict","diagnose","transfer","placement","sample"],"tinkercad":["predict","diagnose","transfer","placement","sample"],"web":["predict","diagnose","transfer","placement","sample"],"pi":["predict","diagnose","transfer","placement","sample"],"flowise":["predict","diagnose","transfer","placement","tutor","character","research","workflow"],"pixelpad":["predict","diagnose","transfer","placement","gate"],"jetson":["predict","diagnose","transfer","placement","sample"],"spatial":["predict","diagnose","transfer","placement","sample"],"twin":["predict","diagnose","transfer","placement","sample"],"meshy":["predict","diagnose","transfer","placement","sample"]},"prerequisites":{"flowise":"python","pi":"python","jetson":"teachable","twin":"robot","meshy":"tinkercad","spatial":"tinkercad","godot":"game","ai":"teachable","stadium":"basketball","city":"bridge","minecraft-code":"blocks","lego-sound":"lego-park"},"paths":[[0,1],[0,2],[1,3],[2,4],[4,5]],"labs":["Scratch Arcade","Harbor Lights","Skyline Relay","Rover Rescue","Satellite Engineering","AI & Computer Vision"],"routes":["game","arduino","python","robot","space","teachable"],"interviews":{"offers":[{"id":"story","title":"Project interview prep","minutes":60,"usd":250},{"id":"mock","title":"Project prep and mock interview","minutes":90,"usd":300}],"cases":{"retry":["duplicates","state"],"quality":["thresholds","testing"],"capacity":["limits","fit"],"funnel":["evidence","data"],"release":["routes","access"],"latency":["timing","calibration"]}},"guides":{"engineering-rover":{"title":"Rover Rescue Mission","course":"robot"},"engineering-satellite":{"title":"Satellite Engineering","course":"space"},"engineering-vision":{"title":"AI & Computer Vision","course":"teachable"},"engineering-city":{"title":"Smart City Engineering","course":"city"},"pathway-google":{"title":"Rank the useful guide","course":"python"},"pathway-microsoft":{"title":"Stop a retry from counting twice","course":"flowise"},"pathway-apple":{"title":"Fit a six-tool mobile editor","course":"web"},"pathway-nvidia":{"title":"Tell a crate from a reflection","course":"robot"},"pathway-stanford":{"title":"Decide who gets the new tutorial","course":"teachable"},"pathway-mit":{"title":"Plan a downlink before sunset","course":"space"},"pathway-berkeley":{"title":"Get two presses from a noisy button","course":"arduino"},"pathway-harvard":{"title":"Correct an uneven campus survey","course":"python"},"robot":{"title":"Robot Delivery","course":"robot"},"game":{"title":"Scratch Arcade","course":"game"},"python":{"title":"Python Game Lab","course":"python"},"basketball":{"title":"Buzzer-Beater Lab","course":"basketball"},"blocks":{"title":"Minecraft Island Lab","course":"blocks"},"racing":{"title":"Roblox Racing Studio","course":"racing"},"space":{"title":"Satellite Rescue","course":"space"},"ai":{"title":"AI Signal Lab","course":"ai"},"bridge":{"title":"Bridge Builders","course":"bridge"},"city":{"title":"City of Tomorrow","course":"city"},"godot":{"title":"Indie Game Studio","course":"godot"},"teams":{"title":"App Launch Team","course":"teams"},"lego-drive":{"title":"LEGO Robotics · Moon Courier","course":"lego-drive"},"lego-park":{"title":"LEGO Motion · Theme Park","course":"lego-park"},"lego-sound":{"title":"LEGO Robotics · Beat Machine","course":"lego-sound"},"minecraft-rail":{"title":"Minecraft Rail Rescue","course":"minecraft-rail"},"minecraft-water":{"title":"Minecraft Reef Architects","course":"minecraft-water"},"minecraft-code":{"title":"Minecraft Code Builders","course":"minecraft-code"},"concert":{"title":"Concert Lighting Lab","course":"concert"},"ocean":{"title":"Deep-Sea Rescue","course":"ocean"},"replay":{"title":"Sports Replay Lab","course":"replay"},"museum":{"title":"The Museum After Midnight","course":"museum"},"stadium":{"title":"Stadium Sound Engineer","course":"stadium"},"weather":{"title":"Sky City Weather Desk","course":"weather"},"arduino":{"title":"Arduino · Harbor Lights","course":"arduino"},"teachable":{"title":"Google Teachable Machine · Parts Sorter","course":"teachable"},"tinkercad":{"title":"Tinkercad · Pocket Stand","course":"tinkercad"},"web":{"title":"HTML, CSS & JavaScript · Concert Pass","course":"web"},"pi":{"title":"Raspberry Pi · Weather Station","course":"pi"},"flowise":{"title":"AI Engineering & Agent Development","course":"flowise"},"pixelpad":{"title":"PixelPAD · Skyline Courier","course":"pixelpad"},"jetson":{"title":"Physical AI · Vision Rover","course":"jetson"},"spatial":{"title":"Spatial Computing · Museum Lens","course":"spatial"},"twin":{"title":"Digital Twins · Warehouse Run","course":"twin"},"meshy":{"title":"Generative 3D · Lighthouse Lantern","course":"meshy"},"practice-robot":{"title":"Robot Delivery · A dispatch test","course":"robot"},"practice-basketball":{"title":"Buzzer-Beater Lab · Choose the play","course":"basketball"},"practice-space":{"title":"Satellite Rescue · Keep five cities connected","course":"space"},"practice-ocean":{"title":"Deep-Sea Rescue · Recover a missing reading","course":"ocean"},"practice-concert":{"title":"Concert Lighting Lab · Program the encore","course":"concert"},"practice-museum":{"title":"The Museum After Midnight · Route designer","course":"museum"},"practice-tutor":{"title":"Agent Lab · The algebra tutor","course":"flowise"},"practice-character":{"title":"Agent Lab · Luma and the harbor log","course":"flowise"},"practice-research":{"title":"Agent Lab · A garden report you can check","course":"flowise"},"practice-workflow":{"title":"Agent Lab · The rehearsal notice","course":"flowise"},"practice-jetson":{"title":"Vision Rover · When to stop the sorter","course":"jetson"},"practice-spatial":{"title":"Museum Lens · A moving label","course":"spatial"},"practice-twin":{"title":"Warehouse Run · Reroute a delivery","course":"twin"},"practice-meshy":{"title":"Lighthouse Lantern · A 3D design budget","course":"meshy"},"practice-moon":{"title":"Moon Courier · Calibrate the rover","course":"lego-drive"},"practice-arduino":{"title":"Harbor Lights · Stop the flicker","course":"arduino"},"practice-teachable":{"title":"Parts Sorter · Is it seeing the table?","course":"teachable"},"practice-tinkercad":{"title":"Pocket Stand · Balance and cable fit","course":"tinkercad"},"practice-web":{"title":"Concert Pass · Complete a keyboard test","course":"web"},"practice-pi":{"title":"Weather Station · Recover the missing minute","course":"pi"},"studio-scratch-light":{"title":"Scratch · Neon flight","course":"game"},"studio-scratch-rescue":{"title":"Scratch · Blackout Bay","course":"game"},"studio-scratch-music":{"title":"Scratch · Skyline soundcheck","course":"game"},"studio-scratch-pilot":{"title":"Scratch · Night pilot","course":"game"},"studio-scratch-patrol":{"title":"Scratch · Count the corners","course":"game"},"studio-scratch-blank":{"title":"Scratch · New block project","course":"game"},"studio-python-flight":{"title":"Python · Skyline Relay","course":"python"},"studio-python-rescue":{"title":"Python · Blackout Bay","course":"python"},"studio-python-orbit":{"title":"Python · Orbital ink","course":"python"},"studio-python-retry":{"title":"Python · Duplicate bookings","course":"python"},"studio-python-blank":{"title":"Python · New Python project","course":"python"},"studio-pixelpad-courier":{"title":"PixelPAD · Courier run","course":"pixelpad"},"studio-pixelpad-skyline":{"title":"PixelPAD · Skyline Courier","course":"pixelpad"},"studio-pixelpad-rescue":{"title":"PixelPAD · Blackout Bay","course":"pixelpad"},"studio-pixelpad-follow":{"title":"PixelPAD · City drift","course":"pixelpad"},"studio-pixelpad-jump":{"title":"PixelPAD · Rooftop jump","course":"pixelpad"},"studio-pixelpad-blank":{"title":"PixelPAD · New 2D project","course":"pixelpad"},"kit-rover-relay":{"title":"Rover Relay","course":"robot"},"kit-orbital-foundry":{"title":"Orbital Foundry","course":"space"},"kit-gravity-studio":{"title":"Gravity Studio","course":"python"},"kit-afterglow-grid":{"title":"Afterglow Grid","course":"game"},"game-orbit-play":{"title":"Orbit Signals","course":"space"},"game-span-play":{"title":"Brick Span","course":"bridge"},"advanced-activities":{"title":"Who did what? · Activities list","course":null},"advanced-capacity":{"title":"An impossible support backlog","course":null},"advanced-flight-1":{"title":"Skyline Relay 1 · Variables","course":"python"},"advanced-flight-2":{"title":"Skyline Relay 2 · Loops","course":"python"},"advanced-flight-3":{"title":"Skyline Relay 3 · Conditionals","course":"python"},"advanced-flight-4":{"title":"Skyline Relay 4 · Functions","course":"python"},"advanced-flight-5":{"title":"Skyline Relay 5 · Regression tests","course":"python"},"advanced-flight-6":{"title":"Skyline Relay 6 · Optimization","course":"python"},"advanced-funnel":{"title":"Did the new checkout improve conversion?","course":null},"advanced-interview":{"title":"A project changed after feedback","course":null},"advanced-latency":{"title":"The average hides a slowdown","course":null},"advanced-portfolio":{"title":"When the prototype fails in public","course":null},"advanced-program":{"title":"Two studios, one semester","course":null},"advanced-quality":{"title":"A model that misses urgent requests","course":null},"advanced-release":{"title":"The demo date cannot move","course":null},"advanced-retry":{"title":"The retry that doubled a booking","course":null},"progress-report":{"title":"Read your progress report","course":null},"skill-checks":{"title":"Passport skill checks","course":null},"check-placement":{"title":"Placement checks","course":null},"check-game-cue":{"title":"Game cue practice","course":"game"},"check-python-flight":{"title":"Python flight practice","course":"python"},"check-lego-return":{"title":"Moon Courier return trials","course":"lego-drive"},"check-pixelpad-gate":{"title":"PixelPAD gate practice","course":"pixelpad"},"check-flowise-tutor":{"title":"Tutor flow","course":"flowise"},"check-flowise-character":{"title":"Character flow","course":"flowise"},"check-flowise-research":{"title":"Research flow","course":"flowise"},"check-flowise-workflow":{"title":"Human approval flow","course":"flowise"},"track-0":{"title":"Scratch Arcade · Late jumps","course":"game"},"track-1":{"title":"Python Data Lab · Noisy sensor data","course":"python"},"track-2":{"title":"Roblox Racing · Race timing under load","course":"racing"},"track-3":{"title":"Minecraft Automation · An automated greenhouse","course":"minecraft-code"},"track-4":{"title":"Robot Delivery · Last-mile dispatch","course":"robot"},"track-5":{"title":"Godot Game · Accessible rendering","course":"godot"},"track-6":{"title":"TypeScript Tracker · Offline edits collide","course":"web"},"track-7":{"title":"Campus Pathfinder · Event entry and routing","course":"python"},"track-8":{"title":"Python Game Lab · The missing collision","course":"pixelpad"},"editor-robot":{"title":"Robot Delivery · Project studio","course":"robot"},"editor-route":{"title":"Campus Pathfinder · Project studio","course":"python"},"plan-project-planner":{"title":"Recover a missed robotics session","course":"teams"},"plan-project-management":{"title":"Negotiate a recovery plan for an inventory import","course":"teams"},"plan-project-prompts":{"title":"Stress-test a three-site rollout","course":null},"plan-operations-pilot":{"title":"Stop a retry from printing a second shipping label","course":null},"plan-tools":{"title":"Open a repair hub with limited staff","course":null},"plan-review":{"title":"Defend a seat display through a sensor outage","course":"arduino"},"plan-portfolio":{"title":"Write a portfolio case a reviewer can reproduce","course":null},"demo-rover-lab":{"title":"Rover test track","course":"robot"},"demo-deep-sea":{"title":"Deep-Sea Rescue","course":"ocean"},"demo-launch-simulator":{"title":"Three-site launch","course":null},"demo-basketball":{"title":"The last shot","course":"basketball"},"demo-robotics":{"title":"Skyline Robotics","course":"robot"},"demo-build":{"title":"World Studio map design","course":"spatial"},"demo-last-link":{"title":"The Last Link","course":"space"},"demo-wonders":{"title":"21 wonders","course":null}},"skills":[{"id":"routes","title":"Find a route","question":"How can a robot still reach its dock when an aisle closes?","items":[{"course":"museum","step":"diagnose","task":"Visit the exhibit and reach the exit around a closed room."},{"course":"minecraft-rail","step":"predict","task":"Count the links on the shortest open rail route."},{"course":"minecraft-water","step":"transfer","task":"Guide a garden robot around protected flower beds."},{"course":"city","step":"predict","task":"Find the shortest step-free path to all three stops."},{"course":"twin","step":"diagnose","task":"Route a warehouse robot around a blocked cell."}]},{"id":"limits","title":"Work within limits","question":"What can you cut when a project runs over budget?","items":[{"course":"teams","step":"diagnose","task":"Choose what to finish before a tester arrives."},{"course":"space","step":"diagnose","task":"Give every city a backup signal within the power budget."},{"course":"robot","step":"transfer","task":"Find the slowest cart speed that meets the deadline."},{"course":"meshy","step":"diagnose","task":"Keep the lantern features within a triangle budget."}]},{"id":"calibration","title":"Reason about offsets","question":"How much should you adjust a rover that always lands to the right?","items":[{"course":"robot","step":"diagnose","task":"Center the rover landings without changing travel time."},{"course":"lego-drive","step":"diagnose","task":"Adjust one movement to correct a return overshoot."},{"course":"stadium","step":"transfer","task":"Set the smallest delay that aligns two sound arrivals."},{"course":"spatial","step":"transfer","task":"Move an arrow with its hinge while keeping the same offset."}]},{"id":"duplicates","title":"Count each event once","question":"How can a scoreboard ignore a replay without losing a real point?","items":[{"course":"python","step":"diagnose","task":"Stop the score from rising every frame at the finish."},{"course":"racing","step":"diagnose","task":"Avoid counting two wheels as two gates."},{"course":"pixelpad","step":"diagnose","task":"Prevent duplicate points on adjacent frames."},{"course":"replay","step":"transfer","task":"Keep distinct plays when two courts reuse event numbers."},{"course":"pi","step":"transfer","task":"Keep simultaneous sensor readings and drop repeats."}]},{"id":"testing","title":"Design a fair test","question":"Did a stronger bridge bend less, or did someone move the truck?","items":[{"course":"bridge","step":"diagnose","task":"Compare seam patterns under the same truck load."},{"course":"lego-park","step":"diagnose","task":"Test whether a wider base reduces shaking."},{"course":"teachable","step":"transfer","task":"Isolate the effect of the background on plant labels."},{"course":"ai","step":"transfer","task":"Choose when to test the sorter on reserved images."}]},{"id":"data","title":"Check the data","question":"Is a sensor reading zero, offline or simply out of date?","items":[{"course":"weather","step":"diagnose","task":"Check whether a steady temperature feed has frozen."},{"course":"ocean","step":"diagnose","task":"Separate an estimated depth from a measured reading."},{"course":"flowise","step":"predict","task":"Decide what an assistant should do without an order number."},{"course":"ai","step":"diagnose","task":"Distinguish a disconnected sensor from a real zero."},{"course":"pi","step":"diagnose","task":"Keep repeated temperatures recorded at different times."}]},{"id":"thresholds","title":"Test alert rules","question":"When should a machine pause for a human to check its work?","items":[{"course":"arduino","step":"diagnose","task":"Set switching limits so a lamp stays steady at dusk."},{"course":"weather","step":"predict","task":"Decide if fresh sensor readings justify a wind alert."},{"course":"ai","step":"predict","task":"Count false alarms, missed signals and unknown readings."},{"course":"jetson","step":"transfer","task":"Catch damaged labels without delaying clean parcels."}]},{"id":"timing","title":"Reason about timing","question":"How do you keep a light show on the beat after a late cue?","items":[{"course":"concert","step":"diagnose","task":"Restore a missing pause in a lighting sequence."},{"course":"lego-sound","step":"transfer","task":"Calculate the wait after a late flash."},{"course":"stadium","step":"diagnose","task":"Realign two speakers after one sound path gets longer."},{"course":"teams","step":"predict","task":"Find when a test can finish after two parallel tasks."}]},{"id":"fit","title":"Make things fit","question":"Will a plug fit if it needs a gap on each side?","items":[{"course":"web","step":"predict","task":"Measure how far a ticket row overflows a phone screen."},{"course":"tinkercad","step":"diagnose","task":"Size a slot with clearance on both sides of a plug."},{"course":"minecraft-code","step":"transfer","task":"Fit three icons and their gaps before a protected menu."}]},{"id":"access","title":"Make instructions usable","question":"Can players solve a sound puzzle with the volume off?","items":[{"course":"blocks","step":"transfer","task":"Choose a landmark that works from opposite entrances."},{"course":"web","step":"diagnose","task":"Make a confirmation control usable by keyboard."},{"course":"city","step":"diagnose","task":"Repair a route that leads a wheelchair user to a curb."},{"course":"godot","step":"transfer","task":"Show the order of two audio cues to a muted player."}]},{"id":"evidence","title":"Choose the right evidence","question":"What would show that a new player can restart a game unaided?","items":[{"course":"game","step":"transfer","task":"Choose the result that supports moving the restart button."},{"course":"basketball","step":"diagnose","task":"Pick the statistic that matters for one last shot."},{"course":"teachable","step":"predict","task":"Account for both fixed and new sorting errors."},{"course":"spatial","step":"predict","task":"Check a label against the error limit in both views."},{"course":"pixelpad","step":"transfer","task":"Decide what three gate tests actually establish."},{"course":"flowise","step":"transfer","task":"Limit an assistant reliability claim to the cases tested."}]},{"id":"state","title":"Track what changes","question":"What must reset when a player starts a new round?","items":[{"course":"game","step":"diagnose","task":"Fix a score that survives a game restart."},{"course":"python","step":"transfer","task":"Check the score and win flag after a new round."},{"course":"racing","step":"transfer","task":"Track the next valid gate separately for each rider."},{"course":"arduino","step":"transfer","task":"Use earlier temperatures to predict the fan state."},{"course":"godot","step":"diagnose","task":"Restore the exit clue after the first playthrough."}]}]};
const LEDGER_START="/** Practice is private to this browser profile. Never send a score to an enrolment or billing endpoint. */\n(()=>{\n  'use strict';\n  if(window.aperturePassport)return;\n/* School graph: a directed, typed curriculum. Only requires edges affect admission.\n   Evidence stays in the existing browser ledger. Graph exports never include records. */\nfunction schoolGraph(schema, read) {\n  const ensure=(value,why)=>{if(!value)throw new Error('School graph: '+why)};\n  const dictionary=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);\n  const text=x=>typeof x==='string'&&x.trim().length>0;\n  const slug=x=>typeof x==='string'&&/^[a-z][a-z0-9-]*$/.test(x);\n  const stepId=x=>typeof x==='string'&&/^[a-z0-9-]+$/.test(x);\n  ensure(dictionary(schema)&&typeof read==='function','schema and ledger required');\n  const {courses, prerequisites, guides}=schema;\n  ensure([courses,prerequisites,guides].every(dictionary)&&Object.keys(courses).length&&\n    [schema.labs,schema.routes,schema.paths,schema.skills].every(Array.isArray),'invalid schema');\n  // Own all arrays retained by the graph. The caller may still edit its curriculum.\n  const labs=[...schema.labs],routes=[...schema.routes],paths=[],skills=new Map();\n  const nodes=new Map(), edges=[], outgoing=new Map(), incoming=new Map();\n  const deep=x=>{\n    if(x && typeof x==='object' && !Object.isFrozen(x)){\n      for(const v of Object.values(x))deep(v);\n      Object.freeze(x);\n    }\n    return x;\n  };\n  function add(id,type,props={}){\n    ensure(id&&!nodes.has(id),'duplicate or missing node '+id);\n    nodes.set(id,deep({id,type,...props}));\n    incoming.set(id,new Map());outgoing.set(id,new Map());\n  }\n  const relations={\n    requires:['course','course'],includes:['course','check'],evidence:['check','award'],\n    placement:['placement','course'],practice:['studio','course'],suggests:['studio','studio'],\n    supports:['guide','course'],practices:['check','skill'],planning:['guide','plan'],\n    applies:['skill','guide'], coaching:['guide','offer']\n  };\n  function connect(source,target,type){\n    const [s,t]=relations[type];\n    ensure(source!==target&&nodes.get(source)?.type===s&&nodes.get(target)?.type===t,\n      'invalid '+type+' link '+source+' -> '+target);\n    const index=(map,a,b)=>{\n      const set=map.get(a);\n      if(!set.has(type))set.set(type,[]);\n      ensure(!set.get(type).includes(b),'duplicate '+type+' edge');\n      set.get(type).push(b);\n    };\n    index(outgoing,source,target);index(incoming,target,source);\n    edges.push(Object.freeze({source,target,type}));\n  }\n  const links=(id,type)=>[...(outgoing.get(id)?.get(type)||[])];\n  const from=(id,type)=>[...(incoming.get(id)?.get(type)||[])];\n  const ids=Object.keys(courses);\n  for(const id of ids){\n    const keys=courses[id];\n    ensure(slug(id)&&Array.isArray(keys)&&keys.length>=4&&new Set(keys).size===keys.length&&\n      ['predict','diagnose','transfer','placement'].every((k,i)=>keys[i]===k),'invalid checks for '+id);\n    add(id,'course');add(id+'/award','award');\n    for(const step of keys){\n      ensure(stepId(step),'invalid step');\n      const key=id+'/'+step;\n      if(step==='placement'){\n        // Legacy ledgers list this key for every course. Only gated courses offer it.\n        if(Object.prototype.hasOwnProperty.call(prerequisites,id)){\n          add(key,'placement');connect(key,id,'placement');\n        }\n      }else{\n        add(key,'check',{course:id,step});\n        connect(id,key,'includes');connect(key,id+'/award','evidence');\n      }\n    }\n  }\n  for(const [id,parent] of Object.entries(prerequisites))connect(parent,id,'requires');\n  const prior=Object.create(null);\n  for(const id of ids){\n    const parent=from(id,'requires')[0];\n    if(parent)prior[id]=parent;\n  }\n  for(const id of ids){\n    const seen=new Set();\n    for(let cursor=id;cursor;cursor=prior[cursor]){\n      ensure(!seen.has(cursor),'cyclic prerequisites at '+cursor);\n      seen.add(cursor);\n    }\n  }\n  ensure(labs.length===routes.length&&labs.every(text)&&new Set(routes).size===routes.length,'studio routes');\n  labs.forEach((title,j)=>{add('lab'+j,'studio',{title});connect('lab'+j,routes[j],'practice')});\n  for(const pair of schema.paths){\n    ensure(Array.isArray(pair)&&pair.length===2&&pair.every(Number.isInteger),'invalid studio path');\n    connect('lab'+pair[0],'lab'+pair[1],'suggests');\n    paths.push([...pair]);\n  }\n  for(const [id,guide] of Object.entries(guides)){\n    ensure(slug(id)&&text(guide?.title),'invalid guide '+id);\n    const {title,course}=guide;\n    const ref='guide/'+id;\n    add(ref,'guide',{title});\n    if(course!==null)connect(ref,course,'supports');\n    for(const step of ['sequence','schedule','review']){\n      add(ref+'/'+step,'plan');connect(ref,ref+'/'+step,'planning');\n    }\n  }\n  for(const skill of schema.skills){\n    ensure(slug(skill?.id)&&text(skill.title)&&Array.isArray(skill.items)&&skill.items.length,'invalid skill');\n    const ref='skill/'+skill.id;\n    add(ref,'skill',{title:skill.title});\n    const items=[];\n    for(const item of skill.items){\n      ensure(slug(item?.course)&&stepId(item.step)&&text(item.task),'invalid task in '+ref);\n      const {course,step,task}=item;\n      connect(course+'/'+step,ref,'practices');\n      items.push({course,step,task});\n    }\n    skills.set(skill.id,{title:skill.title,items});\n  }\n  // A case is a free-standing practice option. Offers are leaves, with no path\n  // to admission, evidence, earned credits or award calculations.\n  if(schema.interviews!=null){\n    const {offers,cases}=schema.interviews||{};\n    ensure(Array.isArray(offers)&&offers.length&&dictionary(cases),'missing interview catalog');\n    const matches=new Set();\n    for(const offer of offers){\n      const {id,title,minutes,usd}=offer;\n      ensure(slug(id)&&text(title)&&Number.isSafeInteger(minutes)&&minutes>0&&\n        Number.isSafeInteger(usd)&&usd>0,'invalid session');\n      add('offer/'+id,'offer',{title,minutes,usd});\n    }\n    for(const [key,list] of Object.entries(cases)){\n      ensure(slug(key)&&Array.isArray(list)&&list.length,'invalid case');\n      const guide='guide/advanced-'+key;\n      for(const skill of list){\n        ensure(slug(skill)&&!matches.has(skill),'duplicate skill referral');\n        connect('skill/'+skill,guide,'applies');\n        matches.add(skill);\n      }\n      for(const offer of offers)connect(guide,'offer/'+offer.id,'coaching');\n    }\n    ensure(matches.size===skills.size,'unmapped skill');\n  }\n  const model=deep({schema:'aperture.school/1',nodes:[...nodes.values()],edges});\n  const known=id=>nodes.get(id)?.type==='course';\n  const steps=id=>links(id,'includes').map(k=>nodes.get(k).step);\n  // An evaluation reads each contributing record at most once, including ancestors.\n  function evaluate(){\n    const memo=new Map();\n    function result(id){\n      if(!known(id))return null;\n      if(memo.has(id))return memo.get(id);\n      const parent=prior[id],placed=!!parent&&!!read(id,'placement')?.firstPass;\n      const locked=!!parent&&!placed&&!result(parent).done;\n      const checks=steps(id).map(step=>{\n        // Freeze only the snapshot, including a copy of each bounded history pair.\n        const entry=read(id,step);\n        const record=entry?{tries:entry.tries,firstPass:entry.firstPass,last:entry.last,at:entry.at,\n          history:entry.history?.map(pair=>pair.slice())||[]}:null;\n        return {step,record,credited:!locked&&!!record?.firstPass,retry:!locked&&record?.last===false};\n      });\n      const total=checks.length,passed=checks.filter(c=>c.credited).length;\n      const review=checks.filter(c=>c.retry).sort((a,b)=>b.record.at-a.record.at)[0]?.step||null;\n      const done=!locked&&total>0&&passed===total;\n      const state=deep({id,locked,placed,total,passed,done,checks,review,\n        steps:checks.map(c=>c.step),tries:checks.reduce((n,c)=>n+(c.record?.tries||0),0),\n        last:Math.max(0,...checks.map(c=>c.record?.at||0)),\n        next:locked?null:review||checks.find(c=>!c.credited)?.step||null,\n        banked:locked?checks.filter(c=>c.record?.firstPass).length:0});\n      memo.set(id,state);return state;\n    }\n    return result;\n  }\n  const result=id=>evaluate()(id);\n  const ready=id=>result(id)?.locked===false;\n  const complete=id=>result(id)?.done===true;\n  function nextIn(id,lookup){\n    let state=lookup(id);\n    if(!state)return null;\n    while(state.locked)state=lookup(prior[state.id]);\n    return state.next?{course:state.id,step:state.next,reason:state.id!==id?'prerequisite':state.review?'review':'practice'}:null;\n  }\n  const nextFor=id=>nextIn(id,evaluate());\n  // Associations describe what a task practices, not measured independence.\n  function skillState(key,focus){\n    const skill=skills.get(key);\n    if(!skill)return null;\n    const lookup=evaluate();\n    const items=skill.items.map(item=>{\n      const state=lookup(item.course);\n      const {record,retry,credited}=state.checks.find(c=>c.step===item.step);\n      return {...item,record,credited,status:state.locked?'locked':retry?'retry':credited?'passed':'new'};\n    });\n    const recent=items.filter(i=>i.status==='retry').sort((a,b)=>b.record.at-a.record.at)[0];\n    const active=items.find(i=>i.course===focus);\n    const candidate=recent||items.find(i=>i.status==='new'&&i.course!==focus)||items.find(i=>i.status==='new');\n    const blocked=items.find(i=>i.status==='locked');\n    let next=null;\n    if(candidate)next={course:candidate.course,step:candidate.step,task:candidate.task,\n      reason:recent?'review':active?.status==='passed'&&focus!==candidate.course?'another-project':'practice'};\n    else if(blocked)next={...nextIn(blocked.course,lookup),reason:'prerequisite',forCourse:blocked.course};\n    return deep({id:key,title:skill.title,items,next});\n  }\n  return deep({model,prior,ids,paths,labs,routes,links,from,steps,ready,complete,result,nextFor,\n    results:()=>ids.map(evaluate()),skillState,guideCourse:id=>links('guide/'+id,'supports')[0]||'',\n    practice:id=>routes.indexOf(id),skillsFor:(id,step)=>links(id+'/'+step,'practices').map(k=>k.slice(6))});\n}\n\n  const schema=", LEDGER_END=";\n  const base='aperture-passport:v1:', valid=schema.courses, session=new Map();\n  let persistent=true;\n  try { localStorage.getItem(base) } catch { persistent=false }\n  const key=(course,step)=>base+course+'/'+step;\n  function allowed(course,step){\n    return typeof course==='string'&&typeof step==='string'&&Object.hasOwn(valid,course)&&valid[course].includes(step)\n  }\n  function read(course,step){\n    if(!allowed(course,step))return null;\n    const id=key(course,step);\n    let x;\n    if(session.has(id))return {...session.get(id),history:session.get(id).history.map(pair=>pair.slice())};\n    try{\n      const raw=localStorage.getItem(id);\n      if(!raw||raw.length>220)return null;\n      x=JSON.parse(raw);\n    }catch{return null}\n    if(!x||typeof x!=='object'||!Number.isSafeInteger(x.tries)||x.tries<1||x.tries>99999||\n      !Number.isSafeInteger(x.firstPass)||x.firstPass<0||x.firstPass>x.tries||\n      typeof x.last!=='boolean'||(x.last&&!x.firstPass)||(!x.last&&x.firstPass===x.tries)||\n      !Number.isSafeInteger(x.at)||x.at<1||x.at>8640000000000000)return null;\n    const history=typeof x.h==='string'?x.h.split('.').slice(-7).filter(v=>/^[01][a-z0-9]{1,10}$/.test(v)).map(v=>[parseInt(v.slice(1),36),v[0]==='1']).filter(([t])=>t>0&&t<=8640000000000000):[];\n    // Ignore inconsistent optional history without discarding a valid legacy summary.\n    const last=history[history.length-1];\n    if(history.length>x.tries || (last&&(last[0]!==x.at||last[1]!==x.last)) ||\n       history.some(([,ok],i)=>{\n         const n=x.tries-history.length+i+1;\n         return ok?(!x.firstPass||n<x.firstPass):n===x.firstPass;\n       })) history.length=0;\n    return {tries:x.tries,firstPass:x.firstPass,last:x.last,at:x.at,history}\n  }\n  function record(course,step,ok){\n    if(typeof ok!=='boolean'||!allowed(course,step))return false;\n    const old=read(course,step),id=key(course,step);\n    if(old?.tries===99999)return false;\n    const tries=(old?.tries||0)+1;\n    const x={tries,firstPass:old?.firstPass||(ok?tries:0),last:ok,at:Date.now()};\n    // Compact bounded history keeps records readable by older clients.\n    x.history=[...(old?.history||[]),[x.at,ok]].slice(-7);\n    const {history,...stored}=x;\n    stored.h=history.map(([at,pass])=>Number(pass)+at.toString(36)).join('.');\n    try{\n      localStorage.setItem(id,JSON.stringify(stored));session.delete(id)\n    }catch{\n      session.set(id,x);persistent=false;\n      if(!document.querySelector('[data-pass-storage]')){\n        const note=document.createElement('p');note.dataset.passStorage='';\n        note.setAttribute('role','status');\n        note.textContent='Passport storage is unavailable. This result lasts only in this tab. Save a copy before leaving.';\n        (document.querySelector('main')||document.body).prepend(note);\n      }\n    }\n    window.dispatchEvent(new CustomEvent('passport:change',{detail:{course,step}}));\n    return true\n  }\n  function clear(){\n    let ok=true;\n    for(const [k,steps] of Object.entries(valid))for(const step of steps){\n      const id=key(k,step);\n      session.delete(id);try{localStorage.removeItem(id)}catch{ok=false}\n    }\n    window.dispatchEvent(new CustomEvent('passport:change'));return ok\n  }\n  const graph=schoolGraph(schema,read);\n  window.aperturePassport=Object.freeze({release:\"school-80d17b6e484253\",graph,read,record,clear,available:()=>persistent,keys:course=>Object.hasOwn(valid,course)?[...valid[course]]:[]})\n})();\n";
/* School graph: a directed, typed curriculum. Only requires edges affect admission.
   Evidence stays in the existing browser ledger. Graph exports never include records. */
function schoolGraph(schema, read) {
  const ensure=(value,why)=>{if(!value)throw new Error('School graph: '+why)};
  const dictionary=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const text=x=>typeof x==='string'&&x.trim().length>0;
  const slug=x=>typeof x==='string'&&/^[a-z][a-z0-9-]*$/.test(x);
  const stepId=x=>typeof x==='string'&&/^[a-z0-9-]+$/.test(x);
  ensure(dictionary(schema)&&typeof read==='function','schema and ledger required');
  const {courses, prerequisites, guides}=schema;
  ensure([courses,prerequisites,guides].every(dictionary)&&Object.keys(courses).length&&
    [schema.labs,schema.routes,schema.paths,schema.skills].every(Array.isArray),'invalid schema');
  // Own all arrays retained by the graph. The caller may still edit its curriculum.
  const labs=[...schema.labs],routes=[...schema.routes],paths=[],skills=new Map();
  const nodes=new Map(), edges=[], outgoing=new Map(), incoming=new Map();
  const deep=x=>{
    if(x && typeof x==='object' && !Object.isFrozen(x)){
      for(const v of Object.values(x))deep(v);
      Object.freeze(x);
    }
    return x;
  };
  function add(id,type,props={}){
    ensure(id&&!nodes.has(id),'duplicate or missing node '+id);
    nodes.set(id,deep({id,type,...props}));
    incoming.set(id,new Map());outgoing.set(id,new Map());
  }
  const relations={
    requires:['course','course'],includes:['course','check'],evidence:['check','award'],
    placement:['placement','course'],practice:['studio','course'],suggests:['studio','studio'],
    supports:['guide','course'],practices:['check','skill'],planning:['guide','plan'],
    applies:['skill','guide'], coaching:['guide','offer']
  };
  function connect(source,target,type){
    const [s,t]=relations[type];
    ensure(source!==target&&nodes.get(source)?.type===s&&nodes.get(target)?.type===t,
      'invalid '+type+' link '+source+' -> '+target);
    const index=(map,a,b)=>{
      const set=map.get(a);
      if(!set.has(type))set.set(type,[]);
      ensure(!set.get(type).includes(b),'duplicate '+type+' edge');
      set.get(type).push(b);
    };
    index(outgoing,source,target);index(incoming,target,source);
    edges.push(Object.freeze({source,target,type}));
  }
  const links=(id,type)=>[...(outgoing.get(id)?.get(type)||[])];
  const from=(id,type)=>[...(incoming.get(id)?.get(type)||[])];
  const ids=Object.keys(courses);
  for(const id of ids){
    const keys=courses[id];
    ensure(slug(id)&&Array.isArray(keys)&&keys.length>=4&&new Set(keys).size===keys.length&&
      ['predict','diagnose','transfer','placement'].every((k,i)=>keys[i]===k),'invalid checks for '+id);
    add(id,'course');add(id+'/award','award');
    for(const step of keys){
      ensure(stepId(step),'invalid step');
      const key=id+'/'+step;
      if(step==='placement'){
        // Legacy ledgers list this key for every course. Only gated courses offer it.
        if(Object.prototype.hasOwnProperty.call(prerequisites,id)){
          add(key,'placement');connect(key,id,'placement');
        }
      }else{
        add(key,'check',{course:id,step});
        connect(id,key,'includes');connect(key,id+'/award','evidence');
      }
    }
  }
  for(const [id,parent] of Object.entries(prerequisites))connect(parent,id,'requires');
  const prior=Object.create(null);
  for(const id of ids){
    const parent=from(id,'requires')[0];
    if(parent)prior[id]=parent;
  }
  for(const id of ids){
    const seen=new Set();
    for(let cursor=id;cursor;cursor=prior[cursor]){
      ensure(!seen.has(cursor),'cyclic prerequisites at '+cursor);
      seen.add(cursor);
    }
  }
  ensure(labs.length===routes.length&&labs.every(text)&&new Set(routes).size===routes.length,'studio routes');
  labs.forEach((title,j)=>{add('lab'+j,'studio',{title});connect('lab'+j,routes[j],'practice')});
  for(const pair of schema.paths){
    ensure(Array.isArray(pair)&&pair.length===2&&pair.every(Number.isInteger),'invalid studio path');
    connect('lab'+pair[0],'lab'+pair[1],'suggests');
    paths.push([...pair]);
  }
  for(const [id,guide] of Object.entries(guides)){
    ensure(slug(id)&&text(guide?.title),'invalid guide '+id);
    const {title,course}=guide;
    const ref='guide/'+id;
    add(ref,'guide',{title});
    if(course!==null)connect(ref,course,'supports');
    for(const step of ['sequence','schedule','review']){
      add(ref+'/'+step,'plan');connect(ref,ref+'/'+step,'planning');
    }
  }
  for(const skill of schema.skills){
    ensure(slug(skill?.id)&&text(skill.title)&&Array.isArray(skill.items)&&skill.items.length,'invalid skill');
    const ref='skill/'+skill.id;
    add(ref,'skill',{title:skill.title});
    const items=[];
    for(const item of skill.items){
      ensure(slug(item?.course)&&stepId(item.step)&&text(item.task),'invalid task in '+ref);
      const {course,step,task}=item;
      connect(course+'/'+step,ref,'practices');
      items.push({course,step,task});
    }
    skills.set(skill.id,{title:skill.title,items});
  }
  // A case is a free-standing practice option. Offers are leaves, with no path
  // to admission, evidence, earned credits or award calculations.
  if(schema.interviews!=null){
    const {offers,cases}=schema.interviews||{};
    ensure(Array.isArray(offers)&&offers.length&&dictionary(cases),'missing interview catalog');
    const matches=new Set();
    for(const offer of offers){
      const {id,title,minutes,usd}=offer;
      ensure(slug(id)&&text(title)&&Number.isSafeInteger(minutes)&&minutes>0&&
        Number.isSafeInteger(usd)&&usd>0,'invalid session');
      add('offer/'+id,'offer',{title,minutes,usd});
    }
    for(const [key,list] of Object.entries(cases)){
      ensure(slug(key)&&Array.isArray(list)&&list.length,'invalid case');
      const guide='guide/advanced-'+key;
      for(const skill of list){
        ensure(slug(skill)&&!matches.has(skill),'duplicate skill referral');
        connect('skill/'+skill,guide,'applies');
        matches.add(skill);
      }
      for(const offer of offers)connect(guide,'offer/'+offer.id,'coaching');
    }
    ensure(matches.size===skills.size,'unmapped skill');
  }
  const model=deep({schema:'aperture.school/1',nodes:[...nodes.values()],edges});
  const known=id=>nodes.get(id)?.type==='course';
  const steps=id=>links(id,'includes').map(k=>nodes.get(k).step);
  // An evaluation reads each contributing record at most once, including ancestors.
  function evaluate(){
    const memo=new Map();
    function result(id){
      if(!known(id))return null;
      if(memo.has(id))return memo.get(id);
      const parent=prior[id],placed=!!parent&&!!read(id,'placement')?.firstPass;
      const locked=!!parent&&!placed&&!result(parent).done;
      const checks=steps(id).map(step=>{
        // Freeze only the snapshot, including a copy of each bounded history pair.
        const entry=read(id,step);
        const record=entry?{tries:entry.tries,firstPass:entry.firstPass,last:entry.last,at:entry.at,
          history:entry.history?.map(pair=>pair.slice())||[]}:null;
        return {step,record,credited:!locked&&!!record?.firstPass,retry:!locked&&record?.last===false};
      });
      const total=checks.length,passed=checks.filter(c=>c.credited).length;
      const review=checks.filter(c=>c.retry).sort((a,b)=>b.record.at-a.record.at)[0]?.step||null;
      const done=!locked&&total>0&&passed===total;
      const state=deep({id,locked,placed,total,passed,done,checks,review,
        steps:checks.map(c=>c.step),tries:checks.reduce((n,c)=>n+(c.record?.tries||0),0),
        last:Math.max(0,...checks.map(c=>c.record?.at||0)),
        next:locked?null:review||checks.find(c=>!c.credited)?.step||null,
        banked:locked?checks.filter(c=>c.record?.firstPass).length:0});
      memo.set(id,state);return state;
    }
    return result;
  }
  const result=id=>evaluate()(id);
  const ready=id=>result(id)?.locked===false;
  const complete=id=>result(id)?.done===true;
  function nextIn(id,lookup){
    let state=lookup(id);
    if(!state)return null;
    while(state.locked)state=lookup(prior[state.id]);
    return state.next?{course:state.id,step:state.next,reason:state.id!==id?'prerequisite':state.review?'review':'practice'}:null;
  }
  const nextFor=id=>nextIn(id,evaluate());
  // Associations describe what a task practices, not measured independence.
  function skillState(key,focus){
    const skill=skills.get(key);
    if(!skill)return null;
    const lookup=evaluate();
    const items=skill.items.map(item=>{
      const state=lookup(item.course);
      const {record,retry,credited}=state.checks.find(c=>c.step===item.step);
      return {...item,record,credited,status:state.locked?'locked':retry?'retry':credited?'passed':'new'};
    });
    const recent=items.filter(i=>i.status==='retry').sort((a,b)=>b.record.at-a.record.at)[0];
    const active=items.find(i=>i.course===focus);
    const candidate=recent||items.find(i=>i.status==='new'&&i.course!==focus)||items.find(i=>i.status==='new');
    const blocked=items.find(i=>i.status==='locked');
    let next=null;
    if(candidate)next={course:candidate.course,step:candidate.step,task:candidate.task,
      reason:recent?'review':active?.status==='passed'&&focus!==candidate.course?'another-project':'practice'};
    else if(blocked)next={...nextIn(blocked.course,lookup),reason:'prerequisite',forCourse:blocked.course};
    return deep({id:key,title:skill.title,items,next});
  }
  return deep({model,prior,ids,paths,labs,routes,links,from,steps,ready,complete,result,nextFor,
    results:()=>ids.map(evaluate()),skillState,guideCourse:id=>links('guide/'+id,'supports')[0]||'',
    practice:id=>routes.indexOf(id),skillsFor:(id,step)=>links(id+'/'+step,'practices').map(k=>k.slice(6))});
}

// Public curriculum only. Scenarios use request-local examples with no storage bindings.
function graphResponse(request,catalog=SCHOOL_SCHEMA) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  };
  const send = (value, status = 200) => new Response(
    request.method === 'HEAD' ? null : JSON.stringify(value), {status, headers}
  );
  const invalid = () => send({error: 'invalid_query'}, 400);
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    headers.Allow = 'GET, HEAD';
    return send({error: 'method_not_allowed'}, 405);
  }
  const url = new URL(request.url);
  if (url.pathname !== '/api/graph') return send({error: 'not_found'}, 404);
  if (request.body != null || url.search.length > 256 || url.hash ||
      url.username || url.password || /(?:^\?&|&&|&$)/.test(url.search)) return invalid();
  const params = url.searchParams;
  const keys = [...params.keys()];
  const local = keys.length === 1 && keys[0] === 'node';
  const trial = keys.length === 2 && params.has('course') && params.has('scenario');
  if (url.search && !local && !trial) return invalid();

  const samples = new Map();
  const graph = schoolGraph(catalog, (course, step) => samples.get(course + '/' + step) || null);
  const {schema, nodes, edges} = graph.model;
  if (!local && !trial) return send(graph.model);

  // Only return identifiers read back from the schema or from the scenario list.
  if (local) {
    const id = params.get('node');
    if (!/^[a-z][a-z0-9-]*(?:\/[a-z0-9-]+){0,2}$/.test(id)) return invalid();
    const node = nodes.find(item => item.id === id);
    if (!node) return send({error: 'unknown_node'}, 404);
    const incident = edges.filter(e => e.source === node.id || e.target === node.id);
    const other = new Set(incident.map(e => e.source === node.id ? e.target : e.source));
    return send({schema, node, edges: incident, neighbors: nodes.filter(n => other.has(n.id))});
  }

  const id = params.get('course');
  const scenario = ['locked', 'partial', 'complete', 'placement', 'retry']
    .find(name => name === params.get('scenario'));
  if (!scenario || !/^[a-z][a-z0-9-]*$/.test(id)) return invalid();
  const course = graph.ids.find(key => key === id);
  if (!course) return send({error: 'unknown_course'}, 404);
  const prerequisite = graph.prior[course];
  if (!prerequisite) return send({error: 'course_has_no_prerequisite'}, 422);

  const path = [course];
  while (graph.prior[path[0]]) path.unshift(graph.prior[path[0]]);
  // Populate examples only. The browser and Worker use the same graph evaluator.
  const pass = key => samples.set(key, {tries: 1, firstPass: 1, last: true, at: samples.size + 1});
  if (scenario === 'placement') {
    pass(course + '/placement');
  } else if (scenario !== 'locked') {
    for (const parent of path.slice(0, -1)) {
      const steps = graph.steps(parent);
      if (scenario === 'partial' && parent === prerequisite) steps.pop();
      for (const step of steps) pass(parent + '/' + step);
    }
    if (scenario === 'retry') {
      const key = course + '/' + graph.steps(course)[0];
      pass(key);
      samples.set(key, {...samples.get(key), tries: 2, last: false, at: samples.size + 1});
    }
  }

  // Explicit projection keeps all raw ledger fields out of the response.
  const trace = path.map(key => {
    const {id, locked, placed, done, passed, total, review, checks} = graph.result(key);
    return {course: id, locked, placed, done, passed, total, review,
      checks: checks.map(({step, credited, retry}) => ({step, credited, retry}))};
  });
  const {locked, placed} = trace[trace.length - 1];
  const access = {allowed: !locked, locked, placed, prerequisite,
    via: locked ? 'blocked' : placed ? 'placement' : 'prerequisite'};
  return send({schema, source: 'synthetic', synthetic: true, course, scenario,
    trace, access, next: graph.nextFor(course)});
}

// Only GRAPH_DB is passed to this handler. No intake, payments, or student tables.
// The code pins a complete release, so a partial import cannot replace a working graph.
const neighborhoodSQL = `
  WITH incident AS (
    SELECT source,target,kind,ordinal,target AS other FROM graph_edge WHERE version=?1 AND source=?2
    UNION ALL
    SELECT source,target,kind,ordinal,source AS other FROM graph_edge INDEXED BY graph_incoming WHERE version=?1 AND target=?2
  )
  SELECT r.schema_id, n.payload AS center, i.source, i.target, i.kind, i.ordinal,
         peer.payload AS neighbor, peer.ordinal AS position
    FROM graph_release r
    JOIN graph_node n ON n.version=r.version AND n.id=?2
    LEFT JOIN incident i ON 1=1
    LEFT JOIN graph_node peer ON peer.version=r.version AND peer.id=i.other
   WHERE r.version=?1 AND r.ready=1 ORDER BY i.ordinal`;
async function readNeighborhood(db,id){
  const {results}=await db.prepare(neighborhoodSQL).bind(GRAPH_VERSION,id).all();
  if(!results?.length)return null;
  const neighbors=new Map(),edges=[];
  for(const row of results){
    if(row.kind==null)continue;
    neighbors.set(row.position,JSON.parse(row.neighbor));
    edges.push({source:row.source,target:row.target,type:row.kind});
  }
  const first=results[0];
  return {schema:first.schema_id,node:JSON.parse(first.center),edges,
    neighbors:[...neighbors.entries()].sort(([a],[b])=>a-b).map(([,n])=>n)};
}
// One indexed release read per warm isolate. No request, identity or learner state is cached.
let publicRelease;
async function readRelease(db){
  if(publicRelease)return publicRelease;
  const row=await db.prepare('SELECT curriculum FROM graph_release WHERE version=? AND ready=1')
    .bind(GRAPH_VERSION).first();
  if(!row || row.curriculum!==JSON.stringify(SCHOOL_SCHEMA))throw Error('Unpublished graph release');
  const data=JSON.parse(row.curriculum);
  publicRelease=data;
  return data;
}
function graphHeaders(store,type='application/json; charset=utf-8'){
  return {'Content-Type':type,'X-Content-Type-Options':'nosniff',
    'X-Graph-Store':store,'X-Graph-Version':GRAPH_VERSION,'Cache-Control':'no-store',
    'Cross-Origin-Resource-Policy':'same-origin','Referrer-Policy':'no-referrer'};
}
async function publicGraph(request,url,db){
  const head=request.method==='HEAD';
  function send(store,data,status=200){
    return new Response(head?null:JSON.stringify(data),{status,headers:graphHeaders(store)});
  }
  if(!head&&request.method!=='GET'){
    const answer=send('none',{error:'method_not_allowed'},405);
    answer.headers.set('Allow','GET, HEAD');
    return answer;
  }
  if(request.body!=null||url.search.length>256||url.hash||url.username||url.password||
     /(?:^\?&|&&|&$)/.test(url.search))return send('none',{error:'invalid_query'},400);
  if(url.pathname==='/api/graph/status'){
    if(url.search)return send('none',{error:'invalid_query'},400);
    // A fresh indexed probe, never an optimistic health check from cache.
    try{
      const row=await db.prepare('SELECT version,schema_id,node_count,edge_count FROM graph_release WHERE version=? AND ready=1')
        .bind(GRAPH_VERSION).first();
      if(row)return send('d1',{store:'d1',version:row.version,schema:row.schema_id,
        nodes:row.node_count,edges:row.edge_count,scope:'public curriculum',studentRecords:'browser only'});
    }catch{}
    return send('bundled',{store:'bundled',version:GRAPH_VERSION,error:'database_unavailable'},503);
  }
  if(url.pathname==='/passport.js'||url.pathname==='/api/graph/passport.js'){
    if(url.pathname==='/api/graph/passport.js'&&url.search&&url.search!=='?v='+GRAPH_VERSION)
      return send('none',{error:'invalid_query'},400);
    // Use the same catalog on each Passport surface. The local ledger never leaves the device.
    let catalog=SCHOOL_SCHEMA,store='bundled';
    try{catalog=await readRelease(db);store='d1'}catch{}
    const headers=graphHeaders(store,'application/javascript; charset=utf-8');
    headers['Cache-Control']=store==='d1'?'public, max-age=120, must-revalidate':'no-store';
    return new Response(head?null:LEDGER_START+JSON.stringify(catalog)+LEDGER_END,{headers});
  }
  let catalog=SCHOOL_SCHEMA,store='bundled';
  const node=url.searchParams.get('node');
  if(node!==null&&[...url.searchParams.keys()].length===1&&/^[a-z][a-z0-9-]*(?:\/[a-z0-9-]+){0,2}$/.test(node)){
    try{
      const data=await readNeighborhood(db,node);
      if(data)return send('d1',data);
    }catch{}
    // Use the release replica for a miss, an unavailable binding, or exhausted free quota.
  }else{
    try{catalog=await readRelease(db);store='d1'}catch{}
  }
  const answer=graphResponse(request,catalog);
  answer.headers.set('X-Graph-Store',store);
  answer.headers.set('X-Graph-Version',GRAPH_VERSION);
  return answer;
}
