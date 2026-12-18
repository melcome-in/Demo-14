// ── Gentle auto-scroll after opening (stops the moment the guest touches the page) ──
(function(){
  var AS_STOP   = ['#rsvp-sec', '#wishes', 'footer'];  // first one that exists and shows
  var AS_PANELS = 'section';                           // rests at the top of each of these
  var SPEED = 45, PAUSE = 2600, IDLE = 10000, DELAY = 3000, RETRY = 500;

  var running = false, done = false, armed = false, raf = 0, last = 0, acc = 0;
  var pauseUntil = 0, idleT = 0, startT = 0, panels = [], panelsAt = 0, sc = null, oldBehavior = '';

  function scroller(){
    var b = document.body, y = getComputedStyle(b).overflowY;
    if((y === 'auto' || y === 'scroll') && b.scrollHeight > b.clientHeight + 1) return b;
    return document.scrollingElement || document.documentElement;
  }
  function shows(el){ return el.offsetHeight > 0; }
  function topOf(el){ return Math.round(el.getBoundingClientRect().top + sc.scrollTop); }
  function stopY(){
    var max = sc.scrollHeight - sc.clientHeight;
    for(var i = 0; i < AS_STOP.length; i++){
      var el = document.querySelector(AS_STOP[i]);
      if(el && shows(el)) return Math.min(topOf(el), max);
    }
    return max;
  }
  function blocked(){
    var a = document.activeElement;
    if(document.querySelector('body.admin-on,body.pdf-capturing,#lightbox.open,#bgmSheet.open')) return true;
    if(typeof adminMode !== 'undefined' && adminMode) return true;
    if(getComputedStyle(document.body).overflowY === 'hidden') return true;  // landing or a modal
    return !!(a && a.matches && a.matches('input,select,textarea'));
  }
  function step(t){
    if(!running) return;
    if(!last) last = t;
    var dt = Math.min(100, t - last); last = t;
    if(t < pauseUntil){ raf = requestAnimationFrame(step); return; }
    var pos = sc.scrollTop, end = stopY();
    if(pos >= end - 1){ done = true; stop(); return; }
    acc += SPEED * dt / 1000;
    var move = Math.floor(acc);
    if(move >= 1){
      acc -= move;
      var y = Math.min(end, pos + move), hit = null;
      if(t - panelsAt > 1000){
        panelsAt = t;
        if(blocked()){ stop(); startT = setTimeout(start, RETRY); return; }
        panels = [].slice.call(document.querySelectorAll(AS_PANELS)).filter(shows);
      }
      for(var i = 0; i < panels.length; i++){
        var p = panels[i];
        if(p._asRested) continue;
        var top = topOf(p);
        if(top > pos && top <= y){ hit = p; y = top; break; }
      }
      sc.scrollTop = y;
      if(hit){ hit._asRested = true; pauseUntil = t + PAUSE; }
    }
    raf = requestAnimationFrame(step);
  }
  function start(){
    if(done || running) return;
    if(blocked()){ clearTimeout(startT); startT = setTimeout(start, RETRY); return; }
    sc = scroller();
    oldBehavior = sc.style.scrollBehavior;
    sc.style.scrollBehavior = 'auto';
    running = true; last = 0; panelsAt = 0;
    raf = requestAnimationFrame(step);
  }
  function stop(){
    clearTimeout(startT);
    if(!running) return;
    running = false; cancelAnimationFrame(raf);
    sc.style.scrollBehavior = oldBehavior;
  }
  function guestTook(){
    stop(); clearTimeout(idleT);
    if(!done) idleT = setTimeout(start, IDLE);
  }
  window.startAutoScroll = function(){
    if(armed) return; armed = true;
    if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ['touchstart','touchmove','wheel','mousedown','keydown'].forEach(function(ev){
      addEventListener(ev, guestTook, {passive:true});
    });
    startT = setTimeout(start, DELAY);
  };
})();
