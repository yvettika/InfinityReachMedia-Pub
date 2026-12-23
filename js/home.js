/* ===================================================================
   home.js: the interactive parts of the AI Workforce homepage.

     1. Jessica's example booking sequence (under her call card)
     2. Revenue estimator (Section 3)
     3. Workforce explorer and "build your team" (Section 4)
     4. Scenario walkthroughs (Section 5)
     5. Sample results dashboard (Section 8)
     6. Gentle scroll reveal

   Nothing here sends data anywhere. The estimator runs in the browser;
   lead capture stays on /scorecard and /calculator, which are unchanged.
   Every demo and number below is labeled on the page as an example.
   =================================================================== */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function money(n) {
    n = Math.max(0, Math.round(n));
    return '$' + n.toLocaleString('en-US');
  }

  /* ---------- 1. Jessica example sequence ---------- */
  (function () {
    var seq = $('.jseq'); if (!seq) return;
    var items = $$('li', seq), i = 0;
    function show(n) { items.forEach(function (li, k) { li.classList.toggle('on', k <= n); }); }
    if (reduce) { show(items.length - 1); return; }
    show(0);
    // Steps light up one by one, the last one holds for an extra beat, then it starts over.
    setInterval(function () { i = (i + 1) % (items.length + 1); show(i === items.length ? items.length - 1 : i); }, 1600);
  })();

  /* ---------- 2. Revenue estimator ----------
     Two kinds of money, kept apart so nothing is counted twice:
       MONTHLY (keeps happening):  missed calls + slow follow up on new leads
       ONE TIME (already sitting there): open estimates + inactive customers
     Each line uses the visitor's own conversion rate and a conservative,
     editable assumption. Missed calls are only counted if they never became
     a lead in the first place, and only a share of them are real buyers. */
  (function () {
    var form = $('#est'); if (!form) return;
    function v(name) { var el = form.elements[name]; var x = parseFloat(el && el.value); return isFinite(x) && x > 0 ? x : 0; }
    function pct(name) { return Math.min(100, v(name)) / 100; }
    function out(id, text) { var el = document.getElementById(id); if (el) el.textContent = text; }
    function calc() {
      var leads = v('leads'), missed = v('missed'), value = v('value'), conv = pct('conv');
      var estimates = v('estimates'), inactive = v('inactive'), hourly = v('hourly'), hours = v('hours');
      var aReal = pct('a_real'), aLift = pct('a_lift'), aEst = pct('a_est'), aReact = pct('a_react'), aAuto = pct('a_auto'), aRecover = pct('a_recover');

      var fromMissed = missed * aReal * conv * value;          // real buyers among missed calls, at your close rate
      var fromSpeed = leads * conv * aLift * value;             // a modest lift on leads you already get
      var monthly = fromMissed + fromSpeed;
      var annual = monthly * 12;
      var fromEstimates = estimates * aEst * value;             // open estimates that close with follow up
      var fromInactive = inactive * aReact * value;             // past customers who buy again
      var oneTime = fromEstimates + fromInactive;
      var hrsSaved = hours * 4.33 * aAuto;                      // weekly hours to monthly, share automated
      var labor = hrsSaved * hourly;
      var recovery = annual * aRecover + oneTime;

      out('o-monthly', money(monthly));
      out('o-annual', money(annual));
      out('o-onetime', money(oneTime));
      out('o-hours', Math.round(hrsSaved).toLocaleString('en-US') + ' hrs / month');
      out('o-labor', money(labor) + ' / month');
      out('o-recovery', money(recovery));
      out('m-missed', money(fromMissed));
      out('m-speed', money(fromSpeed));
      out('m-est', money(fromEstimates));
      out('m-react', money(fromInactive));
      out('m-recpct', Math.round(aRecover * 100) + '%');
    }
    form.addEventListener('input', calc);
    form.addEventListener('submit', function (e) { e.preventDefault(); calc(); });
    calc();
  })();

  /* ---------- 3. Workforce explorer ---------- */
  (function () {
    var root = $('#workforce'); if (!root) return;
    var tabs = $$('.wf-tab', root), panels = $$('.wf-panel', root);
    var teamText = $('#wf-team-text', root);
    var picked = [];
    function select(i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') n = 0; if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); select(n, true); }
      });
    });
    function render() {
      tabs.forEach(function (t) { t.classList.toggle('picked', picked.indexOf(t.getAttribute('data-role')) > -1); });
      $$('.wf-pick', root).forEach(function (b) {
        var on = picked.indexOf(b.getAttribute('data-role')) > -1;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.textContent = on ? 'Added to my team \u2713' : 'Add to my team';
      });
      if (!teamText) return;
      if (!picked.length) { teamText.innerHTML = 'Pick the roles you need and we\'ll scope that team with you on a free call.'; return; }
      var names = picked.map(function (r) { var t = $('.wf-tab[data-role="' + r + '"] b', root); return t ? t.textContent : r; });
      teamText.innerHTML = '<b>Your AI team (' + picked.length + '):</b> ' + names.join(', ') + '.';
    }
    $$('.wf-pick', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var r = b.getAttribute('data-role'), at = picked.indexOf(r);
        if (at > -1) picked.splice(at, 1); else picked.push(r);
        render();
      });
    });
    select(0); render();
  })();

  /* ---------- 4. Scenario walkthroughs ----------
     Each scenario is a made up business, written to show the full journey.
     Stages: 0 inquiry, 1 AI response, 2 qualification, 3 follow up,
     4 booking, 5 CRM update, 6 human handoff. */
  var SCENARIOS = {
    plumbing: { biz: 'Valley Plumbing (example)', ch: 'Phone call, 9:47 PM', av: 'VP',
      crm: { name: 'Dana R.', need: 'Leaking water heater', src: 'After hours call' },
      steps: [
        [['them', 'Calls at 9:47 PM. "My water heater is leaking all over the garage. Can someone come out?"']],
        [['ai', 'Answers on the second ring: "I\'m sorry, that\'s stressful. I can help. Is water still running, and do you know where the shutoff valve is?"']],
        [['them', '"It\'s slowing down. It\'s a 50 gallon tank, about 12 years old."'], ['ai', 'Confirms the address is in the service area and notes it is likely a replacement, not a repair.']],
        [['sys', 'Text sent right after the call'], ['ai', '"Here\'s how to shut the valve off tonight. I\'ve held a spot for you first thing tomorrow."']],
        [['ai', '"You\'re booked for 7:30 AM tomorrow. You\'ll get a reminder an hour before we arrive."'], ['them', '"Thank you!!"']],
        [['sys', 'Job created in the CRM with notes and photos']],
        [['human', 'The on call tech sees the job and the notes at 7 AM and calls ahead from the truck.']]
      ], booked: 'Tomorrow, 7:30 AM' },
    roofing: { biz: 'Summit Roofing (example)', ch: 'Text, estimate follow up', av: 'SR',
      crm: { name: 'Marcus L.', need: 'Roof replacement estimate', src: 'Unsigned estimate, 9 days' },
      steps: [
        [['sys', 'Estimate sent 9 days ago. No reply yet.']],
        [['ai', '"Hi Marcus, it\'s Summit Roofing. Did you get a chance to look at the estimate? Happy to answer any questions."']],
        [['them', '"Yeah, it\'s more than I expected. Do you do financing?"'], ['ai', 'Pulls the financing options the owner approved and explains them simply.']],
        [['ai', '"Would it help if our estimator walked the roof with you and went over a phased option?"'], ['them', '"Maybe. Saturday works best."']],
        [['ai', '"Done. Saturday at 10 AM with Chris. I\'ll text you a reminder Friday."']],
        [['sys', 'Deal moved to "Estimate revisit" with the financing question noted']],
        [['human', 'Chris reads the conversation before he arrives and brings the phased quote.']]
      ], booked: 'Saturday, 10:00 AM' },
    medspa: { biz: 'Glow Aesthetics (example)', ch: 'Instagram DM', av: 'GA',
      crm: { name: 'Priya S.', need: 'First time facial consult', src: 'Instagram DM' },
      steps: [
        [['them', '"Hi! How much is the hydrafacial and do you have anything this week?"']],
        [['ai', '"Hi Priya! Great choice. Pricing depends on the add ons, and your first visit starts with a quick consult. Is this your first time with us?"']],
        [['them', '"Yes, first time. Mostly want help with dry skin."'], ['ai', 'Notes the goal and that she is a new client.']],
        [['ai', 'No reply after picking a day, so a friendly nudge goes out the next morning with two open times.']],
        [['ai', '"You\'re all set for Thursday at 4:30 PM. Reply C to confirm or R to reschedule."'], ['them', 'C']],
        [['sys', 'New client added with skin goal, source and booking']],
        [['human', 'The front desk gets a heads up to welcome a first time guest.']]
      ], booked: 'Thursday, 4:30 PM' },
    consultant: { biz: 'Northbridge Advisory (example)', ch: 'Website form', av: 'NA',
      crm: { name: 'Elena M.', need: 'Operations consulting', src: 'Website form' },
      steps: [
        [['them', 'Fills out the website form: "Looking for help streamlining operations for a 40 person team."']],
        [['ai', 'Texts and emails within a minute: "Thanks Elena. To make sure the call is useful, what\'s the biggest bottleneck right now?"']],
        [['them', '"Onboarding new hires takes forever."'], ['ai', 'Asks about team size, timeline and budget range, then confirms she is a fit.']],
        [['ai', 'Sends a short case summary the consultant approved, then follows up two days later.']],
        [['ai', '"You\'re booked with Jordan for Tuesday at 1 PM. The calendar invite is in your inbox."']],
        [['sys', 'Lead marked qualified with answers attached']],
        [['human', 'Jordan opens the call already knowing the problem, size and timeline.']]
      ], booked: 'Tuesday, 1:00 PM' },
    realestate: { biz: 'Coastline Realty (example)', ch: 'Text, old prospect', av: 'CR',
      crm: { name: 'Tom & Lisa K.', need: 'Selling, upsizing', src: 'Past prospect, 14 months' },
      steps: [
        [['sys', 'A buyer lead from 14 months ago, never followed up.']],
        [['ai', '"Hi Tom, it\'s Ava from Coastline Realty. Last year you were looking at homes in Irvine. Still thinking about a move?"']],
        [['them', '"Actually yes. We need more space but have to sell first."'], ['ai', 'Asks about timing and whether they want a home value estimate.']],
        [['ai', 'Sends a reminder about a free home value review the next week.']],
        [['ai', '"Great, Ava will come by Wednesday at 6 PM to walk the house with you."']],
        [['sys', 'Contact reopened as a seller lead with notes']],
        [['human', 'The agent calls the night before to say hello.']]
      ], booked: 'Wednesday, 6:00 PM' },
    insurance: { biz: 'Harbor Insurance Agency (example)', ch: 'Quote request form', av: 'HI',
      crm: { name: 'Kevin D.', need: 'Auto and home quote', src: 'Quote form' },
      steps: [
        [['them', 'Submits a quote request for auto and home at 8:15 PM.']],
        [['ai', '"Hi Kevin, thanks for reaching out to Harbor. A licensed agent will prepare your quote. A few quick questions so they have what they need?"']],
        [['them', 'Shares the number of drivers and vehicles and when the current policy renews.'], ['ai', 'Collects only basic details. It never quotes prices or gives coverage advice.']],
        [['ai', 'Follows up the next morning with a link to upload the current declarations page.']],
        [['ai', '"You\'re booked with an agent Friday at 11 AM to go over your options."']],
        [['sys', 'Opportunity created with renewal date noted']],
        [['human', 'A licensed agent prepares and presents the quote. The AI hands off before any advice.']]
      ], booked: 'Friday, 11:00 AM' },
    coaching: { biz: 'Rise Coaching (example)', ch: 'Instagram DM', av: 'RC',
      crm: { name: 'Jamie P.', need: 'Group coaching program', src: 'Instagram reel' },
      steps: [
        [['them', '"Saw your reel. How does your program work?"']],
        [['ai', '"So glad it spoke to you! Can I ask what made you reach out today?"']],
        [['them', '"I\'m stuck at the same income and need a plan."'], ['ai', 'Asks two questions to see if the program is a good fit.']],
        [['ai', 'No reply yet, so it checks in the next day with a short client story the coach approved.']],
        [['ai', '"Perfect. Your discovery call is Thursday at 10 AM."']],
        [['sys', 'Tagged as a discovery call with answers saved']],
        [['human', 'The coach takes the call. The AI never pretends to be the coach.']]
      ], booked: 'Thursday, 10:00 AM' },
    reactivation: { biz: 'Bright Smile Cleaning (example)', ch: 'Text, past customer', av: 'BS',
      crm: { name: 'Rachel W.', need: 'Deep clean', src: 'Past customer, 18 months' },
      steps: [
        [['sys', 'A customer who booked twice, last visit 18 months ago.']],
        [['ai', '"Hi Rachel, it\'s Bright Smile Cleaning. It\'s been a while! Want us to get your spring deep clean on the calendar?"']],
        [['them', '"Oh! Yes, actually. Do you still do the fridge and oven add on?"'], ['ai', 'Confirms the add on and asks about the size of the home.']],
        [['ai', 'Offers two times and follows up once more when the first message gets no answer.']],
        [['ai', '"You\'re booked for Monday at 9 AM with the fridge and oven add on."']],
        [['sys', 'Customer reactivated and added back to the repeat list']],
        [['human', 'The owner sees the booking and assigns the team she liked last time.']]
      ], booked: 'Monday, 9:00 AM' }
  };
  (function () {
    var root = $('#scenarios'); if (!root) return;
    var chips = $$('.sc-chip', root), steps = $$('.sc-step', root);
    var thread = $('.sc-thread', root), title = $('#sc-biz'), chan = $('#sc-ch'), av = $('.sc-bar .who', root);
    var f = { name: $('#sc-f-name'), need: $('#sc-f-need'), src: $('#sc-f-src'), stage: $('#sc-f-stage'), next: $('#sc-f-next') };
    var playBtn = $('#sc-play'), cur = 'plumbing', at = 0, timer = null, playing = !reduce;
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    var STAGES = ['New inquiry', 'Contacted', 'Qualified', 'Following up', 'Booked', 'Booked', 'Booked'];
    function draw() {
      var s = SCENARIOS[cur];
      title.textContent = s.biz; chan.textContent = s.ch; av.textContent = s.av;
      var html = '';
      for (var i = 0; i <= at; i++) s.steps[i].forEach(function (m) { html += '<div class="sc-m ' + m[0] + '">' + esc(m[1]) + '</div>'; });
      thread.innerHTML = html;
      steps.forEach(function (b, k) {
        b.classList.toggle('done', k < at);
        if (k === at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      f.name.textContent = s.crm.name; f.need.textContent = s.crm.need; f.src.textContent = s.crm.src;
      var st = STAGES[at];
      f.stage.innerHTML = '<span class="sc-stage' + (at >= 4 ? ' booked' : '') + '">' + st + '</span>';
      f.next.textContent = at >= 4 ? s.booked : (at >= 2 ? 'Offer two times' : 'Reply and qualify');
      if (at === 5) { [f.stage, f.next].forEach(function (el) { el.classList.add('flash'); setTimeout(function () { el.classList.remove('flash'); }, 900); }); }
    }
    function tick() {
      clearTimeout(timer);
      if (!playing) return;
      timer = setTimeout(function () {
        if (at < 6) { at++; draw(); tick(); }
        else { timer = setTimeout(function () { at = 0; draw(); tick(); }, 2600); }
      }, at === 0 ? 1800 : 2400);
    }
    function setPlaying(p) { playing = p; playBtn.textContent = p ? 'Pause' : 'Play'; playBtn.setAttribute('aria-pressed', p ? 'false' : 'true'); tick(); }
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        cur = c.getAttribute('data-sc'); at = 0;
        chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        draw(); tick();
      });
    });
    steps.forEach(function (b, k) { b.addEventListener('click', function () { at = k; draw(); setPlaying(false); }); });
    playBtn.addEventListener('click', function () { setPlaying(!playing); });
    $('#sc-restart').addEventListener('click', function () { at = 0; draw(); setPlaying(true); });
    if (reduce) { at = 6; playing = false; playBtn.textContent = 'Play'; }
    draw();
    if ('IntersectionObserver' in window) {
      var seen = false;
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !seen) { seen = true; tick(); } }); }, { threshold: .3 }).observe(root);
    } else tick();
  })();

  /* ---------- 5. Sample dashboard ----------
     Invented numbers for a made up business, shown only to illustrate what
     a client dashboard tracks. The section is labeled "Sample data". */
  (function () {
    var root = $('#dash'); if (!root) return;
    var DATA = {
      7:  { leads: 46, calls: 31, booked: 14, resp: '38 sec', react: 3, rev: 4200, hrs: 9, bars: [5, 7, 6, 8, 7, 5, 8], funnel: [46, 44, 22, 14, 11] },
      30: { leads: 188, calls: 129, booked: 57, resp: '39 sec', react: 12, rev: 17100, hrs: 38, bars: [38, 44, 52, 54], funnel: [188, 181, 90, 57, 46] },
      90: { leads: 562, calls: 371, booked: 166, resp: '43 sec', react: 31, rev: 49800, hrs: 112, bars: [170, 182, 210], funnel: [562, 540, 268, 166, 135] }
    };
    var LABELS = { 7: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], 30: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'], 90: ['Month 1', 'Month 2', 'Month 3'] };
    var btns = $$('.dash-range button', root);
    function set(id, t) { var el = root.querySelector('[data-k="' + id + '"]'); if (el) el.textContent = t; }
    function chart(vals, labels) {
      var svg = $('.dash-chart svg', root), w = 400, h = 170, pad = 24, max = Math.max.apply(null, vals) * 1.15;
      var bw = (w - pad * 2) / vals.length, out = '';
      vals.forEach(function (v, i) {
        var bh = (v / max) * (h - 40), x = pad + i * bw + bw * .2, y = h - 22 - bh;
        out += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (bw * .6).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="5" fill="url(#dg)"></rect>';
        out += '<text x="' + (x + bw * .3).toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#161F4A">' + v + '</text>';
        out += '<text x="' + (x + bw * .3).toFixed(1) + '" y="' + (h - 6) + '" text-anchor="middle" font-size="11" fill="#5A6285">' + labels[i] + '</text>';
      });
      svg.innerHTML = '<defs><linearGradient id="dg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8B45D6"/><stop offset="1" stop-color="#D10D6E"/></linearGradient></defs>' + out;
    }
    function show(range) {
      var d = DATA[range];
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-r') === String(range) ? 'true' : 'false'); });
      set('leads', d.leads); set('calls', d.calls); set('booked', d.booked); set('resp', d.resp);
      set('react', d.react); set('rev', money(d.rev)); set('hrs', d.hrs + ' hrs');
      set('conv', Math.round(d.booked / d.leads * 100) + '%');
      chart(d.bars, LABELS[range]);
      var names = ['Leads in', 'Answered', 'Qualified', 'Booked', 'Showed up'];
      var fn = $('.funnel', root), max = d.funnel[0], html = '';
      d.funnel.forEach(function (n, i) { html += '<div><span>' + names[i] + '</span><i style="width:' + Math.max(4, n / max * 100).toFixed(1) + '%"></i><b>' + n + '</b></div>'; });
      fn.innerHTML = html;
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { show(+b.getAttribute('data-r')); }); });
    show(30);
  })();

  /* ---------- 6. Scroll reveal ---------- */
  (function () {
    var els = $$('.rv'); if (!els.length) return;
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  })();
})();
