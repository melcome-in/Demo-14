// ── Background music toggle ──
(function(){
  var music = document.getElementById("bgMusic");
  var btn = document.getElementById("musicToggle");
  var playing = false;
  var iconOn  = document.getElementById("musicIconOn");
  var iconOff = document.getElementById("musicIconOff");
  function showOn(){ iconOn.style.display="flex"; iconOff.style.display="none"; }
  function showOff(){ iconOn.style.display="none"; iconOff.style.display="block"; }
  showOff();
  window.startBgMusic = function(){
    if(!music.getAttribute('src')) return;
    music.volume = 0.6;
    btn.style.display = "flex";
    music.play().then(function(){ playing = true; showOn(); }).catch(function(){ playing = false; showOff(); });
  };
  music.addEventListener('pause', function(){ playing = false; showOff(); });
  music.addEventListener('play',  function(){ playing = true; showOn(); });
  btn.addEventListener("click", function(){
    if(playing){ music.pause(); }
    else { music.play().catch(function(){}); }
  });
})();

// ── BGM library sheet (admin) ──
(function(){
  var BGM_LIBRARY_URL = 'https://digiwed161-sys.github.io/digiwed-library/library.js';
  var _filter = 'all', _resumeMain = false, _playingCode = null;
  var sheet   = document.getElementById('bgmSheet');
  var menu    = document.getElementById('bgmMenu');
  var filters = document.getElementById('bgmFilters');
  var list    = document.getElementById('bgmList');
  var preview = document.getElementById('bgmPreview');
  var main    = document.getElementById('bgMusic');
  function say(m, err){ if(typeof toast==='function') toast(m, err); }
  function fmt(s){ return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0'); }
  function libPath(){ return (typeof BGM_PATH!=='undefined' ? BGM_PATH : 'couple/media/bgm_track'); }

  window.bgmAdminMenu = function(){
    document.getElementById('bgmSheetTitle').textContent = 'Background music';
    menu.hidden = false; filters.hidden = true; list.hidden = true;
    sheet.classList.add('open');
  };
  window.bgmSheetClose = function(){
    sheet.classList.remove('open');
    stopPreview();
    if(_resumeMain && main){ main.play().catch(function(){}); }
    _resumeMain = false;
  };
  window.bgmLibOpen = function(){
    document.getElementById('bgmSheetTitle').textContent = 'DigiWed library';
    menu.hidden = true; filters.hidden = false; list.hidden = false;
    if(!window.DW_BGM_LIBRARY){
      list.textContent = '';
      var e = document.createElement('div'); e.className = 'bgm-empty'; e.textContent = 'Loading tracks…'; list.appendChild(e);
      var s = document.createElement('script'); s.src = BGM_LIBRARY_URL; s.async = true;
      s.onload = render;
      s.onerror = function(){ e.textContent = 'Could not load the library — check connection and try again.'; };
      document.head.appendChild(s);
    } else { render(); }
  };
  function tracks(){ return (window.DW_BGM_LIBRARY || []).filter(function(t){ return t.url && !t.sameAs; }); }
  function render(){
    var tags = {}; tracks().forEach(function(t){ (t.tags||[]).forEach(function(g){ tags[g] = 1; }); });
    filters.textContent = '';
    ['all'].concat(Object.keys(tags).sort()).forEach(function(g){
      var c = document.createElement('button'); c.className = 'bgm-chip' + (g===_filter ? ' on' : '');
      c.textContent = g; c.onclick = function(){ _filter = g; render(); };
      filters.appendChild(c);
    });
    var cur = main ? (main.currentSrc || main.src || '') : '';
    list.textContent = '';
    var rows = tracks().filter(function(t){ return _filter==='all' || (t.tags||[]).indexOf(_filter) >= 0; });
    if(!rows.length){ var e = document.createElement('div'); e.className='bgm-empty'; e.textContent='No tracks in this group.'; list.appendChild(e); return; }
    rows.forEach(function(t){
      var row = document.createElement('div'); row.className = 'bgm-row'; row.dataset.code = t.code;
      if(cur && cur.indexOf(t.url) === 0) row.classList.add('current');
      if(t.code === _playingCode) row.classList.add('playing');
      var play = document.createElement('button'); play.className = 'bgm-play'; play.setAttribute('aria-label','Preview');
      play.textContent = (t.code === _playingCode) ? '❚❚' : '▶';
      play.onclick = function(){ togglePreview(t, row, play); };
      var meta = document.createElement('div'); meta.className = 'bgm-meta';
      var title = document.createElement('div'); title.className = 'bgm-title'; title.textContent = t.code + ' · ' + t.title;
      var sub = document.createElement('div'); sub.className = 'bgm-sub';
      sub.textContent = fmt(t.dur) + (t.loop ? ' · loops' : '') + (t.note ? ' · ' + t.note : '');
      meta.append(title, sub);
      var use = document.createElement('button'); use.className = 'bgm-use';
      use.textContent = row.classList.contains('current') ? 'CURRENT' : 'USE THIS';
      use.onclick = function(){ useTrack(t, use); };
      row.append(play, meta, use);
      list.appendChild(row);
    });
  }
  function stopPreview(){
    preview.pause(); preview.removeAttribute('src'); preview.load();
    _playingCode = null;
    list.querySelectorAll('.bgm-row.playing').forEach(function(r){ r.classList.remove('playing'); r.querySelector('.bgm-play').textContent = '▶'; });
  }
  function togglePreview(t, row, btn){
    if(_playingCode === t.code){ stopPreview(); return; }
    stopPreview();
    if(main && !main.paused){ main.pause(); _resumeMain = true; }
    preview.src = t.url; preview.play().catch(function(){ say('Could not play preview', true); });
    _playingCode = t.code; row.classList.add('playing'); btn.textContent = '❚❚';
  }
  preview.addEventListener('ended', stopPreview);
  document.addEventListener('visibilitychange', function(){ if(document.hidden && _playingCode) stopPreview(); });
  function useTrack(t, btn){
    if(!window._db){ say('Not connected — try again in a moment', true); return; }
    btn.disabled = true; btn.textContent = 'SETTING…';
    window._db.ref(libPath()).set({ url: t.url, ts: Date.now(), title: t.title, code: t.code, source: 'library' }, function(err){
      btn.disabled = false;
      if(err){ btn.textContent = 'USE THIS'; say('Could not save — check connection and tap again', true); return; }
      stopPreview(); _resumeMain = false;
      if(typeof window._bgmLoadUrl === 'function') window._bgmLoadUrl(t.url);
      sheet.classList.remove('open');
      say('MUSIC SET ✦ ' + t.code + ' · ' + t.title);
    });
  }
})();

// ── BGM pause on minimise ──
(function(){
  var a = document.getElementById('bgMusic'); if(!a) return;
  var resume = false;
  function hide(){ if(!a.paused){ resume = true; a.pause(); } }
  function show(){
    if(!resume) return; resume = false;
    if(document.body.classList.contains('admin-on')) return;
    var p = a.play(); if(p && p.catch) p.catch(function(){});
  }
  document.addEventListener('visibilitychange', function(){ if(document.hidden) hide(); else show(); });
  window.addEventListener('pagehide', hide);
  window.addEventListener('pageshow', function(e){ if(e.persisted) show(); });
})();
