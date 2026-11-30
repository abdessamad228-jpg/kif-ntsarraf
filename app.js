(function(){
  'use strict';
  var KEY='kn_state_v2', LKEY='kn_lang';
  // Dev mode (testing only): open the app once with ?dev=1 to switch it on (kept in localStorage); ?dev=0 switches it off.
  // Dev mode enables: ?sandbox=1|0, ?lang=xx, ?demo=question|result. Normal users never get any of these.
  var DEV=false;
  try{var dq=location.search.match(/[?&]dev=([01])/); if(dq){if(dq[1]==='1')localStorage.setItem('kn_dev','1');else localStorage.removeItem('kn_dev');} DEV=localStorage.getItem('kn_dev')==='1';}catch(e){}
  // Pi config. PRODUCTION DEFAULT = false (Mainnet, real Pi Browser). true = Testnet sandbox (sandbox.minepi.com).
  // To test in the sandbox: open once with ?dev=1&sandbox=1 (stored), or set DEFAULT_SANDBOX=true temporarily. Never ship true.
  // NOTE: the Pi app API key is SERVER-SIDE ONLY. It is not needed for sign-in and must never be put in this file.
  var DEFAULT_SANDBOX=false;
  // The Testnet deployment (the Developer Portal's Testnet app URL) always runs in sandbox mode. Add its hostname here.
  var TESTNET_HOSTS=['shiny-torte-db4ec7.netlify.app'];
  // On the Testnet host: sandbox:true only when framed by the Pi sandbox page (iframe) or opened in a normal browser.
  // Opened directly inside Pi Browser (UA contains PiBrowser, not framed) sandbox:true would hang authenticate().
  var IS_TESTNET=TESTNET_HOSTS.indexOf(location.hostname)>-1;
  var inFrame=false; try{inFrame=window.top!==window.self;}catch(e){inFrame=true;}
  var inPiBrowser=/PiBrowser/i.test(navigator.userAgent);
  var PI_SANDBOX=DEFAULT_SANDBOX||(TESTNET_HOSTS.indexOf(location.hostname)>-1&&(inFrame||!inPiBrowser));
  try{if(DEV){var sq=location.search.match(/[?&]sandbox=([01])/); if(sq)localStorage.setItem('kn_sbx',sq[1]); var sv=localStorage.getItem('kn_sbx'); if(sv!==null)PI_SANDBOX=(sv==='1');}}catch(e){}
  var $=function(id){return document.getElementById(id);};
  function dayStr(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function dayNum(s){var p=s.split('-');return Math.round(Date.UTC(+p[0],+p[1]-1,+p[2])/86400000);}
  function load(){var d={streak:0,best:0,last:null,played:0,correct:0,lastChoice:null};try{return Object.assign(d,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){return d;}}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
  var state=load();
  // TODO(v2-streak-sync): once a backend exists, send piUser.accessToken to it, verify via Pi Platform API /me
  // (server-side, using the app API key), then store/sync `state` per Pi uid.
  var piUser=null;

  var lang=localStorage.getItem(LKEY); if(LANGS.indexOf(lang)<0) lang='dar';
  function T(){return UI[lang];}
  var sc=SCENARIOS[dayNum(dayStr())%SCENARIOS.length];
  function content(){return sc[lang];}
  var screens=['screenIntro','screenQuestion','screenResult'], current='screenIntro';
  function show(id){current=id;screens.forEach(function(s){$(s).hidden=(s!==id);});}
  function refreshStreak(){if(state.last&&dayNum(dayStr())-dayNum(state.last)>1){state.streak=0;save();}}

  function applyLang(){
    var t=T(), h=document.documentElement;
    h.lang=(lang==='dar'||lang==='msa')?'ar':lang; h.dir=RTL[lang]?'rtl':'ltr';
    document.querySelectorAll('[data-i18n]').forEach(function(el){el.textContent=t[el.getAttribute('data-i18n')];});
    var next=LANGS[(LANGS.indexOf(lang)+1)%LANGS.length];
    $('langBtn').textContent='🌐 '+UI[lang].langName;
    $('shareBtn').textContent=t.share;
    renderHome(); renderPiBtn();
    if(current==='screenQuestion') showQuestion();
    if(current==='screenResult') showResult(state.lastChoice==null?sc.best:state.lastChoice);
  }
  function renderHome(){
    refreshStreak(); var t=T(), done=state.last===dayStr();
    $('streakNum').textContent=state.streak;
    $('statLine').textContent=state.played?t.stats(state.best,state.correct,state.played):t.first;
    var sn=$('streakNote'); if(state.streak>0){sn.textContent=(done?t.streakKept:t.streakRisk).replace('{n}',state.streak);sn.hidden=false;}else sn.hidden=true;
    $('doneNote').hidden=!done; $('startBtn').textContent=done?t.review:t.start;
  }
  function showQuestion(){
    var c=content(),t=T();
    $('catLabel').textContent=t.cat+' | '+CATS[lang][sc.cat];
    $('scenarioText').textContent=c.t;
    var box=$('options');box.innerHTML='';
    c.o.forEach(function(x,i){var b=document.createElement('button');b.className='opt';b.type='button';b.textContent=x;b.onclick=function(){choose(i);};box.appendChild(b);});
    show('screenQuestion');
  }
  function showResult(i){
    var c=content(),t=T(),ok=i===sc.best,v=$('verdict');
    v.textContent=ok?t.good:t.meh; v.className='verdict '+(ok?'ok':'no');
    $('bestText').textContent=c.o[sc.best]; $('explainText').textContent=c.w;
    $('streakMsg').textContent=state.streak>0?('🔥 '+t.streak+state.streak+(state.streak===1?t.day:t.days)):'';
    show('screenResult');
  }
  function choose(i){
    var today=dayStr();
    if(state.last!==today){
      state.streak=(state.last&&dayNum(today)-dayNum(state.last)===1)?state.streak+1:1;
      state.best=Math.max(state.best,state.streak);state.last=today;state.played++;if(i===sc.best)state.correct++;
      state.lastChoice=i;save();
    }
    renderHome();showResult(state.lastChoice==null?i:state.lastChoice);
  }

  // ---- Pi sign-in (username scope only; no payments in v1/v2) ----
  var piReady=false, piInitP=null;
  function piInit(){
    if(typeof window.Pi==='undefined') return false;
    if(piReady) return true;
    try{
      var r=window.Pi.init({version:'2.0',sandbox:PI_SANDBOX});
      piInitP=(r&&r.then)?r:Promise.resolve(); piReady=true;
    }catch(e){piReady=false;}
    return piReady;
  }
  function withTimeout(p,ms){
    return new Promise(function(res,rej){var t=setTimeout(function(){rej(new Error('timeout'));},ms);p.then(function(v){clearTimeout(t);res(v);},function(e){clearTimeout(t);rej(e);});});
  }
  function api(path,body){
    return fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
      .then(function(r){return r.json().then(function(j){j.httpStatus=r.status;return j;});});
  }
  // Called by the Pi SDK if an unfinished U2A payment exists. Server finishes or cancels it (only the payer's own).
  function onIncompletePayment(payment){
    if(!piUser||!payment)return;
    api('incomplete',{accessToken:piUser.accessToken,payment:payment}).catch(function(){});
  }
  function renderPiBtn(){
    var t=T(),b=$('piBtn');
    b.hidden=!!piUser; b.textContent=t.piLogin;
    $('userLine').textContent=piUser?(t.piHello+piUser.username):'';
    // Testnet-only: claim button for the App-to-User test payment. Never shown on Mainnet.
    var cb=$('claimBtn'); cb.hidden=!(IS_TESTNET&&piUser); cb.textContent=t.claim;
  }
  function piLogin(){
    var t=T();
    if(!piReady&&!piInit()){$('userLine').textContent=t.piOnly;return;}
    $('userLine').textContent=t.piWait;
    var scopes=IS_TESTNET?['username','payments','wallet_address']:['username'];
    withTimeout(piInitP.then(function(){return window.Pi.authenticate(scopes,onIncompletePayment);}),20000).then(function(auth){
      piUser={username:auth.user.username,uid:auth.user.uid,accessToken:auth.accessToken};
      renderPiBtn();
    }).catch(function(e){
      var u=$('userLine'); u.textContent=T().piFail;
    });
  }
  function claimTest(){
    var t=T(),u=$('userLine'); if(!piUser)return;
    $('claimBtn').disabled=true; u.textContent=t.claiming;
    api('claim',{accessToken:piUser.accessToken}).then(function(j){
      if(j.ok)u.textContent=t.claimOk; else if(j.already)u.textContent=t.claimDone; else{u.textContent=t.claimFail;}
      $('claimBtn').disabled=false;
    }).catch(function(){u.textContent=t.claimFail;$('claimBtn').disabled=false;});
  }
  $('claimBtn').onclick=claimTest;

  $('startBtn').onclick=function(){if(state.last===dayStr()&&state.lastChoice!=null)showResult(state.lastChoice);else showQuestion();};
  $('againBtn').onclick=function(){renderHome();show('screenIntro');};
  $('piBtn').onclick=piLogin;
  $('langBtn').onclick=function(){lang=LANGS[(LANGS.indexOf(lang)+1)%LANGS.length];try{localStorage.setItem(LKEY,lang);}catch(e){}applyLang();};
  $('shareBtn').onclick=function(){
    var t=T(),txt=t.shareHead+'\n'+content().t+'\n'+t.shareTail;
    if(navigator.share)navigator.share({text:txt}).catch(function(){});
    else if(navigator.clipboard){navigator.clipboard.writeText(txt);$('shareBtn').textContent=t.copied;}
  };

  // Dev only: ?dev=1&reset=1 clears today's completion on THIS device (streak and best kept) so the daily scenario can be replayed.
  if(DEV&&/[?&]reset=1/.test(location.search)){state.last=null;state.lastChoice=null;save();}
  piInit();
  applyLang(); show('screenIntro');
  if(DEV){
    var q=location.search, m=q.match(/lang=(\w+)/); if(m&&LANGS.indexOf(m[1])>-1){lang=m[1];applyLang();}
    if(q.indexOf('demo=question')>-1)showQuestion();
    if(q.indexOf('demo=result')>-1){state.streak=state.streak||3;showResult(sc.best);}
  }
})();
