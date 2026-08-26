(function () {
  'use strict';
  const ZT = window.ZT = window.ZT || {};

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const approach = (value, target, amount) => value < target ? Math.min(value + amount, target) : Math.max(value - amount, target);
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const seeded = (n) => {
    const x = Math.sin(n * 129.17 + 17.23) * 43758.5453;
    return x - Math.floor(x);
  };

  function roundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  class ObjectPool {
    constructor(size, factory) {
      this.items = Array.from({ length: size }, (_, i) => Object.assign({ active: false, poolIndex: i }, factory(i)));
    }
    acquire(props) {
      const item = this.items.find((entry) => !entry.active);
      if (!item) return null;
      Object.assign(item, props, { active: true });
      return item;
    }
    forEachActive(fn) { this.items.forEach((item) => { if (item.active) fn(item); }); }
    clear() { this.items.forEach((item) => { item.active = false; }); }
  }

  class ParticlePool extends ObjectPool {
    constructor(size) {
      super(size || 220, () => ({ x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 3, color: '#fff', gravity: 0, drag: 1, shape: 'square', rotation: 0, spin: 0 }));
    }
    burst(x, y, color, count, speed, shape) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const force = speed * (.35 + Math.random() * .65);
        this.acquire({ x, y, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force, life: .35 + Math.random() * .5, maxLife: .85, size: 2 + Math.random() * 6, color, gravity: 360, drag: .985, shape: shape || (i % 3 ? 'square' : 'star'), rotation: Math.random() * 6, spin: (Math.random() - .5) * 13 });
      }
    }
    update(dt) {
      this.forEachActive((p) => {
        p.life -= dt;
        if (p.life <= 0) { p.active = false; return; }
        p.vx *= Math.pow(p.drag, dt * 60);
        p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.gravity * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rotation += p.spin * dt;
      });
    }
    draw(ctx, camera) {
      this.forEachActive((p) => {
        const alpha = clamp(p.life / p.maxLife, 0, 1);
        ctx.save(); ctx.globalAlpha = alpha; ctx.translate(p.x - camera.x, p.y - camera.y); ctx.rotate(p.rotation); ctx.fillStyle = p.color;
        if (p.shape === 'star') {
          ctx.beginPath();
          for (let i = 0; i < 8; i++) { const r = i % 2 ? p.size * .35 : p.size; const a = i * Math.PI / 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
          ctx.closePath(); ctx.fill();
        } else if (p.shape === 'circle') {
          ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill();
        } else ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });
    }
  }

  function drawShadow(ctx, x, y, w, alpha) {
    ctx.save(); ctx.globalAlpha = alpha == null ? .28 : alpha; ctx.fillStyle = '#05030b';
    ctx.beginPath(); ctx.ellipse(x, y, w, w * .22, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  function drawAtlasFrame(ctx, image, options) {
    if (!image || !image.complete || !image.naturalWidth) return false;
    const cols=options.cols||4,rows=options.rows||2,frame=options.frame||0;
    const cw=image.naturalWidth/cols,ch=image.naturalHeight/rows,col=frame%cols,row=Math.floor(frame/cols);
    const bound=options.bounds?.[frame]||options.bound||{x:0,y:0,w:cw,h:ch};
    const width=options.width||bound.w,scale=width/bound.w,height=bound.h*scale;
    ctx.save();ctx.globalAlpha=options.alpha==null?1:options.alpha;ctx.translate(options.x,options.bottom);ctx.scale(options.flip||1,1);
    if(options.rotation)ctx.rotate(options.rotation);if(options.filter)ctx.filter=options.filter;
    ctx.drawImage(image,col*cw+bound.x,row*ch+bound.y,bound.w,bound.h,-width/2,-height,width,height);ctx.restore();return true;
  }

  function drawPlayer(ctx, p, sx, sy, time) {
    const speed = Math.abs(p.vx || 0);
    const run = time * (.008 + speed * .000045);
    const bob = p.onGround ? Math.sin(run * 12) * Math.min(3, speed / 100) : 0;
    const squash = p.landSquash || 0;
    const cover = p.guarding ? .82 : 1;
    const invFlash = p.invulnerable > 0 && Math.floor(time / 60) % 2 === 0;
    if (invFlash) ctx.globalAlpha = .35;
    drawShadow(ctx, sx + p.w / 2, sy + p.h + 4, 27 + speed * .015, .32);
    ctx.save();
    ctx.translate(sx + p.w / 2, sy + p.h + bob);
    ctx.scale((p.facing || 1) * (1 + squash * .16), cover * (1 - squash * .12));

    const legSwing = p.onGround ? Math.sin(run * 12) * Math.min(13, speed * .04) : (p.vy < 0 ? -7 : 5);
    ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.strokeStyle = '#f07a23';
    ctx.beginPath(); ctx.moveTo(-11, -18); ctx.lineTo(-14 + legSwing, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -18); ctx.lineTo(13 - legSwing, -1); ctx.stroke();
    ctx.fillStyle = '#ece6d7';
    roundedRect(ctx, -26 + legSwing, -8, 27, 12, 6); ctx.fill();
    roundedRect(ctx, 4 - legSwing, -7, 29, 12, 6); ctx.fill();
    ctx.fillStyle = '#45e7ff'; ctx.fillRect(-24 + legSwing, -5, 18, 3); ctx.fillRect(10 - legSwing, -4, 17, 3);

    ctx.save(); ctx.rotate(speed > 20 && p.onGround ? -p.facing * .06 : (p.vx || 0) * -.0002);
    const bodyGradient = ctx.createLinearGradient(-26, -92, 23, -10);
    bodyGradient.addColorStop(0, '#ff9e32'); bodyGradient.addColorStop(.52, '#ff6b1a'); bodyGradient.addColorStop(1, '#cf3618');
    ctx.fillStyle = bodyGradient; ctx.strokeStyle = '#6e1832'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-24, -83); ctx.quadraticCurveTo(-32, -61, -22, -30); ctx.quadraticCurveTo(-14, -7, 0, -2); ctx.quadraticCurveTo(12, -20, 21, -45); ctx.quadraticCurveTo(30, -73, 19, -85); ctx.quadraticCurveTo(0, -96, -24, -83); ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = 'rgba(112,24,42,.35)'; ctx.lineWidth = 2;
    [[-17,-43,7],[-12,-61,9],[-3,-76,7],[4,-30,8]].forEach((m) => { ctx.beginPath(); ctx.moveTo(m[0],m[1]); ctx.lineTo(m[0]+m[2],m[1]+2); ctx.stroke(); });

    ctx.fillStyle = '#36214f'; ctx.strokeStyle = '#110a1d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-26,-58); ctx.lineTo(-17,-44); ctx.lineTo(-4,-50); ctx.lineTo(5,-43); ctx.lineTo(24,-55); ctx.lineTo(21,-31); ctx.lineTo(5,-26); ctx.lineTo(-18,-30); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff2f8a'; ctx.fillRect(-19,-47,8,4); ctx.fillRect(12,-47,8,4);
    ctx.strokeStyle = '#45e7ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0,-49); ctx.lineTo(0,-29); ctx.stroke();

    const blink = Math.sin(time * .0017 + 1.2) > .985;
    const hurt = p.hurtTimer > 0;
    ctx.strokeStyle = '#170b20'; ctx.fillStyle = '#fff7dd'; ctx.lineWidth = 3;
    if (blink || hurt) {
      ctx.beginPath(); ctx.moveTo(-15,-70); ctx.lineTo(-5,-68); ctx.moveTo(7,-68); ctx.lineTo(16,-70); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(-9,-69,7,8,0,0,Math.PI*2); ctx.ellipse(10,-69,7,8,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#170b20'; ctx.beginPath(); ctx.arc(-6,-68,2.5,0,Math.PI*2); ctx.arc(13,-68,2.5,0,Math.PI*2); ctx.fill();
    }
    ctx.strokeStyle = '#170b20'; ctx.lineWidth = 2.5; ctx.beginPath();
    if (hurt) { ctx.moveTo(-4,-58); ctx.lineTo(3,-63); ctx.lineTo(8,-57); }
    else { ctx.moveTo(-4,-58); ctx.quadraticCurveTo(2,-53,10,-58); }
    ctx.stroke();

    const leafWave = Math.sin(time * .004 + speed * .01) * .13 - (p.vx || 0) * .00035;
    ctx.strokeStyle = '#174c36'; ctx.lineWidth = 3;
    ['#8ddd3e','#46be58','#b8f13e'].forEach((color, i) => {
      ctx.save(); ctx.translate(-6 + i * 7,-85); ctx.rotate(leafWave + (i-1)*.26); ctx.fillStyle = color;
      ctx.beginPath(); ctx.moveTo(0,2); ctx.quadraticCurveTo(-12,-20, 1,-34-i*3); ctx.quadraticCurveTo(13,-16,0,2); ctx.fill(); ctx.stroke(); ctx.restore();
    });

    ctx.strokeStyle = '#f07a23'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    const gunKick = p.shootFlash > 0 ? 5 : 0;
    ctx.beginPath(); ctx.moveTo(18,-48); ctx.lineTo(33-gunKick,-43); ctx.stroke();
    ctx.fillStyle = '#b9c1c8'; ctx.strokeStyle = '#15101f'; ctx.lineWidth = 3;
    roundedRect(ctx, 25-gunKick,-51,34,16,5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff2f8a'; ctx.fillRect(40-gunKick,-48,12,4);
    ctx.fillStyle = '#75f1ff'; ctx.fillRect(55-gunKick,-48,11,6);
    ctx.restore(); ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawRoach(ctx, e, sx, sy, time) {
    const scuttle = Math.sin(time * .025 + e.x) * 5;
    drawShadow(ctx, sx + e.w/2, sy + e.h + 3, 27, .28);
    ctx.save(); ctx.translate(sx+e.w/2, sy+e.h/2); ctx.scale(e.dir || 1, 1);
    ctx.strokeStyle='#34201c'; ctx.lineWidth=3; ctx.lineCap='round';
    for(let i=-1;i<=1;i++){ ctx.beginPath(); ctx.moveTo(i*8,4); ctx.lineTo(i*13+scuttle,14); ctx.moveTo(i*8,-1); ctx.lineTo(i*15-scuttle,-10); ctx.stroke(); }
    ctx.fillStyle=e.hurt>0?'#fff2a8':'#6f392d'; ctx.strokeStyle='#1a1018'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.ellipse(0,0,21,14,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,-12); ctx.lineTo(0,12); ctx.stroke();
    if(e.variant){ ctx.fillStyle='#45e7ff'; roundedRect(ctx,-10,-9,19,12,3); ctx.fill(); ctx.fillStyle='#ff2f8a'; ctx.fillRect(-6,-7,11,3); }
    ctx.strokeStyle='#d4ba76'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(12,-10); ctx.quadraticCurveTo(30,-25,34,-12); ctx.moveTo(14,-7); ctx.quadraticCurveTo(31,-15,36,0); ctx.stroke();
    ctx.fillStyle='#c7ff39'; ctx.beginPath(); ctx.arc(14,-4,2.5,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }

  function drawPigeon(ctx, e, sx, sy, time) {
    const flap = Math.sin(time * .012 + e.x * .02);
    ctx.save(); ctx.translate(sx+e.w/2,sy+e.h/2); ctx.scale(e.dir || -1,1);
    ctx.strokeStyle='#15101f'; ctx.lineWidth=3; ctx.fillStyle=e.hurt>0?'#fff2a8':'#777b9b';
    ctx.beginPath(); ctx.ellipse(0,2,18,13,-.1,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#a6aaca'; ctx.beginPath(); ctx.ellipse(-5, flap*9, 22, 7, flap*.35, 0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#656b88'; ctx.beginPath(); ctx.arc(14,-8,10,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#ffdf42'; ctx.beginPath(); ctx.moveTo(22,-8);ctx.lineTo(34,-4);ctx.lineTo(22,-2);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#ff2f8a'; ctx.beginPath();ctx.arc(17,-10,3,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#ffdf42';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-6,13);ctx.lineTo(-8,21);ctx.moveTo(5,13);ctx.lineTo(8,21);ctx.stroke();
    ctx.restore();
  }

  function drawRat(ctx, e, sx, sy, time) {
    const bob=Math.sin(time*.009+e.x)*2;
    drawShadow(ctx,sx+e.w/2,sy+e.h+3,30,.3);
    ctx.save();ctx.translate(sx+e.w/2,sy+e.h/2+bob);ctx.scale(e.dir||1,1);
    ctx.strokeStyle='#24142c';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-22,6);ctx.quadraticCurveTo(-48,-12,-47,17);ctx.stroke();
    ctx.fillStyle=e.hurt>0?'#fff2a8':'#776477';ctx.strokeStyle='#17101d';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,3,23,18,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#a58a96';ctx.beginPath();ctx.arc(17,-9,14,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#c98fa3';ctx.beginPath();ctx.arc(11,-20,7,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#e9b1b9';ctx.beginPath();ctx.arc(30,-7,5,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#c7ff39';ctx.beginPath();ctx.arc(20,-11,3,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#47566a';roundedRect(ctx,-22,-10,25,21,4);ctx.fill();ctx.stroke();ctx.fillStyle='#45e7ff';ctx.fillRect(-18,-6,17,4);
    if(e.blocking){ctx.fillStyle='#a9b4bd';ctx.strokeStyle='#25182c';roundedRect(ctx,24,-23,10,42,3);ctx.fill();ctx.stroke();ctx.fillStyle='#ff2f8a';ctx.fillRect(27,-15,4,20);}
    ctx.restore();
  }

  function drawDog(ctx, e, sx, sy, time) {
    const charge=e.state==='charge'; const bob=Math.sin(time*.014+e.x)*2;
    drawShadow(ctx,sx+e.w/2,sy+e.h+3,36,.3);
    ctx.save();ctx.translate(sx+e.w/2,sy+e.h/2+bob);ctx.scale(e.dir||1,1);
    ctx.strokeStyle='#120d1b';ctx.lineWidth=4;ctx.fillStyle=e.hurt>0?'#fff2a8':'#3c3650';
    roundedRect(ctx,-29,-16,49,31,11);ctx.fill();ctx.stroke();
    ctx.fillStyle='#647083';roundedRect(ctx,8,-27,31,29,9);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(17,-26);ctx.lineTo(20,-42);ctx.lineTo(29,-27);ctx.moveTo(30,-26);ctx.lineTo(39,-40);ctx.lineTo(38,-20);ctx.fill();ctx.stroke();
    ctx.fillStyle=charge?'#ff2f8a':'#45e7ff';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=12;ctx.fillRect(20,-18,15,6);ctx.shadowBlur=0;
    ctx.fillStyle='#18131f';ctx.beginPath();ctx.arc(41,-7,5,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#aeb8c5';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-18,10);ctx.lineTo(-20,24);ctx.moveTo(11,10);ctx.lineTo(14,24);ctx.stroke();
    ctx.strokeStyle='#ff2f8a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-28,-6);ctx.lineTo(-43,-15+Math.sin(time*.02)*7);ctx.stroke();
    ctx.fillStyle='#c7ff39';ctx.fillRect(-11,-10,21,5);ctx.restore();
  }

  function drawBoss(ctx, b, sx, sy, time) {
    const t=time*.001; const attack=b.state==='pounce'||b.state==='swipe'; const squash=b.onGround?(attack ? .9 : 1):1.08;
    drawShadow(ctx,sx+b.w/2,sy+b.h+5,b.w*.38,.42);
    ctx.save();ctx.translate(sx+b.w/2,sy+b.h);ctx.scale((b.dir||-1)*squash,1/squash);
    ctx.strokeStyle='#150d1b';ctx.lineWidth=7;ctx.lineJoin='round';
    ctx.fillStyle=b.hurt>0?'#fff3a6':'#312b43';ctx.beginPath();ctx.ellipse(-4,-82,75,71,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#4c465d';ctx.beginPath();ctx.arc(29,-133,55,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(-8,-166);ctx.lineTo(2,-205);ctx.lineTo(28,-168);ctx.moveTo(54,-170);ctx.lineTo(82,-198);ctx.lineTo(82,-151);ctx.fill();ctx.stroke();
    ctx.fillStyle='#7d4dff';ctx.beginPath();ctx.ellipse(-24,-77,38,45,.4,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ff2f8a';ctx.fillRect(-57,-105,88,14);ctx.fillStyle='#c7ff39';ctx.beginPath();ctx.arc(-12,-98,5,0,Math.PI*2);ctx.fill();
    const eye= b.eyeCharge>0?'#ff2f8a':'#c7ff39';ctx.fillStyle=eye;ctx.shadowColor=eye;ctx.shadowBlur=b.eyeCharge>0?24:8;ctx.beginPath();ctx.ellipse(18,-142,10,6,0,0,Math.PI*2);ctx.ellipse(52,-142,10,6,0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    ctx.fillStyle='#e5a6b8';ctx.beginPath();ctx.moveTo(35,-127);ctx.lineTo(46,-119);ctx.lineTo(27,-118);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle='#f2d6c8';ctx.lineWidth=3;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(34,-116+i*6);ctx.lineTo(78,-122+i*4);ctx.moveTo(28,-116+i*6);ctx.lineTo(-10,-124+i*4);ctx.stroke();}
    ctx.strokeStyle='#312b43';ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(-58,-90);ctx.quadraticCurveTo(-118,-102,-102,-39+Math.sin(t*4)*12);ctx.stroke();ctx.strokeStyle='#7d4dff';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-101,-40);ctx.lineTo(-94,-30);ctx.stroke();
    ctx.fillStyle='#aeb8c5';ctx.strokeStyle='#150d1b';ctx.lineWidth=4;roundedRect(ctx,43,-94,43,34,8);ctx.fill();ctx.stroke();ctx.fillStyle='#45e7ff';ctx.fillRect(51,-86,25,6);
    ctx.fillStyle='#241d32';ctx.beginPath();ctx.ellipse(-36,-26,35,19,0,0,Math.PI*2);ctx.ellipse(37,-26,35,19,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.restore();
  }

  function drawRita(ctx, r, sx, sy, time) {
    drawShadow(ctx,sx+r.w/2,sy+r.h+4,28,.3);
    ctx.save();ctx.translate(sx+r.w/2,sy+r.h);ctx.scale(r.dir||1,1);
    const sway=Math.sin(time*.004)*.1;
    ctx.strokeStyle='#1b1022';ctx.lineWidth=3;ctx.fillStyle='#452142';
    ctx.beginPath();ctx.moveTo(-20,-72);ctx.lineTo(-31,-12);ctx.lineTo(0,-2);ctx.lineTo(31,-12);ctx.lineTo(20,-74);ctx.closePath();ctx.fill();ctx.stroke();
    const grad=ctx.createLinearGradient(-22,-98,22,-15);grad.addColorStop(0,'#c93875');grad.addColorStop(1,'#761447');ctx.fillStyle=grad;ctx.beginPath();ctx.ellipse(0,-69,24,31,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#17101f';ctx.beginPath();ctx.ellipse(0,-85,23,20,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff3dc';ctx.beginPath();ctx.ellipse(-8,-71,6,7,0,0,Math.PI*2);ctx.ellipse(8,-71,6,7,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#17101f';ctx.beginPath();ctx.arc(-6,-70,2,0,Math.PI*2);ctx.arc(10,-70,2,0,Math.PI*2);ctx.fill();
    ['#7d3bb4','#a94dc8','#5f2d95'].forEach((c,i)=>{ctx.save();ctx.translate(-8+i*8,-90);ctx.rotate(sway+(i-1)*.2);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-9,-28,2,-47-i*4);ctx.quadraticCurveTo(14,-25,0,0);ctx.fill();ctx.stroke();ctx.restore();});
    ctx.strokeStyle='#a8195b';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(18,-55);ctx.lineTo(35,-43);ctx.stroke();ctx.fillStyle='#d9e2e6';ctx.strokeStyle='#15101e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(27,-48);ctx.lineTo(61,-58);ctx.lineTo(53,-36);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#c7ff39';ctx.fillRect(42,-49,15,4);
    ctx.fillStyle='#d9e2e6';roundedRect(ctx,-25,-10,20,11,5);ctx.fill();ctx.stroke();roundedRect(ctx,5,-10,22,11,5);ctx.fill();ctx.stroke();ctx.restore();
  }

  function drawProjectile(ctx, bullet, camera) {
    const x=bullet.x-camera.x, y=bullet.y-camera.y;
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(bullet.vy,bullet.vx));
    ctx.shadowColor=bullet.color;ctx.shadowBlur=12;ctx.fillStyle=bullet.color;
    if(bullet.kind==='can'){ctx.shadowBlur=0;ctx.rotate(bullet.life*7);ctx.fillStyle='#9aa7b3';ctx.fillRect(-8,-6,16,12);ctx.fillStyle='#ff2f8a';ctx.fillRect(-6,-3,12,3);}
    else if(bullet.kind==='trash'){ctx.shadowBlur=0;ctx.fillStyle='#9a7b56';ctx.fillRect(-6,-6,12,12);}
    else if(bullet.kind==='shockwave'){
      ctx.shadowBlur=20;ctx.strokeStyle='#d9fdff';ctx.lineWidth=3;ctx.fillStyle='rgba(69,231,255,.55)';ctx.beginPath();ctx.moveTo(-28,8);ctx.lineTo(-19,-7);ctx.lineTo(-10,4);ctx.lineTo(0,-19);ctx.lineTo(11,3);ctx.lineTo(20,-10);ctx.lineTo(31,8);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#ff2f8a';ctx.fillRect(-25,8,52,4);
    }
    else if(bullet.kind==='north'||bullet.kind==='south'){
      const north=bullet.kind==='north';ctx.rotate(-Math.atan2(bullet.vy,bullet.vx));ctx.shadowBlur=22;ctx.strokeStyle=north?'#45e7ff':'#ff9a35';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(0,0,14,Math.PI*.2,Math.PI*1.55);ctx.stroke();ctx.fillStyle='#fff5d9';ctx.beginPath();ctx.arc(0,0,4,0,Math.PI*2);ctx.fill();
    }
    else if(bullet.kind==='magArc'||bullet.kind==='eelArc'){
      ctx.strokeStyle=bullet.kind==='eelArc'?'#8c7cff':'#45e7ff';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-20,0);ctx.lineTo(-12,-7);ctx.lineTo(-5,6);ctx.lineTo(3,-5);ctx.lineTo(11,5);ctx.lineTo(21,0);ctx.stroke();
    }
    else if(bullet.kind==='acidWave'){
      ctx.rotate(-Math.atan2(bullet.vy,bullet.vx));ctx.fillStyle='rgba(184,255,49,.72)';ctx.strokeStyle='#eaff9d';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-28,8);ctx.quadraticCurveTo(-18,-16,-7,1);ctx.quadraticCurveTo(5,-22,16,0);ctx.quadraticCurveTo(24,-12,31,8);ctx.closePath();ctx.fill();ctx.stroke();
    }
    else if(bullet.kind==='foam'){
      ctx.rotate(-Math.atan2(bullet.vy,bullet.vx));ctx.fillStyle='rgba(255,244,178,.72)';ctx.strokeStyle='#ff6d79';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,12+Math.sin(bullet.life*11)*3,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(-13,-7,6,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(11,-12,5,0,Math.PI*2);ctx.stroke();
    }
    else if(bullet.kind==='disc'){
      ctx.rotate(bullet.life*14);ctx.fillStyle='#ff9a35';ctx.strokeStyle='#fff5d9';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#ff3fa4';ctx.fillRect(-17,-3,34,6);
    }
    else if(bullet.kind==='sun'){
      ctx.rotate(bullet.life*8);ctx.fillStyle='#fff5d9';ctx.strokeStyle='#58efff';ctx.lineWidth=3;for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.fillRect(8,-2,10,4);}ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fill();ctx.stroke();
    }
    else if(bullet.kind==='peelTwin'){
      ctx.shadowBlur=16;ctx.fillStyle='#d9fdff';ctx.beginPath();ctx.moveTo(18,0);ctx.lineTo(-9,-6);ctx.lineTo(-2,0);ctx.lineTo(-9,6);ctx.closePath();ctx.fill();ctx.strokeStyle='#45e7ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(12,0);ctx.stroke();
    }
    else if(bullet.kind==='rocket'){
      ctx.shadowBlur=18;ctx.fillStyle='#ff7a2d';ctx.strokeStyle='#2b1420';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(19,0);ctx.lineTo(7,-9);ctx.lineTo(-15,-8);ctx.lineTo(-23,0);ctx.lineTo(-15,8);ctx.lineTo(7,9);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff5d9';ctx.fillRect(-2,-4,12,8);ctx.fillStyle='#c7ff39';ctx.beginPath();ctx.moveTo(-20,0);ctx.lineTo(-36,-9);ctx.lineTo(-31,0);ctx.lineTo(-36,9);ctx.closePath();ctx.fill();
    }
    else if(bullet.kind==='flame'){
      const pulse=1+Math.sin(bullet.life*48)*.16;ctx.scale(pulse,1);ctx.shadowBlur=22;const flame=ctx.createLinearGradient(-28,0,24,0);flame.addColorStop(0,'rgba(255,47,138,.08)');flame.addColorStop(.45,'#ff2f8a');flame.addColorStop(.78,'#ff9a35');flame.addColorStop(1,'#fff5d9');ctx.fillStyle=flame;ctx.beginPath();ctx.moveTo(28,0);ctx.quadraticCurveTo(8,-16,-30,-6);ctx.quadraticCurveTo(-15,0,-30,6);ctx.quadraticCurveTo(8,16,28,0);ctx.fill();
    }
    else if(bullet.kind==='beam'){
      ctx.shadowBlur=25;ctx.fillStyle='rgba(89,239,255,.28)';ctx.fillRect(-62,-8,124,16);ctx.fillStyle='#d9fdff';ctx.fillRect(-56,-3,116,6);ctx.fillStyle='#ff4fd8';ctx.fillRect(-42,-1,100,2);
    }
    else if(bullet.kind==='nova'){
      const age=Math.max(0,(bullet.maxLife||1.28)-bullet.life),radius=20+age*38;ctx.rotate(-Math.atan2(bullet.vy,bullet.vx));ctx.globalCompositeOperation='lighter';for(let i=0;i<5;i++){ctx.strokeStyle=['#59efff','#ff4fd8','#fff07a','#c7ff39','#ff7c38'][i];ctx.lineWidth=4-i*.45;ctx.globalAlpha=.82-i*.08;ctx.beginPath();ctx.arc(0,0,radius+i*8,age*8+i*.55,age*8+i*.55+Math.PI*1.6);ctx.stroke();}ctx.globalAlpha=1;const core=ctx.createRadialGradient(0,0,2,0,0,15);core.addColorStop(0,'#ffffff');core.addColorStop(.45,'#fff07a');core.addColorStop(1,'rgba(255,79,216,0)');ctx.fillStyle=core;ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.fill();ctx.globalCompositeOperation='source-over';
    }
    else if(bullet.kind==='tesla'){
      ctx.strokeStyle='#d9fdff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-17,0);ctx.lineTo(-9,-5);ctx.lineTo(-2,5);ctx.lineTo(6,-4);ctx.lineTo(18,0);ctx.stroke();ctx.fillStyle='#45e7ff';ctx.beginPath();ctx.arc(2,0,5,0,Math.PI*2);ctx.fill();
    }else if(bullet.kind==='seed'){
      ctx.rotate(bullet.life*15);ctx.fillStyle='#c7ff39';ctx.beginPath();ctx.ellipse(0,0,9,5,.4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff6aa';ctx.beginPath();ctx.arc(2,-1,2,0,Math.PI*2);ctx.fill();
    }else if(bullet.kind==='lance'){
      const beam=ctx.createLinearGradient(-28,0,24,0);beam.addColorStop(0,'rgba(255,145,77,0)');beam.addColorStop(.48,'#ff914d');beam.addColorStop(1,'#fff5d9');ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(30,0);ctx.lineTo(-28,-5);ctx.lineTo(-20,0);ctx.lineTo(-28,5);ctx.closePath();ctx.fill();
    }else if(bullet.kind==='heart'){
      ctx.rotate(-Math.atan2(bullet.vy,bullet.vx));ctx.scale(.72,.72);ctx.fillStyle='#ff2f8a';ctx.beginPath();ctx.moveTo(0,12);ctx.bezierCurveTo(-20,-1,-11,-17,0,-8);ctx.bezierCurveTo(11,-17,20,-1,0,12);ctx.fill();ctx.fillStyle='#fff5d9';ctx.beginPath();ctx.arc(-4,-7,2.5,0,Math.PI*2);ctx.fill();
    }else {
      ctx.fillStyle='#ff4fd8';ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-9,-7);ctx.lineTo(-3,0);ctx.lineTo(-9,7);ctx.closePath();ctx.fill();ctx.fillStyle='#fff5d9';ctx.fillRect(4,-2,8,4);
    }
    ctx.restore();
  }

  function drawCollectible(ctx, item, sx, sy, time) {
    const bob=Math.sin(time*.004+item.x*.03)*6;ctx.save();ctx.translate(sx+item.w/2,sy+item.h/2+bob);ctx.rotate(Math.sin(time*.002+item.x)*.12);ctx.shadowColor='#c7ff39';ctx.shadowBlur=15;ctx.fillStyle='#7ca64d';ctx.strokeStyle='#182019';ctx.lineWidth=3;roundedRect(ctx,-10,-14,20,28,5);ctx.fill();ctx.stroke();ctx.fillStyle='#dce9b3';ctx.fillRect(-7,-4,14,9);ctx.fillStyle='#ff6b1a';ctx.beginPath();ctx.moveTo(-3,-1);ctx.lineTo(5,-1);ctx.lineTo(1,7);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.restore();
  }

  function drawCrate(ctx, crate, sx, sy) {
    ctx.save();ctx.translate(sx,sy);ctx.fillStyle=crate.hit>0?'#fff2a8':(crate.kind==='neon'?'#513566':'#7a5837');ctx.strokeStyle='#23152a';ctx.lineWidth=4;roundedRect(ctx,0,0,crate.w,crate.h,5);ctx.fill();ctx.stroke();ctx.strokeStyle=crate.kind==='neon'?'#ff2f8a':'#c2985d';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(8,8);ctx.lineTo(crate.w-8,crate.h-8);ctx.moveTo(crate.w-8,8);ctx.lineTo(8,crate.h-8);ctx.stroke();ctx.fillStyle='#c7ff39';ctx.font='900 10px Segoe UI';ctx.textAlign='center';ctx.fillText(crate.kind==='neon'?'FRÁGIL™':'BIO',crate.w/2,crate.h/2+3);ctx.restore();
  }

  ZT.math = { clamp, lerp, approach, overlap, seeded, roundedRect };
  ZT.ObjectPool = ObjectPool;
  ZT.ParticlePool = ParticlePool;
  ZT.draw = { player: drawPlayer, roach: drawRoach, pigeon: drawPigeon, rat: drawRat, dog: drawDog, boss: drawBoss, rita: drawRita, projectile: drawProjectile, collectible: drawCollectible, crate: drawCrate, shadow: drawShadow, atlasFrame: drawAtlasFrame };
})();
