(() => {
  'use strict';

  // QR byte mode, level L. Versions 1–9 use equal-length RS blocks.
  function renderQRCode(container, text) {
    const bytes = new TextEncoder().encode(text);
    const capacity = [0,19,34,55,80,108,136,156,194,232];
    const v = capacity.findIndex(n => n >= bytes.length + 2);
    if (v < 0) throw new RangeError('QR payload exceeds 230 bytes');
    const blocks = v < 6 ? 1 : 2;
    const ecc = [0,7,10,15,20,26,18,20,24,30][v];
    const bits = [];
    function append(value, count) {
      while (count) bits.push((value >>> --count) & 1);
    }
    append(4,4);
    append(bytes.length,8);
    bytes.forEach(b => append(b,8));
    append(0,4);
    const data = [];
    while (bits.length) data.push(bits.splice(0,8).reduce((a,b) => a*2+b));
    for (let pad = 0; data.length < capacity[v]; pad++) data.push(pad%2 ? 17 : 236);

    function multiply(a,b) {
      let p = 0;
      while (b) {
        if (b & 1) p ^= a;
        a = (a << 1) ^ (a & 128 ? 0x11d : 0);
        b >>= 1;
      }
      return p;
    }
    let gen = [1];
    for (let i=0, root=1; i<ecc; i++, root=multiply(root,2)) {
      gen.push(0);
      for (let j=i+1; j>0; j--) gen[j] ^= multiply(gen[j-1],root);
    }
    const rows = [];
    for (let i=0; i<blocks; i++) {
      const row = data.splice(0,capacity[v]/blocks);
      const parity = Array(ecc).fill(0);
      for (const b of row) {
        const lead = parity.shift() ^ b;
        parity.push(0);
        for (let j=0; j<ecc; j++) parity[j] ^= multiply(gen[j+1],lead);
      }
      rows.push(row.concat(parity));
    }
    rows[0].forEach((_,i) => rows.forEach(row => append(row[i],8)));

    const n = 17+4*v;
    const base = Array.from({length:n}, () => Array(n).fill(null));
    for (let i=0; i<n; i++) base[6][i] = base[i][6] = 1-i%2;
    function square(x,y,r,white) {
      for (let i=-r; i<=r; i++) for (let j=-r; j<=r; j++) {
        if (base[y+i] && x+j>=0 && x+j<n)
          base[y+i][x+j] = +!white.includes(Math.max(Math.abs(i),Math.abs(j)));
      }
    }
    square(3,3,4,[2,4]);
    square(n-4,3,4,[2,4]);
    square(3,n-4,4,[2,4]);
    const centers = v===1 ? [] : v<7 ? [6,n-7] : [6,(n-1)/2,n-7];
    for (const x of centers) for (const y of centers) {
      if ((x===6 && (y===6 || y===n-7)) || (x===n-7 && y===6)) continue;
      square(x,y,2,[1]);
    }
    function bch(value,degree,poly) {
      let r = value << degree;
      for (let i=31-Math.clz32(r); i>=degree; i--) if (r>>i & 1) r ^= poly << (i-degree);
      return (value << degree) | r;
    }
    if (v>=7) for (let i=0; i<18; i++) {
      const x = n-11+i%3, y = Math.floor(i/3);
      base[y][x] = base[x][y] = bch(v,12,0x1f25)>>i & 1;
    }
    const masks = [
      (x,y)=>(x+y)%2, (x,y)=>y%2, x=>x%3, (x,y)=>(x+y)%3,
      (x,y)=>(Math.floor(y/2)+Math.floor(x/3))%2, (x,y)=>x*y%2+x*y%3,
      (x,y)=>(x*y%2+x*y%3)%2, (x,y)=>((x+y)%2+x*y%3)%2
    ];
    let best, minimum = Infinity;
    masks.forEach((mask,id) => {
      const m = base.map(row => row.slice());
      const format = bch(8+id,10,0x537)^0x5412;
      for (let i=0; i<15; i++) {
        const bit = format>>i & 1;
        if (i<8) m[i<6 ? i : i+1][8] = m[8][n-1-i] = bit;
        else m[8][i===8 ? 7 : 14-i] = m[n-15+i][8] = bit;
      }
      m[n-8][8] = 1;
      let k = 0, up = true;
      for (let right=n-1; right>0; right-=2, up=!up) {
        if (right===6) right--;
        for (let i=0; i<n; i++) {
          const y = up ? n-1-i : i;
          for (let x=right; x>=right-1; x--) if (m[y][x]===null)
            m[y][x] = bits[k++] ^ +(mask(x,y)===0);
        }
      }
      let score = 0, dark = 0;
      for (let y=0; y<n; y++) {
        for (const line of [m[y],m.map(r=>r[y])]) {
          const s = line.join('');
          for (const run of s.match(/1{5,}|0{5,}/g)||[]) score += run.length-2;
          score += 40*(s.match(/10111010000|00001011101/g)||[]).length;
        }
        m[y].forEach((b,x) => {
          dark += b;
          if (x && y && b===m[y-1][x] && b===m[y][x-1] && b===m[y-1][x-1]) score+=3;
        });
      }
      score += 10*Math.floor(Math.abs(dark*20/(n*n)-10));
      if (score<minimum) { minimum=score; best=m; }
    });
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','-4 -4 '+(n+8)+' '+(n+8));
    svg.setAttribute('width','100%');
    svg.setAttribute('shape-rendering','crispEdges');
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label','Scan to join the room');
    let path = '';
    best.forEach((row,y) => row.forEach((b,x) => { if (b) path+='M'+x+' '+y+'h1v1h-1z'; }));
    svg.innerHTML = '<rect x="-4" y="-4" width="100%" height="100%" fill="white"/><path fill="black" d="'+path+'"/>';
    container.replaceChildren(svg);
    return svg;
  }

  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const prefix = 'roast-royale-room-';
  const maxPhones = 6;
  const randomId = length => Array.from(crypto.getRandomValues(new Uint8Array(length)), b=>alphabet[b%32]).join('');
  function channel(id) {
    try { return new BroadcastChannel(id); } catch { return null; }
  }
  function isControllerMode() {
    for (const part of [location.search,location.hash]) {
      const params = new URLSearchParams(part.slice(1));
      if (params.has('controller')) return {active:true,roomCode:params.get('controller').trim().toUpperCase()};
    }
    return {active:false,roomCode:''};
  }

  // Local relay: when the page is served by server.js, phones and the shared screen
  // exchange messages through it. Otherwise the direct connection and same-browser channel are used.
  const relayBase = (() => {
    try { return new URL('.', location.href).href; } catch { return ''; }
  })();
  let relayProbe = null;
  function relayAvailable() {
    if (!relayProbe) {
      relayProbe = /^https?:$/.test(location.protocol)
        ? fetch(relayBase + 'relay/ping', {cache:'no-store'}).then(r => r.ok ? r.json() : null).then(j => !!(j && j.relay)).catch(() => false)
        : Promise.resolve(false);
    }
    return relayProbe;
  }
  function relayPost(payload) {
    return fetch(relayBase + 'relay/send', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload), keepalive:false}).catch(() => null);
  }

  function createHost({onPlayersChange=()=>{},onMessage=()=>{}}={}) {
    const roomCode = randomId(4), id = prefix+roomCode;
    const bus = channel(id), links = new Map(), players = [];
    let peer, retry, dead = false;
    const host = {
      roomCode, joinUrl:location.origin+location.pathname+'?controller='+roomCode,
      status:'connecting', players,
      send(slot,message) {
        const p = players.find(p=>p.slot===slot && p.connected);
        if (p) links.get(p.peerId)?.send(message);
      },
      broadcast(message) { for (const p of players) host.send(p.slot,message); },
      kick(slot) {
        const i = players.findIndex(p=>p.slot===slot);
        if (i<0) return;
        const [p] = players.splice(i,1);
        const link = links.get(p.peerId);
        if (link) {
          link.send({type:'kick'});
          links.delete(p.peerId);
          setTimeout(()=>link.close(),200);
        }
        changed();
      },
      destroy() {
        dead = true;
        clearInterval(timer);
        clearTimeout(retry);
        for (const link of links.values()) link.send({type:'offline'});
        links.clear();
        bus?.close();
        relaySource?.close();
        peer?.destroy();
        players.forEach(p=>p.connected=false);
      }
    };
    function changed(status=host.status) {
      if (dead) return;
      host.status=status;
      onPlayersChange(players,status);
    }
    function drop(key,link) {
      if (dead || links.get(key)!==link) return;
      links.delete(key);
      link.close();
      const p = players.find(p=>p.peerId===key);
      if (p) { p.connected=false; changed(); }
    }
    function accept(key,conn) {
      const previous = links.get(key);
      const link = {
        conn, last:Date.now(), relay:false,
        send(message) {
          try {
            if (conn) conn.send(message);
            else if (link.relay) relayPost({room:id, from:'host', to:key, message});
            else bus.postMessage({to:key,message});
          } catch { drop(key,link); }
        },
        close() { conn?.close(); }
      };
      links.set(key,link);
      previous?.close();
      if (conn) {
        conn.on('data',message=>receive(key,link,message));
        conn.on('close',()=>drop(key,link));
        conn.on('error',()=>drop(key,link));
      }
      link.send({type:'hello'});
    }
    function receive(key,link,msg) {
      if (dead || !link || links.get(key)!==link || !msg || typeof msg.type!=='string') return;
      link.last=Date.now();
      if (msg.type==='ping') return link.send({type:'pong'});
      if (msg.type==='bye') return drop(key,link);
      let p = players.find(p=>p.peerId===key);
      if (msg.type==='join') {
        if (!p) {
          let slot=0;
          while (players.some(other=>other.slot===slot)) slot++;
          if (slot===maxPhones) {
            p=players.find(other=>!other.connected);
            if (!p) return link.send({type:'full'});
            slot=p.slot;
            players.splice(players.indexOf(p),1);
          }
          p={slot,peerId:key};
          players.push(p);
        }
        const raw=String(msg.name||'').trim().slice(0,14);
        const normalized=raw.normalize('NFKD').toLowerCase().replace(/[^a-z]/g,'');
        const unsafe=window.RoastRoyale?.isClean ? !window.RoastRoyale.isClean(raw) :
          /nigg|fagg|retard|kike|chink|tranny|sex|porn|nude|dick|pussy|fuck|cunt|whore|slut|bitch|^rape$/.test(normalized);
        const name=raw && !unsafe ? raw : 'Player '+(p.slot+1);
        const avatar=window.MemeMaker?.avatars.includes(msg.avatar) ? msg.avatar : '😎';
        Object.assign(p,{name,avatar,connected:true});
        changed();
      }
      if (p?.connected) onMessage(p.slot,msg);
    }
    if (bus) bus.onmessage=({data})=>{
      if (!data?.from || data.to) return;
      const link=links.get(data.from);
      if (data.message?.type==='hello') accept(data.from,null);
      else if (!link?.conn) receive(data.from,link,data.message);
    };
    const timer=setInterval(()=>{
      for (const [key,link] of links) if (Date.now()-link.last>16000) drop(key,link);
    },4000);
    let relaySource = null;
    relayAvailable().then(ok => {
      if (!ok || dead || typeof EventSource === 'undefined') return;
      host.relay = true;
      relaySource = new EventSource(relayBase + 'relay/stream?room=' + encodeURIComponent(id) + '&role=host');
      relaySource.onopen = () => { if (host.status !== 'ready') changed('ready'); };
      relaySource.onmessage = ({data}) => {
        let d; try { d = JSON.parse(data); } catch { return; }
        if (!d || !d.from || !d.message) return;
        let link = links.get(d.from);
        if (d.message.type === 'relay-online') return;
        if (!link || !link.relay) {
          accept(d.from, null);
          link = links.get(d.from);
          link.relay = true;
        }
        if (d.message.type === 'hello') { link.last = Date.now(); link.send({type:'hello'}); return; }
        receive(d.from, link, d.message);
      };
    });
    function start() {
      if (dead) return;
      function failed() {
        if (dead || retry) return;
        const fallback=bus?'ready':'error';
        if (host.status!==fallback) changed(fallback);
        retry=setTimeout(()=>{
          retry=null;
          const old=peer;
          peer=null;
          old?.destroy();
          start();
        },6000);
      }
      if (!window.Peer) return changed(bus?'ready':'error');
      try {
        const current=peer=new window.Peer(id);
        current.on('open',()=>{
          if (current!==peer) return;
          clearTimeout(retry);
          retry=null;
          if (host.status!=='ready') changed('ready');
        });
        current.on('connection',conn=>{
          conn.on('open',()=>{ if (!dead) accept(conn.metadata?.clientId||conn.peer,conn); });
        });
        current.on('disconnected',()=>{ if (current===peer) failed(); });
        current.on('error',err=>{
          if (current===peer && !['peer-unavailable','webrtc'].includes(err.type)) failed();
        });
      } catch { failed(); }
    }
    queueMicrotask(start);
    return host;
  }

  function connect(code,onStatus,onData) {
    const room=prefix+code, bus=channel(room);
    let key=randomId(20);
    try {
      if (performance.getEntriesByType('navigation')[0]?.type==='reload')
        key=sessionStorage.getItem(room)||key;
      sessionStorage.setItem(room,key);
    } catch {}
    let peer, conn, route, last, attempt, stopped=false;
    function send(message) {
      try {
        if (route==='bus') bus.postMessage({from:key,message});
        else if (route==='relay') relayPost({room, from:key, message});
        else if (route==='peer' && conn.open) conn.send(message);
        else return false;
        return true;
      } catch { return false; }
    }
    let relaySource=null, relayOk=false;
    relayAvailable().then(ok => {
      if (!ok || stopped || typeof EventSource === 'undefined') return;
      relayOk = true;
      relaySource = new EventSource(relayBase + 'relay/stream?room=' + encodeURIComponent(room) + '&role=phone&client=' + encodeURIComponent(key));
      relaySource.onopen = () => { if (!route) relayPost({room, from:key, message:{type:'hello'}}); };
      relaySource.onmessage = ({data}) => {
        let d; try { d = JSON.parse(data); } catch { return; }
        if (!d || !d.message || d.message.type === 'relay-ready') return;
        receive('relay', d.message);
      };
    });
    function reset() {
      route=null;
      const old=peer;
      peer=conn=null;
      old?.destroy();
      attempt=Date.now();
      onStatus(false);
      bus?.postMessage({from:key,message:{type:'hello'}});
    }
    function receive(source,msg) {
      if (stopped || !msg || (route && source!==route)) return;
      last=Date.now();
      if (!route) {
        if (msg.type!=='hello') return;
        route=source;
        onStatus(true);
      } else if (msg.type==='offline') reset();
      else if (msg.type!=='pong') onData(msg);
    }
    if (bus) bus.onmessage=({data})=>{ if (data?.to===key) receive('bus',data.message); };
    function tick() {
      if (route) {
        if (Date.now()-last>12000 || !send({type:'ping'})) reset();
        return;
      }
      if (Date.now()-attempt>10000) reset();
      if (bus) bus.postMessage({from:key,message:{type:'hello'}});
      if (relayOk && relaySource && relaySource.readyState !== 2) relayPost({room, from:key, message:{type:'hello'}});
      if (peer || !window.Peer || Date.now()-attempt<400) return;
      try {
        const current=peer=new window.Peer();
        current.on('open',()=>{
          if (current!==peer || route) return;
          const c=conn=current.connect(room,{reliable:true,metadata:{clientId:key}});
          c.on('data',msg=>{ if (conn===c) receive('peer',msg); });
          c.on('close',()=>{ if (conn===c && route==='peer') reset(); });
          c.on('error',()=>{ if (conn===c && route==='peer') reset(); });
        });
        current.on('error',()=>{ if (current===peer && !route) attempt=Date.now()-8000; });
      } catch {}
    }
    const timer=setInterval(tick,1500);
    reset();
    function leave() { send({type:'bye'}); }
    window.addEventListener('pagehide',leave);
    return {send,destroy(){
      stopped=true;
      leave();
      clearInterval(timer);
      window.removeEventListener('pagehide',leave);
      relaySource?.close();
      bus?.close();
      peer?.destroy();
    }};
  }

  const mounts=new WeakMap();
  function mountController(root,roomCode,options={}) {
    mounts.get(root)?.destroy();
    const maker=window.MemeMaker;
    root.hidden=false;
    root.classList.add('rr-root');
    const el=(tag,cls,text)=>{
      const node=document.createElement(tag);
      if (cls) node.className='rr-'+cls;
      if (text!=null) node.textContent=text;
      return node;
    };
    function button(label,click,cls='button') {
      const b=el('button',cls,label);
      b.type='button';
      b.onclick=click;
      return b;
    }
    function field(placeholder,max) {
      const input=el('input','field');
      input.placeholder=placeholder;
      input.maxLength=max;
      input.setAttribute('aria-label',placeholder);
      return input;
    }
    function form(label,submit) {
      const f=el('form','stack'), go=el('button','primary',label);
      f.onsubmit=e=>{e.preventDefault();submit();};
      f.append(go);
      return f;
    }
    const shell=el('div','shell'), status=el('span','status'), header=el('header','header');
    const body=el('main','main'), notice=el('div','notice'), dock=el('nav','dock');
    const overlay=el('div','overlay'), panel=el('section','panel'), content=el('div','stack');
    const identity=el('div','identity'), stage=el('div','stack'), feed=el('div','feed');
    notice.setAttribute('role','status');
    overlay.hidden=dock.hidden=true;
    header.append(el('strong','brand','ROAST ROYALE'),status);
    panel.append(button('✕  Close',close,'close'),content);
    overlay.append(panel);
    shell.append(header,body,dock,overlay,notice);
    root.replaceChildren(shell);
    let wire,profile,view,online=false,timer,toastTimer,screen='',lastEntry,vote;
    const thumbnails=new Map();
    let code='',clockNode,answerKey,chosen,wagered,refreshPanel;
    function toast(message) {
      clearTimeout(toastTimer);
      notice.textContent=message;
      toastTimer=setTimeout(()=>notice.textContent='',4200);
    }
    function close() {
      overlay.hidden=true;
      refreshPanel=null;
      content.replaceChildren();
    }
    function enterRoom(message='') {
      wire?.destroy();
      wire=null;
      online=false;
      profile=view=lastEntry=vote=chosen=wagered=null;
      thumbnails.clear();
      screen='';
      close();
      dock.hidden=true;
      status.textContent='Controller';
      const input=field('ABCD',4);
      input.classList.add('rr-code');
      input.autocomplete='off';
      input.autocapitalize='characters';
      input.oninput=()=>input.value=input.value.toUpperCase().replace(/[^A-Z2-9]/g,'');
      const f=form('JOIN',()=>{
        const value=input.value.trim().toUpperCase();
        if (value.length!==4 || [...value].some(c=>!alphabet.includes(c))) return toast('Enter the four characters on the TV.');
        history.replaceState(null,'',location.pathname+'?controller='+value);
        start(value);
      });
      f.prepend(el('h1',null,'Room code'),input);
      body.replaceChildren(f);
      if (message) toast(message);
    }
    function nickname() {
      const input=field('Nickname',14);
      input.required=true;
      input.autocomplete='nickname';
      let avatar=maker.avatars[0];
      const grid=el('div','avatars');
      for (const face of maker.avatars) {
        const b=button(face,()=>{
          avatar=face;
          for (const child of grid.children) child.setAttribute('aria-pressed',child===b);
        },'face');
        b.setAttribute('aria-pressed',avatar===face);
        grid.append(b);
      }
      const f=form('JOIN GAME',()=>{
        if (!input.value.trim()) return toast('Pick a nickname first.');
        if (!online) return toast('Waiting for the host…');
        profile={type:'join',name:input.value.trim(),avatar};
        wire.send(profile);
        body.replaceChildren(el('h2',null,'Joining…'),back());
      });
      f.prepend(el('h1',null,'Who’s playing?'),input,el('strong',null,'Pick your face'),grid);
      body.replaceChildren(f,back());
    }
    function back() { return button('Change room',()=>enterRoom(),'link'); }
    function start(value) {
      code=value;
      body.replaceChildren(el('h1',null,'Room '+code),el('p',null,'Looking for the host…'),back());
      let asked=false;
      wire=connect(code,connected=>{
        online=connected;
        status.textContent=code+' · '+(online?'Connected':profile?'Reconnecting…':'Connecting…');
        status.dataset.online=online;
        if (!online) return;
        if (profile) wire.send(profile);
        else if (!asked) { asked=true; nickname(); }
      },msg=>{
        if (msg.type==='kick' || msg.type==='full') enterRoom(msg.type==='full'?'Room is full.':'You left the room.');
        if (msg.type==='view' && profile && msg.view) update(msg.view);
      });
    }
    function send(msg) {
      if (online && wire.send(msg)) return true;
      toast('Reconnecting. Try again shortly.');
      return false;
    }
    function update(next) {
      const old=view;
      view=next;
      if (!old) {
        body.replaceChildren(identity,stage,feed);
        dock.hidden=false;
      }
      const you=view.you||profile;
      identity.style.setProperty('--rr-player',you.color||'#53ffcf');
      identity.replaceChildren(el('b',null,you.avatar+' '+you.name),el('strong',null,(you.score??0)+' pts  🔥 '+(you.streak||0)));
      const q=view.question;
      const key=JSON.stringify([view.phase,q?.index,q?.text,q?.endsAt]);
      if (answerKey!==key) { chosen=null; answerKey=key; }
      if (view.phase!=='finalWager') wagered=null;
      if (view.phase!=='lobby') vote=null;
      if (!view.notice && old?.notice===notice.textContent) notice.textContent='';
      if (view.notice && view.notice!==old?.notice) toast(view.notice);
      const latest=orderedLog()[0];
      if (latest?.id!==lastEntry) {
        lastEntry=latest?.id;
        feed.replaceChildren();
        if (latest) feed.append(entry(latest));
      }
      for (const b of [roast,meme]) b.disabled=view.canRoast===false;
      const signature=JSON.stringify([view.phase,q,view.final,view.theme,view.themes,view.phase==='ended' && [view.players,latest?.id]]);
      if (screen!==signature) {
        screen=signature;
        renderStage();
        if (old?.phase!==view.phase) body.scrollTop=0;
      }
      refreshPanel?.();
    }
    function tick() {
      if (clockNode && view?.question) {
        const q=view.question;
        const left=q.endsAt ? Math.max(0,Math.ceil((q.endsAt-Date.now())/1000)) : q.seconds;
        clockNode.textContent=view.notice==='Game paused'?'Paused':left+'s';
        clockNode.dataset.low=left<=5;
      }
    }
    function renderStage() {
      stage.replaceChildren();
      clockNode=null;
      const {phase,question:q,final}=view;
      if (phase==='lobby') {
        stage.append(el('h1',null,'Vote for a theme'));
        for (const theme of view.themes||[]) {
          const b=button(theme.emoji+'  '+theme.name,()=>{
            if (send({type:'voteTheme',theme:theme.id})) {vote=theme.id; renderStage();}
          });
          b.setAttribute('aria-pressed',vote===theme.id);
          stage.append(b);
        }
        const current=view.themes?.find(t=>t.id===view.theme);
        stage.append(el('p',null,current?'Host’s pick · '+current.name:'Waiting for the host…'));
      } else if (phase==='finalWager') {
        const max=final?.maxWager??0, amount=final?.yourWager??wagered;
        stage.append(el('h1',null,'Final wager'));
        if (amount!=null) return stage.append(el('h2',null,'🔒 '+amount+' points locked'));
        const input=field('0',12);
        input.type='number'; input.inputMode='numeric'; input.min=0; input.max=max; input.required=true; input.value=0;
        const f=form('Lock wager',()=>{
          const amount=input.valueAsNumber;
          if (!Number.isInteger(amount)||amount<0||amount>max) return toast('Choose a whole number up to '+max);
          if (send({type:'wager',amount})) { wagered=amount; renderStage(); }
        });
        f.prepend(el('p',null,'Bet between 0 and '+max+' points.'),input,button('All in · '+max,()=>input.value=max));
        stage.append(f);
      } else if (phase==='ended') {
        const ranking=[...view.players].sort((a,b)=>b.score-a.score);
        stage.append(el('h1',null,'🏆 Final scores'));
        ranking.forEach((p,i)=>stage.append(el('div','rank',(i+1)+'. '+p.avatar+' '+p.name+' · '+p.score)));
        const again=button('Request rematch',()=>{
          if (send({type:'rematchRequest'})) { again.disabled=true; again.textContent='Rematch requested'; }
        },'primary');
        stage.append(again,el('h2',null,'Roast & Meme Log'),logList());
        feed.replaceChildren();
      } else if (q) {
        const reveal=phase==='reveal'||phase==='finalReveal';
        const choice=q.yourChoice??chosen, locked=q.locked||choice!=null||reveal;
        const info=el('div','info',q.isFinal?'Final question':q.category+' · '+q.index+' / '+q.total);
        if (!reveal) { clockNode=el('b','timer'); info.append(clockNode); tick(); }
        stage.append(info,el('h2',null,q.text));
        const grid=el('div','answers');
        q.choices.forEach((text,i)=>{
          const b=button('',()=>{
            if (send({type:'answer',choice:i})) { chosen=i; renderStage(); }
          },'answer');
          b.append(el('b',null,'ABCD'[i]),el('span',null,text));
          b.disabled=locked;
          if (choice===i) b.dataset.mark=reveal?'wrong':'picked';
          if (reveal && q.correctIndex===i) b.dataset.mark='correct';
          grid.append(b);
        });
        stage.append(grid);
        if (locked) stage.append(el('strong',null,reveal ? choice==null?'Time’s up!':choice===q.correctIndex?'🎯 Correct!':'Better luck next time!' : view.notice==='Game paused'?'Game paused':'🔒 Locked in'));
      } else stage.append(el('h2',null,'Waiting for the host…'));
    }

    function thumbnail(item) {
      const key=JSON.stringify([item.id,item.at,item.template,item.caption,item.toName,item.fromName]);
      if (item.thumb || item.image) return item.thumb || item.image;
      if (!thumbnails.has(key)) {
        const canvas=document.createElement('canvas');
        const target=view.players?.find(p=>p.id===item.toId);
        maker.draw(canvas,{template:item.template,targetName:item.toName,targetAvatar:target?.avatar,
          targetColor:target?.color,caption:item.caption,fromName:item.fromName});
        const small=document.createElement('canvas');
        small.width=small.height=Math.round(250*Math.min(3,window.devicePixelRatio||1));
        small.getContext('2d').drawImage(canvas,0,0,small.width,small.height);
        canvas.width=0;
        thumbnails.set(key,small.toDataURL());
      }
      return thumbnails.get(key);
    }
    function entry(item) {
      const row=el('article','entry');
      row.append(el('small',null,item.time+' · '+(item.kind==='meme'?'Meme':'Roast')),
        el('strong',null,item.fromName+' → '+item.toName),el('span',null,item.caption));
      if (item.kind==='meme' || item.thumb || item.image) {
        const thumb=el('img','thumb');
        thumb.alt=item.caption;
        thumb.src=thumbnail(item);
        row.append(thumb);
      }
      return row;
    }
    function orderedLog() {
      return [...(view.log||[])].sort((a,b)=>b.at-a.at);
    }
    function logList() {
      const list=el('div','stack');
      if (!view.log?.length) list.append(el('p',null,'No roasts yet. Fire away!'));
      else for (const item of orderedLog()) list.append(entry(item));
      return list;
    }
    function picker(label,items) {
      const select=el('select','field');
      select.setAttribute('aria-label',label);
      for (const item of items) select.add(new Option((item.avatar||'')+' '+item.name,item.id));
      content.append(el('strong',null,label),select);
      return select;
    }
    function open(kind) {
      close();
      overlay.hidden=false;
      panel.scrollTop=0;
      if (kind==='log') {
        const list=logList();
        content.append(el('h2',null,'Roast & Meme Log'),list);
        let newest=lastEntry;
        refreshPanel=()=>{
          if (lastEntry!==newest) {
            newest=lastEntry;
            list.replaceChildren(...logList().childNodes);
          }
        };
        return;
      }
      const isMeme=kind==='meme';
      content.append(el('h2',null,isMeme?'Make a meme':'Send a roast'));
      const targets=()=>view.players.filter(p=>p.id!==view.you.id);
      const target=picker('Target',targets());
      // Post a picture, then give it a funny treatment. The picture is shrunk here in the
      // browser and only sent to the shared screen in this room.
      let photo=null;
      const photoRow=el('div','photo-row');
      const file=el('input','file');
      file.type='file'; file.accept='image/*'; file.hidden=true;
      file.setAttribute('aria-label','Choose a picture');
      const photoBtn=button('📷 Post a picture',()=>file.click(),'photo-button');
      const photoClear=button('Remove picture',()=>{
        photo=null; photoBtn.textContent='📷 Post a picture'; photoClear.hidden=true; syncPhoto(); preview();
      },'photo-clear');
      photoClear.hidden=true;
      file.onchange=async()=>{
        const f=file.files&&file.files[0];
        file.value='';
        if (!f) return;
        try {
          if (typeof maker.shrinkPhoto!=='function') throw new Error('no shrink');
          photo=await maker.shrinkPhoto(f);
          photoBtn.textContent='📷 Change picture'; photoClear.hidden=false;
        } catch { toast('That file is not a picture.'); }
        syncPhoto(); preview();
      };
      photoRow.append(photoBtn,photoClear,file);
      content.append(photoRow);
      const template=picker('Template',view.memeTemplates?.length?view.memeTemplates:maker.templates);
      
      const canvas=el('canvas','preview');
      content.append(canvas);
      function syncPhoto() {
        const showTemplates=isMeme||!!photo;
        template.hidden=!showTemplates;
        if (template.previousElementSibling) template.previousElementSibling.hidden=!showTemplates;
        canvas.hidden=!(isMeme||photo);
      }
      const input=el('textarea','field');
      input.maxLength=isMeme?90:140;
      input.rows=2;
      input.placeholder=isMeme?'Write your caption…':'Keep it playful…';
      input.setAttribute('aria-label',isMeme?'Caption':'Roast text');
      const presets=isMeme ? view.memePresets||maker.presets : view.roastPresets||[];
      const list=picker('Quick picks',[{id:'',name:'Choose a preset…'},...presets.map((name,id)=>({name,id}))]);
      const player=()=>view.players.find(p=>String(p.id)===target.value);
      const expanded=()=>input.value.trim().replaceAll('{name}',()=>player()?.name||'');
      function settings() {
        const p=player();
        return {template:template.value,targetName:p.name,targetColor:p.color,targetAvatar:p.avatar,
          caption:expanded(),fromName:view.you.name,photo:photo||undefined};
      }
      function preview() {
        if (list.value!=='') input.value=presets[list.value].replaceAll('{name}',()=>player()?.name||'');
        if ((isMeme||photo) && player()) {
          const opts=settings();
          if (photo && typeof maker.drawAsync==='function') maker.drawAsync(canvas,opts).catch(()=>{});
          else maker.draw(canvas,opts);
        }
      }
      list.onchange=target.onchange=preview;
      if (template) template.onchange=preview;
      input.oninput=()=>{list.value='';preview();};
      let busy=false;
      const submit=button(isMeme?'Send meme':'Send roast',async()=>{
        if (!player() || !expanded()) return toast('Pick a player and write something first.');
        const targetId=player().id;
        const msg={type:kind,targetId};
        busy=submit.disabled=true;
        try {
          if (isMeme) {
            const opts=settings();
            Object.assign(msg,{caption:opts.caption,template:opts.template,image:await maker.toDataURL(opts)});
            if (photo) msg.photo=photo;
          } else {
            msg.text=expanded();
            if (photo) { msg.photo=photo; msg.template=template.value; }
          }
          if (content.contains(submit) && send(msg)) close();
        } catch { toast('Couldn’t create the meme. Try again.'); }
        finally { busy=false; submit.disabled=view?.canRoast===false; }
      },'primary');
      content.append(input,submit);
      refreshPanel=()=>{
        submit.disabled=busy||view.canRoast===false;
        const all=targets();
        if (JSON.stringify(all.map(p=>String(p.id)))!==JSON.stringify(Array.from(target.options,o=>o.value))) {
          const previous=target.value;
          target.replaceChildren(...all.map(p=>new Option(p.avatar+' '+p.name,p.id)));
          if (all.some(p=>String(p.id)===previous)) target.value=previous;
          preview();
        }
      };
      syncPhoto();
      preview();
    }
    const roast=button('🔥 Roast',()=>open('roast')), meme=button('🎨 Meme',()=>open('meme'));
    dock.append(roast,meme,button('📜 Roast Log',()=>open('log')));
    overlay.onclick=e=>{ if (e.target===overlay) close(); };
    root.onkeydown=e=>{ if (e.key==='Escape') close(); };
    timer=setInterval(tick,250);
    const api={destroy(){
      clearInterval(timer); clearTimeout(toastTimer);
      wire?.destroy();
      root.onkeydown=null;
      shell.remove();
      mounts.delete(root);
    }};
    mounts.set(root,api);
    const initial=String(roomCode||'').trim().toUpperCase();
    if (initial.length===4 && [...initial].every(c=>alphabet.includes(c))) start(initial);
    else enterRoom();
    return api;
  }
  window.PhoneBridge={createHost,renderQRCode,isControllerMode,mountController};
})();
