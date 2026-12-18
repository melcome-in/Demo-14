// =====================================================================
//  Sahal & Nisila — invitation logic
//  (opening · progress · hero slideshow · reveal · countdown · gallery ·
//   wishes · RSVP · admin uploads · BGM · PDF)
// =====================================================================

// ── Opening / Enter (BGM autoplay only inside this user gesture) ──
function enterSite(){
  const op = document.getElementById('opening');
  op.classList.add('gone');
  setTimeout(()=>op.classList.add('off'), 1400);   // out of the compositor after the fade
  document.body.style.overflow='auto';
  if(typeof startBgMusic==='function') startBgMusic();
  if(typeof loadAllImages==='function') loadAllImages();
  if(typeof startAutoScroll==='function') startAutoScroll();
}
document.body.style.overflow='hidden';
// Safety auto-open if the guest never taps Enter (won't autoplay BGM — no gesture).
window.armSafety = function(){ setTimeout(()=>{ const o=document.getElementById('opening'); if(o && !o.classList.contains('gone')) enterSite(); }, 9000); };
armSafety();

// ── Progress bar + nav state ──
const navEl = document.getElementById('topNav');
window.addEventListener('scroll',()=>{
  const h=document.body.scrollHeight-window.innerHeight;
  document.getElementById('progressBar').style.width=(h>0?(window.scrollY/h)*100:0)+'%';
  if(navEl) navEl.classList.toggle('scrolled', window.scrollY > 60);
},{passive:true});

// ── Hero photo slideshow (slides are ADMIN-fillable gallery slots) ──
let curP=0;
const photoSlides=document.querySelectorAll('.photo-slide');
const pdots=document.querySelectorAll('.pn-dot');
const pcounter=document.getElementById('photoCounter');
function slideFilled(i){
  const im = photoSlides[i] && photoSlides[i].querySelector('img.slot-img');
  return !!(im && im.getAttribute('src') && im.style.display !== 'none');
}
function nextFilled(){
  for(let i = 1; i <= photoSlides.length; i++){
    const k = (curP + i) % photoSlides.length;
    if(adminMode || slideFilled(k)) return k;
  }
  return curP;
}
function showPhoto(n){
  if(!photoSlides.length) return;
  photoSlides[curP].classList.remove('active');
  if(pdots[curP]) pdots[curP].classList.remove('active');
  curP=(n+photoSlides.length)%photoSlides.length;
  photoSlides[curP].classList.add('active');
  if(pdots[curP]) pdots[curP].classList.add('active');
  if(pcounter) pcounter.textContent=String(curP+1).padStart(2,'0')+' / '+String(photoSlides.length).padStart(2,'0');
}
pdots.forEach(d=>d.addEventListener('click',()=>showPhoto(parseInt(d.dataset.p))));
function heroTick(){ const k = nextFilled(); if(k !== curP) showPhoto(k); }
let photoTimer = setInterval(heroTick, 5500);
document.addEventListener('visibilitychange',()=>{
  clearInterval(photoTimer);
  if(!document.hidden) photoTimer = setInterval(heroTick, 5500);
});

// ── Reveal on scroll ──
const obs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target);}});},{threshold:0.12});
document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));

// ── Image safety net: any photo that fails shows an emerald gradient instead of a broken icon ──
function guardImg(img){
  if(img._guarded) return; img._guarded = true;
  img.addEventListener('error', ()=>{
    const host = img.closest('.gal-item,.fbl-photo-wrap,.ev-photo,.photo-slide');
    if(host && host.classList.contains('photo-slide')){
      img.style.display = 'none';
      const ph = host.querySelector('.gallery-ph'); if(ph) ph.style.display = 'flex';
    } else if(host){ host.classList.add('img-fail'); }
  });
}
document.querySelectorAll('img').forEach(guardImg);

// ══════════════════════════════════════════════════
//  GALLERY (dummy photos) + LIGHTBOX
// ══════════════════════════════════════════════════
const UNSPLASH = (id, w) => 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=' + w + '&q=72';
const GALLERY = [            // masonry: wide = landscape, tall = portrait, '' = square
  { id:'1465495976277-4387d4b0b4c6', cap:'Hand in hand',   cls:'wide' },
  { id:'1525258946800-98cfd641d0de', cap:'Blush & ivory',  cls:'tall' },
  { id:'1606800052052-a08af7148866', cap:'The rings',      cls:'' },
  { id:'1610173827043-9db50e0d8ef9', cap:'Bridal grace',   cls:'tall' },
  { id:'1544078751-58fee2d8a03b',    cap:'Shoreline vows', cls:'' },
  { id:'1597157639073-69284dc0fdaf', cap:'Mehendi',        cls:'wide' },
  { id:'1550005809-91ad75fb315f',    cap:'Bouquet',        cls:'' },
  { id:'1621621667797-e06afc217fb0', cap:'Together',       cls:'tall' },
  { id:'1529634806980-85c3dd6d34ac', cap:'Promise',        cls:'wide' }
];
(function buildGallery(){
  const grid = document.getElementById('galGrid');
  if(!grid) return;
  GALLERY.forEach((g, i)=>{
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'gal-item reveal ' + g.cls;
    b.style.transitionDelay = (i % 4) * 0.08 + 's';
    b.setAttribute('aria-label', 'Open photo: ' + g.cap);
    const img = document.createElement('img');
    img.loading = 'lazy'; img.alt = g.cap; img.src = UNSPLASH(g.id, 700);
    guardImg(img);
    const cap = document.createElement('span'); cap.className = 'gal-cap'; cap.textContent = g.cap;
    b.append(img, cap);
    b.addEventListener('click', ()=>lbOpen(i));
    grid.appendChild(b);
    obs.observe(b);
  });
})();
let lbIdx = 0;
function lbShow(){
  const g = GALLERY[lbIdx];
  const img = document.getElementById('lbImg');
  img.src = UNSPLASH(g.id, 1600); img.alt = g.cap;
  document.getElementById('lbCap').textContent = g.cap + '  ·  ' + (lbIdx+1) + ' / ' + GALLERY.length;
}
function lbOpen(i){
  lbIdx = i; lbShow();
  const lb = document.getElementById('lightbox');
  lb.classList.add('open'); lb.setAttribute('aria-hidden','false');
  document.body.style.overflow = 'hidden';
}
function lbClose(){
  const lb = document.getElementById('lightbox');
  lb.classList.remove('open'); lb.setAttribute('aria-hidden','true');
  document.body.style.overflow = 'auto';
}
function lbStep(d){ lbIdx = (lbIdx + d + GALLERY.length) % GALLERY.length; lbShow(); }
document.addEventListener('keydown', e=>{
  if(!document.getElementById('lightbox').classList.contains('open')) return;
  if(e.key === 'Escape') lbClose(); else if(e.key === 'ArrowRight') lbStep(1); else if(e.key === 'ArrowLeft') lbStep(-1);
});
(function lbSwipe(){
  const lb = document.getElementById('lightbox'); let x0 = null;
  lb.addEventListener('touchstart', e=>{ x0 = e.touches[0].clientX; }, {passive:true});
  lb.addEventListener('touchend', e=>{ if(x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if(Math.abs(dx) > 40) lbStep(dx < 0 ? 1 : -1); x0 = null; });
  lb.addEventListener('click', e=>{ if(e.target === lb) lbClose(); });
})();

// ── Firebase (shared project — do not change) ──
const firebaseConfig = {
  apiKey: "AIzaSyB41fvxvl1KeHOro6WKJ72o22izuCpJ-b4",
  authDomain: "yaseen-jumana-wedding.firebaseapp.com",
  databaseURL: "https://yaseen-jumana-wedding-default-rtdb.firebaseio.com",
  projectId: "yaseen-jumana-wedding",
  storageBucket: "yaseen-jumana-wedding.firebasestorage.app",
  messagingSenderId: "355557621111",
  appId: "1:355557621111:web:d0b78c34bfe5a53b69f572"
};
let db = null, wishRef = null;
function initFirebase(){
  if(db) return db;
  if(typeof firebase === 'undefined' || !firebase.database) return null;
  if(!firebase.apps.length){ firebase.initializeApp(firebaseConfig); }
  db = firebase.database();
  window._db = db;                       // BGM / cross-block access
  wishRef = db.ref(WISH_PATH);
  return db;
}

// ── Per-couple config ──
const WISH_PATH     = 'sahal-nisila-v1/wishes';
const RSVP_PATH     = 'sahal-nisila/rsvp';
// Redesign: photos live on a fresh node so the previous design's uploaded photos never replace the new ones.
const IMG_PATH      = 'sahal-nisila/media-v2';
// Music keeps the existing node, so the track already chosen for the couple still plays.
const BGM_PATH      = 'sahal-nisila/media/bgm_track';
const COUPLE_FOLDER = 'digiwed-invitations/sahal-nisila';
const ADMIN_PIN     = '2026SN';
const WORKER_URL    = 'https://digiwed-media-broker.murshid161.workers.dev';  // Cloudflare media broker
const COUPLE_LABEL  = 'Sahal & Nisila';
const PDF_FILENAME  = 'Sahal-Nisila-Nikah-Invitation';

let adminMode = sessionStorage.getItem('sn_admin') === '1';

// ── Toast (no alert — works in WhatsApp/Instagram webviews) ──
let toastTimer = null;
function toast(msg, isErr, ms){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.background = isErr ? 'rgba(181,112,92,.97)' : '';
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove('show'), ms || 3000);
}

// ── Countdown (hides at the wedding moment) + progress rings ──
var WEDDING_AT = "2026-12-27T11:00:00+05:30";       /* Nikah, 11:00 AM IST */
var COUNTUP_ON = false;
var COUNTUP_HEADING = "Together For";
var RING_C = 2 * Math.PI * 54;

var cdNodes = null, cdTimer = null, cdOver = false;
function setRing(el, frac){ if(el) el.style.strokeDashoffset = String(RING_C * (1 - Math.max(0, Math.min(1, frac)))); }
function updateCountdown() {
  if (!cdNodes) {
    cdNodes = {
      d: document.getElementById("cdDays"), h: document.getElementById("cdHours"),
      m: document.getElementById("cdMins"), s: document.getElementById("cdSecs"),
      head: document.getElementById("cdHeading"),
      rd: document.getElementById("cdRingD"), rh: document.getElementById("cdRingH"),
      rm: document.getElementById("cdRingM"), rs: document.getElementById("cdRingS")
    };
  }
  var diff = new Date(WEDDING_AT) - new Date();
  var past = diff <= 0;
  if (past && !COUNTUP_ON) {
    cdOver = true;
    cdNodes.head.parentNode.style.display = "none";
    stopCountdown();
    return;
  }
  var d = Math.abs(diff);
  var days = Math.floor(d / 86400000), hrs = Math.floor((d % 86400000) / 3600000),
      mins = Math.floor((d % 3600000) / 60000), secs = Math.floor((d % 60000) / 1000);
  cdNodes.d.textContent = String(days).padStart(2, "0");
  cdNodes.h.textContent = String(hrs).padStart(2, "0");
  cdNodes.m.textContent = String(mins).padStart(2, "0");
  cdNodes.s.textContent = String(secs).padStart(2, "0");
  setRing(cdNodes.rd, Math.min(days, 100) / 100);
  setRing(cdNodes.rh, hrs / 24);
  setRing(cdNodes.rm, mins / 60);
  setRing(cdNodes.rs, secs / 60);
  if (past && cdNodes.head && cdNodes.head.dataset.flipped !== "1") {
    cdNodes.head.dataset.flipped = "1";
    cdNodes.head.textContent = COUNTUP_HEADING;
  }
}
function startCountdown() {
  if (cdTimer || cdOver) return;
  updateCountdown();
  if (!cdOver) cdTimer = setInterval(updateCountdown, 1000);
}
function stopCountdown() { clearInterval(cdTimer); cdTimer = null; }
document.addEventListener("visibilitychange", function(){
  if (document.hidden) stopCountdown(); else startCountdown();
});
startCountdown();

// ══════════════════════════════════════════════════
//  WISHES (XSS-safe: all guest text via textContent)
// ══════════════════════════════════════════════════
let allWishes = [];
let shown = 6;
let wishesBound = false;

function startWishListener(){
  if(wishesBound || !wishRef) return;
  wishesBound = true;
  wishRef.limitToLast(200).on('value', snap=>{
    allWishes = [];
    snap.forEach(c=>{ allWishes.unshift({ ...c.val(), k: c.key }); });
    renderWishes();
    checkMyReplies();
  }, err=>{
    console.warn('Wishes unavailable', err);
    allWishes = []; renderWishes();
  });
}

function renderWishes(){
  const el = document.getElementById('wishesGrid');
  el.innerHTML = '';
  const cw = document.getElementById('wishCountWrap');
  document.getElementById('wishCount').textContent = allWishes.length;
  cw.style.display = allWishes.length ? '' : 'none';
  if(!allWishes.length){
    const empty = document.createElement('div'); empty.className = 'wish-empty';
    empty.textContent = 'Be the first to send your blessings 🤍';
    el.appendChild(empty);
    document.getElementById('loadMoreBtn').style.display = 'none';
    return;
  }
  allWishes.slice(0, shown).forEach(w=>{
    const card = document.createElement('div'); card.className = 'wish-card'; card.dataset.key = w.k;
    const who = document.createElement('div'); who.className = 'wish-card-name';
    who.textContent = String(w.name || '').toUpperCase();
    const msg = document.createElement('div'); msg.className = 'wish-card-msg';
    msg.textContent = String(w.message || '');
    const heart = document.createElement('button'); heart.type = 'button'; heart.className = 'wish-heart';
    const n = w.likes || 0; heart.textContent = '♥' + (n ? ' ' + n : '');
    if(localStorage.getItem('liked_' + w.k)) heart.classList.add('liked');
    heart.onclick = ()=>likeWish(w.k, heart);
    card.append(who, msg, heart);
    if(w.reply && w.reply.msg){
      const rep = document.createElement('div'); rep.className = 'wish-reply';
      const rwho = document.createElement('div'); rwho.className = 'wish-reply-who';
      rwho.textContent = '↳ ' + COUPLE_LABEL;
      const rmsg = document.createElement('div'); rmsg.className = 'wish-reply-msg';
      rmsg.textContent = String(w.reply.msg);
      rep.append(rwho, rmsg);
      card.appendChild(rep);
    }
    if(adminMode){
      const rbtn = document.createElement('button'); rbtn.type = 'button'; rbtn.className = 'wish-admin-btn';
      rbtn.textContent = (w.reply && w.reply.msg) ? 'EDIT REPLY' : 'REPLY';
      rbtn.onclick = ()=>wishReplyEditor(w, card);
      card.appendChild(rbtn);
    }
    el.appendChild(card);
  });
  document.getElementById('loadMoreBtn').style.display = allWishes.length > shown ? 'inline-flex' : 'none';
}

function likeWish(key, btn){
  if(!db || localStorage.getItem('liked_' + key)) return;
  localStorage.setItem('liked_' + key, '1');
  db.ref(WISH_PATH + '/' + key + '/likes').transaction(n=>(n || 0) + 1);
  btn.classList.add('liked');
}
function loadMore(){ shown += 6; renderWishes(); }

function sendWish(){
  const name = document.getElementById('wName').value.trim();
  const msg  = document.getElementById('wMsg').value.trim();
  if(!name || !msg){ toast('Please enter your name and a wish.', true); return; }
  if(!wishRef){ toast('Still connecting — please tap SEND again in a moment.', true); initInvite(); return; }
  const btn = document.querySelector('.send-btn');
  btn.disabled = true;
  const newRef = wishRef.push();
  newRef.set({ name, message: msg, ts: Date.now() }, err=>{
    btn.disabled = false;
    if(err){ toast('Could not send — check connection and tap SEND again.', true); return; }
    rememberMyWish(newRef.key);
    document.getElementById('wName').value = '';
    document.getElementById('wMsg').value  = '';
    toast('Your blessing has been sent 🤍');
  });
}

// ══════════════════════════════════════════════════
//  RSVP
// ══════════════════════════════════════════════════
function rsStep(d){
  const el = document.getElementById('rsCount');
  el.value = Math.max(1, Math.min(10, (parseInt(el.value) || 1) + d));
}
document.querySelectorAll('input[name="rsGo"]').forEach(r=>r.addEventListener('change', ()=>{
  const no = document.querySelector('input[name="rsGo"]:checked').value === 'no';
  document.getElementById('rsvpForm').classList.toggle('declined', no);
}));
(function restoreRsvp(){
  try {
    const prev = JSON.parse(localStorage.getItem('sn_rsvp') || 'null');
    if(prev && prev.name){
      const done = document.getElementById('rsDone');
      done.hidden = false;
      done.textContent = 'Thank you, ' + prev.name + ' — your RSVP is with us. You can update it below.';
    }
  } catch(e){}
})();
function sendRsvp(e){
  if(e) e.preventDefault();
  const name = document.getElementById('rsName').value.trim();
  if(!name){ toast('Please enter your name.', true); document.getElementById('rsName').focus(); return; }
  const attending = document.querySelector('input[name="rsGo"]:checked').value;
  const data = {
    name,
    phone: document.getElementById('rsPhone').value.trim(),
    attending,
    event: attending === 'yes' ? document.getElementById('rsEvent').value : '',
    guests: attending === 'yes' ? Math.max(1, Math.min(10, parseInt(document.getElementById('rsCount').value) || 1)) : 0,
    note: document.getElementById('rsNote').value.trim(),
    ts: Date.now()
  };
  if(!db){ toast('Still connecting — please try again in a moment.', true); initInvite(); return; }
  const btn = document.getElementById('rsBtn');
  btn.disabled = true;
  let prevKey = null;
  try { prevKey = (JSON.parse(localStorage.getItem('sn_rsvp') || 'null') || {}).k || null; } catch(err){}
  const ref = prevKey ? db.ref(RSVP_PATH + '/' + prevKey) : db.ref(RSVP_PATH).push();
  ref.set(data, err=>{
    btn.disabled = false;
    if(err){ toast('Could not send — check connection and try again.', true); return; }
    localStorage.setItem('sn_rsvp', JSON.stringify({ k: ref.key, name }));
    const done = document.getElementById('rsDone');
    done.hidden = false;
    done.textContent = attending === 'yes'
      ? 'Jazakallah khair, ' + name + '! We look forward to celebrating with you.'
      : 'Thank you for letting us know, ' + name + '. You will be in our duas.';
    toast('RSVP received 🤍');
  });
}

// ══════════════════════════════════════════════════
//  ADMIN MODE (PIN-gated: photo + BGM upload + wish replies)
// ══════════════════════════════════════════════════
function applyAdminUI(skipRender){
  document.body.classList.toggle('admin-on', adminMode);
  document.getElementById('adminBar').style.display = adminMode ? 'block' : 'none';
  refreshSlotButtons();
  if(!skipRender) renderWishes();
}
function openPin(){
  document.getElementById('pinModal').style.display = 'flex';
  setTimeout(()=>document.getElementById('pinInput').focus(), 50);
}
function closePin(){
  document.getElementById('pinModal').style.display = 'none';
  document.getElementById('pinInput').value = '';
}
function checkPin(){
  if(document.getElementById('pinInput').value.trim().toUpperCase() === ADMIN_PIN){
    adminMode = true;
    sessionStorage.setItem('sn_admin', '1');
    closePin();
    applyAdminUI();
    toast('Admin mode on — upload photos / BGM and reply to wishes.');
  } else {
    toast('Wrong PIN.', true);
  }
}
function exitAdmin(){
  adminMode = false;
  sessionStorage.removeItem('sn_admin');
  applyAdminUI();
}

function wishReplyEditor(w, card){
  const old = card.querySelector('.reply-editor');
  if(old){ old.remove(); return; }
  const ed = document.createElement('div'); ed.className = 'reply-editor';
  const ta = document.createElement('textarea');
  ta.placeholder = 'Write a reply to ' + String(w.name) + '...';
  if(w.reply && w.reply.msg) ta.value = w.reply.msg;
  const save = document.createElement('button'); save.type = 'button'; save.className = 'wish-admin-btn'; save.textContent = 'SAVE REPLY';
  save.onclick = ()=>{
    const txt = ta.value.trim();
    if(!txt){ toast('Reply is empty.', true); return; }
    save.disabled = true;
    wishRef.child(w.k).child('reply').set({ msg: txt, ts: Date.now() }, err=>{
      save.disabled = false;
      if(err){ toast('Could not save — try again.', true); return; }
      toast('Reply sent 🤍');
    });
  };
  ed.append(ta, save);
  if(w.reply && w.reply.msg){
    const del = document.createElement('button'); del.type = 'button'; del.className = 'wish-admin-btn'; del.textContent = 'REMOVE';
    del.onclick = ()=>{
      wishRef.child(w.k).child('reply').remove(err=>{
        if(err){ toast('Could not remove — try again.', true); return; }
        toast('Reply removed.');
      });
    };
    ed.appendChild(del);
  }
  card.appendChild(ed);
}

// ── Same-device reply notice — own wish keys in localStorage ──
function myWishKeys(){
  try { return JSON.parse(localStorage.getItem('sn_my_wishes') || '[]'); }
  catch(e){ return []; }
}
function rememberMyWish(key){
  const keys = myWishKeys(); keys.push(key);
  localStorage.setItem('sn_my_wishes', JSON.stringify(keys.slice(-20)));
}
function checkMyReplies(){
  if(document.hidden) return;
  const mine = myWishKeys();
  if(!mine.length) return;
  allWishes.forEach(w=>{
    if(!mine.includes(w.k)) return;
    if(!(w.reply && w.reply.msg)) return;
    const seenKey = 'seen_reply_' + w.k + '_' + (w.reply.ts || 0);
    if(localStorage.getItem(seenKey)) return;
    localStorage.setItem(seenKey, '1');
    toast(COUPLE_LABEL + ' replied to your wish 🤍', false, 6000);
    const rep = document.querySelector('.wish-card[data-key="' + w.k + '"] .wish-reply');
    if(rep) rep.classList.add('reply-new');
  });
}
document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) checkMyReplies(); });

// ══════════════════════════════════════════════════
//  PHOTO UPLOAD (admin → Cloudflare Images) + load saved media
// ══════════════════════════════════════════════════
function cld(url, w){
  if(!url) return url;
  if(url.indexOf('imagedelivery.net') >= 0){ var v='public'; if(w){ if(w<=200)v='w200'; else if(w<=400)v='w400'; else if(w<=900)v='w900'; else if(w<=1200)v='w1200'; else if(w<=1600)v='w1600'; else v='public'; } return url.replace(/\/[^\/]+$/, '/'+v); }
  if(url.indexOf('/upload/') < 0) return url;
  if(/\/upload\/(f_auto|q_auto)/.test(url)) return url;
  return url.replace('/upload/', '/upload/f_auto,q_auto'+(w?',w_'+w:'')+'/');
}
function uploadToCloudflare(file, slotKey, type){
  type = type || 'image';
  var route = type === 'audio' ? '/audio' : type === 'video' ? '/video' : '/image';
  var fd = new FormData();
  fd.append('file', file);
  if(type !== 'image'){
    fd.append('folder', COUPLE_FOLDER + '/' + (type === 'audio' ? 'audio' : 'video'));
    fd.append('slot', slotKey || 'track');
  }
  return fetch(WORKER_URL.replace(/\/$/,'') + route, { method:'POST', body:fd })
    .then(function(r){ return r.json().then(function(j){
      if(!r.ok || !j.url) throw new Error((j && j.error) || ('HTTP ' + r.status));
      return j.url;
    }); });
}
function applyImage(slotKey, val){
  if(!val || !val.url) return;
  const slot = document.querySelector('[data-slot="' + slotKey + '"]');
  if(!slot) return;
  const img = slot.querySelector('img.slot-img');
  const ph  = slot.querySelector('.gallery-ph');
  if(img){
    img.onerror = function(){ this.style.display = 'none'; if(ph) ph.style.display = 'flex'; };
    img.src = cld(val.url, slotKey.indexOf('gallery') === 0 ? 1600 : 900);
    img.style.display = 'block';
  }
  if(ph){ ph.style.display = 'none'; }
}
function refreshSlotButtons(){
  document.querySelectorAll('[data-slot]').forEach(slot=>{
    const del = slot.querySelector('.img-delete-btn');
    if(!del) return;
    const i = slot.querySelector('img.slot-img');
    const filled = !!(i && i.getAttribute('src') && i.style.display !== 'none');
    del.style.display = (adminMode && filled) ? 'flex' : 'none';
  });
  const filledIdx = [...photoSlides].map((s,i)=>slideFilled(i));
  const nFilled = filledIdx.filter(Boolean).length;
  pdots.forEach((d,i)=>{ d.style.display = (adminMode || (filledIdx[i] && nFilled > 1)) ? '' : 'none'; });
}
function pickImage(slotKey){
  if(!adminMode){ toast('Enter ADMIN mode first.', true); return; }
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = e=>{
    const file = e.target.files[0];
    if(!file) return;
    toast('Uploading photo…');
    uploadToCloudflare(file, slotKey, 'image').then(url=>{
      const data = { url, ts: Date.now() };
      if(db) db.ref(IMG_PATH + '/' + slotKey).set(data);
      applyImage(slotKey, data);
      refreshSlotButtons();
      toast('Photo updated 🤍');
    }).catch(err=>{ console.error(err); toast('Upload failed — try again.', true); });
  };
  inp.click();
}
function deleteSlotImage(slotKey, btn){
  if(!adminMode) return;
  if(db) db.ref(IMG_PATH + '/' + slotKey).remove();
  const slot = document.querySelector('[data-slot="' + slotKey + '"]');
  if(slot){
    const img = slot.querySelector('img.slot-img');
    if(img){ img.removeAttribute('src'); img.style.display = 'none'; }
    const ph = slot.querySelector('.gallery-ph');
    if(ph) ph.style.display = 'flex';
  }
  if(btn) btn.style.display = 'none';
  toast('Photo removed.');
}
function loadAllImages(){
  if(!db){ setTimeout(loadAllImages, 500); return; }
  db.ref(IMG_PATH).once('value', snap=>{
    if(!snap.exists()) return;
    snap.forEach(c=>{ const v = c.val(); if(v && v.url) applyImage(c.key, v); });
    refreshSlotButtons();
  }, ()=>{});
}
function startImageListener(){
  if(!db){ setTimeout(startImageListener, 500); return; }
  db.ref(IMG_PATH).on('value', snap=>{
    if(!snap.exists()) return;
    snap.forEach(c=>{ const v = c.val(); if(v && v.url) applyImage(c.key, v); });
    refreshSlotButtons();
  }, ()=>{});
}

// ══════════════════════════════════════════════════
//  BGM (bundled ambient track; admin-chosen track from Firebase replaces it)
// ══════════════════════════════════════════════════
function applyBgmUrl(url){
  const a = document.getElementById('bgMusic');
  if(!a || !url) return;
  const wasPlaying = !a.paused;
  a.src = url; a.load();
  if(wasPlaying) a.play().catch(()=>{});
}
function loadBgmFromFirebase(){
  if(!db) return;
  db.ref(BGM_PATH).once('value', snap=>{
    if(snap.exists() && snap.val() && snap.val().url) applyBgmUrl(snap.val().url);
  }, ()=>{});
}
function brokerErr(t){
  try { const d = JSON.parse(t); if(d && d.error && d.error.message) return d.error.message; } catch(e){}
  return '';
}
function onBgmFileSelected(input){
  const file = input.files[0]; input.value = '';
  if(!file) return;
  const overlay = document.getElementById('bgmProgOverlay');
  const fill    = document.getElementById('bgmProgFill');
  const label   = document.getElementById('bgmProgLabel');
  overlay.classList.add('show'); fill.style.width = '0%'; fill.style.background = ''; label.textContent = 'UPLOADING BGM…';
  const xhr = new XMLHttpRequest();
  const fd  = new FormData();
  fd.append('file', file); fd.append('folder', COUPLE_FOLDER + '/audio'); fd.append('slot', 'bgm_track-' + Date.now());
  xhr.open('POST', WORKER_URL.replace(/\/$/,'') + '/audio');
  xhr.upload.onprogress = e=>{ if(e.lengthComputable && fill) fill.style.width = Math.round(e.loaded / e.total * 100) + '%'; };
  xhr.onload = ()=>{
    if(xhr.status === 200){
      try {
        const d = JSON.parse(xhr.responseText);
        if(d.url){
          fill.style.width = '100%'; label.textContent = 'BGM READY ✦';
          setTimeout(()=>overlay.classList.remove('show'), 2000);
          if(db) db.ref(BGM_PATH).set({ url: d.url, ts: Date.now(), title: file.name, source: 'upload' });
          applyBgmUrl(d.url);
          toast('BGM uploaded 🤍');
          if(typeof startBgMusic === 'function') startBgMusic();
        } else { bgmErr(fill, label, overlay, xhr.status, brokerErr(xhr.responseText)); }
      } catch(e){ bgmErr(fill, label, overlay, xhr.status); }
    } else { bgmErr(fill, label, overlay, xhr.status, brokerErr(xhr.responseText)); }
  };
  xhr.onerror = ()=>bgmErr(fill, label, overlay);
  xhr.send(fd);
}
function _bgmPick(){ document.getElementById('bgmFileInput').click(); }
window._bgmLoadUrl = function(url){ applyBgmUrl(url); if(typeof startBgMusic === 'function') startBgMusic(); };
function cardDownloadHint(){ toast('Saving the card… if it opens instead, press and hold to save.'); }
function bgmErr(fill, label, overlay, status, msg){
  console.error('BGM upload failed', status || '', msg || '');
  if(fill){ fill.style.width = '100%'; fill.style.background = '#b5705c'; }
  if(label) label.textContent = 'FAILED' + (status ? ' (' + status + ')' : '') + ' — TAP TO RETRY';
  setTimeout(()=>{ if(overlay) overlay.classList.remove('show'); }, 4000);
  toast('BGM upload failed' + (msg ? ': ' + msg : ''), true);
}

// ══════════════════════════════════════════════════
//  DOWNLOAD PDF (html2canvas → jsPDF, print fallback)
// ══════════════════════════════════════════════════
function loadScriptOnce(src){
  return new Promise((resolve, reject)=>{
    const existing = document.querySelector('script[data-lazy="' + src + '"]');
    if(existing){ existing.dataset.done === '1' ? resolve() : existing.addEventListener('load', ()=>resolve()); return; }
    const s = document.createElement('script');
    s.src = src; s.dataset.lazy = src;
    s.onload = ()=>{ s.dataset.done = '1'; resolve(); };
    s.onerror = ()=>reject(new Error('load failed: ' + src));
    document.head.appendChild(s);
  });
}
async function ensurePdfLibs(){
  if(!window.html2canvas) await loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
  if(!(window.jspdf && window.jspdf.jsPDF)) await loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
}
async function downloadInvitePDF(){
  const btn = document.getElementById('pdfDownloadBtn');
  toast('Preparing your invitation PDF…');
  try { await ensurePdfLibs(); } catch(e){ /* CDN blocked — fall through to print */ }
  if(!window.html2canvas || !(window.jspdf && window.jspdf.jsPDF)){
    toast('Opening print — choose "Save as PDF".');
    window.print();
    return;
  }
  if(btn){ btn.disabled = true; btn.style.opacity = '.3'; }
  document.body.classList.add('pdf-capturing');
  try {
    if(document.fonts && document.fonts.ready) await document.fonts.ready;
    await new Promise(r=>setTimeout(r, 350));
    const canvas = await html2canvas(document.body, {
      scale: Math.min(2, window.devicePixelRatio || 1.5),
      useCORS: true,
      backgroundColor: getComputedStyle(document.body).backgroundColor || '#ffffff',
      windowWidth:  document.documentElement.scrollWidth,
      windowHeight: window.innerHeight,
      scrollX: 0, scrollY: 0
    });
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pw = pdf.internal.pageSize.getWidth();
    const ph = pdf.internal.pageSize.getHeight();
    const imgW = pw;
    const imgH = canvas.height * imgW / canvas.width;
    const img  = canvas.toDataURL('image/jpeg', 0.92);
    let position = 0, heightLeft = imgH;
    pdf.addImage(img, 'JPEG', 0, position, imgW, imgH);
    heightLeft -= ph;
    while(heightLeft > 0){
      position -= ph;
      pdf.addPage();
      pdf.addImage(img, 'JPEG', 0, position, imgW, imgH);
      heightLeft -= ph;
    }
    pdf.save(PDF_FILENAME + '.pdf');
    toast('Invitation saved 🤍');
  } catch(e){
    toast('Could not build the PDF — opening print instead.', true);
    window.print();
  } finally {
    document.body.classList.remove('pdf-capturing');
    if(btn){ btn.disabled = false; btn.style.opacity = ''; }
  }
}

// ── Init ── (Firebase SDK is deferred; wait for DOM-ready)
let initDone = false, initTries = 0;
function initInvite(){
  if(initDone) return;
  if(!initFirebase()){
    if(++initTries > 50){ allWishes = []; renderWishes(); return; }   // offline / SDK blocked: show empty wall
    setTimeout(initInvite, 200); return;
  }
  initDone = true;
  const pinEl = document.getElementById('pinInput');
  if(pinEl) pinEl.addEventListener('keydown', e=>{ if(e.key === 'Enter') checkPin(); });
  if(new URLSearchParams(location.search).has('admin')) openPin();
  applyAdminUI(true);
  startWishListener();
  loadAllImages();
  startImageListener();
  loadBgmFromFirebase();
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initInvite);
else initInvite();
