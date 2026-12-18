/* ============================================================
   SCRIPT.JS: JSON -> fetch -> DOM
   1. fetch data/portfolio.json (relative path, works on GitHub Pages)
   2. check the response, parse it with response.json()
   3. render each section from its array with map()/forEach()
   4. wire up the interactive features
   Adding a project, skill, link or education record only means
   editing data/portfolio.json. Nothing in this file changes.
   ============================================================ */

const DATA_URL = 'data/portfolio.json';

/* ---------- Small DOM helper ---------- */
// el('div', { class: 'x', text: 'hi' }, [child, child]). Uses textContent, so JSON text can never inject HTML.
function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(props).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (key === 'text') node.textContent = value;
    else if (key === 'class') node.className = value;
    else node.setAttribute(key, value);
  });
  children.forEach(child => node.append(child));
  return node;
}

const $ = id => document.getElementById(id);
const statusBox = $('status');

/* ---------- Load + parse ---------- */
async function loadPortfolio() {
  const response = await fetch(DATA_URL);
  if (!response.ok) {
    throw new Error(`Could not load ${DATA_URL} (HTTP ${response.status}).`);
  }
  const data = await response.json();
  ['personalInfo', 'socialLinks', 'skills', 'education', 'projects'].forEach(key => {
    if (!(key in data)) throw new Error(`portfolio.json is missing the "${key}" section.`);
  });
  return data;
}

function showError(error) {
  console.error(error);
  statusBox.className = 'status error';
  statusBox.replaceChildren(
    el('h2', { text: 'Could not load the portfolio' }),
    el('p', {
      text: 'The content file did not load. If you opened index.html straight from a folder, the browser blocks it. ' +
            'Run a local server (for example "python -m http.server") or open the GitHub Pages link instead.'
    }),
    el('p', { text: `Details: ${error.message}` }),
    (() => {
      const retry = el('button', { type: 'button', class: 'btn btn-primary', text: 'Try again' });
      retry.addEventListener('click', start);
      return retry;
    })()
  );
}

/* ---------- Renderers ---------- */
function renderHero(info) {
  document.title = `${info.name} | ${info.title}`;
  $('navLogo').textContent = info.initials || info.name;
  $('heroTag').textContent = `${info.title} · ${info.location}`;

  const [first, ...rest] = info.nameParts || [info.name];
  const heroName = $('heroName');
  heroName.replaceChildren(document.createTextNode(first));
  if (rest.length) heroName.append(el('span', { text: rest.join(' ') }));

  $('heroSub').textContent = info.tagline;
  const cta = $('heroCta');
  cta.textContent = info.ctaText;
  cta.href = info.ctaLink;

  const img = $('heroImage');
  img.src = info.profileImage;
  img.alt = info.profileAlt || `Portrait of ${info.name}`;
}

function renderAbout(info) {
  $('aboutText').replaceChildren(...info.bio.map(text => el('p', { text })));
  $('statGrid').replaceChildren(...(info.stats || []).map(stat =>
    el('li', { class: 'stat-box' }, [
      el('div', { class: 'stat-num', text: stat.value }),
      el('div', { class: 'stat-label', text: stat.label })
    ])
  ));
  $('interests').replaceChildren(...(info.interests || []).map(text => el('li', { text })));
  $('goals').textContent = info.goals || '';
}

function renderSkills(skills) {
  $('skillsGrid').replaceChildren(...skills.map(group =>
    el('article', { class: 'skill-card reveal' }, [
      el('h3', { text: group.category }),
      el('p', { text: group.description || '' }),
      el('ul', { class: 'skill-list' }, group.items.map(item => {
        const row = el('li');
        row.append(el('div', { class: 'skill-name' }, [
          el('span', { text: item.name }),
          item.level ? el('span', { class: 'skill-level', text: `${item.level}%` }) : ''
        ]));
        if (item.note) row.append(el('div', { class: 'skill-note', text: item.note }));
        if (item.level) {
          const bar = el('div', { class: 'skill-bar', 'data-level': item.level });
          row.append(el('div', { class: 'skill-bar-wrap', 'aria-hidden': 'true' }, [bar]));
        }
        return row;
      }))
    ])
  ));
}

function renderProjects(projects) {
  const grid = $('projectGrid');
  const cards = projects.map(project => {
    const orientation = project.orientation === 'landscape' ? 'landscape' : 'portrait';

    const thumb = el('button', {
      type: 'button',
      class: `thumb ${orientation}`,
      'aria-label': `Enlarge poster for ${project.title}`
    }, [
      el('img', { src: project.image, alt: project.imageAlt || `${project.title} cover`, loading: 'lazy' }),
      el('span', { class: 'thumb-hint', 'aria-hidden': 'true', text: 'Enlarge' })
    ]);
    // Resolve against the page, not the stylesheet, so the blurred backdrop finds the file under any repo subpath
    thumb.style.setProperty('--img', `url("${new URL(project.image, document.baseURI).href}")`);
    thumb.addEventListener('click', () => openLightbox(project.image, project.imageAlt, `${project.title} (${project.year})`));

    const body = el('div', { class: 'project-body' }, [
      el('p', { class: 'project-meta', text: `${project.category} · ${project.year}` }),
      el('h3', { class: 'project-title', text: project.title }),
      project.role ? el('p', { class: 'project-role', text: project.role }) : '',
      el('p', { class: 'project-desc', text: project.description }),
      el('ul', { class: 'tech-list', 'aria-label': 'Technologies and skills used' },
        project.technologies.map(t => el('li', { text: t }))),
      el('a', {
        class: 'project-link', href: project.link,
        ...(/^https?:/.test(project.link) ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
        text: `${project.linkLabel || 'View project'} →`
      })
    ]);

    const card = el('article', { class: 'project-card reveal', 'data-category': project.category }, [thumb, body]);
    return card;
  });
  grid.replaceChildren(...cards);
  setupFilter(projects, cards);
}

function renderRecognition(items = []) {
  $('recognitionList').replaceChildren(...items.map(item => {
    const li = el('li', { class: 'recognition-item reveal' }, [
      el('div', { class: `rec-year${item.year ? '' : ' empty'}`, text: item.year || '—' }),
      el('div', {}, [
        el('h3', { class: 'rec-title', text: item.title }),
        el('p', { class: 'rec-result', text: item.result }),
        el('p', { class: 'rec-event', text: item.event }),
        item.detail ? el('p', { class: 'rec-detail', text: item.detail }) : ''
      ])
    ]);
    if (item.image) {
      const btn = el('button', { type: 'button', class: 'rec-thumb', 'aria-label': `Enlarge graphic: ${item.title}, ${item.result}` }, [
        el('img', { src: item.image, alt: item.imageAlt || '', loading: 'lazy', width: '1000', height: '1000' })
      ]);
      btn.addEventListener('click', () => openLightbox(item.image, item.imageAlt, `${item.title}: ${item.result}`));
      li.append(btn);
    }
    return li;
  }));
}

function renderEducation(list) {
  $('educationList').replaceChildren(...list.map(edu =>
    el('article', { class: 'edu-card reveal' }, [
      el('p', { class: 'edu-period', text: edu.period }),
      el('h3', { text: edu.program }),
      el('p', { class: 'edu-inst', text: `${edu.institution} · ${edu.location}` }),
      el('p', { class: 'edu-desc', text: edu.description })
    ])
  ));
}

function renderContact(info, links) {
  $('contactText').textContent = `${info.availability}. Based in ${info.location}. Reach me through any of the links below.`;
  const rows = [{ label: 'Email', value: info.email, url: `mailto:${info.email}` }]
    .concat(links.map(link => ({ label: link.platform, value: link.handle, url: link.url })));
  $('contactItems').replaceChildren(...rows.map(row => {
    const external = /^https?:/.test(row.url);
    return el('li', {}, [
      el('a', {
        class: 'contact-item reveal', href: row.url,
        ...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})
      }, [
        el('span', { class: 'contact-label', text: row.label }),
        el('span', { class: 'contact-value', text: row.value })
      ])
    ]);
  }));
  $('contactCta').href = `mailto:${info.email}`;
}

function renderFooter(info, footer = {}) {
  $('footerCopy').textContent = `© ${new Date().getFullYear()} ${footer.copyright || info.name}`;
  $('footerNote').textContent = footer.note || '';
}

/* ---------- Interactive features ---------- */

// 1) Project filter. Categories come from the data, so a new category in the JSON gets a button automatically.
function setupFilter(projects, cards) {
  const bar = $('filterBar');
  const categories = ['All', ...new Set(projects.map(p => p.category))];
  const count = $('filterCount');

  function apply(category) {
    let shown = 0;
    cards.forEach(card => {
      const match = category === 'All' || card.dataset.category === category;
      card.hidden = !match;
      if (match) shown++;
    });
    bar.querySelectorAll('button').forEach(btn =>
      btn.setAttribute('aria-pressed', String(btn.dataset.category === category)));
    count.textContent = `Showing ${shown} of ${projects.length} projects`;
  }

  bar.replaceChildren(...categories.map(category => {
    const btn = el('button', { type: 'button', class: 'filter-btn', 'data-category': category, text: category });
    btn.addEventListener('click', () => apply(category));
    return btn;
  }));
  apply('All');
}

// 2) Dark / light theme, remembered between visits
function setupTheme() {
  const root = document.documentElement;
  const toggle = $('themeToggle');
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) { /* storage blocked: fall back to system setting */ }
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;

  function setTheme(theme) {
    root.dataset.theme = theme;
    toggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }
  setTheme(saved || (prefersLight ? 'light' : 'dark'));

  toggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
  });
}

// 3) Mobile menu
function setupMenu() {
  const toggle = $('menuToggle');
  const links = $('navLinks');
  function setOpen(open) {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', () => setOpen(!links.classList.contains('open')));
  links.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && links.classList.contains('open')) { setOpen(false); toggle.focus(); }
  });
}

// 4) Active navigation link follows the section in view
function setupScrollSpy() {
  const navLinks = [...document.querySelectorAll('.nav-links a')];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        const active = link.dataset.section === entry.target.id;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
}

// 5) Back-to-top button
function setupBackToTop() {
  const btn = $('toTop');
  window.addEventListener('scroll', () => { btn.hidden = window.scrollY < 600; }, { passive: true });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    $('navLogo').focus({ preventScroll: true });
  });
}

// 6) Image lightbox (native <dialog>)
const lightbox = $('lightbox');
function openLightbox(src, alt, caption) {
  // The <img> is created on demand so the page never holds an image without a source
  $('lightboxFrame').replaceChildren(el('img', { src, alt: alt || caption || '' }));
  $('lightboxCaption').textContent = caption || '';
  lightbox.showModal();
}
lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });

// 7) Scroll reveal + animated skill bars
function setupReveal() {
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      entry.target.querySelectorAll('.skill-bar').forEach(bar => { bar.style.width = `${bar.dataset.level}%`; });
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(node => observer.observe(node));
}

/* ---------- Start ---------- */
let interactionsReady = false;

async function start() {
  statusBox.className = 'status';
  statusBox.replaceChildren(el('div', { class: 'loader', 'aria-hidden': 'true' }), el('p', { text: 'Loading portfolio…' }));
  statusBox.hidden = false;
  try {
    const data = await loadPortfolio();
    renderHero(data.personalInfo);
    renderAbout(data.personalInfo);
    renderSkills(data.skills);
    renderProjects(data.projects);
    renderRecognition(data.recognition);
    renderEducation(data.education);
    renderContact(data.personalInfo, data.socialLinks);
    renderFooter(data.personalInfo, data.footer);

    statusBox.hidden = true;
    $('main').hidden = false;
    $('siteFooter').hidden = false;

    setupReveal();
    if (!interactionsReady) {
      setupScrollSpy();
      setupBackToTop();
      interactionsReady = true;
    }
  } catch (error) {
    showError(error);
  }
}

// Theme and menu need no data, so they work even if loading fails
setupTheme();
setupMenu();
start();
