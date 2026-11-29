/* "Tell the prince": one floating button and one pop-up for
   adding a place, fixing a listing, feedback and support.
   Language follows <html lang>. Opens from the button, from any link to #submit / #fix / #feedback / #support,
   and from any element with data-vx="store|fix|feedback|support". Sends to /api/voice.
   Map chooser (Alex 11/29): every link to the Google Maps list, and #map, opens a choice between the 100% vegan map
   and the full map — ON once MAP_FULL holds the public link of 「完全ヴィーガンのお店」 (until then the links open the
   full map as before). Preview before that: add ?maps=1 to the page address. */
(function () {
  'use strict';
  if (window.__vx) return;
  window.__vx = true;

  var EN = (document.documentElement.lang || 'ja').toLowerCase().indexOf('en') === 0;
  var IMG = '/home/img/';
  var PAY = {
    m500: 'https://buy.stripe.com/6oU5kC6QadQT39xf0Lao80e',
    m1000: 'https://buy.stripe.com/7sI03zbyj33T7WE144',
    m3000: 'https://buy.stripe.com/eVq7sKa2maEH8tRaKvao80f',
    once: 'https://buy.stripe.com/dR6dUpfOzbApa4M5kp'
  };
  var HASH = { '#submit': 'store', '#fix': 'fix', '#feedback': 'feedback', '#support': 'support', '#map': 'map' };
  var MAP_ALL = 'https://maps.app.goo.gl/8tyER4M5xx1vQQni6?g_st=i';   // ビーガン王子のマップ (everything)
  var MAP_FULL = '';                                                   // 完全ヴィーガンのお店: set when the list is public
  var MAP_PREVIEW = /[?&]maps=1\b/.test(location.search);
  var MAPS_ON = !!MAP_FULL || MAP_PREVIEW;
  var isMapLink = function (href) { return /^https:\/\/maps\.app\.goo\.gl\/8tyER4M5xx1vQQni6/.test(href || ''); };
  var counts = { full: '560+', all: '2,900+' };
  try {
    fetch('/data/home.json').then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.full > 100) counts.full = (Math.floor(d.full / 10) * 10).toLocaleString('en-US') + '+';
    }).catch(function () {});
  } catch (e) {}

  var T = EN ? {
    fab: 'Tell the Prince',
    title: 'Tell the Prince',
    sub: 'Tips, fixes and ideas are all welcome.',
    close: 'Close',
    back: 'Back',
    tiles: [
      ['store', '🍜', 'Add a place', 'Not on the map yet?'],
      ['fix', '✏️', 'Fix a listing', 'Closed, moved or wrong'],
      ['feedback', '💬', 'Feedback', 'Ideas and comments'],
      ['support', '💛', 'Support', 'Help keep the map going']
    ],
    opt: 'optional',
    name: 'Name of the place',
    namePh: 'e.g. Vegan Cafe Sakura',
    link: 'Google Maps link or area',
    linkPh: 'A link, or the nearest station',
    vegan: 'How vegan is it?',
    veganOpts: [['fully_vegan', '100% vegan'], ['vegan_options', 'Vegan options'], ['', 'Not sure']],
    note: 'Anything to add?',
    notePh: 'e.g. The soy milk ramen is vegan',
    fixName: 'Which place?',
    fixText: 'What should change?',
    fixPh: 'e.g. It closed in October / the vegan menu is gone',
    fbText: 'Your message',
    fbPh: 'Ideas, requests, anything you noticed',
    email: 'Email',
    emailPh: 'Only if you would like a reply',
    send: 'Send',
    sending: 'Sending…',
    needName: 'Please enter the name of the place.',
    needText: 'Please write a few words.',
    badEmail: 'Please check the email address.',
    rate: 'Thank you for all the messages! Please try again a little later.',
    fail: 'Could not send. Please try again in a moment.',
    doneT: 'Thank you!',
    doneStore: 'We will check it and add it to the map.',
    doneFix: 'We will check it and update the map.',
    doneFb: 'Your message is on its way to the Prince.',
    supLead: 'The map is free, forever. Your support keeps the research and updates going.',
    supMonthly: 'Every month',
    supOnce: 'One time, any amount',
    supNote: 'Payment opens on a secure Stripe page. Monthly support can be stopped any time.',
    perMonth: '/mo',
    mapTitle: 'Which map?',
    mapSub: 'Pick the one that fits your trip.',
    mapFull: '100% vegan only',
    mapFullSub: 'No meat, eggs or dairy at all',
    mapAll: 'Everything with vegan options',
    mapAllSub: 'Including vegan dishes at regular places',
    mapSoon: 'Coming in December',
    mapNote: 'Both open in Google Maps. Save the list to find it anytime.'
  } : {
    fab: '王子に教える',
    title: '王子に教えて！',
    sub: 'なんでも気軽にどうぞ。',
    close: '閉じる',
    back: 'もどる',
    tiles: [
      ['store', '🍜', 'お店を教える', 'まだ載っていないお店'],
      ['fix', '✏️', '情報の修正', '閉店・移転・まちがい'],
      ['feedback', '💬', 'ご意見・感想', 'アイデアも大歓迎'],
      ['support', '💛', '応援する', 'マップを支える']
    ],
    opt: '任意',
    name: 'お店の名前',
    namePh: '例：ビーガンカフェさくら',
    link: 'Googleマップのリンク、または場所',
    linkPh: 'リンク、または「渋谷駅の近く」',
    vegan: 'ビーガン対応',
    veganOpts: [['fully_vegan', '完全ヴィーガン'], ['vegan_options', 'ヴィーガンメニューあり'], ['', 'わからない']],
    note: 'ひとこと',
    notePh: '例：豆乳ラーメンがビーガンです',
    fixName: 'どのお店ですか？',
    fixText: '修正してほしい内容',
    fixPh: '例：10月に閉店しました／ビーガンメニューがなくなりました',
    fbText: 'メッセージ',
    fbPh: 'アイデア、リクエスト、気づいたことなど',
    email: 'メール',
    emailPh: '返信がほしいときだけ',
    send: '送信する',
    sending: '送信中…',
    needName: 'お店の名前を入れてください。',
    needText: '内容を入れてください。',
    badEmail: 'メールアドレスをご確認ください。',
    rate: 'たくさんのメッセージありがとうございます！少し時間をおいてお試しください。',
    fail: '送信できませんでした。少し時間をおいて、もう一度お試しください。',
    doneT: 'ありがとう！',
    doneStore: '確認して、マップに追加します。',
    doneFix: '確認して、マップに反映します。',
    doneFb: 'メッセージは王子に届きます。',
    supLead: 'このマップは、ずっと無料。みなさんの応援で、お店の調査と更新を続けています。',
    supMonthly: '毎月の応援',
    supOnce: '1回だけ応援する（金額は自由）',
    supNote: 'お支払いはStripeの安全なページで行います。毎月の応援はいつでも止められます。',
    perMonth: '／月',
    mapTitle: 'どっちのマップを見る？',
    mapSub: 'ふたつのマップから選べます。',
    mapFull: '完全ヴィーガンのお店だけ',
    mapFullSub: 'お肉・卵・乳製品をいっさい使わない',
    mapAll: 'ヴィーガンメニューがあるお店も',
    mapAllSub: 'ふつうのお店のヴィーガンメニューまで',
    mapSoon: '12月公開予定',
    mapNote: 'どちらもGoogleマップで開きます。リストを保存しておくと、いつでも見られます。'
  };

  var fab, wrap, body, lastFocus, view = 'menu', closeTimer = null, busy = false;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* ---------- floating button ---------- */
  function buildFab() {
    fab = el('button', 'vx-fab');
    fab.type = 'button';
    fab.setAttribute('aria-label', T.fab);
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.innerHTML =
      '<span class="vx-tag" aria-hidden="true">' + T.fab + '</span>' +
      '<span class="vx-ring"><span class="vx-face"><img src="' + IMG + 'oji-face.webp" alt="" width="60" height="60"></span>' +
      '<span class="vx-dot" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M6 1.5v9M1.5 6h9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg></span></span>';
    fab.addEventListener('click', function () { open('menu'); });
    document.body.appendChild(fab);
    // show the label once per visit, briefly
    var seen = false;
    try { seen = sessionStorage.getItem('vx-hint') === '1'; } catch (e) {}
    if (!seen) {
      setTimeout(function () { if (fab && !fab.hidden) fab.classList.add('vx-hint'); }, 2600);
      setTimeout(function () { if (fab) fab.classList.remove('vx-hint'); }, 7600);
      try { sessionStorage.setItem('vx-hint', '1'); } catch (e) {}
    }
  }

  /* ---------- pop-up ---------- */
  function buildWrap() {
    wrap = el('div', 'vx-wrap');
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="vx-card" role="dialog" aria-modal="true" aria-labelledby="vx-title">' +
      '<button type="button" class="vx-x" aria-label="' + T.close + '">×</button>' +
      '<div class="vx-head"><img src="' + IMG + 'oji-writing.webp" alt="" width="78" height="75">' +
      '<div><h2 class="vx-title" id="vx-title">' + T.title + '</h2><p class="vx-sub">' + T.sub + '</p></div></div>' +
      '<div class="vx-body"></div></div>';
    body = wrap.querySelector('.vx-body');
    wrap.querySelector('.vx-x').addEventListener('click', close);
    wrap.addEventListener('mousedown', function (e) { if (e.target === wrap) close(); });
    wrap.addEventListener('keydown', onKey);
    document.body.appendChild(wrap);
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var f = wrap.querySelectorAll('button:not([disabled]),a[href],input:not([tabindex="-1"]),textarea');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function open(to, opts) {
    if (!wrap) buildWrap();
    clearTimeout(closeTimer);
    if (wrap.hidden) {
      lastFocus = document.activeElement;
      wrap.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      if (fab) fab.hidden = true;
      void wrap.offsetWidth;
      wrap.classList.add('vx-on');
    }
    show(to || 'menu', opts);
  }

  function close() {
    if (!wrap || wrap.hidden) return;
    clearTimeout(closeTimer);
    wrap.classList.remove('vx-on');
    document.documentElement.style.overflow = '';
    setTimeout(function () {
      wrap.hidden = true;
      if (fab) fab.hidden = false;
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
    }, 200);
  }

  function field(label, inner, optional) {
    return '<label class="vx-f"><span>' + label + (optional ? '<em>' + T.opt + '</em>' : '') + '</span>' + inner + '</label>';
  }
  function emailField() {
    return field(T.email, '<input type="email" name="email" maxlength="200" autocomplete="email" inputmode="email" placeholder="' + T.emailPh + '">', true);
  }
  function formEnd() {
    return '<label class="vx-hp" aria-hidden="true">Website<input type="text" name="hp" tabindex="-1" autocomplete="off"></label>' +
      '<p class="vx-err" role="alert" hidden></p>' +
      '<button type="submit" class="vx-go">' + T.send + '</button>';
  }
  function backBtn() {
    return '<button type="button" class="vx-back" data-go="menu">← ' + T.back + '</button>';
  }

  function head(map) {
    var img = wrap.querySelector('.vx-head img');
    img.src = IMG + (map ? 'mascot-map-japan-sm.webp' : 'oji-writing.webp');
    wrap.querySelector('.vx-title').textContent = map ? T.mapTitle : T.title;
    wrap.querySelector('.vx-sub').textContent = map ? T.mapSub : T.sub;
    wrap.querySelector('.vx-card').classList.toggle('vx-mapcard', !!map);
  }

  function show(to, opts) {
    view = to;
    opts = opts || {};
    head(to === 'map');
    var h = '';
    if (to === 'map') {
      var tile = function (cls, href, icon, title, sub, n, soon) {
        return (soon ? '<div class="vx-map ' + cls + ' vx-soon" aria-disabled="true">' : '<a class="vx-map ' + cls + '" href="' + href + '" target="_blank" rel="noopener">') +
          '<span class="vx-mapicon" aria-hidden="true">' + icon + '</span>' +
          '<span class="vx-maptext"><b>' + title + '</b><span>' + sub + '</span></span>' +
          '<em class="vx-mapn">' + (soon ? T.mapSoon : n) + '</em>' + (soon ? '</div>' : '</a>');
      };
      h = '<div class="vx-maps">' +
        tile('vx-map-full', MAP_FULL, '🌿', T.mapFull, T.mapFullSub, counts.full, !MAP_FULL) +
        tile('vx-map-all', MAP_ALL, '🌱', T.mapAll, T.mapAllSub, counts.all, false) +
        '</div><p class="vx-note">' + T.mapNote + '</p>';
    } else if (to === 'menu') {
      h = '<div class="vx-tiles">' + T.tiles.map(function (t) {
        return '<button type="button" class="vx-tile' + (t[0] === 'support' ? ' vx-gold' : '') + '" data-go="' + t[0] + '">' +
          '<i aria-hidden="true">' + t[1] + '</i><b>' + t[2] + '</b><span>' + t[3] + '</span></button>';
      }).join('') + '</div>';
    } else if (to === 'store') {
      h = backBtn() + '<form class="vx-form" novalidate data-kind="store">' +
        field(T.name, '<input type="text" name="name" maxlength="120" required placeholder="' + T.namePh + '">') +
        field(T.link, '<input type="text" name="link" maxlength="500" placeholder="' + T.linkPh + '">', true) +
        '<fieldset class="vx-f"><legend>' + T.vegan + '</legend><div class="vx-chips">' + T.veganOpts.map(function (o, i) {
          return '<label><input type="radio" name="vegan" value="' + o[0] + '"' + (i === 2 ? ' checked' : '') + '><span>' + o[1] + '</span></label>';
        }).join('') + '</div></fieldset>' +
        field(T.note, '<input type="text" name="text" maxlength="500" placeholder="' + T.notePh + '">', true) +
        emailField() + formEnd() + '</form>';
    } else if (to === 'fix') {
      h = backBtn() + '<form class="vx-form" novalidate data-kind="fix">' +
        field(T.fixName, '<input type="text" name="name" maxlength="120" required placeholder="' + T.namePh + '">') +
        field(T.fixText, '<textarea name="text" maxlength="2000" required placeholder="' + T.fixPh + '"></textarea>') +
        emailField() + formEnd() + '</form>';
    } else if (to === 'feedback') {
      h = backBtn() + '<form class="vx-form" novalidate data-kind="feedback">' +
        field(T.fbText, '<textarea name="text" maxlength="2000" required placeholder="' + T.fbPh + '"></textarea>') +
        emailField() + formEnd() + '</form>';
    } else if (to === 'support') {
      var amt = function (k, yen) {
        return '<a class="vx-go vx-amt" href="' + PAY[k] + '" target="_blank" rel="noopener">¥' + yen + '</a>';
      };
      h = backBtn() + '<p class="vx-lead">' + T.supLead + '</p>' +
        '<p class="vx-h">' + T.supMonthly + '</p>' +
        '<div class="vx-amts">' + amt('m500', '500') + amt('m1000', '1,000') + amt('m3000', '3,000') + '</div>' +
        '<a class="vx-go vx-ghost" style="margin-top:14px" href="' + PAY.once + '" target="_blank" rel="noopener">' + T.supOnce + '</a>' +
        '<p class="vx-note">' + T.supNote + '</p>';
    } else if (to === 'done') {
      h = '<div class="vx-done" role="status"><svg class="vx-tick" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="M19 33l9 9 17-19"/></svg>' +
        '<b>' + T.doneT + '</b><p>' + (opts.msg || '') + '</p></div>';
    }
    body.innerHTML = h;
    wrap.querySelector('.vx-card').scrollTop = 0;
    if (opts.name) { var n = body.querySelector('input[name="name"]'); if (n) n.value = opts.name; }
    var form = body.querySelector('form');
    if (form) form.addEventListener('submit', onSubmit);
    // focus: first field on desktop; on phones leave the keyboard down until the person taps
    var fine = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    var target = (fine && form && form.querySelector('input,textarea')) || wrap.querySelector('.vx-x');
    try { target.focus({ preventScroll: true }); } catch (e) {}
  }

  function fail(form, msg) {
    var e = form.querySelector('.vx-err');
    e.textContent = msg; e.hidden = false;
    try { e.scrollIntoView({ block: 'nearest' }); } catch (x) {}
  }

  function onSubmit(ev) {
    ev.preventDefault();
    if (busy) return;
    var form = ev.currentTarget, kind = form.getAttribute('data-kind');
    var v = function (n) { var f = form.elements[n]; return f ? String(f.value || '').trim() : ''; };
    var err = form.querySelector('.vx-err'); err.hidden = true;
    if ((kind === 'store' || kind === 'fix') && !v('name')) return fail(form, T.needName);
    if ((kind === 'fix' || kind === 'feedback') && !v('text')) return fail(form, T.needText);
    if (v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) return fail(form, T.badEmail);
    var btn = form.querySelector('.vx-go');
    busy = true; btn.disabled = true; btn.textContent = T.sending;
    var payload = { kind: kind, name: v('name'), link: v('link'), vegan: v('vegan'), text: v('text'), email: v('email'),
      lang: EN ? 'en' : 'ja', page: location.pathname, hp: v('hp') };
    fetch('/api/voice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, j: j }; }); })
      .then(function (r) {
        busy = false;
        if (r.j && r.j.ok) {
          show('done', { msg: kind === 'store' ? T.doneStore : kind === 'fix' ? T.doneFix : T.doneFb });
          closeTimer = setTimeout(close, 3200);
          return;
        }
        btn.disabled = false; btn.textContent = T.send;
        fail(form, r.status === 429 ? T.rate : (r.j && r.j.error === 'email') ? T.badEmail : T.fail);
      })
      .catch(function () { busy = false; btn.disabled = false; btn.textContent = T.send; fail(form, T.fail); });
  }

  /* ---------- wiring ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-go],[data-vx],a[href]') : null;
    if (!t) return;
    if (t.hasAttribute('data-go') && wrap && wrap.contains(t)) { show(t.getAttribute('data-go')); return; }
    if (wrap && wrap.contains(t) && t.classList.contains('vx-map')) { setTimeout(close, 300); return; }   // map opened in a new tab
    var to = t.getAttribute('data-vx');
    if (!to && t.tagName === 'A' && MAPS_ON && isMapLink(t.getAttribute('href'))) to = 'map';
    if (!to && t.tagName === 'A') {
      var href = t.getAttribute('href') || '';
      var i = href.indexOf('#');
      if (i < 0) return;
      var path = href.slice(0, i);
      if (path && path !== location.pathname) return; // a link to another page: let it go there
      to = HASH[href.slice(i)];
    }
    if (to === 'map' && !MAPS_ON) return;   // chooser not on yet: the link opens the full map as before
    if (!to) return;
    e.preventDefault();
    open(to, { name: t.getAttribute('data-vx-name') || '' });
  });

  function start() {
    buildFab();
    // #fix or #fix/<shop name> (the shop pages link here with the name filled in)
    var m = /^(#[a-z]+)(?:\/(.*))?$/.exec(location.hash || '');
    var to = m && HASH[m[1]];
    var name = '';
    if (m && m[2]) { try { name = decodeURIComponent(m[2]).slice(0, 120); } catch (e) {} }
    if (to === 'map' && !MAPS_ON) { location.replace(MAP_ALL); return; }   // links page → #map before the chooser is on
    if (to) setTimeout(function () { open(to, { name: name }); }, 350);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
