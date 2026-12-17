/* =====================================================================
   bCERT — Public Portal Prototype · main.js
   Frontend-only demonstration logic. No network requests, no storage,
   no data collection. All content below is predefined sample data.
   ===================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* -------------------------------------------------------------------
     1. Sample advisory data (illustrative; indicators use RFC 5737
        documentation ranges and reserved .example domains)
     ------------------------------------------------------------------- */
  var ADVISORIES = [
    {
      id: 'bCERT-ADV-24-017',
      impact: 'Compromise of a remote-access gateway can give an attacker a foothold inside branch and data-centre networks, bypassing perimeter controls and exposing internal payment and core-banking systems.',
      date: '2024-02-12',
      tlp: 'clear',
      severity: 4,
      title: 'Out-of-bounds write in Fortinet FortiOS SSL-VPN enables unauthenticated remote code execution',
      cves: ['CVE-2024-21762'],
      tags: ['perimeter', 'vpn'],
      tagLabels: ['Perimeter', 'Remote access'],
      stack: [
        'Fortinet FortiOS with SSL-VPN enabled (affected branches per vendor PSIRT)',
        'Internet-facing remote-access gateways at head offices, data centres and branches'
      ],
      summary: 'An out-of-bounds write in the FortiOS SSL-VPN component allows a remote, unauthenticated attacker to execute code through crafted HTTP requests. The vendor has indicated potential exploitation in the wild. Remote-access gateways are a preferred initial-access point for intrusions against financial institutions.',
      mitigations: [
        'Upgrade FortiOS to a fixed release as listed in the vendor advisory (FG-IR-24-015).',
        'Where patching is delayed, disable SSL-VPN entirely — disabling web mode alone is not sufficient.',
        'Review VPN and system logs since early February 2024 for anomalous sessions and unexpected configuration changes.',
        'Reset credentials for VPN-accessible accounts and enforce phishing-resistant MFA.',
        'Restrict management interfaces to dedicated administrative networks.'
      ],
      iocs: [
        { type: 'IPv4', value: '198[.]51[.]100[.]47', note: 'Scanning source' },
        { type: 'IPv4', value: '203[.]0[.]113[.]118', note: 'Post-exploitation C2' },
        { type: 'URI', value: 'hxxps://<gateway>/remote/…', note: 'Anomalous request pattern' }
      ],
      refs: ['Fortinet PSIRT FG-IR-24-015', 'CISA KEV: CVE-2024-21762']
    },
    {
      id: 'bCERT-ADV-24-009',
      impact: 'Appliances that broker staff remote access often hold credentials and certificates; theft of these can enable persistent access long after patching, so integrity checking and credential rotation are essential.',
      date: '2024-01-11',
      tlp: 'green',
      severity: 4,
      title: 'Ivanti Connect Secure authentication bypass chained with command injection',
      cves: ['CVE-2023-46805', 'CVE-2024-21887'],
      tags: ['perimeter', 'vpn'],
      tagLabels: ['Perimeter', 'Remote access'],
      stack: [
        'Ivanti Connect Secure and Ivanti Policy Secure gateways (9.x, 22.x)',
        'Identity stores and internal services reachable from the appliance'
      ],
      summary: 'An authentication bypass in the web component can be chained with a command-injection flaw to achieve unauthenticated remote command execution. Reported post-exploitation activity includes web-shell deployment, credential harvesting from the appliance and lateral movement into internal networks.',
      mitigations: [
        'Apply the vendor mitigation and fixed releases without delay.',
        'Run the vendor’s external Integrity Checker Tool; treat any mismatch as a confirmed compromise.',
        'If compromised, factory-reset the appliance before restoring a patched configuration.',
        'Revoke and reissue certificates, keys and passwords stored on or passed through the appliance.',
        'Hunt for web shells and lateral movement originating from appliance IP addresses.'
      ],
      iocs: [
        { type: 'Domain', value: 'update-check-portal[.]example', note: 'Exfiltration domain' },
        { type: 'IPv4', value: '192[.]0[.]2[.]71', note: 'Operator infrastructure' },
        { type: 'SHA-256', value: '9e1c7a4f…d02b6e18', note: 'Web shell sample (truncated)' }
      ],
      refs: ['Ivanti security advisory (January 2024)', 'CISA Emergency Directive 24-01']
    },
    {
      id: 'bCERT-ADV-23-142',
      impact: 'Encryption of hypervisors and directory services can halt branch, ATM and digital-channel operations simultaneously, while prior data theft creates confidentiality and customer-notification obligations.',
      date: '2023-09-14',
      tlp: 'amber',
      severity: 3,
      title: 'Ransomware affiliates targeting remote-access VPNs without MFA',
      cves: ['CVE-2023-20269'],
      tags: ['ransomware', 'vpn'],
      tagLabels: ['Ransomware', 'Remote access'],
      stack: [
        'Cisco ASA / FTD remote-access VPN',
        'Windows Active Directory environments',
        'VMware ESXi hypervisors hosting core banking workloads'
      ],
      summary: 'Ransomware affiliates are gaining initial access through VPN accounts that lack MFA, including through brute-force attempts against exposed gateways. After access, operators use legitimate remote-administration and synchronisation tools to exfiltrate data before encrypting Windows servers and ESXi hosts.',
      mitigations: [
        'Enforce MFA on every remote-access path, including legacy and break-glass accounts.',
        'Apply vendor guidance for CVE-2023-20269 and restrict default connection profiles.',
        'Alert on repeated failed VPN authentications and logins from unusual geographies.',
        'Keep offline, immutable backups and test restoration of core systems.',
        'Isolate hypervisor management interfaces and monitor for large outbound transfers.'
      ],
      restricted: true,
      refs: ['Cisco security advisory for CVE-2023-20269']
    },
    {
      id: 'bCERT-ADV-24-031',
      impact: 'Successful attacks cause direct cash loss and reputational harm, and frequently target off-site ATMs with weaker physical controls during periods of reduced monitoring.',
      date: '2024-03-05',
      tlp: 'amber',
      severity: 3,
      title: 'ATM jackpotting through XFS-layer malware and black-box attacks',
      cves: [],
      tags: ['payment', 'atm'],
      tagLabels: ['Payment systems', 'ATM'],
      stack: [
        'ATM fleets running Windows-based CEN/XFS middleware',
        'Cash dispensers and ATM top-hat (PC) compartments',
        'ATM monitoring and journal reconciliation systems'
      ],
      summary: 'Criminal groups use malware families that interact with the XFS layer to command cash dispensing, or connect “black-box” devices directly to the dispenser. Attacks typically require physical access to the ATM’s upper compartment and are often timed for weekends or holidays.',
      mitigations: [
        'Enable vendor-supported encrypted, authenticated communication between PC and dispenser.',
        'Protect BIOS with passwords, lock boot order and enable full-disk encryption.',
        'Apply application allow-listing on ATM PCs.',
        'Alarm and monitor top-hat openings, unexpected reboots and out-of-service events.',
        'Reconcile dispense events against host authorisations in near real time.'
      ],
      restricted: true,
      refs: ['ATM vendor security bulletins', 'Industry ATM security best-practice guidance']
    },
    {
      id: 'bCERT-ADV-24-044',
      impact: 'Customers lose funds through authorised-push-payment fraud, eroding trust in instant payments and mobile wallets; coordinated, sector-wide takedown and messaging is more effective than individual action.',
      date: '2024-04-18',
      tlp: 'green',
      severity: 3,
      title: 'Smishing campaign impersonating instant-payment and mobile-wallet notifications',
      cves: [],
      tags: ['payment', 'phishing'],
      tagLabels: ['Payment systems', 'Phishing'],
      stack: [
        'Customer SMS and messaging channels',
        'Android mobile-banking and wallet applications',
        'OTP-based transaction authorisation flows'
      ],
      summary: 'Fraudsters send SMS lures about pending transfers, refunds or account suspension that lead to look-alike pages or sideloaded Android apps. The apps capture credentials and intercept one-time passwords by abusing SMS-read and accessibility permissions.',
      mitigations: [
        'Pursue takedown of look-alike domains and malicious app listings through coordinated channels.',
        'Reinforce customer awareness through official bank channels only.',
        'Detect accessibility-service abuse and enforce app-integrity attestation.',
        'Apply risk scoring to new-device plus new-beneficiary transactions.',
        'Coordinate sender-ID protection and SMS filtering with telecom partners.'
      ],
      iocs: [
        { type: 'Domain', value: 'secure-wallet-verify[.]example', note: 'Phishing page' },
        { type: 'Domain', value: 'instant-pay-refund[.]example', note: 'Phishing page' },
        { type: 'SHA-256', value: '41b0e2c9…7fa3c5d1', note: 'Malicious APK (truncated)' }
      ],
      refs: ['bCERT FinPhish Watch (proposed initiative)']
    },
    {
      id: 'bCERT-ADV-23-088',
      impact: 'Institutions may be affected directly or through vendors and counterparties that exchange files with them, so third-party exposure must be assessed even where MOVEit is not deployed internally.',
      date: '2023-06-02',
      tlp: 'clear',
      severity: 4,
      title: 'MOVEit Transfer SQL injection exploited for mass data theft and extortion',
      cves: ['CVE-2023-34362'],
      tags: ['ransomware', 'data-theft'],
      tagLabels: ['Extortion', 'Data theft'],
      stack: [
        'Progress MOVEit Transfer (on-premises and cloud)',
        'Secure file-exchange workflows with counterparties and service providers'
      ],
      summary: 'A SQL-injection vulnerability in MOVEit Transfer allowed unauthenticated access to its database. The Cl0p extortion group exploited it at scale, deploying a web shell to steal stored files and then pressuring victims for payment. Third-party file-transfer exposure is a material risk for the sector.',
      mitigations: [
        'Apply vendor patches for all affected MOVEit Transfer versions.',
        'Until patched, block external HTTP/HTTPS access to the MOVEit environment.',
        'Hunt for unexpected .aspx files in the web root (for example human2.aspx) and unknown admin accounts.',
        'Rotate service credentials and review large or unusual downloads.',
        'Assess exposure through vendors and counterparties that exchange files with you.'
      ],
      iocs: [
        { type: 'Filename', value: 'human2.aspx', note: 'Publicly reported web-shell name' },
        { type: 'IPv4', value: '198[.]51[.]100[.]203', note: 'Exploitation source' }
      ],
      refs: ['Progress MOVEit Transfer critical vulnerability notice (May 2023)', 'CISA advisory AA23-158A']
    }
  ];

  var SEV_LABEL = { 4: 'Critical', 3: 'High', 2: 'Medium', 1: 'Low' };
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function fmtDate(iso) {
    var p = iso.split('-');
    return parseInt(p[2], 10) + ' ' + MONTHS[parseInt(p[1], 10) - 1] + ' ' + p[0];
  }
  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function icon(id, cls) {
    return '<svg class="icon ' + (cls || '') + '" aria-hidden="true"><use href="#' + id + '"/></svg>';
  }
  function slug(id) { return 'adv-' + id.toLowerCase(); }

  /* -------------------------------------------------------------------
     2. Render advisories
     ------------------------------------------------------------------- */
  var list = $('[data-adv-list]');

  function renderAdvisory(a, i) {
    var sid = slug(a.id);
    var bodyId = sid + '-body';
    var titleId = sid + '-title';

    var cves = a.cves.length
      ? '<div class="adv__cves">' + a.cves.map(function (c) { return '<code>' + esc(c) + '</code>'; }).join('') + '</div>'
      : '';

    var iocBlock;
    if (a.restricted) {
      iocBlock =
        '<div class="restricted">' + icon('i-lock') +
        '<p><strong>Indicators restricted (TLP:AMBER).</strong> Technical indicators for this bulletin are distributed to registered constituents through a secure channel only. This public notice contains no indicators.</p></div>';
    } else {
      iocBlock =
        '<table class="ioc"><thead><tr><th scope="col">Type</th><th scope="col">Defanged indicator</th><th scope="col"><span class="sr-only">Copy</span></th></tr></thead><tbody>' +
        a.iocs.map(function (o) {
          return '<tr><td>' + esc(o.type) + '</td><td><code>' + esc(o.value) + '</code><span class="ioc__note">' + esc(o.note) + '</span></td>' +
            '<td><button class="ioc__copy" type="button" data-copy="' + esc(o.value) + '" data-copy-label="Defanged indicator" aria-label="Copy defanged indicator ' + esc(o.value) + '">' + icon('i-copy', 'icon--xs') + '</button></td></tr>';
        }).join('') +
        '</tbody></table>';
    }

    return '' +
      '<article class="adv" id="' + sid + '" data-id="' + a.id + '" data-tlp="' + a.tlp + '" data-tags="' + a.tags.join(' ') + '" style="--i:' + i + '" aria-labelledby="' + titleId + '">' +
        '<div class="adv__head">' +
          '<div class="adv__meta">' +
            '<span class="tlp tlp--' + a.tlp + '">TLP:' + a.tlp.toUpperCase() + '</span>' +
            '<span class="adv__id">' + a.id + '</span>' +
            '<span class="adv__date">' + icon('i-calendar', 'icon--xs') + '<time datetime="' + a.date + '">' + fmtDate(a.date) + '</time></span>' +
            // [DEV/PROTOTYPE ONLY] '<span class="adv__sample">Sample</span>' +
            '<span class="sev sev--' + a.severity + '"><span class="sev__bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' + SEV_LABEL[a.severity] + '</span>' +
          '</div>' +
          '<h3 class="adv__title" id="' + titleId + '">' + esc(a.title) + '</h3>' +
          '<p class="adv__summary">' + esc(a.summary) + '</p>' +
          '<div class="adv__foot">' +
            '<div class="adv__foot-l">' + cves +
              '<ul class="adv__tags" aria-label="Topics">' + a.tagLabels.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
            '</div>' +
            '<button class="adv__toggle" type="button" aria-expanded="false" aria-controls="' + bodyId + '" data-adv-toggle>' +
              '<span>View details</span>' + icon('i-chevron-down', 'icon--sm') +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="adv__body" id="' + bodyId + '" role="region" aria-labelledby="' + titleId + '" inert>' +
          '<div class="adv__inner"><div class="adv__content">' +
            '<div>' +
              '<div class="adv__block"><h4>' + icon('i-alert', 'icon--xs') + 'Sector impact</h4><p>' + esc(a.impact) + '</p></div>' +
              '<div class="adv__block"><h4>' + icon('i-shield-check', 'icon--xs') + 'Recommended mitigations</h4><ol class="mitigations">' +
                a.mitigations.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ol></div>' +
            '</div>' +
            '<div>' +
              '<div class="adv__block"><h4>' + icon('i-cpu', 'icon--xs') + 'Affected technology</h4><ul class="stack-list">' +
                a.stack.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>' +
              '<div class="adv__block"><h4>' + icon('i-target', 'icon--xs') + 'Indicators</h4>' + iocBlock + '</div>' +
              '<div class="adv__block"><h4>' + icon('i-book', 'icon--xs') + 'References</h4><ul class="refs-list">' +
                a.refs.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div>' +
            '</div>' +
            '<p class="adv__disclaimer">' + icon('i-info', 'icon--xs') + /* [DEV/PROTOTYPE ONLY] 'Sample bulletin prepared for this prototype. Indicators are defanged and illustrative; verify against vendor sources.' */
              'Indicators are defanged for safe handling. Validate against vendor guidance and your own telemetry before blocking.</p>' +
          '</div></div>' +
        '</div>' +
      '</article>';
  }

  if (list) {
    list.insertAdjacentHTML('beforeend', ADVISORIES.map(renderAdvisory).join(''));
  }

  // Latest list (newest three)
  var latest = $('[data-latest]');
  if (latest) {
    var sorted = ADVISORIES.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 3);
    latest.innerHTML = sorted.map(function (a) {
      return '<li><button class="latest__item" type="button" data-open-advisory="' + a.id + '">' +
        '<span class="tlp tlp--' + a.tlp + ' tlp--xs">' + a.tlp.toUpperCase() + '</span>' +
        '<span><span class="latest__meta">' + a.id + ' · ' + fmtDate(a.date) + '</span><span class="latest__title">' + esc(a.title) + '</span></span>' +
        icon('i-arrow-right', 'icon--sm latest__go') + '</button></li>';
    }).join('');
  }

  /* -------------------------------------------------------------------
     3. Advisory expand / collapse
     ------------------------------------------------------------------- */
  function setOpen(card, open) {
    var btn = $('[data-adv-toggle]', card);
    var body = $('.adv__body', card);
    card.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.querySelector('span').textContent = open ? 'Hide details' : 'View details';
    if (open) body.removeAttribute('inert'); else body.setAttribute('inert', '');
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-adv-toggle]');
    if (!t) return;
    var card = t.closest('.adv');
    setOpen(card, !card.classList.contains('is-open'));
    syncExpandAll();
  });

  var expandAll = $('[data-expand-all]');
  function visibleCards() { return $$('.adv', list).filter(function (c) { return !c.hidden; }); }
  function syncExpandAll() {
    if (!expandAll) return;
    var cards = visibleCards();
    var allOpen = cards.length && cards.every(function (c) { return c.classList.contains('is-open'); });
    expandAll.setAttribute('aria-pressed', String(!!allOpen));
    expandAll.querySelector('span').textContent = allOpen ? 'Collapse all' : 'Expand all';
  }
  if (expandAll) {
    expandAll.addEventListener('click', function () {
      var open = expandAll.getAttribute('aria-pressed') !== 'true';
      visibleCards().forEach(function (c) { setOpen(c, open); });
      syncExpandAll();
    });
  }

  /* -------------------------------------------------------------------
     4. Filtering (predefined data only)
     ------------------------------------------------------------------- */
  var filterBtns = $$('[data-filter]');
  var status = $('[data-adv-status]');

  function matches(card, f) {
    if (f === 'all') return true;
    var parts = f.split(':');
    if (parts[0] === 'tlp') return card.dataset.tlp === parts[1];
    if (parts[0] === 'tag') return card.dataset.tags.split(' ').indexOf(parts[1]) > -1;
    return true;
  }

  // counts
  filterBtns.forEach(function (b) {
    var f = b.dataset.filter;
    var n = $$('.adv', list).filter(function (c) { return matches(c, f); }).length;
    var el = $('[data-count-for="' + f + '"]');
    if (el) el.textContent = n;
  });

  function updateStatus(f) {
    var n = visibleCards().length;
    var label = f === 'all' ? 'all categories' : $('[data-filter="' + f + '"]').textContent.replace(/\d+\s*$/, '').trim();
    if (status) status.textContent = 'Showing ' + n + ' of ' + ADVISORIES.length + ' · ' + label;
  }

  var filterTimer;
  function applyFilter(f, instant) {
    filterBtns.forEach(function (b) {
      var on = b.dataset.filter === f;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    clearTimeout(filterTimer);
    var swap = function () {
      var i = 0;
      $$('.adv', list).forEach(function (c) {
        var show = matches(c, f);
        c.hidden = !show;
        c.classList.remove('is-enter');
        if (show) {
          c.style.setProperty('--i', i++);
          void c.offsetWidth; // restart animation
          if (!instant && !reduceMotion) c.classList.add('is-enter');
        }
      });
      list.classList.remove('is-filtering');
      updateStatus(f);
      syncExpandAll();
    };
    if (instant || reduceMotion) { swap(); return; }
    list.classList.add('is-filtering');
    filterTimer = setTimeout(swap, 200);
  }

  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () { applyFilter(b.dataset.filter); });
  });
  if (list) applyFilter('all', true);

  /* -------------------------------------------------------------------
     5. Open a specific advisory (from hero, overview, deep links)
     ------------------------------------------------------------------- */
  function openAdvisory(id, pushHash) {
    var card = document.getElementById(slug(id));
    if (!card) return;
    if (card.hidden) applyFilter('all', true);
    setOpen(card, true);
    syncExpandAll();
    card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    card.classList.remove('is-flash'); void card.offsetWidth; card.classList.add('is-flash');
    setTimeout(function () { $('[data-adv-toggle]', card).focus({ preventScroll: true }); }, reduceMotion ? 0 : 600);
    if (pushHash && history.replaceState) history.replaceState(null, '', '#' + card.id);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-open-advisory]');
    if (!t) return;
    e.preventDefault();
    openAdvisory(t.dataset.openAdvisory, true);
  });
  if (location.hash.indexOf('#adv-') === 0) {
    var hashCard = document.getElementById(location.hash.slice(1));
    if (hashCard) setTimeout(function () { openAdvisory(hashCard.dataset.id, false); }, 300);
  }

  /* -------------------------------------------------------------------
     6. Header: scrolled state, progress bar, back-to-top ring
     ------------------------------------------------------------------- */
  var masthead = $('[data-masthead]');
  var progress = $('[data-progress]');
  var toTop = $('[data-to-top]');
  var toTopBar = $('[data-to-top-bar]');
  var RING = 2 * Math.PI * 21;
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, y / max) : 0;
    masthead.classList.toggle('is-scrolled', y > 40);
    if (progress) progress.style.transform = 'scaleX(' + p + ')';
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
    if (toTopBar) toTopBar.style.strokeDashoffset = String(RING * (1 - p));
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
      setTimeout(function () { $('.brand').focus({ preventScroll: true }); }, reduceMotion ? 0 : 500);
    });
  }

  /* -------------------------------------------------------------------
     7. Primary nav: scrollspy + sliding indicator
     ------------------------------------------------------------------- */
  var navLinks = $$('[data-nav-link]');
  var indicator = $('[data-nav-indicator]');
  var drawerLinks = $$('[data-drawer-link]');
  var sections = ['advisories', 'about', 'collaboration', 'resources', 'contact']
    .map(function (id) { return document.getElementById(id); }).filter(Boolean);

  function moveIndicator(link) {
    if (!indicator) return;
    if (!link) { indicator.classList.remove('is-visible'); return; }
    var navRect = indicator.parentElement.getBoundingClientRect();
    var r = link.getBoundingClientRect();
    indicator.style.width = (r.width - 28) + 'px';
    indicator.style.transform = 'translateX(' + (r.left - navRect.left + 14) + 'px)';
    indicator.classList.add('is-visible');
  }
  function setActive(id) {
    var active = null;
    navLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) { a.setAttribute('aria-current', 'location'); active = a; } else a.removeAttribute('aria-current');
    });
    drawerLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + id); });
    moveIndicator(active);
  }

  if ('IntersectionObserver' in window && sections.length) {
    var visible = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var current = null;
      sections.forEach(function (s) { if (visible[s.id]) current = current || s.id; });
      setActive(current);
    }, { rootMargin: '-42% 0px -52% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }
  window.addEventListener('resize', function () {
    moveIndicator($('.nav__link.is-active'));
    moveInk();
  });

  // Smooth-scroll helper for non-anchor buttons
  $$('[data-scroll]').forEach(function (b) {
    b.addEventListener('click', function () {
      var el = $(b.dataset.scroll);
      if (el) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  // Highlight escalation cards when navigated to
  var escalation = $('#escalation');
  function highlightEscalation() {
    if (!escalation) return;
    escalation.classList.remove('is-highlight'); void escalation.offsetWidth;
    setTimeout(function () { escalation.classList.add('is-highlight'); escalation.focus({ preventScroll: true }); }, reduceMotion ? 0 : 650);
  }
  $$('a[href="#escalation"]').forEach(function (a) { a.addEventListener('click', highlightEscalation); });

  /* -------------------------------------------------------------------
     8. Mobile drawer (focus trap, Esc, scrim)
     ------------------------------------------------------------------- */
  var drawer = $('[data-drawer]');
  var scrim = $('[data-drawer-scrim]');
  var openBtn = $('[data-menu-open]');
  var closeBtn = $('[data-menu-close]');
  var lastFocus = null;

  function openDrawer() {
    lastFocus = document.activeElement;
    drawer.hidden = false; scrim.hidden = false;
    void drawer.offsetWidth;
    drawer.classList.add('is-open'); scrim.classList.add('is-open');
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('is-locked');
    setTimeout(function () { closeBtn.focus(); }, 60);
  }
  function closeDrawer(restore) {
    drawer.classList.remove('is-open'); scrim.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-locked');
    setTimeout(function () { drawer.hidden = true; scrim.hidden = true; }, reduceMotion ? 0 : 420);
    if (restore !== false && lastFocus) lastFocus.focus();
  }
  if (drawer) {
    openBtn.addEventListener('click', openDrawer);
    closeBtn.addEventListener('click', function () { closeDrawer(); });
    scrim.addEventListener('click', function () { closeDrawer(); });
    drawerLinks.forEach(function (a) { a.addEventListener('click', function () { closeDrawer(false); }); });
    drawer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeDrawer(); return; }
      if (e.key !== 'Tab') return;
      var f = $$('a[href], button:not([disabled])', drawer);
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.matchMedia('(min-width: 1181px)').addEventListener('change', function (m) {
      if (m.matches && drawer.classList.contains('is-open')) closeDrawer(false);
    });
  }

  /* -------------------------------------------------------------------
     9. Resource tabs (ARIA tabs pattern, arrow-key navigation)
     ------------------------------------------------------------------- */
  var tablist = $('[data-tabs]');
  var tabs = tablist ? $$('[role="tab"]', tablist) : [];
  var ink = $('[data-tabs-ink]');

  function moveInk() {
    if (!ink || !tablist) return;
    var active = $('.tab.is-active', tablist);
    if (!active) return;
    ink.style.width = active.offsetWidth + 'px';
    ink.style.transform = 'translate(' + active.offsetLeft + 'px,' + (active.offsetTop + active.offsetHeight - 3) + 'px)';
  }
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !on;
      panel.classList.toggle('is-active', on);
    });
    if (focus) tab.focus();
    moveInk();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = null;
      if (k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      else if (k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (k === 'Home') n = tabs[0];
      else if (k === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });
  moveInk();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveInk);

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-open-tab]');
    if (!t) return;
    var tab = document.getElementById(t.dataset.openTab);
    if (tab) setTimeout(function () { selectTab(tab); }, 50);
  });

  /* -------------------------------------------------------------------
     10. Copy to clipboard (local only) + toast
     ------------------------------------------------------------------- */
  var toast = $('[data-toast]');
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.innerHTML = icon('i-check', 'icon--sm') + '<span>' + esc(msg) + '</span>';
    toast.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-shown'); }, 3200);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-copy]');
    if (!t) return;
    var value = t.dataset.copy;
    var label = t.dataset.copyLabel || 'Value';
    var done = function () {
      showToast(label + ' copied: ' + value);
      t.classList.add('is-copied');
      setTimeout(function () { t.classList.remove('is-copied'); }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done, function () { showToast(label + ': ' + value + ' (clipboard unavailable)'); });
    } else {
      showToast(label + ': ' + value + ' (clipboard unavailable)');
    }
  });

  /* -------------------------------------------------------------------
     11. Scroll reveal with sibling stagger, count-up, process line
     ------------------------------------------------------------------- */
  var reveals = $$('.reveal');
  // stagger siblings that share a parent
  reveals.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); });
    var idx = sibs.indexOf(el);
    if (sibs.length > 1) el.style.setProperty('--rd', Math.min(idx, 6) * 70 + 'ms');
  });

  function countUp(el) {
    var target = parseFloat(el.dataset.count);
    var decimals = parseInt(el.dataset.decimals || '0', 10);
    if (reduceMotion) { el.textContent = target.toFixed(decimals); return; }
    var start = null, dur = 1600;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-visible');
        $$('[data-count]', en.target).forEach(countUp);
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });

    var proc = $('[data-process]');
    if (proc) {
      var pio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { proc.classList.add('is-drawn'); pio.disconnect(); }
      }, { threshold: 0.3 });
      pio.observe(proc);
    }

    // Brand-system side nav scrollspy
    var bLinks = $$('[data-brand-nav] a');
    var bTargets = bLinks.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
    if (bTargets.length) {
      var bio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          bLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
        });
      }, { rootMargin: '-35% 0px -60% 0px' });
      bTargets.forEach(function (t) { bio.observe(t); });
    }
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
    $$('[data-count]').forEach(countUp);
  }

  /* -------------------------------------------------------------------
     12. Emblem construction guides toggle
     ------------------------------------------------------------------- */
  var cToggle = $('[data-construct-toggle]');
  var cStage = $('[data-construct]');
  if (cToggle && cStage) {
    cToggle.addEventListener('click', function () {
      var on = cToggle.getAttribute('aria-pressed') !== 'true';
      cToggle.setAttribute('aria-pressed', String(on));
      cToggle.querySelector('span').textContent = on ? 'Hide construction guides' : 'Show construction guides';
      cStage.classList.toggle('is-guides', on);
    });
  }

  /* -------------------------------------------------------------------
     13. Hero illustration: subtle pointer parallax; SMIL pause for
         reduced motion
     ------------------------------------------------------------------- */
  var vault = $('[data-vault]');
  if (vault) {
    if (reduceMotion && vault.pauseAnimations) vault.pauseAnimations();
    var art = vault.parentElement;
    var fine = window.matchMedia('(pointer: fine)').matches;
    if (!reduceMotion && fine) {
      art.addEventListener('pointermove', function (e) {
        var r = art.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        vault.style.setProperty('--px', (x * 14).toFixed(1) + 'px');
        vault.style.setProperty('--py', (y * 14).toFixed(1) + 'px');
      });
      art.addEventListener('pointerleave', function () {
        vault.style.setProperty('--px', '0px');
        vault.style.setProperty('--py', '0px');
      });
    }
  }
})();
