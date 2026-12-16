/* 마석역 더리브 센트럴 — 하위 페이지 공통 스크립트 (탭 · 평면도 선택 · 사진 크게 보기) */
(function(){
  'use strict';

  /* ── 탭 (배치도 · 동호수) ── */
  var tabBoxes = document.querySelectorAll('[data-tabs]');
  for (var t=0;t<tabBoxes.length;t++){
    (function(box){
      var btns = box.querySelectorAll('[data-tab]');
      var panes = box.querySelectorAll('[data-pane]');
      function pick(key){
        for (var i=0;i<btns.length;i++){
          var on = btns[i].getAttribute('data-tab') === key;
          btns[i].classList.toggle('on', on);
          btns[i].setAttribute('aria-selected', on ? 'true' : 'false');
        }
        for (var j=0;j<panes.length;j++){
          panes[j].classList.toggle('on', panes[j].getAttribute('data-pane') === key);
        }
      }
      for (var i=0;i<btns.length;i++){
        btns[i].addEventListener('click', function(){
          pick(this.getAttribute('data-tab'));
        });
      }
    })(tabBoxes[t]);
  }

  /* ── 평면도 선택 ── */
  var planBox = document.getElementById('planBox');
  var planImg = document.getElementById('planImg');
  var planName = document.getElementById('planName');
  var planTag = document.getElementById('planTag');
  var planUnits = document.getElementById('planUnits');
  var sEx = document.getElementById('sEx');
  var sSup = document.getElementById('sSup');
  var sCon = document.getElementById('sCon');
  var sUnits = document.getElementById('sUnits');
  var chips = document.querySelectorAll('[data-plan]');
  var curType = document.querySelector('[data-plan][data-default]') || (chips.length ? chips[0] : null);

  function paintType(btn){
    if (!btn || !planImg) return;
    curType = btn;
    var bl = btn.getAttribute('data-bl-nm') || '';
    var name = btn.getAttribute('data-name') || '';
    var tag = btn.getAttribute('data-tag') || '';
    var units = btn.getAttribute('data-units') || '';
    planImg.src = btn.getAttribute('data-img');
    planImg.setAttribute('alt', bl + ' ' + name + ' 평면도');
    if (planName) planName.textContent = name;
    if (planTag){ planTag.textContent = tag; planTag.hidden = !tag; }
    if (planUnits) planUnits.textContent = bl + ' · ' + units;
    if (sEx) sEx.textContent = btn.getAttribute('data-ex') + '㎡';
    if (sSup) sSup.textContent = btn.getAttribute('data-sup') + '㎡';
    if (sCon) sCon.textContent = btn.getAttribute('data-con') + '㎡';
    if (sUnits) sUnits.textContent = units;
    for (var i=0;i<chips.length;i++){
      chips[i].classList.toggle('on', chips[i] === btn);
    }
  }

  for (var c=0;c<chips.length;c++){
    chips[c].addEventListener('click', function(){ paintType(this); });
  }
  if (curType) paintType(curType);

  /* 단지 선택(1단지/2단지) → 해당 단지 타입만 표시 */
  var blBtns = document.querySelectorAll('.blk [data-bl]');
  for (var b=0;b<blBtns.length;b++){
    blBtns[b].addEventListener('click', function(){
      var bl = this.getAttribute('data-bl');
      for (var i=0;i<blBtns.length;i++){
        var on = blBtns[i] === this;
        blBtns[i].classList.toggle('on', on);
        blBtns[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
      var first = null;
      for (var j=0;j<chips.length;j++){
        var show = chips[j].getAttribute('data-bl') === bl;
        chips[j].hidden = !show;
        if (show && !first) first = chips[j];
      }
      var old = document.querySelector('.chips');
      if (old) old.scrollLeft = 0;
      var dflt = document.querySelector('[data-plan][data-default][data-bl="' + bl + '"]');
      if (dflt) paintType(dflt);
      else if (first) paintType(first);
    });
  }

  /* ── 라이트박스 ── */
  var lb = document.getElementById('lb');
  if (!lb) return;
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lbCount = document.getElementById('lbCount');
  var lbScroll = document.getElementById('lbScroll');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var lbZoom = document.getElementById('lbZoom');
  var group = [];
  var gIdx = 0;
  var zoomStep = 0;

  function collect(key){
    if (!key) return [];
    var nodes = document.querySelectorAll('[data-group="' + key + '"]');
    var out = [];
    for (var i=0;i<nodes.length;i++){
      var src = nodes[i].getAttribute('data-lb');
      if (src) out.push({src:src, cap:nodes[i].getAttribute('data-cap') || ''});
    }
    return out;
  }

  function paint(){
    if (!group.length) return;
    var it = group[gIdx];
    lbImg.src = it.src;
    lbImg.setAttribute('alt', it.cap || '사진');
    lbCap.textContent = it.cap || '';
    lbCount.textContent = (gIdx+1) + ' / ' + group.length;
    lbPrev.disabled = group.length < 2;
    lbNext.disabled = group.length < 2;
    lbScroll.scrollTop = 0;
    lbScroll.scrollLeft = 0;
    lb.classList.remove('z1','z2');
    zoomStep = 0;
    lbZoom.textContent = '확대';
  }

  function openLb(src, cap, key){
    var single = [{src:src, cap:cap || ''}];
    group = collect(key);
    if (!group.length) group = single;
    gIdx = 0;
    for (var i=0;i<group.length;i++){
      if (group[i].src === src){ gIdx = i; break; }
    }
    paint();
    lb.classList.add('on');
    lb.setAttribute('aria-hidden','false');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }

  function closeLb(){
    lb.classList.remove('on','z1','z2');
    zoomStep = 0;
    lbZoom.textContent = '확대';
    lb.setAttribute('aria-hidden','true');
    lbImg.removeAttribute('src');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }

  function step(n){
    if (group.length < 2) return;
    gIdx = (gIdx + n + group.length) % group.length;
    paint();
  }

  function closestAttr(node, attr){
    while (node && node.getAttribute) {
      if (node.getAttribute(attr)) return node;
      node = node.parentNode;
    }
    return null;
  }

  var panState = {el:null, sl:0};

  document.addEventListener('pointerdown', function(ev){
    panState.el = null;
    var el = closestAttr(ev.target, 'data-lb');
    var pan = el ? el.parentNode : null;
    if (pan && pan.classList && (pan.classList.contains('panx') || pan.classList.contains('lb-scroll'))){
      panState.el = pan;
      panState.sl = pan.scrollLeft;
    }
  }, true);

  document.addEventListener('click', function(ev){
    var el = closestAttr(ev.target, 'data-lb');
    if (!el) return;
    if (panState.el && Math.abs(panState.el.scrollLeft - panState.sl) > 6){ panState.el = null; return; }
    ev.preventDefault();
    openLb(el.getAttribute('data-lb'), el.getAttribute('data-cap'), el.getAttribute('data-group'));
  });

  document.addEventListener('keydown', function(ev){
    if (lb.classList.contains('on')){
      if (ev.key === 'Escape') closeLb();
      else if (ev.key === 'ArrowLeft') step(-1);
      else if (ev.key === 'ArrowRight') step(1);
      return;
    }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target && ev.target.getAttribute){
      var k = ev.target.getAttribute('data-lb');
      if (k){
        ev.preventDefault();
        openLb(k, ev.target.getAttribute('data-cap'), ev.target.getAttribute('data-group'));
      }
    }
  });

  if (planBox){
    planBox.addEventListener('click', function(){
      if (!curType) return;
      var bl = curType.getAttribute('data-bl-nm') || '';
      var tag = curType.getAttribute('data-tag') || '';
      openLb(curType.getAttribute('data-img'), bl + ' ' + curType.getAttribute('data-name') + ' 평면도' + (tag ? ' · ' + tag : ''), '');
    });
    planBox.addEventListener('keydown', function(ev){
      if (ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); planBox.click(); }
    });
  }

  document.getElementById('lbClose').addEventListener('click', closeLb);
  lbPrev.addEventListener('click', function(){ step(-1); });
  lbNext.addEventListener('click', function(){ step(1); });
  lbZoom.addEventListener('click', function(){
    zoomStep = (zoomStep + 1) % 3;
    lb.classList.toggle('z1', zoomStep === 1);
    lb.classList.toggle('z2', zoomStep === 2);
    lbZoom.textContent = zoomStep === 0 ? '확대' : (zoomStep === 1 ? '더 확대' : '원래대로');
    if (zoomStep === 0){ lbScroll.scrollTop = 0; lbScroll.scrollLeft = 0; }
  });
  lb.addEventListener('click', function(ev){
    if (ev.target === lb || ev.target === lbScroll) closeLb();
  });
})();
