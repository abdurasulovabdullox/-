/* ============================================================================
   app.jsx — UI layer (React via Babel). Renders the scrolling HTML, then wires
   Lenis smooth-scroll + GSAP ScrollTrigger that drive window.PortfolioScene.
   Kept strictly separate from the WebGL pipeline in scene.js.
   ========================================================================== */
const { useEffect, useRef, useState } = React;

/* ---- résumé-sourced content ------------------------------------------- */
const SKILLS = [
  'React / Next.js', 'TypeScript / JavaScript', 'HTML5 / CSS3', 'Tailwind CSS',
  'Адаптивная вёрстка', 'Context API / Hooks', 'REST API', 'Git / GitHub',
];

const PROJECTS = [
  {
    n: '01', year: '2025 — 2026', slot: 'proj-ecom',
    title: 'E-commerce платформа — текстильный бренд',
    blurb: 'Полноценный интернет-магазин для текстильного бренда: CRUD, поиск и фильтрация, админ-панель. Проработал структуру компонентов, состояния, обработку загрузки и ошибок для продакшена.',
    tags: ['React + Vite', 'Tailwind', 'React Router v6', 'Context API', 'Vercel'],
    ph: 'Витрина / Админка',
  },
  {
    n: '02', year: '2025 — 2026', slot: 'proj-tma',
    title: 'Telegram Mini App (TMA)',
    blurb: 'Клиентское приложение внутри Telegram. Собрал интерфейс мини-аппа и связал его с REST API, с авторизацией через Telegram initData и JWT.',
    tags: ['React', 'REST API', 'Telegram initData', 'JWT'],
    ph: 'Клиент внутри Telegram',
  },
  {
    n: '03', year: '2026 — сейчас', slot: 'proj-teach',
    title: 'Преподаватель и наставник по программированию',
    blurb: 'Обучаю основам JavaScript студентов разного уровня: проверка заданий, разбор решений и индивидуальное менторство на русском и узбекском.',
    tags: ['JavaScript', 'Программа', 'Менторство', 'Aldenaire & Partners'],
    ph: 'Преподавание / Менторство',
  },
];

const LANGS = [
  ['Русский', 'Родной'], ['Узбекский', 'Родной'], ['Английский', 'Средний'],
];

/* ---- split helper: wrap each character for stagger reveal -------------- */
function Chars({ text, cls = '' }) {
  return (
    <span className={cls} aria-label={text}>
      {text.split('').map((c, i) => (
        <span className="char" key={i} aria-hidden="true">{c === ' ' ? ' ' : c}</span>
      ))}
    </span>
  );
}

function Nav() {
  return (
    <nav className="nav">
      <a className="brand" href="#hero">ABDULLOH<small> /dev</small></a>
      <div className="nav-links">
        <a href="#about">Обо мне</a>
        <a href="#work">Проекты</a>
        <a href="#contact">Контакты</a>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section id="hero" data-section="0">
      <span className="sec-index">001 / ГЛАВНАЯ</span>
      <div data-reveal className="kicker" style={{ marginBottom: 'clamp(18px,3vh,34px)' }}>
        Frontend-разработчик — Ташкент, UZ
      </div>
      <h1 className="hero-h1">
        <span className="line"><span className="word grad" data-line>Создаю</span></span>
        <span className="line"><span className="word outline" data-line>цифровые</span></span>
        <span className="line"><span className="word grad" data-line>миры</span></span>
      </h1>
      <p className="hero-sub" data-reveal>
        <b>Абдурасулов Абдуллох</b> — frontend-разработчик, специализируюсь на React,
        Next.js и TypeScript. Проектирую и выпускаю чистые, адаптивные и доступные
        интерфейсы — от архитектуры компонентов до граничных случаев.
      </p>

      <div className="hero-meta">
        <div className="col">
          <span className="scroll-cue"><span className="dot"></span> Листайте вниз</span>
        </div>
        <div className="col" style={{ textAlign: 'right', alignItems: 'flex-end' }}>
          <span>С <b>2023</b> — CoddyCamp</span>
          <span>Открыт к <b>frontend</b>-работе</span>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" data-section="1">
      <span className="sec-index">002 / ОБО МНЕ</span>
      <div data-reveal className="kicker">Разработчик</div>
      <div className="about-grid">
        <div>
          <p className="about-lead" data-reveal>
            Я создаю <em>production-ready</em> интерфейсы — продумываю
            архитектуру, состояния, загрузку, ошибки и граничные случаи.
          </p>
          <div className="meta-row">
            <div className="meta-block" data-reveal>
              <div className="lbl">Образование</div>
              <div className="val">CoddyCamp<span>Веб-разработчик · 2023—2025</span></div>
            </div>
            <div className="meta-block" data-reveal>
              <div className="lbl">Локация</div>
              <div className="val">Ташкент<span>Алмазарский район, UZ</span></div>
            </div>
          </div>
          <div className="meta-row">
            {LANGS.map(([l, v]) => (
              <div className="meta-block" data-reveal key={l}>
                <div className="lbl">{l}</div>
                <div className="val" style={{ fontSize: 14 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="about-body" data-reveal>
            Пишу production-ready код по современным практикам TypeScript и
            уверенно связываю интерфейс с REST API. Помимо разработки преподаю
            основы программирования.
          </p>
          <p className="about-body" data-reveal>
            Свободно работаю на русском и узбекском и забочусь о деталях ремесла —
            микровзаимодействиях, анимации, тех моментах, что делают интерфейс
            продуманным.
          </p>
        </div>
      </div>

      <div className="skills-wrap">
        <div data-reveal className="kicker">Стек и инструменты</div>
        <div className="skills-grid">
          {SKILLS.map((s, i) => (
            <span className="badge" data-badge key={s}>
              <span className="idx">{String(i + 1).padStart(2, '0')}</span>{s}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Work() {
  return (
    <section id="work" data-section="2">
      <div className="work-head">
        <div>
          <div data-reveal className="kicker" style={{ marginBottom: 18 }}>Избранные работы</div>
          <h2 data-reveal>Проекты</h2>
        </div>
        <div className="count" data-reveal>[ 03 — Тяните / листайте → ]</div>
      </div>
      <div className="h-track-viewport">
        <div className="h-track" id="hTrack">
          {PROJECTS.map((p) => (
            <article className="card" key={p.n}>
              <span className="num">{p.n}</span>
              <div className="shot">
                <div className="ph">{p.ph}</div>
                <image-slot id={p.slot} placeholder={'Перетащите скриншот'}></image-slot>
              </div>
              <div className="body">
                <div className="top">
                  <h3>{p.title}</h3>
                  <span className="yr">{p.year}</span>
                </div>
                <p>{p.blurb}</p>
                <div className="tags">
                  {p.tags.map((t) => <span key={t}>{t}</span>)}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const onSubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    const subject = encodeURIComponent('Запрос с портфолио — ' + (f.name.value || ''));
    const body = encodeURIComponent((f.msg.value || '') + '\n\n— ' + (f.name.value || '') + ' (' + (f.email.value || '') + ')');
    window.location.href = `mailto:abdurasulovabdullox81@gmail.com?subject=${subject}&body=${body}`;
  };
  return (
    <section id="contact" data-section="3">
      <span className="sec-index">004 / КОНТАКТЫ</span>
      <div className="contact-inner">
        <div>
          <div data-reveal className="kicker" style={{ marginBottom: 20 }}>Давайте свяжемся</div>
          <h2 className="contact-h2">
            <span data-reveal style={{ display: 'block' }}>Создадим</span>
            <span className="grad" data-reveal style={{ display: 'block' }}>что-то</span>
          </h2>
          <p className="contact-lead" data-reveal>
            Открыт к frontend-вакансиям и фриланс-проектам. Быстрее всего
            со мной можно связаться ниже — или напишите через форму.
          </p>
          <div className="magnet-list">
            <a className="magnet" data-magnet href="mailto:abdurasulovabdullox81@gmail.com">
              <span className="l"><span className="tag">Email</span><span className="v">abdurasulovabdullox81@gmail.com</span></span>
              <span className="arrow">↗</span>
            </a>
            <a className="magnet" data-magnet href="https://github.com/abdurasulovabdullox" target="_blank" rel="noreferrer">
              <span className="l"><span className="tag">GitHub</span><span className="v">@abdurasulovabdullox</span></span>
              <span className="arrow">↗</span>
            </a>
            <a className="magnet" data-magnet href="tel:+998970943770">
              <span className="l"><span className="tag">Телефон</span><span className="v">+998 (97) 094-37-70</span></span>
              <span className="arrow">↗</span>
            </a>
          </div>
        </div>

        <form className="form-card" data-reveal onSubmit={onSubmit}>
          <div className="field">
            <label className="fl" htmlFor="name">Ваше имя</label>
            <input id="name" name="name" type="text" placeholder="Иван Иванов" required />
          </div>
          <div className="field">
            <label className="fl" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" placeholder="ivan@studio.com" required />
          </div>
          <div className="field">
            <label className="fl" htmlFor="msg">Сообщение</label>
            <textarea id="msg" name="msg" placeholder="Расскажите о проекте…"></textarea>
          </div>
          <button className="submit" data-magnet type="submit">Отправить →</button>
          <div className="form-note">Откроет почтовый клиент · отвечаю в течение ~24ч</div>
        </form>
      </div>

      <footer className="foot">
        <span>© 2026 — <b>Абдурасулов Абдуллох</b></span>
        <span>Ташкент, Узбекистан · <b>UTC+5</b></span>
        <span>Создано на <b>React · Three.js · GSAP</b></span>
      </footer>
    </section>
  );
}

function Cursor() {
  return (
    <div className="cursor" id="cursor">
      <div className="ring"></div>
      <div className="dot"></div>
    </div>
  );
}

function App() {
  useEffect(() => {
    // DOM is now mounted — safe to wire the loader + motion layer.
    runLoader();
    startMotion();
  }, []);
  return (
    <>
      <div className="progress" id="progress"></div>
      <Nav />
      <main className="page">
        <Hero />
        <About />
        <Work />
        <Contact />
      </main>
      <Cursor />
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);

/* ========================================================================
   Motion layer — runs once the DOM + scene are both ready.
   ====================================================================== */
function waitForScene() {
  return new Promise((res) => {
    if (window.PortfolioScene) return res();
    window.addEventListener('scene-ready', () => res(), { once: true });
  });
}

async function startMotion() {
  await waitForScene();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = window.PortfolioScene;
  gsap.registerPlugin(ScrollTrigger);

  /* ---- Lenis smooth scroll synced to GSAP ticker --------------------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.body.classList.add('lenis');
    // anchor links → smooth lenis scroll
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const el = document.querySelector(a.getAttribute('href'));
        if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: 0 }); }
      });
    });
  }

  /* ---- progress rail ------------------------------------------------- */
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const p = document.getElementById('progress');
      if (p) p.style.width = (self.progress * 100).toFixed(2) + '%';
    },
  });

  /* ---- hero headline: per-word rise + char sub reveal ---------------- */
  gsap.set('.hero-h1 [data-line]', { yPercent: 115 });
  gsap.to('.hero-h1 [data-line]', {
    yPercent: 0, duration: 1.25, ease: 'expo.out', stagger: 0.12, delay: 0.35,
  });
  gsap.from('#hero [data-reveal]', {
    y: 28, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 0.8,
  });

  /* ---- generic reveal for every other data-reveal block -------------- */
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    if (el.closest('#hero')) return;
    gsap.from(el, {
      y: 36, opacity: 0, duration: 0.95, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  });

  /* ---- skill badges: staggered pop ----------------------------------- */
  gsap.from('[data-badge]', {
    y: 24, opacity: 0, scale: 0.9, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.05,
    scrollTrigger: { trigger: '.skills-grid', start: 'top 85%' },
  });

  /* =====================================================================
     3D choreography — tween the scene's target object per section.
     The render loop in scene.js eases toward these values every frame.
     =================================================================== */

  // SECTION 1 → 2 : scale down + slide left, emit particles
  gsap.to(S.targets, {
    scale: 0.62, posX: 2.0, posY: 0.2, distort: 0.5, freq: 1.9, particleSpread: 1.7,
    spin: 0.4, coreScale: 1.3, hue: 0.4, ease: 'none',
    scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'top top', scrub: 1 },
  });

  // hold through about, then transform for the gallery
  gsap.to(S.targets, {
    scale: 0.9, posX: -2.4, posY: 0, distort: 0.22, freq: 1.2, particleSpread: 1.1,
    spin: 0.9, coreScale: 0.7, hue: 0.0, ease: 'none',
    scrollTrigger: { trigger: '#work', start: 'top bottom', end: 'top center', scrub: 1 },
  });

  // SECTION 3 (work): horizontal scroll of the project track
  const track = document.getElementById('hTrack');
  if (track) {
    const getScroll = () => Math.max(0, track.scrollWidth - window.innerWidth);
    let htween = gsap.to(track, {
      x: () => -getScroll(),
      ease: 'none',
      scrollTrigger: {
        trigger: '#work', start: 'top top', end: () => '+=' + getScroll(),
        pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
      },
    });
    // spin the object faster while corridor scrolls
    gsap.to(S.targets, {
      rotZ: 0.8, distort: 0.3, hue: 0.2, ease: 'none',
      scrollTrigger: {
        trigger: '#work', start: 'top top', end: () => '+=' + getScroll(), scrub: 1,
      },
    });
  }

  // SECTION 4 : implode toward center, particle vortex frames the form
  gsap.to(S.targets, {
    scale: 1.35, posX: 0, posY: 0, distort: 0.95, freq: 2.6, particleSpread: 2.6,
    spin: 2.4, coreScale: 1.6, hue: 0.55, ease: 'power1.in',
    scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'center center', scrub: 1 },
  });
  // settle once the form is centered
  gsap.to(S.targets, {
    scale: 0.5, distort: 0.3, freq: 1.4, particleSpread: 1.4, spin: 0.6, hue: 0.45,
    ease: 'power2.out',
    scrollTrigger: { trigger: '#contact', start: 'center center', end: 'bottom bottom', scrub: 1 },
  });

  /* ---- magnetic elements --------------------------------------------- */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-magnet]').forEach((el) => {
      const strength = el.classList.contains('badge') ? 0.3 : 0.4;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        gsap.to(el, { x: x * strength, y: y * strength, duration: 0.5, ease: 'power3.out' });
      });
      el.addEventListener('pointerleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.4)' });
      });
    });
  }

  /* ---- custom cursor ------------------------------------------------- */
  if (window.matchMedia('(hover: hover)').matches) {
    const cursor = document.getElementById('cursor');
    const ring = cursor.querySelector('.ring');
    const dot = cursor.querySelector('.dot');
    const pos = { x: innerWidth / 2, y: innerHeight / 2 };
    const ring_p = { ...pos };
    window.addEventListener('pointermove', (e) => {
      pos.x = e.clientX; pos.y = e.clientY;
      dot.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%,-50%)`;
    });
    gsap.ticker.add(() => {
      ring_p.x += (pos.x - ring_p.x) * 0.18;
      ring_p.y += (pos.y - ring_p.y) * 0.18;
      ring.style.transform = `translate(${ring_p.x}px, ${ring_p.y}px) translate(-50%,-50%)`;
    });
    document.querySelectorAll('a, button, input, textarea, [data-magnet], .badge').forEach((el) => {
      el.addEventListener('pointerenter', () => ring.classList.add('big'));
      el.addEventListener('pointerleave', () => ring.classList.remove('big'));
    });
  }

  ScrollTrigger.refresh();
}

/* ---- loader ----------------------------------------------------------- */
function runLoader() {
  const loader = document.getElementById('loader');
  const fill = loader && loader.querySelector('.bar i');
  const pct = loader && loader.querySelector('.pct');
  let v = 0;
  const iv = setInterval(() => {
    v = Math.min(100, v + Math.random() * 18);
    if (fill) fill.style.width = v + '%';
    if (pct) pct.textContent = Math.floor(v).toString().padStart(2, '0');
    if (v >= 100) {
      clearInterval(iv);
      setTimeout(() => {
        if (loader) loader.classList.add('hide');
        setTimeout(() => { if (loader) loader.style.display = 'none'; }, 850);
      }, 350);
    }
  }, 120);
}

// motion is kicked off from <App>'s useEffect, after React commits the DOM.
