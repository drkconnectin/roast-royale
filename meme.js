(() => {
  'use strict';
  const avatars = Array.from('😎🤠👽🐸🦊🐼🐙🦄🐲🤖👻🍕🥑🐵🐯🐝');
  const templates = [
    ['caricature','Big Brain'],['wanted','Wanted'],['breaking','Breaking News'],
    ['trophy','Participation Trophy'],['drama','High Drama'],['clown','Clown College'],['dumpster','Dumpster Fire']
  ].map(([id,name])=>({id,name}));
  const presets = [
    'Answered faster with the Wi-Fi off', 'The confidence of a correct answer',
    'When the hint needs a hint', 'Loading… still loading…', 'Wrong answer, immaculate vibes',
    'Somebody unplug the buzzer', 'Trust me, I guessed professionally',
    'That was a practice round, right?'
  ];

  function paint(canvas, options, size) {
    const {template:t='caricature', targetName='Player', targetColor, targetAvatar='', caption='', fromName='', photo}=options;
    canvas.width=canvas.height=size;
    const c=canvas.getContext('2d');
    c.scale(size/1080,size/1080);
    c.lineJoin=c.lineCap='round';
    const ink='#160f2f', white='#fffdf3', gold='#ffdc34', pink='#ff386f', blue='#31e0ff';
    const accent=targetColor||blue;
    const colors={
      caricature:['#8638ef','#ae63ff'], wanted:['#b66332','#df9248'], breaking:['#0538af','#0078df'],
      trophy:['#087769','#0eb698'], drama:['#240945','#5d1352'], clown:['#ff3268','#ff795b'], dumpster:['#37316f','#584c9c']
    };
    const [bg,ray]=colors[t]||colors.caricature;
    function fill(color,line=0,stroke=ink) {
      if (color) { c.fillStyle=color; c.fill(); }
      if (line) { c.lineWidth=line; c.strokeStyle=stroke; c.stroke(); }
    }
    function oval(x,y,w,h,color,line=0,angle=0) {
      c.beginPath(); c.ellipse(x,y,w,h,angle,0,Math.PI*2); fill(color,line);
    }
    function box(x,y,w,h,color,line=0,r=0) {
      c.beginPath(); c.roundRect(x,y,w,h,r); fill(color,line);
    }
    function shape(points,color,line=0) {
      c.beginPath();
      points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
      c.closePath(); fill(color,line);
    }
    function label(text,x,y,fontSize,width,color=white,stroke=0) {
      c.font='1000 '+fontSize+'px Impact, "Arial Black", sans-serif';
      c.textAlign='center'; c.textBaseline='middle';
      if (stroke) { c.strokeStyle=ink; c.lineWidth=stroke; c.strokeText(text,x,y,width); }
      c.fillStyle=color; c.fillText(text,x,y,width);
    }
    function star(x,y,r) {
      shape([[x,y-r],[x+r*.23,y-r*.25],[x+r*.8,y],[x+r*.22,y+r*.2],[x,y+r],[x-r*.22,y+r*.2],[x-r*.8,y],[x-r*.23,y-r*.25]],gold,6);
    }
    box(0,0,1080,1080,bg);
    for (let i=0;i<22;i++) {
      const a=i*Math.PI/11;
      const end=b=>[540+1000*Math.cos(b),470+1000*Math.sin(b)];
      shape([[540,470],end(a),end(a+.14)],ray);
    }
    for (let x=0;x<1120;x+=34) for (let y=0;y<1100;y+=34)
      if (x<185 || x>895) oval(x,y,Math.abs(x-540)/70,Math.abs(x-540)/70,'#160f2f36');
    if (t==='wanted') {
      box(62,32,956,1000,'#ffe2a3',14,14);
      box(86,55,908,953,null,5);
      for (const x of [107,973]) for (const y of [80,976]) oval(x,y,11,11,'#97643f',4);
      label('★ WANTED ★',540,122,105,812,ink);
    }
    if (t==='breaking') {
      for (let i=1;i<=4;i++) oval(540,465,104*i,360,null,5);
      box(32,32,260,88,'#ef2347',7,10); label('● LIVE',162,80,57,222);
    }
    if (t==='drama') {
      shape([[455,0],[625,0],[1010,843],[70,843]],'#ffe39099');
      oval(540,825,470,96,'#ffeaba');
      for (const x of [0,1080]) for (let i=0;i<4;i++)
        oval(x+(x?-1:1)*i*64,80,92,790-i*110,i%2?'#bf093b':'#870924',10,x?.21:-.21);
    }
    if (t==='dumpster') {
      for (let i=0;i<9;i++) {
        const x=160+i*92, y=182+Math.cos(i*4)*97;
        shape([[x-110,657],[x-72,y+149],[x,y],[x+35,y+181],[x+94,y+91],[x+114,657]],'#ff5a21',8);
        shape([[x-70,649],[x,y+130],[x+58,649]],gold);
      }
    }
    if (t==='trophy') {
      for (const x of [312,768]) {
        oval(x,393,167,147,'#ffb21a',18);
        oval(x,393,112,91,bg,10);
      }
      box(460,555,160,176,gold,15,20);
      box(262,642,556,124,ink,10,18);
    }
    const trophy=t==='trophy', clown=t==='clown';
    const skin=trophy?gold:clown?white:'#ffb37e';
    c.save();
    c.translate(540,t==='wanted'?437:412);
    c.rotate(t==='drama'?-.24:t==='breaking'?.06:-.09);
    if (trophy) c.scale(.86,.86);
    if (!trophy) {
      oval(0,353,268,174,accent,18);
      shape([[-114,229],[0,358],[118,229]],white,13);
      if (t==='breaking') shape([[0,312],[-51,405],[0,439],[49,404]],pink,9);
    }
    if (clown) for (let i=0;i<15;i++) {
      const a=2.87+i*.265;
      oval(271*Math.cos(a),218*Math.sin(a),93,98,[pink,gold,blue,'#b575ff'][i%4],12);
    }
    for (const x of [-266,266]) {
      oval(x,41,69,86,skin,16);
      oval(x,45,31,42,'#e76859');
    }
    oval(0,-4,286,262,skin,19);
    oval(0,72,237,169,trophy?'#fff489':clown?'#ffe3ef':'#ffce98');
    if (photo) {
      c.save();
      oval(0,-4,276,251,white);
      c.clip();
      const side=Math.min(photo.naturalWidth||photo.width,photo.naturalHeight||photo.height);
      c.drawImage(photo,((photo.naturalWidth||photo.width)-side)/2,((photo.naturalHeight||photo.height)-side)/2,side,side,-280,-284,560,560);
      c.restore();
    } else {
      for (const s of [-1,1]) {
        const x=107*s;
        oval(x,-44,101,s===1?93:116,white,14);
        oval(x-s*26,-45+s*32,39,45,ink);
        oval(x-s*26-10,-57+s*32,13,15,white);
        oval(x+s*9,-178+s*16,82,19,ink,0,s*(t==='drama'? .42:-.2));
        oval(s*185,67,43,20,'#ff7773');
      }
      c.beginPath();
      c.moveTo(-149,99); c.bezierCurveTo(-47,128,50,97,144,73);
      c.bezierCurveTo(128,237,-94,252,-149,99); c.closePath(); fill(ink,12);
      shape([[-111,115],[-30,117],[-34,157],[-89,154]],white);
      shape([[-22,116],[57,103],[60,139],[-19,155]],white);
      oval(39,181,60,19,pink,0,-.25);
      if (t==='drama') for (const x of [-174,174]) oval(x,112,24,68,blue,7,x/600);
    }
    if (clown) {
      oval(0,36,74,69,'#ff1745',14); oval(-20,12,22,14,white,0,-.45);
    } else if (!photo) oval(0,42,48,30,trophy?'#ffac12':'#ff8b5d',10);
    if (t==='wanted') {
      box(-190,-262,380,104,'#884027',14,30);
      oval(0,-175,343,37,'#ab552b',14);
    } else if (!clown) {
      shape([[-152,-217],[-230,-312],[-63,-263],[-7,-344],[37,-262],[172,-312],[128,-211]],trophy?'#fff797':ink,12);
    }
    c.restore();
    if (t==='dumpster') {
      box(156,632,768,278,'#11846d',17,28);
      box(118,611,844,71,'#34c578',14,15);
      for (let x=222;x<910;x+=110) box(x,702,39,166,'#09544e',5,8);
    }
    const banner={wanted:'REWARD  •  1 POINT',breaking:'BREAKING NEWS',drama:'THE BETRAYAL!',trophy:"WORLD’S OKAYEST",dumpster:'HOT TAKE',clown:'HONK HONK',caricature:'BIG BRAIN ENERGY'}[t]||'BIG BRAIN';
    c.save(); c.translate(540,698); c.rotate(t==='breaking'?0:-.045);
    box(-408,-54,816,108,t==='breaking'?'#ef1439':gold,13,12);
    label(banner,0,5,76,770,t==='breaking'?white:ink);
    c.restore();
    star(119,321,52); star(917,527,47); star(960,228,29);
    if (t!=='wanted') label('ROAST ROYALE',t==='breaking'?883:540,48,38,324,white,9);
    label(targetAvatar,93,795,66,89);
    label(String(targetName).toUpperCase(),540,805,99,800,white,19);
    const words=String(caption).replaceAll('{name}',targetName).trim().toUpperCase().split(/\s+/);
    let lines, font=83;
    do {
      lines=[''];
      c.font='1000 '+font+'px Impact, "Arial Black", sans-serif';
      for (const word of words) {
        const line=(lines.at(-1)+' '+word).trim();
        if (lines.at(-1) && c.measureText(line).width>976) lines.push(word);
        else lines[lines.length-1]=line;
      }
      if (lines.length*font<=177 || font<=18) break;
      font-=3;
    } while (true);
    lines.forEach((line,i)=>label(line,540,946+(i-(lines.length-1)/2)*font,font,974,white,font*.21));
    if (fromName) label('FROM '+fromName.toUpperCase(),540,1055,29,800,white,7);
    return canvas;
  }

  function draw(canvas,options={}) {
    return paint(canvas,options,Math.round(1080*Math.min(3,window.devicePixelRatio||1)));
  }
  async function toDataURL(options) {
    const canvas=document.createElement('canvas');
    for (const size of [1080,864,640,480,320,224]) {
      paint(canvas,options,size);
      const url=canvas.toDataURL('image/png');
      if (url.length<300000) return url;
    }
    return canvas.toDataURL('image/jpeg',.85);
  }
  window.MemeMaker={avatars,templates,presets,draw,toDataURL};
})();
