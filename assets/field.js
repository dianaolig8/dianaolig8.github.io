// Animated "field map" background: a pixel land-cover grid with a scan line,
// cells light up near the cursor. Optional target reticle (used on the home page).
(function(){
  const cv=document.getElementById('field');if(!cv)return;
  const x=cv.getContext('2d');
  const dim=parseFloat(cv.dataset.dim||'1');               // 1 = full, lower = quieter (inner pages)
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pal=['#0b1a14','#0e2219','#123024','#0a1410','#163a2b'];
  const hot=['#3ef0a0','#ffb547','#5aa7ff','#ff5c7a'];
  let D=1,W,H,S,cols,rows,cells=[],t=0,mx=-1e4,my=-1e4,target=null;
  function rs(){D=window.devicePixelRatio||1;W=cv.width=innerWidth*D;H=cv.height=innerHeight*D;S=14*D;
    cols=Math.ceil(W/S);rows=Math.ceil(H/S);cells=[];
    const seeds=Array.from({length:40},()=>[Math.random()*cols,Math.random()*rows,Math.floor(Math.random()*5)]);
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){let b=1e9,k=0;
      for(const s of seeds){const d=(s[0]-i)**2+(s[1]-j)**2;if(d<b){b=d;k=s[2]}}
      cells.push({i,j,k,h:Math.random()<.012?Math.floor(Math.random()*4):-1})}
    if(still)frame()}
  addEventListener('resize',rs);rs();
  addEventListener('mousemove',e=>{mx=e.clientX*D;my=e.clientY*D});
  addEventListener('mouseleave',()=>{mx=my=-1e4});
  function frame(){t++;x.globalAlpha=1;x.fillStyle='#05080c';x.fillRect(0,0,W,H);x.globalAlpha=dim;
    const scan=still?-999:(t*3*D)%(H+200)-100,R=160*D;
    for(const c of cells){const px=c.i*S,py=c.j*S;let col=pal[c.k];
      if(c.h>=0)col=hot[c.h];else if(Math.abs(px-mx)<R&&Math.abs(py-my)<R&&Math.hypot(px-mx,py-my)<R)col=hot[c.k%4]+'55';
      x.fillStyle=(Math.abs(py-scan)<S*2&&c.h<0)?'#1d4a37':col;x.fillRect(px+1,py+1,S-2,S-2)}
    if(!still){x.fillStyle='#3ef0a022';x.fillRect(0,scan,W,2*D)}
    if(target){const tx=target.x*W,ty=target.y*H,r=(34+Math.sin(t/8)*4)*D;x.globalAlpha=1;
      x.strokeStyle='#3ef0a0';x.lineWidth=1.5*D;x.strokeRect(tx-r,ty-r,2*r,2*r);
      x.beginPath();x.moveTo(tx-r-14*D,ty);x.lineTo(tx-r+8*D,ty);x.moveTo(tx+r-8*D,ty);x.lineTo(tx+r+14*D,ty);
      x.moveTo(tx,ty-r-14*D);x.lineTo(tx,ty-r+8*D);x.moveTo(tx,ty+r-8*D);x.lineTo(tx,ty+r+14*D);x.stroke();
      x.fillStyle='#3ef0a0';x.font=`${11*D}px "Geist Mono", monospace`;x.fillText(target.label,tx+r+8*D,ty-r-6*D)}
    if(!still)requestAnimationFrame(frame)}
  if(!still)requestAnimationFrame(frame);
  window.FIELD={target(fx,fy,label){target=label?{x:fx,y:fy,label}:null;if(still)frame()}};
})();
