/* Offline browser smoke: no production API, account, deployment or external navigation. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'hub', 'dist');
const manifest = JSON.parse(fs.readFileSync(path.join(dist, 'manifest.json'), 'utf8'));
const output = path.resolve(process.env.HUB_PREVIEW_DIR || path.join(dist, 'preview'));
fs.mkdirSync(output, { recursive: true });

const sampleUser = { id: 'preview-only', name: 'Preview user', email: 'preview@example.invalid', role: 'user' };
let favoriteIds = [];
const assets = new Set(manifest.tools.flatMap(t => [t.thumbnail, t.icon]).filter(v => typeof v === 'string' && /^\/(icons|assets)\//.test(v)));
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.ico':'image/x-icon', '.webp':'image/webp' };
const json = (res, status, body) => { res.writeHead(status, {'Content-Type':'application/json'}); res.end(JSON.stringify(body)); };
const ok = (res, data) => json(res, 200, {success:true,data});
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const pathname = decodeURIComponent(url.pathname);
  const p = pathname.replace(/^\//,'');
  if (pathname === '/api/message-board/stats/popular') return ok(res, manifest.tools.slice(0,6).map(t => ({id:t.id, total:1, today:1})));
  if (pathname === '/gateway/auth/login') return ok(res,{user:sampleUser,token:'preview-only'});
  if (pathname === '/gateway/auth/captcha') return ok(res,{id:'preview',question:'1 + 2 = ?'});
  if (pathname === '/gateway/auth/logout') return ok(res,null);
  if (pathname === '/gateway/users/me/profile') return ok(res,{displayName:sampleUser.name});
  if (pathname === '/gateway/users/me/favorites') {
    if(req.method === 'PUT') {
      let body = ''; for await (const c of req) body += c;
      favoriteIds = JSON.parse(body).toolIds;
    }
    return ok(res,{toolIds:favoriteIds});
  }
  if (pathname.startsWith('/gateway/users/me/favorites/')) {
    const id = pathname.split('/').pop();
    favoriteIds = req.method === 'DELETE' ? favoriteIds.filter(t => t !== id) : [...new Set([...favoriteIds,id])];
    return ok(res,{toolIds:favoriteIds});
  }
  if (pathname.startsWith('/gateway') || pathname.startsWith('/api/')) return json(res,401,{success:false,error:{message:'Preview only'}});
  if (pathname === '/tools/json-formatter/') { res.writeHead(200,{'Content-Type':'text/html'}); return res.end('<title>Preview tool destination</title>'); }
  let file = path.resolve(dist,p);
  if (!file.startsWith(dist+path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    if (assets.has(pathname) || pathname === '/ct-icon.png') file = path.resolve(root,p);
    else if (/^\/(?:explore|my-tools|login|register|tool(?:\/[^/]+)?)?\/?$/.test(pathname)) file = path.join(dist,'index.html');
    else { res.writeHead(404); return res.end('Missing local preview asset'); }
  }
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {res.writeHead(404); return res.end();}
  res.writeHead(200, {'Content-Type': mime[path.extname(file)] || 'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});

(async () => {
 await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
 const base = 'http://127.0.0.1:'+server.address().port;
 const chromiumOpts = { headless: true, ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {}) };
 const browser = await chromium.launch(chromiumOpts);
 try {
  const context = await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  await context.route('**/*', route => route.request().url().startsWith(base+'/') ? route.continue() : route.abort());
  const page = await context.newPage();
  const errors = [];page.on('pageerror', error=>errors.push(String(error)));
  const assertFits = async (label) => {
    const width = await page.evaluate(() => ({doc:document.documentElement.scrollWidth,view:document.documentElement.clientWidth}));
    assert.ok(width.doc <= width.view+1,label+' horizontal overflow '+JSON.stringify(width));
  };
  const home = async () => {await page.goto(base+'/');await page.locator('.home-directory__row').first().waitFor();};
  const explore = async (query='')=>{await page.goto(base+'/explore'+query); await page.locator('.explore-page__count').waitFor();};
  await home();
  assert.equal(await page.locator('.home-directory__row').count(), manifest.categories.length);
  assert.equal(await page.locator('.home-hero__stat').textContent(),manifest.tools.length+' 个工具 · '+manifest.categories.length+' 个分类');
  await page.screenshot({path:path.join(output,'chaotools-home.png')});
  for(const width of [320,390,768,1024,1440]) {
    await page.setViewportSize({width,height:1000});await assertFits('home '+width);
    if(width===390)await page.screenshot({path:path.join(output,'chaotools-mobile.png')});
  }
  const card = page.locator('.tool-card').filter({has:page.getByRole('link',{name:'打开 JSON 格式化',exact:true})}).first();
  await card.getByRole('button',{name:'收藏 JSON 格式化',exact:true}).focus();
  await page.keyboard.press('Enter');
  await card.getByRole('button',{name:'取消收藏 JSON 格式化',exact:true}).waitFor();
  assert.equal(new URL(page.url()).pathname,'/');
  await page.getByRole('searchbox').fill('JSON');
  await page.getByRole('button',{name:'搜索',exact:false}).filter({has:page.locator('svg')}).first().click();
  await page.waitForURL('**/explore?q=JSON');
  await page.locator('.explore-page__count').waitFor();
  await page.getByRole('radio',{name:'开发工具'}).click();
  await page.waitForURL('**/explore?q=JSON&category=dev');
  await page.getByRole('searchbox').fill('no-result-xyz');
  await page.getByText('没有找到匹配“no-result-xyz”的工具',{exact:true}).waitFor();
  await page.getByRole('button',{name:'清除搜索和筛选'}).click();
  await page.waitForURL('**/explore');
  await page.getByRole('radio',{name:'AI 大模型'}).click();
  await page.waitForURL('**/explore?category=ai');
  await page.locator('.service-row').first().waitFor();
  assert.equal(await page.locator('.service-row').count(),manifest.tools.filter(t=>t.categories.includes('ai')).length);
  await page.setViewportSize({width:390,height:844});
  await assertFits('AI mobile');
  await page.getByRole('button',{name:'收藏 ChatGPT'}).click();
  await page.getByRole('button',{name:'取消收藏 ChatGPT'}).waitFor();
  await page.getByRole('button',{name:'打开菜单'}).click();
  await page.getByRole('navigation',{name:'移动端导航'}).getByRole('link',{name:'探索',exact:true}).click();
  assert.equal(await page.getByRole('navigation',{name:'移动端导航'}).count(),0);
  await page.setViewportSize({width:1440,height:1000});
  await explore('?category=dev');
  for(const width of [320,390,768,1024,1440]) {await page.setViewportSize({width,height:900});await assertFits('explore '+width);}
  await page.screenshot({path:path.join(output,'chaotools-explore.png')});
  await page.getByRole('link',{name:'打开 JSON 格式化',exact:true}).click();
  await page.waitForURL('**/tool/json-formatter');
  await page.getByRole('heading',{name:'JSON 格式化',exact:true}).waitFor();
  await page.screenshot({path:path.join(output,'chaotools-detail.png')});
  for(const width of [320,390,768,1440]) { await page.setViewportSize({width,height:900}); await assertFits('detail '+width); }
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('button',{name:'打开工具',exact:true}).click();
  const popup = await popupPromise;await popup.waitForLoadState();assert.ok(popup.url().endsWith('/tools/json-formatter/'));await popup.close();
  await home();
  await page.getByRole('heading',{name:'最近使用',exact:true}).waitFor();
  await page.getByRole('heading',{name:'收藏工具',exact:true}).waitFor();
  await page.getByRole('button',{name:'切换到深色模式'}).click();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  await page.screenshot({path:path.join(output,'chaotools-dark.png')});
  await page.reload();await page.locator('html[data-theme="dark"]').waitFor();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  await page.getByRole('button',{name:'切换到浅色模式'}).click();
  await page.getByRole('link',{name:'我的工具',exact:true}).first().click();
  await page.waitForURL('**/login');
  await page.getByRole('heading',{name:'登录 Chaotools'}).waitFor();
  for(const width of [320,390,768,1440]) { await page.setViewportSize({width,height:900}); await assertFits('login '+width); }
  await page.getByRole('textbox',{name:'邮箱'}).fill('preview@example.invalid');
  await page.getByLabel('密码',{exact:true}).fill('preview-password');
  await page.getByRole('button',{name:'登录',exact:true}).click();
  await page.waitForURL('**/my-tools');
  await page.getByRole('heading',{name:'我的工具',exact:true}).waitFor();
  await page.getByRole('link',{name:'打开 JSON 格式化',exact:true}).waitFor();
  await page.goto(base+'/register');
  await page.getByRole('heading',{name:'注册账号'}).waitFor();
  for(const width of [320,390,768,1440]) { await page.setViewportSize({width,height:900}); await assertFits('register '+width); }
  await page.goto(base+'/tool/unknown-preview');
  await page.getByRole('heading',{name:'工具未找到'}).waitFor();
  assert.equal(errors.length,0,errors.join('\n'));
  console.log('PASS: manifest directory, 5 widths, search, category, empty state, keyboard favorites, mobile AI and nav, tool detail/open, recent, dark theme, mock sign-in and saved tools');
 } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
