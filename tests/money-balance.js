// Money: running balance = start + all income − all spending + corrections; goals portion; trend in stats.
const { chromium } = require('playwright');
const SP = process.env.SP || require('os').tmpdir(), APP = process.env.URL || 'http://localhost:8777/';
(async () => {
  const b = await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
  const ctx = await b.newContext({viewport:{width:390,height:844}, deviceScaleFactor:2, serviceWorkers:'block', timezoneId:'Africa/Cairo'});
  const p = await ctx.newPage(); const errs = [], out = {}; p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({time: new Date('2026-12-02T11:00:00+02:00')});
  await p.goto(APP + 'manifest.webmanifest');
  const E = (id, type, amount, month) => ({id, type, amount, cat:type === 'in' ? 'income' : 'home', sub:'', note:id, month, ts:new Date(month + '-15').getTime()});
  await p.evaluate(entries => { localStorage.clear(); localStorage.setItem('lb:ob','1'); localStorage.setItem('lb:theme','"light"');
    localStorage.setItem('lb:data', JSON.stringify({v:3, updatedAt:Date.now(), lastBackup:Date.now(), migrated:{at:1}, core:{prefs:{noLoc:true, planV:9}},
      money:{entries, goals:[{id:'g1', name:'عربية', target:100000, saved:5000, ts:1}], cats:[]}})); },
    [E('a','in',20000,'2026-10'), E('b','out',12000,'2026-10'), E('c','in',20000,'2026-11'), E('d','out',15000,'2026-11'), E('e','out',2000,'2026-12'), E('f','out',999,'2027-01')]);
  await p.goto(APP + '#money'); await p.waitForTimeout(700);
  const card = () => p.$eval('.m-bal', x => x.innerText.replace(/\s+/g, ' ')).catch(() => null);
  out.noStart = await card();             // 8000+5000−2000 = 11000, future excluded
  await p.click('[data-balsheet]'); await p.waitForTimeout(150);
  await p.fill('#balStart [name=amt]', '30000'); await p.selectOption('[name=stm]', '10'); await p.click('#balStart button'); await p.waitForTimeout(150);
  out.withStart = await card();           // 41000
  await p.click('[data-balsheet]'); await p.waitForTimeout(150);
  await p.fill('#balReal [name=real]', '40500'); await p.click('#balReal button'); await p.waitForTimeout(150);
  out.adjToast = await p.$eval('.toast', x => x.textContent).catch(() => null);
  out.afterAdj = await card();            // 40500
  await p.screenshot({path:SP + '/money-balance.png'});
  await p.click('[data-mmonth="-1"]'); await p.waitForTimeout(100);
  out.prevMonth = await card();           // end Nov = 43000
  await p.evaluate(() => { mui.month = monthKey(new Date()); go('mstats'); }); await p.waitForTimeout(200);
  out.trend = await p.$eval('.m-linelbl', x => x.innerText.replace(/\s+/g, ' ')).catch(() => null);
  await p.evaluate(() => document.querySelector('.m-line').scrollIntoView()); await p.screenshot({path:SP + '/money-balance-trend.png'});
  // persists across reload
  await p.reload(); await p.waitForTimeout(700); await p.evaluate(() => go('money')); await p.waitForTimeout(150);
  out.reload = await card();
  out.errors = errs; console.log(JSON.stringify(out, null, 1)); await b.close();
})();
