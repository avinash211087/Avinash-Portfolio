(function () {
  'use strict';

  var H = document.documentElement;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IS_TOUCH = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  function revealFallback(reason) {
    H.classList.remove('js');
    var pre = document.getElementById('preloader');
    if (pre) pre.style.display = 'none';
    if (reason) console.warn('[portfolio] static fallback:', reason);
  }

  /* ============ 1. CENTERED SCROLL-REACTIVE THREE.JS 3D WORLD ============ */
  function init3DScene() {
    if (RM || typeof window.THREE === 'undefined') return;
    var canvas = document.getElementById('scene-3d');
    if (!canvas) return;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch (e) {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 11.5);

    var group = new THREE.Group();
    scene.add(group);

    /* Warm architectural lighting */
    scene.add(new THREE.AmbientLight(0xfcfbf7, 0.92));
    var keyLight = new THREE.DirectionalLight(0xbf431e, 1.35);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);
    var warmFill = new THREE.DirectionalLight(0xf2e4c4, 0.85);
    warmFill.position.set(-6, -4, 4);
    scene.add(warmFill);

    /* Outer Wireframe Icosahedron centered behind AVINASH wordmark */
    var icoWire = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2.5, 1));
    var icoMesh = new THREE.LineSegments(
      icoWire,
      new THREE.LineBasicMaterial({ color: 0xbf431e, transparent: true, opacity: 0.22 })
    );
    group.add(icoMesh);

    /* Sculpted Inner TorusKnot */
    var knotMesh = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.98, 0.25, 120, 18),
      new THREE.MeshStandardMaterial({
        color: 0xbf431e,
        roughness: 0.42,
        metalness: 0.18,
        transparent: true,
        opacity: 0.18
      })
    );
    group.add(knotMesh);

    /* Architectural Orbit Rings */
    var ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(3.35, 0.015, 12, 108),
      new THREE.MeshBasicMaterial({ color: 0x151311, transparent: true, opacity: 0.15 })
    );
    ring1.rotation.set(Math.PI * 0.36, Math.PI * 0.18, 0);
    group.add(ring1);

    var ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(4.0, 0.012, 12, 108),
      new THREE.MeshBasicMaterial({ color: 0x9f3312, transparent: true, opacity: 0.14 })
    );
    ring2.rotation.set(-Math.PI * 0.28, Math.PI * 0.42, 0);
    group.add(ring2);

    /* Ambient Floating Particles */
    var count = 160;
    var positions = new Float32Array(count * 3);
    var colors = new Float32Array(count * 3);
    var palette = [
      new THREE.Color(0xbf431e),
      new THREE.Color(0x151311),
      new THREE.Color(0xb5884a),
      new THREE.Color(0x5a7f63)
    ];

    for (var i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 9;
      var col = palette[i % palette.length];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    var particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ size: 0.068, vertexColors: true, transparent: true, opacity: 0.44 })
    );
    scene.add(particles);

    var targetX = 0, targetY = 0, curX = 0, curY = 0;
    window.addEventListener('pointermove', function (e) {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    window.addEventListener('resize', function () {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    var clock = new THREE.Clock();
    function renderLoop() {
      requestAnimationFrame(renderLoop);
      if (document.hidden) return;

      var t = clock.getElapsedTime();
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      curX += (targetX - curX) * 0.05;
      curY += (targetY - curY) * 0.05;

      /* Starts dead-center (x = 0) behind AVINASH, then sweeps cleanly through sections */
      var desktop = window.innerWidth > 1040;
      var baseX = desktop ? Math.sin(p * Math.PI * 2.4) * 2.8 : Math.sin(p * Math.PI * 2) * 0.5;
      var baseY = 0.45 - Math.sin(p * Math.PI * 2.5) * 0.65 + Math.sin(t * 0.7) * 0.12;
      var scale = 1.0 - Math.sin(p * Math.PI) * 0.25;

      group.position.set(baseX, baseY, -p * 1.8);
      group.scale.setScalar(scale);

      icoMesh.rotation.y = t * 0.12 + p * 4.4 + curX * 0.4;
      icoMesh.rotation.x = t * 0.08 + p * 1.9 - curY * 0.3;

      knotMesh.rotation.y = -t * 0.18 - p * 3.6 + curX * 0.5;
      knotMesh.rotation.z = t * 0.12 + p * 2.2;

      ring1.rotation.z = t * 0.11 + p * 2.6;
      ring2.rotation.z = -t * 0.08 - p * 2.2;

      particles.rotation.y = t * 0.025 + p * 0.65 + curX * 0.07;
      particles.rotation.x = -curY * 0.05;
      particles.position.y = (p - 0.5) * 1.4;

      canvas.style.opacity = String(0.88 - Math.sin(p * Math.PI) * 0.42);

      renderer.render(scene, camera);
    }
    renderLoop();
  }

  /* ============ 2. CUSTOM MAGNETIC CURSOR ============ */
  function initCursor() {
    if (RM || IS_TOUCH) return;
    var dot = document.querySelector('.cursor-dot');
    var ring = document.querySelector('.cursor-ring');
    var label = document.querySelector('.cursor-label');
    if (!dot || !ring) return;

    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my;
    var active = false;

    function setVis(show) {
      var op = show ? '1' : '0';
      dot.style.opacity = op;
      ring.style.opacity = op;
      if (!show && label) label.classList.remove('is-on');
    }
    setVis(false);

    window.addEventListener('pointermove', function (e) {
      if (!active) { active = true; setVis(true); }
      mx = e.clientX;
      my = e.clientY;
    }, { passive: true });
    document.addEventListener('mouseleave', function () {
      active = false;
      setVis(false);
    });

    (function tick() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0) translate3d(-50%,-50%,0)';
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0) translate3d(-50%,-50%,0)';
      if (label) label.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0) translate3d(-50%,-50%,0)';
      requestAnimationFrame(tick);
    })();

    document.querySelectorAll('a, button, [data-h]').forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        var text = el.dataset.h;
        if (text && label) {
          ring.classList.add('is-pill');
          label.textContent = text;
          label.classList.add('is-on');
        } else {
          ring.classList.add('is-hover');
        }
      });
      el.addEventListener('mouseleave', function () {
        ring.classList.remove('is-hover', 'is-pill');
        if (label) label.classList.remove('is-on');
      });
    });
  }

  /* ============ 3. 3D PERSPECTIVE TILT & FLOATING DEPTH ============ */
  function init3DTilt() {
    if (RM || IS_TOUCH) return;

    document.querySelectorAll('.tilt-3d').forEach(function (card) {
      var maxTilt = parseFloat(card.dataset.tiltMax) || 6;
      var glare = card.querySelector('.tilt-glare');

      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        var rx = (0.5 - py) * (maxTilt * 2);
        var ry = (px - 0.5) * (maxTilt * 2);

        card.style.transform = 'perspective(1300px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
        if (glare) {
          glare.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
          glare.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
        }
      });

      card.addEventListener('pointerleave', function () {
        card.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
        card.style.transform = 'perspective(1300px) rotateX(0deg) rotateY(0deg)';
        setTimeout(function () { card.style.transition = ''; }, 600);
      });
    });

    var hero = document.querySelector('.hero');
    var floaters = document.querySelectorAll('.hero .float-3d');
    if (hero && floaters.length) {
      hero.addEventListener('pointermove', function (e) {
        var nx = (e.clientX / window.innerWidth - 0.5) * 2;
        var ny = (e.clientY / window.innerHeight - 0.5) * 2;
        floaters.forEach(function (el) {
          var depth = parseFloat(el.dataset.depth) || 20;
          el.style.translate = (nx * depth * 0.32).toFixed(1) + 'px ' + (ny * depth * 0.32).toFixed(1) + 'px';
        });
      }, { passive: true });
    }
  }

  /* ============ 4. MAGNETIC BUTTONS ============ */
  function initMagnetic() {
    if (RM || IS_TOUCH || typeof window.gsap === 'undefined') return;
    document.querySelectorAll('[data-mag]').forEach(function (el) {
      var strength = parseFloat(el.dataset.mag) || 0.25;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        gsap.to(el, {
          x: (e.clientX - r.left - r.width / 2) * strength,
          y: (e.clientY - r.top - r.height / 2) * strength,
          duration: 0.45,
          ease: 'power3.out'
        });
      });
      el.addEventListener('pointerleave', function () {
        gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)' });
      });
    });
  }

  /* ============ 5. COPY EMAIL & CASE STUDY DIALOG ============ */
  function initInteractions() {
    var copyBtn = document.getElementById('copy-email');
    var copyStatus = document.getElementById('copy-status');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var email = 'avinashrauniyar1@gmail.com';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(function () {
            if (copyStatus) copyStatus.textContent = 'Copied avinashrauniyar1@gmail.com to clipboard.';
          }).catch(function () {
            if (copyStatus) copyStatus.textContent = 'Email: ' + email;
          });
        } else if (copyStatus) {
          copyStatus.textContent = 'Email: ' + email;
        }
      });
    }

    /* 00 Mobile Navigation Drawer Toggle */
    var menuBtn = document.getElementById('mobile-menu-btn');
    var mobileDrawer = document.getElementById('mobile-drawer');
    if (menuBtn && mobileDrawer) {
      function setDrawerOpen(open) {
        mobileDrawer.hidden = !open;
        mobileDrawer.classList.toggle('is-open', open);
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      menuBtn.addEventListener('click', function () {
        setDrawerOpen(!mobileDrawer.classList.contains('is-open'));
      });
      mobileDrawer.querySelectorAll('a').forEach(function (lnk) {
        lnk.addEventListener('click', function () { setDrawerOpen(false); });
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) setDrawerOpen(false);
      });
    }

    var dialog = document.getElementById('project-dialog');
    var content = document.getElementById('dialog-content');
    var closeBtn = dialog ? dialog.querySelector('.dialog-close') : null;

    var PROJECTS = {
      veya: {
        kicker: 'Socio Craftco · Private Personal Finance · iOS & Android',
        title: 'Veya — 9 Shipped On-Device Modules',
        lead: 'Evolved from my offline-first SMS prototype into Veya: engineered across 12 structured build phases with Room DB, BigDecimal INR precision, and optional BYOK Gemini insights. Zero forced cloud.',
        html:
          '<div class="dialog-grid">' +
            '<div class="dialog-card"><h4>01 · On-device SMS &amp; PDF capture</h4><p>Reads HDFC, SBI, ICICI, Axis, PNB, GPay, PhonePe messages and statements locally for amount, merchant, and time.</p></div>' +
            '<div class="dialog-card"><h4>02 · Self-learning rules</h4><p>Correct one merchant category and Veya remembers that shop locally next time without external tracking.</p></div>' +
            '<div class="dialog-card"><h4>03 · Financial health score</h4><p>Single score combining budget adherence, savings rate, and safe-to-spend cash flow with plain-language insights.</p></div>' +
            '<div class="dialog-card"><h4>04 · Household ledger</h4><p>Dedicated shared-home book with separate budgets because Indian household spend isn\'t single-player.</p></div>' +
            '<div class="dialog-card"><h4>05 · Wealth &amp; EMI schedules</h4><p>Track bank balances, FDs, money lent out, net worth, and full loan/EMI schedules with BigDecimal precision.</p></div>' +
            '<div class="dialog-card"><h4>06 · Screenshot &amp; BYOK Gemini</h4><p>Import payment screenshots and optionally connect your own Gemini API key via header for smart summaries.</p></div>' +
            '<div class="dialog-card"><h4>07 · Hindi &amp; English</h4><p>Full bilingual UI in light and dark modes built for Indian teens and everyday households.</p></div>' +
            '<div class="dialog-card"><h4>08 · Local daily backups</h4><p>Automatic on-device backup and full CSV export—no login screen required when there is no cloud server.</p></div>' +
            '<div class="dialog-card"><h4>09 · Saving Pots &amp; statements</h4><p>Goal pots, splits, and custom period statements across accounts.</p></div>' +
          '</div>'
      },
      mohbatti: {
        kicker: 'Mesa School of Business · June 2026 · 7-Day Sprint',
        title: 'mohबत्ती — ₹1.5L+ in Seven Days',
        lead: 'Three founders, zero staff, one week from category thesis to pitching investors and winning the ₹1,00,000 Demo Day prize.',
        html:
          '<p style="font-size:14.5px;margin-bottom:8px"><strong>Category thesis:</strong> India buys luxury candles named Vanilla or French Pear. We bottled Indian memory instead:</p>' +
          '<div class="dialog-chips">' +
            '<span>Vanilla</span><span>French Pear</span><span>Sea Salt</span>' +
            '<span class="hi">Mogra</span><span class="hi">Banarasi Paan</span><span class="hi">Dilli Ke Momo</span><span class="hi">Diwali Ki Mithai</span><span class="hi">Ivory of Agra</span><span class="hi">Kerala Backwaters</span>' +
          '</div>' +
          '<div class="dialog-quad">' +
            '<div class="dialog-card"><h4>Premium · Generic</h4><p>Imported scents, glass jars, no cultural anchor.</p></div>' +
            '<div class="dialog-card win"><h4>Premium · Indian (mohबत्ती)</h4><p>Brass &amp; mango-wood vessels, place-named stories, 40hr burn + cold throw.</p></div>' +
            '<div class="dialog-card"><h4>Mass · Generic</h4><p>Unbranded paraffin tealights bought on price.</p></div>' +
            '<div class="dialog-card"><h4>Mass · Indian</h4><p>Seasonal festival diyas with commodity pricing.</p></div>' +
          '</div>' +
          '<div class="dialog-grid">' +
            '<div class="dialog-card"><h4>200%+ Gross Margin</h4><p>Bulk soy wax, local brass/mango-wood vessels, in-house packing &amp; photography, shipping charged separately.</p></div>' +
            '<div class="dialog-card"><h4>Day 1 → Day 7 Sprint</h4><p>Day 1–2: Category &amp; naming · Day 3–4: Poured &amp; shot · Day 5–6: Flea stall + Razorpay peak (₹40.45K/day) · Day 7: Demo Day win.</p></div>' +
            '<div class="dialog-card"><h4>Team Split</h4><p>Avinash (growth, sales, pricing) · Sara (brand &amp; product stories) · Anaisha (ops &amp; management) · Harshala (photo &amp; ads).</p></div>' +
          '</div>' +
          '<div class="dialog-photo"><img src="assets/pitch.jpg" alt="Mohbatti Demo Day pitch at Mesa School of Business"></div>' +
          '<p style="margin-top:16px"><a class="project-link" href="https://mohbattimesa.com/" target="_blank" rel="noopener">Visit mohbattimesa.com ↗</a></p>'
      },
      focusly: {
        kicker: 'Socio Craftco · iPhone Study Utility',
        title: 'Focusly — Phone Down. Future Up.',
        lead: 'Built to solve exam-prep distraction with a physical trigger instead of guilt notifications.',
        html:
          '<div class="dialog-grid">' +
            '<div class="dialog-card"><h4>Face-down sensor loop</h4><p>Place the phone face down to start the session. Lifting it pauses the timer immediately—making focus physical and frictionless.</p></div>' +
            '<div class="dialog-card"><h4>Built for CA &amp; board prep</h4><p>Clean session planning without noisy leaderboards, badges, or social feeds competing for your attention.</p></div>' +
          '</div>'
      }
    };

    var lenisRef = null;
    window.__setPortfolioLenis = function (inst) { lenisRef = inst; };

    document.querySelectorAll('[data-project]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = PROJECTS[btn.dataset.project];
        if (!item || !dialog || !content) return;
        content.innerHTML =
          '<div class="dialog-kicker">' + item.kicker + '</div>' +
          '<h3 id="dialog-title" class="dialog-title">' + item.title + '</h3>' +
          '<p class="dialog-lead">' + item.lead + '</p>' +
          item.html;
        if (lenisRef) lenisRef.stop();
        dialog.showModal();
      });
    });

    if (closeBtn && dialog) {
      closeBtn.addEventListener('click', function () { dialog.close(); });
      dialog.addEventListener('click', function (e) {
        if (e.target === dialog) dialog.close();
      });
      dialog.addEventListener('close', function () {
        if (lenisRef) lenisRef.start();
      });
    }

    /* 01 Origin Pivot Toggle */
    var pivotBtns = Array.from(document.querySelectorAll('[data-pivot]'));
    var pivotText = document.getElementById('pivot-text');
    var PIVOTS = {
      neet: '2024–2026: Class XI–XII Science (Biology) & NEET prep in Gorakhpur—until Delhi showed me commerce and building.',
      turn: 'Deliberate gap year: CA Foundation + CFA Level I, scaling Hill Wave & shipping software.'
    };
    pivotBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        pivotBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        if (pivotText) pivotText.textContent = PIVOTS[btn.dataset.pivot] || PIVOTS.turn;
      });
    });

    /* 02 Profile Dossier Category Filter */
    var filterBtns = Array.from(document.querySelectorAll('[data-filter]'));
    var profileCards = Array.from(document.querySelectorAll('.dossier-card[data-group]'));
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.dataset.filter;
        filterBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        profileCards.forEach(function (card) {
          card.classList.toggle('is-dimmed', f !== 'all' && card.dataset.group !== f);
        });
      });
    });

    /* 02 Toolbox Discipline Layer Switcher */
    var toolTabs = Array.from(document.querySelectorAll('[data-tool-tab]'));
    var toolLanes = Array.from(document.querySelectorAll('.tool-lane[data-lane]'));
    toolTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var lane = tab.dataset.toolTab;
        toolTabs.forEach(function (t) { t.classList.remove('is-active'); });
        tab.classList.add('is-active');
        toolLanes.forEach(function (el) {
          el.classList.toggle('is-dimmed', lane !== 'all' && el.dataset.lane !== lane);
        });
      });
    });

    /* 03 Selected Work Monograph Dock Jump */
    var workDockBtns = Array.from(document.querySelectorAll('[data-work-tab]'));
    workDockBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = document.getElementById(btn.dataset.workTab || '');
        if (!target) return;
        workDockBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        if (lenisRef && typeof lenisRef.scrollTo === 'function') {
          lenisRef.scrollTo(target, { offset: -92 });
        } else {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    /* 03 Socio Craftco Mini-Browser Switcher */
    var studioTabs = Array.from(document.querySelectorAll('[data-studio]'));
    var studioHead = document.getElementById('studio-headline');
    var studioSub = document.getElementById('studio-sub');
    var STUDIO_MODES = {
      web: { head: 'BUILD. GROW. <em>TOGETHER.</em>', sub: 'Websites · Razorpay · Conversion Architecture' },
      apps: { head: 'NATIVE. PRIVATE. <em>FAST.</em>', sub: 'Kotlin & Jetpack Compose · SwiftUI · Room DB' },
      ai: { head: 'SMART. AGENTS. <em>24/7.</em>', sub: 'WhatsApp & Web AI Agents · Google Sheets Ops' }
    };
    studioTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var m = STUDIO_MODES[tab.dataset.studio] || STUDIO_MODES.web;
        studioTabs.forEach(function (t) { t.classList.remove('is-active'); });
        tab.classList.add('is-active');
        if (studioHead) studioHead.innerHTML = m.head;
        if (studioSub) studioSub.textContent = m.sub;
      });
    });

    /* 03 Veya Bilingual Live Preview */
    var vlangBtns = Array.from(document.querySelectorAll('[data-vlang]'));
    var vReadout = document.getElementById('veya-demo-readout');
    vlangBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        vlangBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        if (vReadout) {
          vReadout.textContent = btn.dataset.vlang === 'hi'
            ? '₹1,420 आज खर्च के लिए सुरक्षित · 0 क्लाउड कॉल'
            : '₹1,420 safe to spend today · 0 cloud logins';
        }
      });
    });

    /* 03 Mohbatti 9-Scent Explorer */
    var scentBtns = Array.from(document.querySelectorAll('.scent-pill[data-scent]'));
    var scentLive = document.getElementById('scent-note-live');
    var scentCounter = document.getElementById('scent-counter');
    scentBtns.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        scentBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        if (scentLive) scentLive.textContent = btn.dataset.scent;
        if (scentCounter) {
          scentCounter.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(scentBtns.length).padStart(2, '0');
        }
      });
    });

    /* 03 Focusly Face-Down Simulator */
    var focusBtn = document.getElementById('focus-sim-btn');
    var focusPhone = document.getElementById('focus-main-phone');
    var focusReadout = document.getElementById('focus-timer-readout');
    if (focusBtn && focusPhone && focusReadout) {
      var secs = 1500;
      var timerId = null;
      function fmt(s) {
        var m = Math.floor(s / 60), rem = s % 60;
        return String(m).padStart(2, '0') + ':' + String(rem).padStart(2, '0');
      }
      focusBtn.addEventListener('click', function () {
        var running = focusPhone.classList.toggle('is-facedown');
        focusBtn.classList.toggle('is-running', running);
        if (running) {
          focusBtn.textContent = 'Pick phone up ↑';
          focusReadout.textContent = 'FOCUSING · ' + fmt(secs);
          timerId = setInterval(function () {
            if (secs > 0) secs--;
            focusReadout.textContent = 'FOCUSING · ' + fmt(secs);
          }, 1000);
        } else {
          clearInterval(timerId);
          timerId = null;
          focusBtn.textContent = 'Flip phone face-down ↓';
          focusReadout.textContent = 'PAUSED · ' + fmt(secs);
        }
      });
    }
  }

  /* ============ 6. GSAP + SCROLLTRIGGER + LENIS CHOREOGRAPHY ============ */
  function splitWords(el) {
    if (el.dataset.split) return Array.from(el.querySelectorAll('.rv > span'));
    var tmp = document.createElement('div');
    tmp.innerHTML = el.innerHTML;
    var out = [];
    function walk(node, target) {
      node.childNodes.forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/);
          parts.forEach(function (p) {
            if (p.trim() === '') {
              target.appendChild(document.createTextNode(p));
              return;
            }
            var w = document.createElement('span');
            w.className = 'rv';
            var inner = document.createElement('span');
            inner.textContent = p;
            w.appendChild(inner);
            target.appendChild(w);
            out.push(inner);
          });
        } else if (n.nodeType === 1) {
          var c = n.cloneNode(false);
          target.appendChild(c);
          walk(n, c);
        }
      });
    }
    el.innerHTML = '';
    walk(tmp, el);
    el.dataset.split = '1';
    return out;
  }

  function initMotion() {
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
      revealFallback('GSAP unavailable');
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    gsap.config({ nullTargetWarn: false });

    var lenis = null;
    if (!RM && typeof window.Lenis !== 'undefined') {
      try {
        lenis = new Lenis({
          duration: 1.2,
          easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
          smoothWheel: true
        });
        if (window.__setPortfolioLenis) window.__setPortfolioLenis(lenis);
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
        gsap.ticker.lagSmoothing(0);
      } catch (e) {
        lenis = null;
      }
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var href = a.getAttribute('href');
        var target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        if (a.classList.contains('nav-link')) {
          document.querySelectorAll('.nav-link').forEach(function (lnk) {
            lnk.classList.toggle('active', lnk.getAttribute('href') === href);
          });
        }
        if (lenis) lenis.scrollTo(target, { offset: -20 });
        else target.scrollIntoView({ behavior: 'smooth' });
      });
    });

    gsap.to('.scroll-progress', {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.25 }
    });

    var header = document.getElementById('site-header');
    if (header) {
      ScrollTrigger.create({
        trigger: '.hero', start: 'bottom 120px',
        onEnter: function () { header.classList.add('scrolled'); },
        onLeaveBack: function () { header.classList.remove('scrolled'); }
      });
    }

    var hudText = document.getElementById('hud-text');
    var navLinks = Array.from(document.querySelectorAll('.header nav .nav-link, .mobile-nav .nav-link'));
    document.querySelectorAll('[data-chapter]').forEach(function (sec) {
      ScrollTrigger.create({
        trigger: sec, start: 'top 50%', end: 'bottom 50%',
        onToggle: function (self) {
          if (!self.isActive) return;
          if (hudText) hudText.textContent = sec.dataset.chapter;
          var targetId = sec.id === 'intro' ? 'home' : sec.id;
          navLinks.forEach(function (lnk) {
            lnk.classList.toggle('active', lnk.getAttribute('href') === '#' + targetId);
          });
        }
      });
    });

    var rot = document.getElementById('hero-rot');
    if (rot && !RM) {
      var phrases = [
        'building Socio Craftco & client sites.',
        'shipping Veya across iOS & Android.',
        'preparing for CA Foundation & CFA.',
        'modernising Hill Wave.'
      ];
      var idx = 0;
      setInterval(function () {
        idx = (idx + 1) % phrases.length;
        gsap.to(rot, {
          y: -12, opacity: 0, duration: 0.26, ease: 'power2.in',
          onComplete: function () {
            rot.textContent = phrases[idx];
            gsap.fromTo(rot, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: 'expo.out' });
          }
        });
      }, 3000);
    }

    function runHeroEntrance() {
      var tl = gsap.timeline();
      tl.to('.word-mask > span', { y: 0, duration: 1.15, ease: 'expo.out' }, 0)
        .to('.img-curtain', { scaleY: 0, duration: 1.05, ease: 'expo.inOut' }, 0.08)
        .from('.hero-fade', { y: 16, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' }, 0.1)
        .from('.hero-stagger', { y: 24, opacity: 0, duration: 0.85, stagger: 0.08, ease: 'expo.out', clearProps: 'transform' }, 0.18)
        .from('.hero .badge-pill, .hero-seal, .hero-portrait-badge', {
          y: 16, opacity: 0, duration: 0.75, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity'
        }, 0.26);

      document.querySelectorAll('.scribble-path').forEach(function (p) {
        var len = p.getTotalLength ? p.getTotalLength() : 420;
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(p, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out' }, 0.55);
      });
    }

    function buildScrollAnimations() {
      gsap.utils.toArray('[data-reveal]').forEach(function (el) {
        var spans = splitWords(el);
        gsap.to(spans, {
          y: 0, duration: 0.95, stagger: 0.03, ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      });

      gsap.utils.toArray('.bg-numeral').forEach(function (num) {
        gsap.fromTo(num, { yPercent: 18 }, {
          yPercent: -18, ease: 'none',
          scrollTrigger: { trigger: num.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.7 }
        });
      });

      gsap.to('.polaroid.portrait', {
        y: -24, rotation: 1.5, ease: 'none',
        scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'bottom top', scrub: 0.8 }
      });
      gsap.to('.polaroid.win', {
        y: 20, rotation: -1.5, ease: 'none',
        scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'bottom top', scrub: 0.8 }
      });

      gsap.utils.toArray('.dossier-card, .work-case, .play-card, .horizon-step, .mesa-calibration, .contact-card').forEach(function (el) {
        gsap.from(el, {
          y: 28, opacity: 0, duration: 0.75, ease: 'expo.out', clearProps: 'all',
          scrollTrigger: { trigger: el, start: 'top 98%', once: true }
        });
      });

      /* Selected Work Dock Scroll Sync */
      var workCases = Array.from(document.querySelectorAll('.work-case[id]'));
      var dockBtnsScroll = Array.from(document.querySelectorAll('[data-work-tab]'));
      workCases.forEach(function (wc) {
        ScrollTrigger.create({
          trigger: wc, start: 'top 52%', end: 'bottom 48%',
          onToggle: function (self) {
            if (!self.isActive) return;
            dockBtnsScroll.forEach(function (b) {
              b.classList.toggle('is-active', b.dataset.workTab === wc.id);
            });
          }
        });
      });

      /* 05 Becoming Horizon Observatory (Scroll + Click Sync) */
      var hPills = Array.from(document.querySelectorAll('[data-horizon-btn]'));
      var hNodes = Array.from(document.querySelectorAll('[data-horizon-node]'));
      var hSteps = Array.from(document.querySelectorAll('[data-horizon-step]'));
      var hBadge = document.getElementById('horizon-stage-badge');
      var hNeedle = document.getElementById('horizon-needle');
      var hArc = document.getElementById('horizon-arc');
      var hTag = document.getElementById('horizon-focus-tag');
      var hVehicle = document.getElementById('horizon-vehicle');
      var hStandard = document.getElementById('horizon-standard');

      var HORIZON_STATES = [
        { badge: '01 / FIVE-YEAR COMPASS', angle: -72, offset: 375, tag: 'DISCIPLINE · FINANCE', vehicle: 'CA + All 3 CFA Levels', standard: 'Read books in 1 hr' },
        { badge: '02 / FIVE-YEAR COMPASS', angle: -36, offset: 285, tag: 'DISCIPLINE · PRODUCT', vehicle: 'Veya & Focusly', standard: '0 to 1000s of users' },
        { badge: '03 / FIVE-YEAR COMPASS', angle: 0, offset: 195, tag: 'DISCIPLINE · OPS & SUPPLY', vehicle: 'Mohbatti Playbook', standard: '200%+ cost-side margin' },
        { badge: '04 / FIVE-YEAR COMPASS', angle: 36, offset: 100, tag: 'DISCIPLINE · TRANSFORMATION', vehicle: 'Hill Wave FMCG', standard: 'Digital & route-native' },
        { badge: '05 / FIVE-YEAR COMPASS', angle: 72, offset: 0, tag: 'DISCIPLINE · INSTITUTION', vehicle: 'Compounding Years', standard: 'Founder-independent' }
      ];

      function setHorizon(idx) {
        var st = HORIZON_STATES[idx] || HORIZON_STATES[0];
        hPills.forEach(function (p, i) { p.classList.toggle('is-active', i === idx); });
        hNodes.forEach(function (n, i) { n.classList.toggle('is-active', i === idx); });
        hSteps.forEach(function (s, i) { s.classList.toggle('is-active', i === idx); });
        if (hBadge) hBadge.textContent = st.badge;
        if (hNeedle) hNeedle.setAttribute('transform', 'translate(190, 220) rotate(' + st.angle + ')');
        if (hArc) hArc.style.strokeDashoffset = String(st.offset);
        if (hTag) hTag.textContent = st.tag;
        if (hVehicle) hVehicle.textContent = st.vehicle;
        if (hStandard) hStandard.textContent = st.standard;
      }

      hPills.forEach(function (b) {
        b.addEventListener('click', function () { setHorizon(parseInt(b.dataset.horizonBtn || '0', 10)); });
      });
      hNodes.forEach(function (n) {
        var idx = parseInt(n.dataset.horizonNode || '0', 10);
        n.addEventListener('click', function () { setHorizon(idx); });
        n.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setHorizon(idx); }
        });
      });
      hSteps.forEach(function (step, i) {
        step.addEventListener('click', function () { setHorizon(i); });
        step.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setHorizon(i); }
        });
        ScrollTrigger.create({
          trigger: step, start: 'top 58%', end: 'bottom 42%',
          onEnter: function () { setHorizon(i); },
          onEnterBack: function () { setHorizon(i); }
        });
      });

      document.querySelectorAll('[data-count]').forEach(function (el) {
        var target = parseFloat(el.dataset.count);
        var pre = el.dataset.pre || '';
        var suf = el.dataset.suf || '';
        var dec = parseInt(el.dataset.dec || '0', 10);
        var state = { v: 0 };
        ScrollTrigger.create({
          trigger: el, start: 'top 90%', once: true,
          onEnter: function () {
            gsap.to(state, {
              v: target, duration: 1.6, ease: 'power2.out',
              onUpdate: function () {
                var val = dec ? state.v.toFixed(dec) : Math.floor(state.v);
                el.textContent = pre + val + suf;
              }
            });
          }
        });
      });

      ScrollTrigger.refresh();
    }

    var pre = document.getElementById('preloader');
    if (RM) {
      if (pre) pre.style.display = 'none';
      document.querySelectorAll('.word-mask > span, .rv > span').forEach(function (s) { s.style.transform = 'none'; });
      document.querySelectorAll('.img-curtain').forEach(function (c) { c.style.display = 'none'; });
      buildScrollAnimations();
      return;
    }

    var FAILSAFE = setTimeout(function () {
      if (pre && pre.style.display !== 'none') {
        pre.style.display = 'none';
        runHeroEntrance();
        buildScrollAnimations();
      }
    }, 3400);

    var countEl = document.getElementById('preloader-count');
    var scribEl = document.querySelector('.pre-scribble-path');
    if (scribEl && scribEl.getTotalLength) {
      var sLen = scribEl.getTotalLength();
      gsap.set(scribEl, { strokeDasharray: sLen, strokeDashoffset: sLen });
    }

    var counter = { v: 0 };
    var preTl = gsap.timeline();

    preTl.from('.pre-emblem', { scale: 0.72, opacity: 0, duration: 0.55, ease: 'back.out(1.7)' }, 0)
      .to('.pre-compass', { rotation: 65, duration: 1.25, ease: 'power1.inOut', transformOrigin: '50% 50%' }, 0)
      .to('.pre-ring', { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 0.05)
      .to('.pre-star', { rotation: 180, duration: 1.15, ease: 'power2.inOut', transformOrigin: '50% 50%' }, 0.05)
      .to('.preloader-title span', { y: 0, duration: 0.65, stagger: 0.028, ease: 'expo.out' }, 0.08)
      .to('.preloader-sub', { opacity: 1, duration: 0.45, ease: 'power2.out' }, 0.22)
      .to('.pre-scribble-path', { strokeDashoffset: 0, duration: 0.65, ease: 'power2.out' }, 0.34)
      .to('#pre-reel-track', { y: -30, duration: 0.24, ease: 'power3.inOut' }, 0.24)
      .to('#pre-reel-track', { y: -60, duration: 0.24, ease: 'power3.inOut' }, 0.52)
      .to('#pre-reel-track', { y: -90, duration: 0.24, ease: 'power3.inOut' }, 0.80)
      .to('#pre-reel-track', { y: -120, duration: 0.24, ease: 'power3.inOut' }, 1.04)
      .to('#preloader-bar', { width: '100%', duration: 1.12, ease: 'power2.inOut' }, 0.08)
      .to(counter, {
        v: 100, duration: 1.12, ease: 'power2.inOut',
        onUpdate: function () {
          if (countEl) countEl.textContent = String(Math.floor(counter.v)).padStart(3, '0');
        }
      }, 0.08)
      .to('.preloader-inner, .pre-corners, .pre-footer', {
        opacity: 0, y: -18, duration: 0.34, ease: 'power2.in'
      }, 1.28)
      .call(runHeroEntrance, [], 1.32)
      .to('.pre-blind', {
        yPercent: -100, duration: 0.82, stagger: 0.055, ease: 'expo.inOut',
        onComplete: function () {
          clearTimeout(FAILSAFE);
          if (pre) pre.style.display = 'none';
          buildScrollAnimations();
        }
      }, 1.36);
  }

  function initEagerImages() {
    var refreshTimer = null;
    function bumpRefresh() {
      if (typeof window.ScrollTrigger === 'undefined') return;
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(function () { window.ScrollTrigger.refresh(); }, 120);
    }
    document.querySelectorAll('img').forEach(function (img) {
      img.loading = 'eager';
      if (img.complete) return;
      img.addEventListener('load', bumpRefresh, { once: true });
      img.addEventListener('error', bumpRefresh, { once: true });
    });
    var extra = new Image();
    extra.src = 'assets/pitch.jpg';
    window.addEventListener('load', bumpRefresh, { once: true });
  }

  window.addEventListener('DOMContentLoaded', function () {
    initEagerImages();
    init3DScene();
    initCursor();
    init3DTilt();
    initMagnetic();
    initInteractions();
    initMotion();
  });
})();
