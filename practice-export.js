// Local, opt-in xAPI draft. Use a fresh profile alias for each file and omit placement tests.
(() => {
  const button = document.querySelector('[data-activity]');
  if (!button || !window.aperturePassport) return;
  const output = document.querySelector('[data-activity-status]');
  const school = 'https://aperture-technology-group.pages.dev';
  button.hidden = false;
  button.addEventListener('click', () => {
    try {
      const actor = {objectType:'Agent', account:{homePage:school, name:'local-'+crypto.randomUUID()}};
      const entries = [];
      for (const row of window.aperturePassport.graph.results()) {
        for (const {step, record} of row.checks) {
          if (!record) continue;
          const id = school+'/passport?'+new URLSearchParams({course:row.id,step});
          const attempts = record.history.length ? record.history : [[record.at,record.last]];
          for (const [at,success] of attempts) {
            entries.push({actor,verb:{id:'http://adlnet.gov/expapi/verbs/answered',display:{en:'answered'}},
              object:{objectType:'Activity',id},result:{success},timestamp:new Date(at).toISOString()});
          }
        }
      }
      if (!entries.length) {
        output.textContent='Try a practice check before saving activity.';
        return;
      }
      entries.sort((a,b)=>Date.parse(a.timestamp)-Date.parse(b.timestamp));
      const url=URL.createObjectURL(new Blob([JSON.stringify(entries,null,2)],{type:'application/json'}));
      const a=document.createElement('a');
      a.href=url;
      a.download='aperture-practice.json';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      output.textContent='Prepared '+entries.length+' practice '+(entries.length===1?'answer.':'answers.');
    }catch{
      output.textContent='This browser could not export activity. Try Save progress report instead.';
    }
  });
})();
