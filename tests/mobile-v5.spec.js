const { test, expect } = require('@playwright/test');

test.use({
  viewport: { width: 844, height: 390 },
  screen: { width: 844, height: 390 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 1,
  userAgent: 'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36'
});

test('campaña táctil, orientación y controles simultáneos', async ({ page }) => {
  const errors=[];
  page.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});
  page.on('pageerror',(error)=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4177/',{waitUntil:'networkidle'});
  await page.evaluate(()=>{window.__ZT_TEST__.startLevel3();window.__ZT_TEST__.skipLevel3(2);});
  await expect(page.locator('#touchControls')).toBeVisible();
  const buttons=await page.locator('#touchControls button').evaluateAll((nodes)=>nodes.map((node)=>{const r=node.getBoundingClientRect();return{action:node.dataset.action,width:r.width,height:r.height};}));
  for(const button of buttons){expect(button.width,`${button.action} debe medir al menos 52 px`).toBeGreaterThanOrEqual(52);expect(button.height,`${button.action} debe medir al menos 34 px`).toBeGreaterThanOrEqual(button.action==='start'?34:52);}
  const left=page.locator('[data-action="left"]'),up=page.locator('[data-action="up"]');
  await left.dispatchEvent('pointerdown',{pointerId:31,pointerType:'touch',isPrimary:true});
  await up.dispatchEvent('pointerdown',{pointerId:32,pointerType:'touch',isPrimary:false});
  expect(await page.evaluate(()=>({left:window.__ZT_TEST__.game.input.isDown('left'),up:window.__ZT_TEST__.game.input.isDown('up')}))).toEqual({left:true,up:true});
  await left.dispatchEvent('pointerup',{pointerId:31,pointerType:'touch'});await up.dispatchEvent('pointerup',{pointerId:32,pointerType:'touch'});
  await page.locator('[data-action="guard"]').dispatchEvent('pointerdown',{pointerId:41,pointerType:'touch',isPrimary:true});
  await page.evaluate(()=>window.advanceTime(34));
  await page.locator('[data-action="guard"]').dispatchEvent('pointerup',{pointerId:41,pointerType:'touch'});
  expect((await page.evaluate(()=>window.__ZT_TEST__.game.getTextState())).echo.mode).toBe('recording');
  await page.screenshot({path:'output/playwright/mobile-level3-landscape.png'});
  await page.setViewportSize({width:390,height:844});
  await expect(page.locator('#orientationOverlay')).toBeVisible();
  const rotateButton=await page.locator('#orientationFullscreen').boundingBox();
  expect(rotateButton.height).toBeGreaterThanOrEqual(52);
  await page.screenshot({path:'output/playwright/mobile-portrait-rotate.png'});
  const manifest=await page.request.get('http://127.0.0.1:4177/manifest.webmanifest');expect(manifest.ok()).toBeTruthy();
  expect(errors).toEqual([]);
});
