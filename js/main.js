// Preloader
window.addEventListener('load', () => {
  const preloader = document.querySelector('.preloader');
  if (preloader) {
    setTimeout(() => preloader.classList.add('hidden'), 500);
    setTimeout(() => preloader.style.display = 'none', 1100);
  }
});

// Navigation
(function() {
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  const nav = document.querySelector('.nav');

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('open');
      document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });
  }

  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const current = window.pageYOffset;
    if (current > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
    lastScroll = current;
  });

  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    if (link.getAttribute('href') === page) link.classList.add('active');
  });
})();

// GSAP Scroll Animations
(function() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  gsap.utils.toArray('.reveal').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, y: 50 },
      {
        opacity: 1, y: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });

  gsap.utils.toArray('.reveal-left').forEach(el => {
    gsap.fromTo(el, { opacity: 0, x: -60 }, {
      opacity: 1, x: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
    });
  });

  gsap.utils.toArray('.reveal-right').forEach(el => {
    gsap.fromTo(el, { opacity: 0, x: 60 }, {
      opacity: 1, x: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
    });
  });

  gsap.utils.toArray('.reveal-scale').forEach(el => {
    gsap.fromTo(el, { opacity: 0, scale: 0.85 }, {
      opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
    });
  });

  gsap.utils.toArray('.stagger-children').forEach(parent => {
    const children = parent.children;
    gsap.fromTo(children,
      { opacity: 0, y: 30 },
      {
        opacity: 1, y: 0, duration: 0.6, stagger: 0.12, ease: 'power2.out',
        scrollTrigger: { trigger: parent, start: 'top 85%', toggleActions: 'play none none reverse' },
      }
    );
  });

  // Counters
  gsap.utils.toArray('.count-up').forEach(el => {
    const target = parseFloat(el.dataset.target) || 0;
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';

    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      onEnter: () => {
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 2.2,
          ease: 'power2.out',
          onUpdate: () => {
            const v = obj.val;
            if (Number.isInteger(target)) {
              el.textContent = prefix + Math.round(v).toString() + suffix;
            } else {
              el.textContent = prefix + v.toFixed(1) + suffix;
            }
          },
        });
      },
      once: true,
    });
  });
})();

// Configurator
(function() {
  const result = document.querySelector('.config-result');
  if (!result) return;

  const prices = { rigid: 100, flex: 160, 'rigid-flex': 220 };
  const layerM = { 2: 1, 4: 1.35, 6: 1.7, 8: 2.2, 12: 3.0, 16: 3.8 };
  const qtyM = { 10: 1, 50: 0.8, 100: 0.6, 500: 0.45, 1000: 0.35 };

  let sel = { type: 'rigid', layers: '4', qty: '100' };

  const priceEl = result.querySelector('.price');
  const detailEl = result.querySelector('.config-detail');

  function updatePrice() {
    const base = prices[sel.type] || 100;
    const lm = layerM[sel.layers] || 1.35;
    const qm = qtyM[sel.qty] || 0.6;
    const total = Math.round(base * lm * qm * parseInt(sel.qty));
    priceEl.textContent = '$' + total.toLocaleString();
    detailEl.textContent = `${sel.type} | ${sel.layers} layers | Qty: ${sel.qty}`;
  }

  document.querySelectorAll('.config-option').forEach(opt => {
    opt.addEventListener('click', () => {
      const g = opt.dataset.group;
      const v = opt.dataset.value;
      sel[g] = v;
      document.querySelectorAll(`[data-group="${g}"]`).forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      updatePrice();
    });
  });

  document.querySelector('[data-group="type"][data-value="rigid"]')?.classList.add('selected');
  document.querySelector('[data-group="layers"][data-value="4"]')?.classList.add('selected');
  document.querySelector('[data-group="qty"][data-value="100"]')?.classList.add('selected');
  updatePrice();
})();

// Filter tabs
(function() {
  const tabs = document.querySelectorAll('.filter-tab');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;
      document.querySelectorAll('.career-item').forEach(item => {
        const cat = item.dataset.category;
        item.style.display = (filter === 'all' || cat === filter) ? 'flex' : 'none';
      });
    });
  });
})();

// Form submission via mailto:
document.querySelectorAll('.contact-form').forEach(form => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = data.get('name') || '';
    const email = data.get('email') || '';
    const org = data.get('org') || '';
    const subject = data.get('subject') || 'General Inquiry';
    const message = data.get('message') || '';

    const bodyLines = [
      'Name: ' + name,
      'Email: ' + email,
      'Organisation: ' + org,
      '',
      message,
    ];

    const mailto = 'mailto:info@arks.in?subject=' + encodeURIComponent('[ARKS Inquiry] ' + subject) + '&body=' + encodeURIComponent(bodyLines.join('\n'));
    window.location.href = mailto;
  });
});
