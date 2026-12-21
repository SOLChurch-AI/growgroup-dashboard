(function () {
  'use strict';
  var API = 'https://mjrmlskblrdwfcszujhz.supabase.co/rest/v1/rpc/submit_youth_survey';
  var KEY = 'sb_publishable_SbLCVq28LycWA10T3dEFHQ_BH8U5hLY'; // public key: can only submit, never read
  var $ = function (id) { return document.getElementById(id); };
  var TEXT = {
    uk: {
      anon: 'Повністю анонімно',
      q1: 'Що тебе зараз турбує або з чим тобі важко справлятися у своєму житті?',
      hint1: 'Спробуй коротко описати, в чому саме полягає ця трудність',
      q2: 'Що тобі хотілося б краще зрозуміти про Бога, віру або життя?',
      hint2: 'Можливо, є якесь питання, сумнів або ситуація, в якій тобі хотілося б розібратися',
      own: 'Пиши своїми словами', n1: '1 з 2', n2: '2 з 2',
      next: 'Далі', back: 'Назад', send: 'Надіслати', sending: 'Надсилаємо',
      empty: 'Напиши відповідь хоча б на одне питання',
      fail: 'Не вдалося надіслати. Перевір інтернет і натисни ще раз, твій текст на місці',
      thanks: 'Дякуємо', sent: 'Твої відповіді надіслано без імені', title: 'Хочемо тебе почути | SOL Youth'
    },
    en: {
      anon: 'Fully anonymous',
      q1: 'What’s worrying you right now, or what’s been hard to deal with in your life?',
      hint1: 'Try to describe briefly what makes it hard',
      q2: 'What would you like to understand better about God, faith, or life?',
      hint2: 'Maybe there’s a question, a doubt, or a situation you’d like to work through',
      own: 'Use your own words', n1: '1 of 2', n2: '2 of 2',
      next: 'Next', back: 'Back', send: 'Send', sending: 'Sending',
      empty: 'Answer at least one question',
      fail: 'It didn’t send. Check your internet and tap Send again, your text is still here',
      thanks: 'Thank you', sent: 'Your answers were sent without your name', title: 'We want to hear you | SOL Youth'
    }
  };
  var t = TEXT.en, lang = $('lang');
  var q1 = $('q1'), q2 = $('q2'), a1 = $('a1'), a2 = $('a2');
  var sheet = $('sheet'), done = $('done'), msg = $('msg'), send = $('send');
  var finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var EASE = 'cubic-bezier(.22,1,.36,1)', sent = false;

  // iOS lays the keyboard over the page; shrink the sheet so the button stays reachable.
  var vv = window.visualViewport;
  if (vv) vv.addEventListener('resize', function () {
    if (vv.scale > 1.01) return; // pinch zoom, not a keyboard
    document.documentElement.style.setProperty('--app', Math.round(vv.height) + 'px');
    window.scrollTo(0, 0);
  });

  function setLanguage(code) {
    t = TEXT[code];
    document.documentElement.lang = code;
    document.title = t.title;
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t[el.dataset.t]; });
    a1.placeholder = a2.placeholder = t.own;
    msg.textContent = '';
  }

  function show(page) {
    lang.hidden = page !== lang;
    sheet.hidden = page === lang;
    q1.hidden = page !== q1;
    q2.hidden = page !== q2;
    page.classList.remove('enter'); void page.offsetWidth; page.classList.add('enter');
    // With a real keyboard the cursor is ready; on phones the question stays in view.
    page.querySelector(finePointer && page !== lang ? 'textarea' : 'h1').focus({ preventScroll: true });
  }

  // The browser's own back gesture moves between questions, so no text is lost.
  history.replaceState({ q: 0 }, '');
  window.addEventListener('popstate', function (e) {
    if (!sent) show([lang, q1, q2][(e.state && e.state.q) || 0]);
  });
  lang.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () {
      setLanguage(b.dataset.lang);
      history.pushState({ q: 1 }, '');
      show(q1);
    });
  });
  $('next').addEventListener('click', function () { history.pushState({ q: 2 }, ''); show(q2); });
  document.querySelectorAll('[data-back]').forEach(function (b) {
    b.addEventListener('click', function () { history.back(); });
  });
  a2.addEventListener('input', function () { msg.textContent = ''; });

  function finish() {
    sent = true;
    a1.value = a2.value = ''; // nothing stays on a shared phone
    document.activeElement.blur();
    if (calm || !sheet.animate) return reveal();

    var fold = document.createElement('div');
    fold.className = 'fold';
    fold.innerHTML = '<i class="mid"></i><i class="low"></i><i class="top"></i>';
    var w = sheet.offsetWidth, h = sheet.offsetHeight;
    fold.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
    sheet.parentNode.appendChild(fold);
    var low = fold.children[1], top = fold.children[2];
    function turn(el, deg, delay) {
      // shade at the halfway point reads as the back of the paper catching less light
      return el.animate([
        { transform: 'rotateX(0)', backgroundColor: '#FFFFFF' },
        { backgroundColor: '#DCCDB7', offset: 0.45 },
        { transform: 'rotateX(' + deg + 'deg)', backgroundColor: '#F3EBDD' }
      ], { duration: 520, delay: delay, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' }).finished;
    }
    setTimeout(function () { sheet.style.visibility = 'hidden'; }, 160);
    turn(low, 179.9, 200)
      .then(function () { return turn(top, -179.9, 0); })
      .then(function () {
        reveal();
        var note = done.querySelector('.note');
        note.style.transform = 'none'; // measure it straight, tilt it once it lands
        var box = fold.parentNode.getBoundingClientRect(), n = note.getBoundingClientRect();
        note.style.visibility = 'hidden';
        var sx = n.width / w, sy = n.height / (h / 3);
        return fold.animate([
          { transform: 'none' },
          { transform: 'translate(' + (n.left - box.left) + 'px,' + (n.top - box.top - h / 3 * sy) + 'px) scale(' + sx + ',' + sy + ')' }
        ], { duration: 560, easing: EASE, fill: 'forwards' }).finished.then(function () {
          note.style.visibility = note.style.transform = '';
          note.animate([{ transform: 'none' }, { transform: 'rotate(-4deg)' }], { duration: 320, easing: EASE });
          fold.remove();
        });
      });
  }
  function reveal() {
    sheet.hidden = true;
    done.hidden = false;
    sheet.parentNode.parentNode.classList.add('sent');
    document.title = t.thanks + ' | SOL Youth';
    [].slice.call(done.children, 1).forEach(function (el, i) {
      if (!calm && el.animate) el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
        { duration: 400, delay: 240 + i * 60, easing: EASE, fill: 'backwards' });
    });
    done.querySelector('h1').focus({ preventScroll: true });
  }

  sheet.addEventListener('submit', function (e) {
    e.preventDefault();
    if (send.disabled || q2.hidden) return;
    if (!a1.value.trim() && !a2.value.trim()) {
      msg.textContent = t.empty;
      a2.focus();
      return;
    }
    msg.textContent = '';
    send.disabled = true;
    send.textContent = t.sending;
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, 20000);
    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY },
      body: JSON.stringify({ p_answer_1: a1.value, p_answer_2: a2.value }),
      credentials: 'omit', signal: ctl.signal
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      finish();
    }).catch(function () {
      if (sent) return;
      msg.textContent = t.fail;
      send.disabled = false;
      send.textContent = t.send;
    }).then(function () { clearTimeout(timer); });
  });
})();
