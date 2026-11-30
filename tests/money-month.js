// Money: new entries default to the current month; month and year can be changed when adding and when editing.
const { chromium } = require('playwright');
const SP = process.env.SP || require('os').tmpdir(), APP = process.env.URL || 'http://localhost:8777/';
(async () => {
  const b = await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
  const ctx = await b.newContext({viewport:{width:390,height:844}, deviceScaleFactor:2, serviceWorkers:'block', timezoneId:'Africa/Cairo'});
  const p = await ctx.newPage(); const errs = [], out = {}; p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({time: new Date('2026-11-30T11:00:00+02:00')});
  await p.goto(APP + 'manifest.webmanifest');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lb:ob','1'); localStorage.setItem('lb:theme','"light"');
    localStorage.setItem('lb:data', JSON.stringify({v:3, updatedAt:Date.now(), lastBackup:Date.now(), migrated:{at:1}, core:{prefs:{noLoc:true, planV:9}}, money:{entries:[], goals:[], cats:[]}})); });
  await p.goto(APP + '#money'); await p.waitForTimeout(700);
  // looking at an older month, adding still defaults to this month
  await p.click('[data-mmonth="-1"]'); await p.waitForTimeout(100);
  await p.click('#fab'); await p.waitForTimeout(150);
  out.defaults = await p.evaluate(() => [document.querySelector('[name=addm]').value, document.querySelector('[name=addy]').value]);
  await p.fill('#amt', '200'); await p.fill('#noteIn', 'بنزين'); await p.click('#oneForm button.primary'); await p.waitForTimeout(150);
  // income for September 2026
  await p.click('#fab'); await p.click('[data-mmode="in"]'); await p.waitForTimeout(80);
  await p.selectOption('[name=addm]', '9'); await p.fill('#amt', '20000'); await p.fill('#noteIn', 'مرتب'); await p.click('#oneForm button.primary'); await p.waitForTimeout(150);
  out.toast = await p.$eval('.toast', x => x.textContent).catch(() => null);
  // switching type keeps the chosen month
  await p.click('#fab'); await p.selectOption('[name=addm]', '1'); await p.selectOption('[name=addy]', '2025'); await p.click('[data-mmode="bulk"]'); await p.waitForTimeout(80);
  out.keptOnSwitch = await p.evaluate(() => [document.querySelector('[name=addm]').value, document.querySelector('[name=addy]').value]);
  await p.screenshot({path:SP+'/money-month-sheet.png'});
  await p.fill('#bulkText', '100 قهوه\n50 مية'); await p.click('#bulkForm button.primary'); await p.waitForTimeout(150);
  out.entries = await p.evaluate(() => money.entries.map(e => `${e.note}:${e.month}`));
  // edit: move the بنزين entry to October
  await p.evaluate(() => { mui.month = monthKey(new Date()); go('money'); }); await p.waitForTimeout(150);
  await p.click('.m-entry:has-text("بنزين")'); await p.waitForTimeout(100);
  out.editDefault = await p.evaluate(() => [document.querySelector('[name=edm]').value, document.querySelector('[name=edy]').value]);
  await p.selectOption('[name=edm]', '10'); await p.click('.m-edit button.primary'); await p.waitForTimeout(150);
  out.afterEdit = await p.evaluate(() => money.entries.map(e => `${e.note}:${e.month}`));
  out.editToast = await p.$eval('.toast', x => x.textContent).catch(() => null);
  out.errors = errs; console.log(JSON.stringify(out, null, 1)); await b.close();
})();
