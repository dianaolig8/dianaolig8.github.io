// Particle text: dots form a word, scatter from the cursor and re-form.
// Usage: const p = Particles(canvas, {text, align:'center'|'left', y:.42, max:200, ink, accent})
//        p.set('New word')
window.Particles = function(cv, o){
  o = Object.assign({align:'center', y:.5, max:200, step:5, ink:'#151515', accent:'#ff5a1f', haze:'#15151522', fill:false}, o||{});
  const x = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let D=1, W=0, H=0, pts=[], mx=-1e4, my=-1e4, cur=o.text, raf=0;
  function size(){ const r = cv.getBoundingClientRect(); D = window.devicePixelRatio||1; W=r.width; H=r.height; cv.width=W*D; cv.height=H*D; }
  function sample(t){
    const c = document.createElement('canvas'); c.width=Math.max(1,W); c.height=Math.max(1,H); const g=c.getContext('2d');
    let fs = o.max; g.font = `800 ${fs}px Geist, sans-serif`;
    const pad = o.align==='center' ? W*.06 : 2;
    const lines = t.split('\n'), wid = () => Math.max(...lines.map(l=>g.measureText(l).width));
    while (fs > 20 && (wid() > W - pad*2 || fs*lines.length*1.02 > H*.8)) { fs -= 4; g.font = `800 ${fs}px Geist, sans-serif`; }
    g.textBaseline='middle'; g.textAlign=o.align;
    lines.forEach((l,i)=>g.fillText(l, o.align==='center'?W/2:pad, H*o.y + (i-(lines.length-1)/2)*fs*1.02));
    const d = g.getImageData(0,0,c.width,c.height).data, res=[], st = fs < 80 ? 3 : o.step;
    for (let y=0; y<c.height; y+=st) for (let xx=0; xx<c.width; xx+=st) if (d[(y*c.width+xx)*4+3] > 128) res.push([xx,y]);
    return {res, st};
  }
  function set(t){
    cur = t; const {res, st} = sample(t); res.sort(()=>Math.random()-.5); o.dot = Math.max(2, st*.62);
    while (pts.length < res.length) pts.push({x:Math.random()*W, y:Math.random()*H, vx:0, vy:0, a:Math.random()<.08});
    pts.forEach((p,i)=>{ if (i < res.length){ p.tx=res[i][0]; p.ty=res[i][1]; p.free=false; } else { p.free=true; p.tx=Math.random()*W; p.ty=Math.random()*H; } });
    if (still) pts.forEach(p=>{p.x=p.tx;p.y=p.ty}), draw();
  }
  function draw(){
    x.setTransform(D,0,0,D,0,0); x.clearRect(0,0,W,H);
    const s = o.dot||3.2;
    for (const p of pts){
      if (!still){
        const dx=p.x-mx, dy=p.y-my, d2=dx*dx+dy*dy;
        if (d2 < 12000){ const f = 1400/(d2+200); p.vx += dx*f*.06; p.vy += dy*f*.06; }
        const k = p.free ? .002 : .045; p.vx += (p.tx-p.x)*k; p.vy += (p.ty-p.y)*k; p.vx*=.82; p.vy*=.82; p.x+=p.vx; p.y+=p.vy;
      }
      x.fillStyle = p.a ? o.accent : (p.free ? o.haze : o.ink);
      x.fillRect(p.x-s/2, p.y-s/2, s, s);
    }
    if (!still) raf = requestAnimationFrame(draw);
  }
  const move = e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
  addEventListener('mousemove', move); addEventListener('mouseleave', ()=>{mx=my=-1e4});
  addEventListener('touchmove', e=>move(e.touches[0]), {passive:true}); addEventListener('touchend', ()=>{mx=my=-1e4});
  let rt; addEventListener('resize', ()=>{ clearTimeout(rt); rt=setTimeout(()=>{ size(); set(cur); }, 150); });
  size();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(()=>{ set(cur); if (!still) draw(); });
  function color(ink, accent){ o.ink = ink; if (accent) o.accent = accent; if (still) draw(); }
  return { set, color };
};
