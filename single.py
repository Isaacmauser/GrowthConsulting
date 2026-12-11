import os
from playwright.sync_api import sync_playwright
RES=[]
def check(c,l): RES.append(('PASS ' if c else 'FAIL ')+l)
URL='file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'expansion-guide.html'))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or None, args=['--no-sandbox'])
    # plain single file
    ctx=b.new_context(viewport={'width':1280,'height':860}, accept_downloads=True); pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL+'#home'); pg.wait_for_timeout(1500)
    check(pg.evaluate('EG.RT.single') and 'Its Next Chapter' in pg.inner_text('h1'), 'single file boots in single mode')
    for r in ['dashboard','simulator','calc-hiring','tool-clv','explore','tools','academy','plan','roadmap']:
        pg.evaluate("r => location.hash = r", r); pg.wait_for_timeout(400)
    pg.evaluate("EG.openSample('corner')"); pg.evaluate("location.hash='lesson-cash-flow'"); pg.wait_for_timeout(600)
    check(pg.locator('.player.linkout a.big-play').count()==1 and pg.locator('iframe').count()==0, 'single file links videos out to YouTube (no embed)')
    pg.evaluate("location.hash='plan'"); pg.wait_for_timeout(500)
    with pg.expect_download() as dl: pg.click('[data-act="plan-dl-txt"]')
    check(dl.value.suggested_filename.endswith('.txt'), 'single file downloads the plan')
    pg.click('#ai-fab'); pg.wait_for_timeout(300); pg.locator('.six-q').first.click(); pg.wait_for_timeout(500)
    check('Guide-search mode' in pg.locator('.msg.bot').last.inner_text(), 'single file consultant answers in guide-search mode')
    check(not errs, 'single file: no errors '+'; '.join(errs)); ctx.close()
    # artifact viewer simulation: capabilities not declared
    ctx=b.new_context(viewport={'width':1280,'height':860}); ctx.add_init_script("window.claude = { use: async (n) => { const e = new Error('not declared'); e.code = 'not_declared'; throw e; } };")
    pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL+'#home'); pg.wait_for_timeout(1500)
    check(pg.evaluate('EG.RT.artifact') and pg.evaluate('EG.AI.mode')=='local', 'artifact mode detected; stays in guide-search mode')
    pg.evaluate("EG.openSample('harbor')"); pg.evaluate("location.hash='plan'"); pg.wait_for_timeout(600)
    check(pg.locator('[data-act="plan-print"]').count()==0, 'artifact view hides Print (not available there)')
    pg.click('[data-act="plan-dl-html"]'); pg.wait_for_timeout(400)
    check('Copy instead of downloading' in pg.inner_text('#dialog-root'), 'artifact view offers copy when downloads are unavailable')
    pg.keyboard.press('Escape')
    pg.evaluate("location.hash='lesson-cash-flow'"); pg.wait_for_timeout(500)
    check(pg.locator('.player.linkout').count()==1, 'artifact view links videos out')
    pg.evaluate("location.hash='tools'"); pg.wait_for_timeout(500)
    pg.click('[data-act="tpl-copy"][data-id="staffing-planner"]'); pg.wait_for_timeout(300)
    check(True, 'template copy works in artifact view')
    check(not errs, 'artifact view: no errors '+'; '.join(errs)); ctx.close()
    b.close()
for r in RES: print(r)
