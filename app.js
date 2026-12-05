/* Al Jazira Travels & Tourism — site scripts
   Wasla Chat widget (floating WhatsApp button, greeting, business hours)
   Booking Requests demo (validated enquiry form, local storage, confirmation)
   VIZORA Creative Media build */
(function () {
  'use strict';

  var WA_NUMBER = '971562246223';           // Al Jazira Travels WhatsApp
  var TZ = 'Asia/Dubai';
  var OPEN_MIN = 8 * 60 + 30;               // 08:30
  var CLOSE_MIN = 20 * 60 + 30;             // 20:30
  var STORE_KEY = 'aj_booking_requests_v1';

  var L = document.documentElement.lang === 'en' ? 'en' : 'ar';
  var T = {
    ar: {
      openNow: 'مفتوح الآن · نرد على واتساب في دقيقة',
      closed: 'مقفول حاليًا · نفتح يوميًا 8:30 صباحًا (بتوقيت دبي)',
      greeting: 'أهلًا بيك في الجزيرة للسفريات 👋 عايز تأشيرة، تذكرة، فندق، رحلة جماعية ولا سفاري؟ اكتب لنا وهنرد عليك على واتساب.',
      placeholder: 'اكتب طلبك…',
      send: 'ابعث',
      chips: ['تأشيرة', 'تذكرة طيران', 'حجز فندق', 'سفاري صحراوي'],
      waIntro: 'مرحبًا الجزيرة للسفريات، عايز أستفسر عن:',
      okMsg: 'تمام، بنجهّز رسالتك على واتساب.',
      reqNew: 'طلب حجز جديد',
      refWord: 'رقم الطلب',
      summaryLabels: { name: 'الاسم', phone: 'رقم الواتساب', service: 'الخدمة', dest: 'الوجهة', depart: 'تاريخ السفر', ret: 'تاريخ العودة', pax: 'عدد المسافرين', notes: 'ملاحظات' },
      errName: 'اكتب الاسم من فضلك',
      errPhone: 'رقم الواتساب مش مكتمل',
      errService: 'اختر الخدمة',
      errDest: 'اكتب الوجهة أو المدينة',
      errDepart: 'اختار تاريخ السفر',
      successTitle: 'وصلنا طلبك',
      successBody: 'سجّلنا الطلب ورقمه بالأسفل. لو حابب تسرّعه، ابعته على واتساب بضغطة واحدة وهيرد عليك فريق المكتب.',
      sendWa: 'ابعت الطلب على واتساب',
      another: 'طلب جديد',
      waRequest: 'طلب حجز من الموقع'
    },
    en: {
      openNow: 'Open now · we reply on WhatsApp in minutes',
      closed: 'Closed now · we open daily at 8:30 AM (Dubai time)',
      greeting: 'Welcome to Al Jazira Travels 👋 Visa, flight, hotel, group trip or desert safari? Send it here and we will answer on WhatsApp.',
      placeholder: 'Write your request…',
      send: 'Send',
      chips: ['Visa', 'Flight ticket', 'Hotel booking', 'Desert safari'],
      waIntro: 'Hello Al Jazira Travels, I would like to ask about:',
      okMsg: 'Opening WhatsApp with your message ready to send.',
      reqNew: 'New booking request',
      refWord: 'Request',
      summaryLabels: { name: 'Name', phone: 'WhatsApp', service: 'Service', dest: 'Destination', depart: 'Departure', ret: 'Return', pax: 'Travellers', notes: 'Notes' },
      errName: 'Please write your name',
      errPhone: 'WhatsApp number looks incomplete',
      errService: 'Choose a service',
      errDest: 'Write a destination or city',
      errDepart: 'Choose a departure date',
      successTitle: 'Request received',
      successBody: 'We saved your request and its reference is below. To speed it up, send it on WhatsApp in one tap and the desk will answer you.',
      sendWa: 'Send the request on WhatsApp',
      another: 'New request',
      waRequest: 'Booking request from the website'
    }
  }[L];

  /* ---------- business hours (Asia/Dubai) ---------- */
  function dubaiNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short'
      }).formatToParts(new Date());
      var h = 0, m = 0;
      parts.forEach(function (p) { if (p.type === 'hour') h = parseInt(p.value, 10); if (p.type === 'minute') m = parseInt(p.value, 10); });
      return h * 60 + m;
    } catch (e) {
      var d = new Date();
      return d.getUTCHours() * 60 + d.getUTCMinutes() + 240; // Dubai = UTC+4
    }
  }
  function isOpen() { var n = dubaiNow() % 1440; return n >= OPEN_MIN && n < CLOSE_MIN; }

  /* ---------- Wasla Chat ---------- */
  var wasla = document.querySelector('.wasla');
  if (wasla) {
    var btn = wasla.querySelector('.wasla-btn');
    var panel = wasla.querySelector('.wasla-panel');
    var closeBtn = wasla.querySelector('.wasla-head .x');
    var statusEl = wasla.querySelector('.wasla-status');
    var form = wasla.querySelector('.wasla-foot form');
    var input = wasla.querySelector('.wasla-foot textarea');
    var chips = wasla.querySelector('.wasla-chips');

    function paintStatus() {
      var open = isOpen();
      statusEl.textContent = open ? T.openNow : T.closed;
      statusEl.className = 'wasla-status' + (open ? '' : ' closed');
    }
    paintStatus();
    setInterval(paintStatus, 60000);

    function toggle(force) {
      var on = typeof force === 'boolean' ? force : !panel.classList.contains('open');
      panel.classList.toggle('open', on);
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (on && input) setTimeout(function () { input.focus(); }, 120);
    }
    btn.addEventListener('click', function () { toggle(); });
    if (closeBtn) closeBtn.addEventListener('click', function () { toggle(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });

    function sendToWhatsApp(text) {
      var body = T.waIntro + ' ' + (text || '').trim();
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(body), '_blank', 'noopener');
    }
    if (chips) {
      chips.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        sendToWhatsApp(b.textContent);
        toggle(false);
      });
    }
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        sendToWhatsApp(input && input.value ? input.value : '');
        if (input) input.value = '';
        toggle(false);
      });
    }
  }

  /* ---------- nav ---------- */
  var burger = document.querySelector('.burger');
  var mnav = document.querySelector('.mobile-nav');
  if (burger && mnav) {
    burger.addEventListener('click', function () {
      var open = mnav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mnav.addEventListener('click', function (e) { if (e.target.tagName === 'A') { mnav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });
  }

  /* ---------- booking requests ---------- */
  var bform = document.getElementById('bookingForm');
  if (!bform) return;
  var success = document.getElementById('bookingSuccess');
  var refEl = document.getElementById('bookingRef');
  var sumEl = document.getElementById('bookingSummary');
  var waBtn = document.getElementById('bookingWa');
  var againBtn = document.getElementById('bookingAgain');
  var quick = document.getElementById('quickForm');

  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  function setVal(id, v) { var el = document.getElementById(id); if (el && v) el.value = v; }

  function setErr(id, msg) {
    var el = document.getElementById(id);
    if (!el) return false;
    var field = el.closest('.field');
    var err = field ? field.querySelector('.err') : null;
    if (msg) { if (err) err.textContent = msg; field && field.classList.add('invalid'); return false; }
    field && field.classList.remove('invalid');
    return true;
  }

  function ref() {
    var s = 'AJ-', chars = 'ACDEFGHJKLMNPQRTUVWXY23456789';
    for (var i = 0; i < 5; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
    return s;
  }

  function summaryHtml(d) {
    var rows = [
      ['name', d.name], ['phone', d.phone], ['service', d.service], ['dest', d.dest],
      ['depart', d.depart], ['ret', d.ret], ['pax', d.pax], ['notes', d.notes]
    ];
    return rows.filter(function (r) { return r[1]; }).map(function (r) {
      var dir = (r[0] === 'phone' || r[0] === 'depart' || r[0] === 'ret') ? ' dir="ltr"' : '';
      return '<div><span>' + T.summaryLabels[r[0]] + '</span><b' + dir + '>' + escapeHtml(r[1]) + '</b></div>';
    }).join('');
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function waText(d, code) {
    var lines = [T.waRequest + ' (' + T.refWord + ' ' + code + ')'];
    var map = { name: 'name', phone: 'phone', service: 'service', dest: 'dest', depart: 'depart', ret: 'ret', pax: 'pax', notes: 'notes' };
    Object.keys(map).forEach(function (k) { if (d[k]) lines.push(T.summaryLabels[k] + ': ' + d[k]); });
    return lines.join('\n');
  }

  bform.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = {
      name: val('bName'), phone: val('bPhone'), service: val('bService'),
      dest: val('bDest'), depart: val('bDepart'), ret: val('bRet'),
      pax: val('bPax') || '1', notes: val('bNotes')
    };
    var ok = true;
    ok = setErr('bName', data.name.length >= 2 ? '' : T.errName) && ok;
    ok = setErr('bPhone', data.phone.replace(/\D/g, '').length >= 8 ? '' : T.errPhone) && ok;
    ok = setErr('bService', data.service ? '' : T.errService) && ok;
    ok = setErr('bDest', data.dest.length >= 2 ? '' : T.errDest) && ok;
    ok = setErr('bDepart', data.depart ? '' : T.errDepart) && ok;
    if (!ok) {
      var firstBad = bform.querySelector('.field.invalid input, .field.invalid select');
      if (firstBad) firstBad.focus();
      return;
    }
    var code = ref();
    var record = { ref: code, at: new Date().toISOString(), lang: L, data: data };
    try {
      var all = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
      all.push(record);
      localStorage.setItem(STORE_KEY, JSON.stringify(all.slice(-50)));
    } catch (err) { /* storage unavailable: the WhatsApp handoff still works */ }

    if (refEl) refEl.textContent = T.refWord + ' ' + code;
    if (sumEl) sumEl.innerHTML = summaryHtml(data);
    if (waBtn) {
      waBtn.onclick = function () {
        window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(waText(data, code)), '_blank', 'noopener');
      };
    }
    bform.hidden = true;
    if (success) {
      success.classList.add('on');
      success.setAttribute('tabindex', '-1');
      success.focus({ preventScroll: true });
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  if (againBtn) {
    againBtn.addEventListener('click', function () {
      bform.reset();
      bform.hidden = false;
      if (success) success.classList.remove('on');
      bform.querySelectorAll('.field.invalid').forEach(function (f) { f.classList.remove('invalid'); });
      var n = document.getElementById('bName');
      if (n) n.focus();
    });
  }

  /* quick quote card → prefill the booking form */
  if (quick) {
    quick.addEventListener('submit', function (e) {
      e.preventDefault();
      setVal('bService', quick.querySelector('#qService') ? quick.querySelector('#qService').value : '');
      setVal('bDest', quick.querySelector('#qDest') ? quick.querySelector('#qDest').value : '');
      setVal('bDepart', quick.querySelector('#qDepart') ? quick.querySelector('#qDepart').value : '');
      document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () { var n = document.getElementById('bName'); if (n) n.focus({ preventScroll: true }); }, 500);
    });
  }

  /* open the form straight to a chosen service from offer cards */
  document.querySelectorAll('[data-service]').forEach(function (el) {
    el.addEventListener('click', function () {
      setVal('bService', el.getAttribute('data-service'));
      document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () { var n = document.getElementById('bName'); if (n) n.focus({ preventScroll: true }); }, 500);
    });
  });
})();
