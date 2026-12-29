(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var EMAIL = 'michaelbeda86@gmail.com';
  var WHATSAPP = '255755143658';   // country code first, digits only

  /* ---------- Theme ---------- */
  var themeToggle = $('theme-toggle');
  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

  function currentTheme() {
    return root.dataset.theme || (prefersDark.matches ? 'dark' : 'light');
  }
  function showTheme() {
    var theme = currentTheme();
    root.dataset.shownTheme = theme;
    themeToggle.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' theme');
  }
  themeToggle.addEventListener('click', function () {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    showTheme();
  });
  prefersDark.addEventListener('change', showTheme);
  showTheme();

  /* ---------- Phone menu ---------- */
  var menuToggle = $('menu-toggle');
  var nav = $('nav');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
    // Keep keyboard focus out of the page hidden behind the menu.
    $('main').inert = open;
    document.querySelector('.footer').inert = open;
  }
  menuToggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuToggle.focus(); }
  });
  window.matchMedia('(min-width: 801px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });

  /* ---------- Mark the current section in the menu ---------- */
  if ('IntersectionObserver' in window) {
    var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        links.forEach(function (link) {
          if (link.getAttribute('href') !== '#' + entry.target.id) return;
          if (entry.isIntersecting) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -54% 0px' });
    links.forEach(function (link) { spy.observe(document.querySelector(link.getAttribute('href'))); });
  }

  /* ---------- Wires: they swing when the pointer crosses them ---------- */
  (function () {
    var svg = $('wires');
    var hero = $('hero');
    var wires = Array.prototype.map.call(svg.querySelectorAll('path'), function (path) {
      var n = path.getAttribute('d').match(/-?[\d.]+/g).map(Number);
      return { path: path, x0: n[0], y0: n[1], cx: n[2], cy: n[3], x1: n[4], y1: n[5], push: 0, start: 0, side: 0 };
    });
    var running = false;
    var lastTime = 0;

    // Height of a wire at a given x. Each is a quadratic curve that runs right to left.
    function heightAt(w, x) {
      var a = w.x0 - 2 * w.cx + w.x1, b = 2 * (w.cx - w.x0), c = w.x0 - x;
      var t = Math.abs(a) < 1e-6 ? -c / b : (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a);
      return (1 - t) * (1 - t) * w.y0 + 2 * (1 - t) * t * w.cy + t * t * w.y1;
    }

    function draw(now) {
      running = false;
      wires.forEach(function (w) {
        if (!w.push) return;
        var s = Math.max(0, (now - w.start) / 1000);
        var swing = w.push * Math.exp(-2.2 * s) * Math.sin(s * 21);
        if (s > 2.4) { w.push = 0; swing = 0; } else { running = true; }
        w.path.setAttribute('d', 'M' + w.x0 + ' ' + w.y0 + 'Q' + w.cx + ' ' + (w.cy + swing).toFixed(2) + ' ' + w.x1 + ' ' + w.y1);
      });
      if (running) requestAnimationFrame(draw);
    }

    hero.addEventListener('pointermove', function (e) {
      if (reduceMotion.matches || e.pointerType === 'touch') return;
      var m = svg.getScreenCTM();
      if (!m) return;
      var x = (e.clientX - m.e) / m.a, y = (e.clientY - m.f) / m.d;
      var fresh = e.timeStamp - lastTime > 200;   // came back after a pause: don't count it as a crossing
      lastTime = e.timeStamp;
      wires.forEach(function (w) {
        if (x >= 0) { w.side = 0; return; }
        var side = y < heightAt(w, x) ? -1 : 1;
        if (!fresh && w.side && side !== w.side) {
          w.push = side * Math.min(70, 25 + Math.abs(e.movementY || 0) * 3);
          w.start = performance.now();
          if (!running) { running = true; requestAnimationFrame(draw); }
        }
        w.side = side;
      });
    });
  })();

  /* ---------- RigrosTech: English / Kiswahili ---------- */
  (function () {
    var group = $('rigros-lang');
    var phone = $('rigros-phone');
    var views = {
      en: { src: 'images/work/rigrostech-phone-en.webp', alt: phone.alt },
      sw: { src: 'images/work/rigrostech-phone-sw.webp', alt: 'RigrosTech on a phone in Kiswahili: “Umeme upo. Mitandao hai. Kazi salama.”' }
    };
    group.hidden = false;
    group.addEventListener('click', function (e) {
      var button = e.target.closest('button');
      if (!button) return;
      var view = views[button.dataset.lang];
      phone.src = view.src;
      phone.alt = view.alt;
      Array.prototype.forEach.call(group.children, function (b) { b.setAttribute('aria-pressed', String(b === button)); });
    });
  })();

  /* ---------- Andy Sparkle: wipe the dust ---------- */
  (function () {
    var wipe = $('wipe');
    var slider = wipe.querySelector('input');
    function move() {
      wipe.style.setProperty('--x', slider.value + '%');
      slider.setAttribute('aria-valuetext', slider.value + '% clean');
    }
    slider.addEventListener('input', move);
    move();   // the browser may have restored an earlier position
  })();

  /* ---------- Nyaissa stock demo ----------
     Same rules as the Laravel app: a sale lowers the stock, a sale without
     enough stock is refused, and stock < reorder level puts it on the order list. */
  (function () {
    var rows = Array.prototype.map.call(document.querySelectorAll('#stock-demo tbody tr'), function (tr) {
      return {
        name: tr.dataset.name, first: +tr.dataset.stock, stock: +tr.dataset.stock, min: +tr.dataset.min,
        count: tr.querySelector('.demo__count'), button: tr.querySelector('button')
      };
    });
    var orders = $('stock-orders');
    var status = $('stock-status');
    var idle = status.textContent;

    function render(added) {
      orders.textContent = '';
      rows.forEach(function (row) {
        var low = row.stock < row.min;
        row.count.textContent = row.stock;
        row.count.classList.toggle('is-low', low);
        if (!low) return;
        var li = document.createElement('li');
        var left = document.createElement('span');
        left.textContent = row.stock + ' left';
        li.append(row.name + ' ', left);
        if (row === added) li.className = 'is-new';
        orders.append(li);
      });
    }

    rows.forEach(function (row) {
      row.button.addEventListener('click', function () {
        if (row.stock < 1) {
          status.textContent = 'Not enough stock available for this product.';
          return;
        }
        var wasLow = row.stock < row.min;
        row.stock -= 1;
        var joined = !wasLow && row.stock < row.min;
        render(joined ? row : null);
        status.textContent = row.name + ' sold, ' + row.stock + ' left.' + (joined ? ' Added to the order list.' : '');
      });
    });
    $('stock-reset').addEventListener('click', function () {
      rows.forEach(function (row) { row.stock = row.first; });
      render();
      status.textContent = idle;
    });
  })();

  /* ---------- Copying ---------- */
  function copy(text) {
    if (!navigator.clipboard) return Promise.reject(new Error('Clipboard unavailable'));
    return navigator.clipboard.writeText(text);
  }

  $('copy-email').addEventListener('click', function () {
    var button = this;
    function say(label, spoken) {
      button.textContent = label;
      $('copy-status').textContent = spoken;
      setTimeout(function () { button.textContent = 'Copy email address'; }, 2500);
    }
    copy(EMAIL).then(
      function () { say('Copied', 'Email address copied.'); },
      function () { say('Couldn’t copy. Select the address above.', 'Couldn’t copy. Select the address above.'); }
    );
  });

  /* ---------- Enquiry ---------- */
  (function () {
    var form = $('enquiry');
    var body = $('enquiry-body');
    var label = $('enquiry-label');
    var status = $('enquiry-status');
    var idle = status.textContent;
    var questions = {
      'A website': 'What does your business do, and what should the website help with?',
      'An online shop': 'What do you sell, and roughly how many products?',
      'A stock or business system': 'What do you keep track of today, and how?',
      'A mobile app': 'Who will use the app, and what should they be able to do?',
      'A job opportunity': 'What is the role, and where is it based?'
    };

    function choice() { return form.querySelector('input[name="subject"]:checked').value; }
    function message() {
      var need = choice();
      var opening = need === 'A job opportunity'
        ? 'I am writing about a job opportunity.'
        : 'I need ' + need.charAt(0).toLowerCase() + need.slice(1) + '.';
      var details = body.value.trim();
      return 'Hello Michael,\n\n' + opening + (details ? '\n\n' + details : '') + '\n';
    }
    function update() { label.textContent = questions[choice()]; status.textContent = idle; }

    form.addEventListener('change', function (e) { if (e.target.name === 'subject') update(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      window.location.href = 'mailto:' + EMAIL +
        '?subject=' + encodeURIComponent(choice()) +
        '&body=' + encodeURIComponent(message().replace(/\n/g, '\r\n'));
      status.textContent = 'If your email app did not open, copy the message and send it to ' + EMAIL + '.';
    });
    $('send-whatsapp').addEventListener('click', function () {
      window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(message().trim()), '_blank', 'noopener');
    });
    $('copy-message').addEventListener('click', function () {
      copy(message()).then(
        function () { status.textContent = 'Message copied. Send it to ' + EMAIL + '.'; },
        function () { status.textContent = 'Couldn’t copy the message. Please write to ' + EMAIL + '.'; }
      );
    });
    update();   // the browser may have restored an earlier choice
  })();

  $('year').textContent = new Date().getFullYear();
})();
