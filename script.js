document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];

  const places = {
    paris: {
      title: 'პარიზი, საფრანგეთი',
      img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=70',
      text: 'პარიზი ხელოვნების, მოდისა და რომანტიკის დედაქალაქია. გაისეირნე სენის სანაპიროზე და დატკბი კრუასანით.',
      list: ['ეიფელის კოშკი', 'ლუვრის მუზეუმი', 'მონმარტრი და საკრე-კიორი', 'სენის მდინარეზე კრუიზი']
    },
    rome: {
      title: 'რომი, იტალია',
      img: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=70',
      text: 'რომი ცოცხალი მუზეუმია ღია ცის ქვეშ. ანტიკური ნანგრევები, შადრევნები და იტალიური სამზარეულო ერთად.',
      list: ['კოლიზეუმი', 'ტრევის შადრევანი', 'ვატიკანი და წმ. პეტრეს ბაზილიკა', 'ტრასტევერეს ვიწრო ქუჩები']
    },
    bali: {
      title: 'ბალი, ინდონეზია',
      img: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=70',
      text: 'ბალი სიმშვიდისა და ბუნების კუნძულია: ბრინჯის ტერასები, ჯუნგლები, ტაძრები და ოკეანის ზღვარი.',
      list: ['უბუდი და ბრინჯის ტერასები', 'ულუვატუს ტაძარი', 'სერფინგი კუტაში', 'ჩასვლა სანაპიროზე მზის ჩასვლისას']
    }
  };

  const toast = $('#toast');
  let toastTimer;
  const showToast = msg => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  };

  /* Header, active link, back-to-top */
  const header = $('#header'), toTop = $('#toTop');
  const sections = $$('section[id]'), links = $$('.nav-link');
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 60);
    toTop.classList.toggle('show', y > 600);
    let current = 'home';
    sections.forEach(s => { if (y >= s.offsetTop - 200) current = s.id; });
    links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* Mobile menu */
  const burger = $('#burger'), nav = $('#nav');
  const closeMenu = () => { burger.classList.remove('open'); nav.classList.remove('open'); };
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    nav.classList.toggle('open');
  });
  links.forEach(l => l.addEventListener('click', closeMenu));

  /* Scroll reveal */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  $$('.reveal').forEach((el, i) => {
    el.style.transitionDelay = (i % 3) * 0.12 + 's';
    io.observe(el);
  });

  /* Counters */
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, target = +el.dataset.count;
      const start = performance.now(), dur = 1800;
      const tick = now => {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.floor(target * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target.toLocaleString('en-US') + '+';
      };
      requestAnimationFrame(tick);
      counterIO.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => counterIO.observe(el));

  /* Hero parallax */
  const hero = $('.hero');
  hero.addEventListener('mousemove', e => {
    const x = (e.clientX / innerWidth - 0.5) * 40;
    const y = (e.clientY / innerHeight - 0.5) * 40;
    $$('.orb').forEach((o, i) => {
      const k = (i + 1) * 0.6;
      o.style.transform = `translate(${x * k}px, ${y * k}px)`;
    });
  });

  /* Favorites */
  let favs = [];
  try { favs = JSON.parse(localStorage.getItem('elsewhere-favs')) || []; } catch (e) { favs = []; }
  const favCount = $('#favCount'), favBadge = $('#favBadge');
  const names = { paris: 'პარიზი', rome: 'რომი', bali: 'ბალი' };

  const renderFavs = () => {
    favCount.textContent = favs.length;
    $$('.heart').forEach(h => h.classList.toggle('active', favs.includes(h.dataset.id)));
    updateModalFav();
    try { localStorage.setItem('elsewhere-favs', JSON.stringify(favs)); } catch (e) {}
  };
  const toggleFav = id => {
    if (favs.includes(id)) {
      favs = favs.filter(f => f !== id);
      showToast(`${names[id]} ამოღებულია რჩეულებიდან`);
    } else {
      favs.push(id);
      showToast(`♥ ${names[id]} დაემატა რჩეულებს`);
    }
    favBadge.classList.remove('bump');
    void favBadge.offsetWidth;
    favBadge.classList.add('bump');
    renderFavs();
  };
  $$('.heart').forEach(h => h.addEventListener('click', e => {
    e.stopPropagation();
    toggleFav(h.dataset.id);
  }));
  favBadge.addEventListener('click', () => {
    showToast(favs.length ? 'რჩეულები: ' + favs.map(f => names[f]).join(', ') : 'რჩეულების სია ჯერ ცარიელია');
  });

  /* Modal */
  const modal = $('#modal'), modalFav = $('#modalFav');
  let currentId = null;
  function updateModalFav() {
    if (!currentId) return;
    modalFav.textContent = favs.includes(currentId) ? '♥ რჩეულებშია' : '♡ რჩეულებში დამატება';
  }
  const openModal = id => {
    const p = places[id];
    if (!p) return;
    currentId = id;
    $('#modalImg').style.backgroundImage = `url('${p.img}')`;
    $('#modalTitle').textContent = p.title;
    $('#modalText').textContent = p.text;
    $('#modalList').innerHTML = p.list.map(i => `<li>${i}</li>`).join('');
    updateModalFav();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };
  const closeModal = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };
  $$('.open-modal').forEach(b => b.addEventListener('click', () => openModal(b.dataset.id)));
  $$('.card-img').forEach(c => c.addEventListener('click', () => openModal(c.closest('.card').dataset.id)));
  $('#modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  modalFav.addEventListener('click', () => toggleFav(currentId));

  /* Random picker */
  $('#randomBtn').addEventListener('click', () => {
    const ids = Object.keys(places);
    openModal(ids[Math.floor(Math.random() * ids.length)]);
    showToast('✈ შენი შემდეგი მიმართულება!');
  });

  /* Contact form */
  const form = $('#contactForm');
  const fields = {
    name: { el: $('#name'), err: $('#nameErr'), check: v => v.trim().length >= 2 || 'შეიყვანე სახელი (მინიმუმ 2 სიმბოლო)' },
    email: { el: $('#email'), err: $('#emailErr'), check: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'შეიყვანე სწორი ელფოსტა' },
    message: { el: $('#message'), err: $('#msgErr'), check: v => v.trim().length >= 10 || 'შეტყობინება ძალიან მოკლეა (მინიმუმ 10 სიმბოლო)' }
  };
  const validate = f => {
    const r = f.check(f.el.value);
    f.err.textContent = r === true ? '' : r;
    f.el.classList.toggle('invalid', r !== true);
    return r === true;
  };
  Object.values(fields).forEach(f => f.el.addEventListener('input', () => validate(f)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = Object.values(fields).map(validate).every(Boolean);
    const success = $('#success');
    if (!ok) { success.textContent = ''; return; }
    success.textContent = `გმადლობთ, ${fields.name.el.value.trim()}! შეტყობინება გაიგზავნა ✓`;
    showToast('შეტყობინება წარმატებით გაიგზავნა');
    form.reset();
  });

  /* Footer year */
  $('#year').textContent = new Date().getFullYear();

  renderFavs();
});