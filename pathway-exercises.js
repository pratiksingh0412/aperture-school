function pathwayExercise(id) {
  'use strict';

  // Local, synthetic fixtures. Only named settings with bounded integer values are accepted.
  function exercise(title, brief, goal, settings, tests, explain, evaluate) {
    const keys = Object.keys(settings);
    const source = keys.map(k => k + ' = ' + settings[k][0]).join('\n');
    function run(code) {
      if (typeof code !== 'string' || code.length > 512) throw Error('Use a short program with one setting per line.');
      const values = Object.create(null);
      const lines = code.split(/\r\n?|\n/);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const match = /^([A-Z][A-Z_0-9]*)[ \t]*=[ \t]*([0-9]+)$/.exec(line);
        const at = 'Line ' + (i + 1) + '. ';
        if (!match) throw Error(at + 'Write NAME = a whole number, one setting per line.');
        const key = match[1];
        if (!keys.includes(key)) throw Error(at + 'Use only ' + keys.join(' and ') + '.');
        if (values[key] !== undefined) throw Error(at + 'Set ' + key + ' only once.');
        const value = Number(match[2]), [, low, high] = settings[key];
        if (!Number.isSafeInteger(value) || value < low || value > high)
          throw Error(at + key + ' needs a whole number from ' + low + ' to ' + high + '.');
        values[key] = value;
      }
      for (const key of keys) if (values[key] === undefined) throw Error('Add the missing setting ' + key + '.');
      return evaluate(values);
    }
    return {title, brief, goal, source, run, tests, explain};
  }

  const delta = x => (x > 0 ? '+' : '') + x;
  const fraction = (n, d) => n + ' of ' + d;
  switch (id) {
    case 'google': return exercise(
      'Rank the useful guide',
      'Two searches return three pages each. Multiply title hits and body hits by their weights, then add. A helpful guide can lose to repeated keywords or a catchy headline.',
      'Put the requested guide alone in first place on both searches. Use weights from 1 to 8.',
      {TITLE_WEIGHT: [1, 1, 8], BODY_WEIGHT: [1, 1, 8]},
      ['Search · page', 'Hits × weights', 'Rank'],
      'A query needs both a relevant headline and useful content. The smallest score lead tells you how close either guide is to losing first place.',
      ({TITLE_WEIGHT: t, BODY_WEIGHT: b}) => {
        const searches = [
          ['Servo', [['Wiring guide', 2, 2], ['Keyword list', 0, 6], ['Part catalog', 1, 1]]],
          ['Map', [['Routing guide', 1, 5], ['Headline only', 2, 1], ['Travel blog', 0, 3]]]
        ];
        const rows = [], leads = [];
        for (const [search, pages] of searches) {
          const scores = pages.map(([, title, body]) => title * t + body * b);
          leads.push(scores[0] - Math.max(...scores.slice(1)));
          const order = [0, 1, 2].sort((i, j) => scores[j] - scores[i]);
          for (const i of order) {
            const [page, title, body] = pages[i];
            const rank = 1 + scores.filter(s => s > scores[i]).length;
            const tied = scores.filter(s => s === scores[i]).length > 1;
            rows.push([search + ' · ' + page, title + '×' + t + ' + ' + body + '×' + b + ' = ' + scores[i],
              '#' + rank + (tied ? ' tied' : '')]);
          }
        }
        const wins = leads.filter(x => x > 0).length;
        return {ok: wins === 2, rows, metrics: [['Guides first', fraction(wins, 2)], ['Servo lead', delta(leads[0]) + (Math.abs(leads[0]) === 1 ? ' pt' : ' pts')], ['Map lead', delta(leads[1]) + (Math.abs(leads[1]) === 1 ? ' pt' : ' pts')]],
          feedback: wins === 2 ? 'Both guides lead. Reduce the smaller margin to zero and explain which page ties.'
            : leads[0] <= 0 ? 'The keyword list catches the wiring guide. Give title matches more weight relative to body hits.'
            : 'The headline catches the routing guide. Give the body enough influence to reward the detailed page.'};
      });

    case 'microsoft': return exercise(
      'Stop a retry from counting twice',
      'Two devices reuse short event codes. Ignore a repeat within WINDOW_MS of the last accepted event, including the boundary. SPLIT_DEVICES = 1 gives each device its own history. Zero shares one history.',
      'Deliver each fresh event once and drop every retry. Set a window from 0 to 600 ms.',
      {WINDOW_MS: [100, 0, 600], SPLIT_DEVICES: [0, 0, 1]},
      ['Time · device · code', 'Filter decision', 'Known event'],
      'A retry should never extend the window. Tracking only accepted arrivals protects later actions from getting swallowed by a string of repeats.',
      ({WINDOW_MS: windowMs, SPLIT_DEVICES: split}) => {
        const events = [[0,'A',7,true], [30,'B',7,true], [75,'A',7,false], [180,'B',7,false],
          [190,'A',9,true], [250,'A',7,false], [370,'A',7,true], [600,'A',9,true], [640,'B',7,true], [810,'B',7,false]];
        const last = new Map();
        let lost = 0, duplicates = 0, fresh = 0;
        const rows = events.map(([time, device, code, original]) => {
          const key = split ? device + '-' + code : code;
          const pass = !last.has(key) || time - last.get(key) > windowMs;
          if (pass) last.set(key, time);
          if (original) { fresh++; if (!pass) lost++; }
          else if (pass) duplicates++;
          return [time + ' ms · ' + device + ' · ' + code, pass ? 'Deliver' : 'Drop',
            original ? (pass ? 'Fresh' : 'Fresh event lost') : (pass ? 'Retry leaked' : 'Retry caught')];
        });
        const ok = lost + duplicates === 0;
        return {ok, rows, metrics: [['Fresh delivered', fraction(fresh - lost, fresh)], ['Lost events', String(lost)], ['Retries leaked', String(duplicates)]],
          feedback: ok ? 'All fresh events arrived once. The repeat at 250 ms did not move the start of the window.'
            : !split ? 'A and B both use code 7. Keep their histories apart before tuning the window.'
            : duplicates ? 'Find the last leaked retry and measure from its original event. Your window ends too early.'
            : 'A later action reused a code. Shorten the window so that new action gets through.'};
      });

    case 'apple': return exercise(
      'Fit a six-tool mobile editor',
      'A 328-point screen needs six equal square touch targets in one row. Keep 12 points clear at each edge. There are five gaps between the tools.',
      'Give every target at least 44 points and every gap at least 6. Keep the entire row inside both margins.',
      {TARGET_PT: [38, 24, 64], GAP_PT: [12, 0, 24]},
      ['Tool', 'Horizontal span', 'Layout check'],
      'A larger icon alone does not expand the tappable area. Test the geometry of the last control as well as the first.',
      ({TARGET_PT: size, GAP_PT: gap}) => {
        const width = 24 + 6 * size + 5 * gap, room = 328 - width;
        let valid = 0;
        const rows = ['Select', 'Draw', 'Erase', 'Fill', 'Undo', 'Share'].map((name, i) => {
          const x = 12 + i * (size + gap), right = x + size;
          const issues = [];
          if (size < 44) issues.push('Small target');
          if (gap < 6) issues.push('Tight gap');
          if (right > 316) issues.push('Past margin');
          if (!issues.length) valid++;
          return [name, x + '–' + right + ' pt', issues.join(' · ') || 'Fits'];
        });
        return {ok: valid === rows.length, rows, metrics: [['Usable tools', fraction(valid, rows.length)], ['Total width', width + ' pt'], ['Room left', room + ' pt']],
          feedback: valid === rows.length ? 'Every tool fits. Try a larger tap area and check which control crosses the right margin first.'
            : size < 44 ? 'The row may fit while taps are still too small. Increase the square side and check the total again.'
            : gap < 6 ? 'Neighboring controls sit too close together. Leave at least 6 points between them.'
            : 'The row needs ' + (-room) + ' fewer points. One point off each target saves six, while one off each gap saves five.'};
      });

    case 'nvidia': return exercise(
      'Tell a crate from a reflection',
      'A simulated rover reads three obstacle scores per clip. Stop when STREAK consecutive frames meet or exceed SCORE_PCT. A low score resets the streak.',
      'Catch every obstacle with no false stops on the six clips. Choose a score from 0 to 100 and a streak from 1 to 3.',
      {SCORE_PCT: [80, 0, 100], STREAK: [1, 1, 3]},
      ['Scene · scores (%)', 'Rover decision', 'Label check'],
      'Requiring stronger evidence across time filters brief reflections. Too much confirmation also delays a response. These six clips only test this simulated policy.',
      ({SCORE_PCT: cutoff, STREAK: streak}) => {
        const clips = [['Crate', [86,89,96], true], ['Glare', [4,95,12], false], ['Cone', [11,77,81], true],
          ['Puddle', [69,74,70], false], ['Dark box', [76,79,38], true], ['Stripe', [81,13,82], false]];
        let missed = 0, falseStops = 0;
        const rows = clips.map(([name, scores, obstacle]) => {
          let hit = 0, run = 0;
          for (let i = 0; i < scores.length; i++) {
            run = scores[i] >= cutoff ? run + 1 : 0;
            if (run >= streak) { hit = i + 1; break; }
          }
          if (obstacle && !hit) missed++;
          if (!obstacle && hit) falseStops++;
          return [name + ' · ' + scores.join(' / '), hit ? 'Stop at frame ' + hit : 'Continue',
            obstacle ? (hit ? 'Detected' : 'Missed object') : (hit ? 'False stop' : 'Clear')];
        });
        const ok = !missed && !falseStops;
        return {ok, rows, metrics: [['Correct clips', fraction(clips.length - missed - falseStops, clips.length)], ['Objects missed', String(missed)], ['False stops', String(falseStops)]],
          feedback: ok ? 'The stripe has two strong frames separated by a weak one. Explain why a consecutive streak handles it.'
            : streak === 3 ? 'The cone enters late and the box fades early. Neither supplies three strong frames.'
            : falseStops && streak === 1 ? 'One glare spike is stronger than either box score. Try waiting for a second frame.'
            : missed ? 'Check the weaker score in each obstacle’s best streak. The cutoff rejects a real object.'
            : 'Inspect the puddle scores. Raise the cutoff just enough to reject that run.'};
      });

    case 'stanford': return exercise(
      'Decide who gets the new tutorial',
      'For each audience, compare two tutorials with the original. Require a minimum sample per arm and a minimum gain in percentage points. Use the largest qualifying gain, or keep the original. A separate group of 100 per audience tests the decision.',
      'Get at least 10 extra project completions in the follow-up, with no decline in either audience. Use 1–100 per arm and 0–30 points.',
      {MIN_PER_ARM: [15, 1, 100], MIN_GAIN_PT: [0, 0, 30]},
      ['Audience · trial wins', 'Gain · rule', 'Follow-up test'],
      'The largest trial gain can come from the smallest sample. A follow-up checks whether it holds up. Once you tune a rule on these results, it needs fresh validation.',
      ({MIN_PER_ARM: minimum, MIN_GAIN_PT: gain}) => {
        // Trial counts are in matched arms. Follow-up counts never enter tutorial selection.
        const groups = [
          ['New', 48, [['Tour',100,50,64,58], ['Tips',20,8,13,42]]],
          ['Returning', 75, [['Tour',100,75,79,69], ['Tips',20,10,12,70]]]
        ];
        const rows = [], gains = [];
        let completions = 0;
        for (const [audience, baseline, trials] of groups) {
          const candidates = trials.map(([name, n, control, wins, later]) => ({
            name, n, control, wins, later, lift: 100 * (wins - control) / n
          }));
          const winner = candidates.filter(c => c.n >= minimum && c.lift >= gain).sort((a,b) => b.lift - a.lift)[0];
          for (const c of candidates) {
            const decision = c === winner ? 'Pick' : c.n < minimum ? 'Too few' : c.lift < gain ? 'Low gain' : 'Runner-up';
            rows.push([audience + ' · ' + c.name + ' ' + c.control + '→' + c.wins + ' of ' + c.n,
              delta(c.lift) + ' pt · ' + decision, c === winner ? baseline + '→' + c.later + ' of 100' : 'Unused']);
          }
          if (!winner) rows.push([audience + ' · Original', 'Keep', baseline + '→' + baseline + ' of 100']);
          const total = winner ? winner.later : baseline;
          gains.push(total - baseline); completions += total;
        }
        const ok = gains.every(x => x >= 0) && gains[0] + gains[1] >= 10;
        return {ok, rows, metrics: [['Completed', fraction(completions, 200)], ['New change', delta(gains[0]) + ' projects'], ['Returning change', delta(gains[1]) + ' projects']],
          feedback: ok ? 'The new group improved while returning learners kept their results. Test the same rule on a fresh cohort before any rollout.'
            : minimum <= 20 && gain <= 25 ? 'A gain from just 20 people per arm can look unusually large. Raise the sample floor and compare again.'
            : gains[1] < 0 ? 'The modest trial gain for returning learners reversed in follow-up. Raise the gain floor.'
            : 'The rule excluded a promising larger trial. Check the new audience’s 100-person arms and ease the gain requirement.'};
      });

    case 'mit': return exercise(
      'Plan a downlink before sunset',
      'A satellite has 120 MB, a 90-second radio window and 450 joules. Setup uses 12 seconds and 55 joules. At 1, 2 or 3 MB/s the radio uses 3, 7 or 14 joules per whole second. A partial last second costs a full second.',
      'Send at least 100 MB and keep at least 30 joules in reserve. Choose 1–120 MB and a rate of 1–3 MB/s.',
      {SEND_MB: [120, 1, 120], RATE_MB_S: [3, 1, 3]},
      ['Stage', 'Clock', 'Energy or data'],
      'Faster radios trade airtime for energy. The model stops when the link closes or the battery cannot cover another second. The reserve is a separate requirement.',
      ({SEND_MB: requested, RATE_MB_S: rate}) => {
        const cost = [0,3,7,14][rate], setup = 12, budget = 450 - 55;
        const needed = Math.ceil(requested / rate);
        const seconds = Math.min(needed, 90 - setup, Math.floor(budget / cost));
        const sent = Math.min(requested, seconds * rate), left = budget - seconds * cost;
        const rows = [['Setup', setup + ' s', budget + ' J left'],
          ['Radio request', needed + ' s needed', needed * cost + ' J needed'],
          ['Actual transmission', seconds + ' s on air', seconds * cost + ' J used'],
          ['Still onboard', (90 - seconds - setup) + ' s left', 120 - sent + ' MB']];
        const ok = sent >= 100 && left >= 30;
        return {ok, rows, metrics: [['Data sent', sent + ' MB'], ['Elapsed', seconds + setup + ' s'], ['Reserve', left + ' J']],
          feedback: ok ? 'The downlink meets both limits. Check how many more whole radio seconds the reserve permits.'
            : rate === 1 ? 'Only 78 seconds remain after setup. At this rate even the full window cannot send 100 MB.'
            : rate === 3 ? 'The fastest rate drains too much energy per MB. Compare joules per MB at the middle rate.'
            : sent < 100 ? 'Increase the request to reach the data goal. Check what the final whole second costs.'
            : 'This transfer consumes the reserve. Request fewer MB and keep enough energy for the next operation.'};
      });

    case 'berkeley': return exercise(
      'Get two presses from a noisy button',
      'A switch starts armed. A stable high lasting PRESS_MS fires once. A stable low lasting RELEASE_MS arms it again. The trace includes chatter and a rebound during the first hold.',
      'Record the real presses at 8 and 75 ms, each within 10 ms of its start. Reject every other pulse. Set each filter from 1 to 25 ms.',
      {PRESS_MS: [2, 1, 25], RELEASE_MS: [2, 1, 25]},
      ['Start · prior low · high', 'Controller', 'Trace label'],
      'A switch can bounce on both contact and release. Filtering only the rising edge still allows a brief release to create an extra press.',
      ({PRESS_MS: press, RELEASE_MS: release}) => {
        // Start, high duration, trace label. A low fills the gap between consecutive highs.
        const trace = [[0,4,'Chatter'], [8,19,'Press'], [32,15,'Rebound'], [65,6,'Chatter'], [75,20,'Press']];
        let armed = true, end = 0, real = 0, extra = 0, late = 0;
        const rows = trace.map(([start, high, label], i) => {
          const low = start - end;
          if (low >= release) armed = true;
          const fire = armed && high >= press;
          const decision = fire ? 'Fire at ' + (start + press) + ' ms' : !armed ? 'Still held' : 'Pulse filtered';
          if (fire) {
            armed = false;
            if (label === 'Press') { real++; if (press > 10) late++; }
            else extra++;
          }
          end = start + high;
          const outcome = label === 'Press' ? !fire ? 'Press lost' : press > 10 ? 'Late press' : 'Press counted'
            : label + (fire ? ' counted' : ' rejected');
          return [start + ' · ' + (i ? low : 'armed') + ' · ' + high + ' ms', decision, outcome];
        });
        const ok = real === 2 && !extra && !late;
        return {ok, rows, metrics: [['Presses on time', fraction(real - late, 2)], ['Extra events', String(extra)], ['Late presses', String(late)]],
          feedback: ok ? 'The brief low inside the first press no longer rearms the switch. Identify the longer low that permits the second press.'
            : press <= 6 ? 'A chatter pulse lasts as long as 6 ms. Require a longer high before counting it.'
            : press > 10 ? 'Even a valid press must register within 10 ms. Shorten the high filter.'
            : release <= 5 ? 'The rebound follows only 5 ms of low contact. Wait longer before rearming.'
            : 'The switch stays locked through the second press. Compare the low filter with the 18 ms break between holds.'};
      });

    case 'harvard': return exercise(
      'Correct an uneven campus survey',
      'A shuttle survey reached 20 commuters and 80 residents. The campus has 800 commuters and 200 residents. Assign a weight to each group’s yes rate. Divide by the sum of the weights.',
      'Match the campus proportions exactly. Compare the weighted estimate with a vote that counts each survey response equally. Use whole weights from 1 to 100.',
      {COMMUTER_WEIGHT: [1, 1, 100], RESIDENT_WEIGHT: [1, 1, 100]},
      ['Group · yes / replies', 'Campus share', 'Model share'],
      'Equal weights on two group rates give each group half the influence. Pooling all replies gives the larger sample more influence. Neither automatically matches the campus.',
      ({COMMUTER_WEIGHT: commuters, RESIDENT_WEIGHT: residents}) => {
        const groups = [['Commuters',6,20,800,commuters], ['Residents',56,80,200,residents]];
        const total = commuters + residents, population = groups.reduce((s,g) => s + g[3], 0);
        let yes = 0, sample = 0, weighted = 0, ok = true;
        const pct = n => Number((100 * n).toFixed(1)) + '%';
        const rows = groups.map(([name, votes, n, size, weight]) => {
          yes += votes; sample += n; weighted += weight * votes / n;
          if (weight * population !== size * total) ok = false;
          return [name + ' · ' + votes + '/' + n + ' (' + pct(votes / n) + ')', pct(size / population), pct(weight / total)];
        });
        const pooled = yes / sample, estimate = weighted / total;
        return {ok, rows, metrics: [['Raw vote', pct(pooled)], ['Weighted vote', pct(estimate)], ['Change', delta(Number(((estimate - pooled) * 100).toFixed(1))) + ' pt']],
          feedback: ok ? 'The estimate now uses the campus mix. A small commuter sample still limits how confidently you can generalize.'
            : commuters * population < groups[0][3] * total ? 'Commuters have too little influence. Use the ratio of campus populations, even though fewer commuters replied.'
            : 'The model gives commuters more influence than their campus share. Raise the resident weight or lower the commuter weight.'};
      });

    default: throw Error('Choose an available practice destination.');
  }
}
