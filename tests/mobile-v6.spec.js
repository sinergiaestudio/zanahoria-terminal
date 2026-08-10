const { test, expect } = require('@playwright/test');

test.use({
  viewport: { width: 915, height: 412 },
  screen: { width: 915, height: 412 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 1,
  userAgent: 'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36'
});

test('dock táctil externo, controles simultáneos y campaña legible', async ({ page }) => {
  const errors=[];page.on('console',(message)=>{if(message.type()==='error')errors.push(message.text());});page.on('pageerror',(error)=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4177/?mobile=v6',{waitUntil:'networkidle'});
  await page.evaluate(()=>{window.__ZT_TEST__.startLevel2();window.__ZT_TEST__.skipLevel2(2);});
  await expect(page.locator('#touchControls')).toBeVisible();
  const layout=await page.evaluate(()=>{const stage=document.querySelector('.game-stage').getBoundingClientRect(),dock=document.getElementById('touchControls').getBoundingClientRect(),buttons=[...document.querySelectorAll('#touchControls button')].map((node)=>{const r=node.getBoundingClientRect();return{action:node.dataset.action,width:r.width,height:r.height};});return{stage:{bottom:stage.bottom},dock:{top:dock.top},buttons};});
  expect(layout.dock.top).toBeGreaterThanOrEqual(layout.stage.bottom);
  for(const button of layout.buttons){expect(button.width,`${button.action} debe medir al menos 48 px`).toBeGreaterThanOrEqual(48);expect(button.height,`${button.action} debe medir al menos 44 px`).toBeGreaterThanOrEqual(button.action==='start'?44:48);}
  const left=page.locator('[data-action="left"]'),up=page.locator('[data-action="up"]');
  await left.dispatchEvent('pointerdown',{pointerId:31,pointerType:'touch',isPrimary:true});await up.dispatchEvent('pointerdown',{pointerId:32,pointerType:'touch',isPrimary:false});
  expect(await page.evaluate(()=>({left:window.__ZT_TEST__.game.input.isDown('left'),up:window.__ZT_TEST__.game.input.isDown('up')}))).toEqual({left:true,up:true});
  await left.dispatchEvent('pointerup',{pointerId:31,pointerType:'touch'});await up.dispatchEvent('pointerup',{pointerId:32,pointerType:'touch'});
  await page.setViewportSize({width:390,height:844});await expect(page.locator('#orientationOverlay')).toBeVisible();
  expect(errors).toEqual([]);
});
