const $ = (selector) => document.querySelector(selector);
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const external = 'target="_blank" rel="noopener"';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll('[data-content]').forEach(el => {
  const key = el.dataset.content;
  if (siteContent[key] !== undefined) el.textContent = siteContent[key];
});

const mailto = `mailto:${siteContent.email}`;
$('#contactEmail').href = mailto;
$('#contactEmail').textContent = siteContent.email;

/* Home */
const hero = siteContent.hero;
// Headline: each word is its own span so it can rise in one after another; key words get the yellow
$('#heroTitle').innerHTML = hero.title.split(/\s+/).map((word, i) =>
  `<span class="w${/^(simulators|vr|games)/i.test(word) ? ' hl' : ''}" style="--i:${i}">${esc(word)}</span>`
).join(' ');
$('#heroAudience').textContent = hero.audience;
$('#heroIntro').textContent = hero.intro;
$('#heroPrimary').textContent = hero.primary.label;
$('#heroPrimary').href = hero.primary.href;
$('#heroSecondary').textContent = hero.secondary.label;
$('#heroSecondary').href = hero.secondary.href;
$('#heroRecent').innerHTML = hero.recent.map(r => `<a href="${esc(r.url)}"${/^https?:/.test(r.url) ? ' ' + external : ''}>${esc(r.title || r.label)}</a>`).join(' · ');
$('#heroChips').innerHTML = hero.chips.map(c => `<li>${esc(c)}</li>`).join('');
if (siteContent.portfolio) {
  $('#pdfLink').href = siteContent.portfolio.pdf;
  $('#pdfLink').textContent = `Portfolio PDF (${siteContent.portfolio.pages} pages) ↗`;
} else {
  $('#pdfLink').remove();
}

// Hero clip: plays muted on a loop, unless the visitor prefers reduced motion. Always pausable.
if (hero.video) {
  const v = hero.video;
  $('#heroMedia').innerHTML = `
    <div class="hero-video">
      <video muted loop playsinline preload="metadata" poster="${esc(v.poster)}" aria-label="${esc(v.alt)}">
        <source src="${esc(v.src)}" type="video/mp4">
      </video>
      <button class="video-toggle" type="button" aria-pressed="false">Pause</button>
    </div>
    <figcaption>${esc(v.caption)}</figcaption>`;
  const video = $('#heroMedia video');
  const toggle = $('#heroMedia .video-toggle');
  const setState = (playing) => {
    toggle.textContent = playing ? 'Pause' : 'Play';
    toggle.setAttribute('aria-pressed', String(!playing));
    toggle.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
  };
  toggle.addEventListener('click', () => { if (video.paused) video.play(); else video.pause(); });
  video.addEventListener('play', () => setState(true));
  video.addEventListener('pause', () => setState(false));
  if (reducedMotion) setState(false);
  else video.play().catch(() => setState(false));
} else {
  $('#heroMedia').remove();
}

/* Parallax collage: layers drift with the mouse, or with the tilt of a phone or tablet.
   Each layer's data-depth sets how far it moves; nothing moves for reduced-motion visitors. */
$('#gamesCount').textContent = siteContent.games.length;
const diorama = $('#diorama');
diorama.querySelectorAll('.layer').forEach(layer => layer.style.setProperty('--d', layer.dataset.depth || '.5'));
if (!reducedMotion) {
  const setTilt = (x, y) => {
    diorama.style.setProperty('--px', Math.max(-1, Math.min(1, x)).toFixed(3));
    diorama.style.setProperty('--py', Math.max(-1, Math.min(1, y)).toFixed(3));
  };
  const zone = $('.hero-zone');
  zone.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = zone.getBoundingClientRect();
    setTilt(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  });
  zone.addEventListener('pointerleave', () => setTilt(0, 0));
  // Phones and tablets that report orientation without asking permission (most Android browsers)
  window.addEventListener('deviceorientation', e => {
    if (e.gamma == null || e.beta == null) return;
    setTilt(e.gamma / 30, (e.beta - 45) / 30);
  });
}

/* What I do */
$('#servicesGrid').innerHTML = siteContent.services.map(s => `
  <article class="service">
    <h3>${esc(s.title)}</h3>
    <p class="service-get">${esc(s.get)}</p>
    <dl>
      <div><dt>For</dt><dd>${esc(s.for)}</dd></div>
      <div><dt>Example</dt><dd>${esc(s.example)}</dd></div>
    </dl>
  </article>
`).join('');

/* Process */
$('#processSteps').innerHTML = siteContent.process.map((s, i) => `
  <li class="step"><span class="step-num">${i + 1}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>
`).join('');

/* Selected work */
// A numbered "mission list": the whole row opens the case study. Mouse users on wide screens see the
// project's image follow the cursor; everyone else sees it inline.
$('#projectGrid').innerHTML = `<ol class="missions">${siteContent.projects.map((project, i) => {
  const caseUrl = `project.html?p=${encodeURIComponent(project.slug)}`;
  const focus = project.imageFocus ? ` style="object-position: ${esc(project.imageFocus)}"` : '';
  return `
  <li class="mission" data-image="${esc(project.image)}" data-focus="${esc(project.imageFocus || '')}">
    <span class="mission-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
    <div class="mission-body">
      <p class="mission-meta">${[project.year, project.category].filter(Boolean).map(esc).join(' · ')}</p>
      <h3><a href="${esc(caseUrl)}">${esc(project.title)}</a></h3>
      ${project.kind || project.status ? `<p class="badges">${project.kind ? `<span class="badge">${esc(project.kind)}</span>` : ''}${project.status ? `<span class="badge badge-status">${esc(project.status)}</span>` : ''}</p>` : ''}
      ${project.credit ? `<p class="mission-credit">${esc(project.credit)}</p>` : ''}
      <p class="mission-desc">${esc(project.description)}</p>
      <p class="mission-tags">${project.tags.map(esc).join(' · ')}</p>
      <p class="mission-open" aria-hidden="true">Open the case study →</p>
    </div>
    <figure class="mission-thumb">
      <img src="${esc(project.image)}" alt="${esc(project.imageAlt || project.title)}"${focus} loading="lazy" decoding="async">
      ${project.imageCaption ? `<figcaption>${esc(project.imageCaption)}</figcaption>` : ''}
    </figure>
  </li>`;
}).join('')}</ol>`;

if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const list = $('#projectGrid');
  list.classList.add('has-preview');
  const preview = document.createElement('div');
  preview.className = 'mission-preview';
  preview.setAttribute('aria-hidden', 'true');
  preview.innerHTML = '<img alt="">';
  document.body.appendChild(preview);
  const img = preview.querySelector('img');
  const wide = () => window.matchMedia('(min-width: 1100px)').matches;
  const show = (row) => {
    if (!wide()) return;
    img.src = row.dataset.image;
    img.style.objectPosition = row.dataset.focus || '';
    preview.classList.add('is-on');
  };
  // The preview sits in the row's empty right-hand column and slides up and down with the cursor,
  // so it never covers the text
  const place = (row, y) => {
    const r = row.getBoundingClientRect();
    const w = preview.offsetWidth, h = preview.offsetHeight;
    const left = Math.min(r.right - w + 8, window.innerWidth - w - 16);
    const top = Math.max(16, Math.min(y - h / 2, r.bottom - h * .6, window.innerHeight - h - 70));
    preview.style.translate = `${left}px ${Math.max(top, r.top - h * .4)}px`;
  };
  list.querySelectorAll('.mission').forEach(row => {
    row.addEventListener('mouseenter', e => { show(row); place(row, e.clientY); });
    row.addEventListener('mousemove', e => { if (!preview.classList.contains('is-on')) show(row); place(row, e.clientY); });
    row.addEventListener('mouseleave', () => preview.classList.remove('is-on'));
    // Keyboard users get the preview beside the focused row
    row.addEventListener('focusin', () => { const r = row.getBoundingClientRect(); show(row); place(row, r.top + r.height / 2); });
    row.addEventListener('focusout', () => preview.classList.remove('is-on'));
  });
  // Hide it when the section changes or the panel scrolls away
  document.addEventListener('scroll', () => preview.classList.remove('is-on'), true);
}

/* Track switch: filter the work list by what the visitor is hiring for, and remember the choice */
{
  const rows = [...document.querySelectorAll('#projectGrid .mission')];
  rows.forEach((row, i) => { row.dataset.track = siteContent.projects[i].track || ''; });
  const buttons = [...document.querySelectorAll('.track-switch button')];
  const setTrack = (track, save) => {
    if (!buttons.some(b => b.dataset.track === track)) track = 'all';
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.track === track)));
    let shown = 0;
    rows.forEach(row => { const on = track === 'all' || row.dataset.track === track; row.hidden = !on; if (on) shown++; });
    $('#trackCount').textContent = track === 'all' ? '' : `${shown} of ${rows.length} projects`;
    if (save) { try { localStorage.setItem('fri-track', track); } catch {} }
  };
  buttons.forEach(b => b.addEventListener('click', () => setTrack(b.dataset.track, true)));
  let saved = 'all';
  try { saved = localStorage.getItem('fri-track') || 'all'; } catch {}
  setTrack(saved, false);
}

// Structured data: the Selected Work projects as a list of CreativeWork, from the same content
const SITE_URL = 'https://thelegokid4455.github.io/FRI-Portfolio-Website/';
const workList = document.createElement('script');
workList.type = 'application/ld+json';
workList.textContent = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Selected work',
  itemListElement: siteContent.projects.map((p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    url: `${SITE_URL}project.html?p=${encodeURIComponent(p.slug)}`,
    name: p.title
  }))
});
document.head.appendChild(workList);
$('#gamesTitle').textContent = `${siteContent.games.length} games, from game jams to team releases`;

/* Games: only the first screenshot loads up front; the rest load when someone flips through */
const shotSrc = (game, n) => `assets/games/${game.slug}/${n}.webp`;

$('#gameGallery').innerHTML = siteContent.games.map(game => {
  const count = Math.max(1, game.shots || 1);
  const shots = Array.from({length: count}, (_, i) => i === 0
    ? `<img class="shot is-active" src="${esc(shotSrc(game, 1))}" alt="${esc(game.title)} screenshot 1" ${game.focus ? ` style="object-position: ${esc(game.focus)}"` : ''} loading="lazy" decoding="async">`
    : `<img class="shot" data-src="${esc(shotSrc(game, i + 1))}" alt="${esc(game.title)} screenshot ${i + 1}" decoding="async">`
  ).join('');
  const controls = count > 1 ? `
    <button class="shot-btn shot-prev" type="button" aria-label="Previous screenshot of ${esc(game.title)}">‹</button>
    <button class="shot-btn shot-next" type="button" aria-label="Next screenshot of ${esc(game.title)}">›</button>
    <span class="shot-count" aria-hidden="true">1 / ${count}</span>` : '';
  return `<article class="game">
    <div class="game-media">
      ${game.year ? `<span class="game-year">${esc(game.year)}</span>` : ''}
      ${game.award ? `<span class="game-award">Award</span>` : ''}
      <a class="game-shots" href="${esc(game.url)}" ${external} tabindex="-1" aria-hidden="true">${shots}</a>
      ${controls}
    </div>
    <h3 class="game-title"><a href="${esc(game.url)}" ${external}>${esc(game.title)}</a></h3>
    ${game.genre || game.status ? `<p class="game-meta">${[game.genre, game.status].filter(Boolean).map(esc).join(' · ')}</p>` : ''}
    ${game.event ? `<p class="game-event">${esc(game.event)}</p>` : ''}
    ${game.award ? `<p class="game-award-text"><strong>Award:</strong> ${esc(game.award)}</p>` : ''}
    ${game.tagline ? `<p class="game-tagline">${esc(game.tagline)}</p>` : ''}
    ${game.with && game.with.length ? `<p class="game-credits">With ${game.with.map(esc).join(', ')}</p>` : ''}
    <p class="game-links"><a href="${esc(game.url)}" ${external}>${esc(game.linkLabel || 'itch.io')}</a>${game.video ? ` · <a href="${esc(game.video)}" ${external}>Trailer</a>` : ''}</p>
  </article>`;
}).join('');

document.querySelectorAll('.game').forEach(card => {
  const shots = [...card.querySelectorAll('.shot')];
  if (shots.length < 2) return;
  const counter = card.querySelector('.shot-count');
  let current = 0;

  const load = (img) => { if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; } };
  const show = (next) => {
    current = (next + shots.length) % shots.length;
    load(shots[current]);
    load(shots[(current + 1) % shots.length]);
    shots.forEach((img, i) => img.classList.toggle('is-active', i === current));
    counter.textContent = `${current + 1} / ${shots.length}`;
  };

  // Warm up the next screenshot when the pointer arrives, so the first click feels instant
  card.addEventListener('pointerenter', () => load(shots[1]), {once: true});
  card.querySelector('.shot-prev').addEventListener('click', () => show(current - 1));
  card.querySelector('.shot-next').addEventListener('click', () => show(current + 1));

  let touchX = null;
  const media = card.querySelector('.game-media');
  media.addEventListener('touchstart', e => { touchX = e.changedTouches[0].clientX; }, {passive: true});
  media.addEventListener('touchend', e => {
    if (touchX === null) return;
    const delta = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(delta) > 35) { e.preventDefault(); show(current + (delta < 0 ? 1 : -1)); }
  });
});

/* Experience */
const initials = (name) => name.split('·')[0].trim().split(/\s+/).filter(w => /^[A-Z]/.test(w)).slice(0, 2).map(w => w[0]).join('');

$('#experienceTimeline').innerHTML = siteContent.experience.map(item => `
  <li class="job">
    <div class="job-logo" data-initials="${esc(initials(item.company))}">
      <img src="${esc(item.visual)}" alt="${esc(item.visualAlt || item.company)}" loading="lazy" decoding="async">
    </div>
    <p class="job-period">${esc(item.period)}</p>
    <div class="job-body">
      <h3>${esc(item.role)}</h3>
      <p class="job-company">${esc(item.company)}</p>
      <p>${esc(item.description)}</p>
      ${item.link ? `<p class="job-link"><a href="${esc(item.link.href)}">${esc(item.link.label)} →</a></p>` : ''}
    </div>
  </li>
`).join('');

// External logos can disappear; show the company's initials instead of a broken image
document.querySelectorAll('.job-logo img').forEach(img => {
  const fail = () => img.parentElement.classList.add('is-missing');
  if (img.complete && img.naturalWidth === 0) fail();
  else img.addEventListener('error', fail);
});

/* Now */
$('#nowList').innerHTML = (siteContent.now || []).map(item => `
  <li class="now-item">
    <p class="now-label">${esc(item.label)}</p>
    <h4>${item.url ? `<a href="${esc(item.url)}" ${external}>${esc(item.title)} ↗</a>` : esc(item.title)}</h4>
    <p>${esc(item.text)}</p>
  </li>
`).join('');

/* Faculty tools: the exam timer gets a station-rotation ring */
const ring = (n) => {
  const pts = Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [60 + Math.cos(a) * 44, 60 + Math.sin(a) * 44];
  });
  return `<svg class="tool-ring" viewBox="0 0 120 120" role="img" aria-label="${n} exam stations in a rotation">
    <circle cx="60" cy="60" r="44" class="ring-track"/>
    <circle cx="60" cy="60" r="44" class="ring-run" pathLength="100"/>
    ${pts.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" class="ring-st" style="--i:${i}"/><text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" class="ring-num">${i + 1}</text>`).join('')}
    <text x="60" y="58" class="ring-big">${n}</text><text x="60" y="72" class="ring-small">stations</text>
  </svg>`;
};
$('#toolsGrid').innerHTML = (siteContent.tools || []).map((tool, i) => `
  <article class="tool${tool.ring ? ' tool-wide' : ''}">
    ${tool.ring ? ring(tool.ring) : ''}
    <div class="tool-body">
      <p class="tool-tag"><span class="tool-num">${String(i + 1).padStart(2, '0')}</span> ${esc(tool.tag)}</p>
      <h3>${esc(tool.title)}</h3>
      <p>${esc(tool.text)}</p>
      <p class="tool-since">${esc(tool.since)}</p>
    </div>
  </article>
`).join('');

/* About */
$('#skillsPanel').innerHTML = siteContent.skills.map(([name, desc]) => `
  <div><dt>${esc(name)}</dt><dd>${esc(desc)}</dd></div>
`).join('');

$('#facts').innerHTML = siteContent.facts.map(([label, value]) => `
  <div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>
`).join('');

$('#contactLinks').innerHTML = siteContent.contact.map(link => `
  <li><a href="${esc(link.url)}" ${external}>${esc(link.label)} ↗</a></li>
`).join('');

// Quick contact: copy the address, or open WhatsApp
const wa = siteContent.whatsapp;
if (wa) {
  $('#contactWa').href = wa.url;
  $('#contactWa').textContent = `WhatsApp ${wa.display}`;
} else $('#contactWa').remove();
$('#copyEmail').addEventListener('click', async () => {
  const status = $('#copyStatus');
  try {
    await navigator.clipboard.writeText(siteContent.email);
    status.textContent = 'Email address copied.';
  } catch {
    // Clipboard blocked: select the address so it can be copied by hand
    const range = document.createRange();
    range.selectNodeContents($('#contactEmail'));
    const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
    status.textContent = 'Press Ctrl+C (or ⌘C) to copy the selected address.';
  }
  clearTimeout(status._t);
  status._t = setTimeout(() => { status.textContent = ''; }, 4000);
});

/* Contact form: sends to the Apps Script web app, or falls back to the visitor's email app */
const form = $('#inquiryForm');
const inquiry = siteContent.inquiry || {projectTypes: [], budgets: []};
const formResult = $('#formResult');
const submitBtn = $('#formSubmit');
const endpoint = (inquiry.endpoint || '').trim();
const connected = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint);

const addOptions = (select, options) => select.insertAdjacentHTML('beforeend', options.map(o => `<option>${esc(o)}</option>`).join(''));
addOptions($('#f-projectType'), inquiry.projectTypes);
addOptions($('#f-budget'), inquiry.budgets);

if (!connected) {
  $('#formMode').hidden = false;
  $('#formMode').textContent = "This form isn't connected to my inbox yet. Sending opens your email app with your message filled in, so you can check it and press send.";
  submitBtn.textContent = 'Open in my email app';
}

const formData = () => ({
  name: $('#f-name').value.trim(),
  email: $('#f-email').value.trim(),
  organization: $('#f-organization').value.trim(),
  projectType: $('#f-projectType').value,
  budget: $('#f-budget').value,
  timeline: $('#f-timeline').value.trim(),
  description: $('#f-description').value.trim(),
  links: $('#f-links').value.trim(),
  consent: $('#f-consent').checked,
  website: $('#f-website').value,
  page: location.href
});

const rules = {
  name: d => d.name.length >= 2 || 'Please enter your name.',
  email: d => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email) || 'Please enter a valid email address, like name@example.com.',
  projectType: d => !!d.projectType || 'Please choose what you need.',
  budget: d => !!d.budget || 'Please choose a budget. "Not sure yet" is fine.',
  description: d => d.description.length >= 20 || `Please add a bit more detail (${d.description.length} of at least 20 characters).`,
  consent: d => d.consent || 'Please tick this box so I can store your details and reply.'
};

const setFieldError = (name, message) => {
  const input = $(`#f-${name}`);
  const error = $(`#e-${name}`);
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  error.textContent = message || '';
};

const checkField = (name, data = formData()) => {
  const result = rules[name](data);
  setFieldError(name, result === true ? '' : result);
  return result === true;
};

// Check a field when the visitor leaves it, then live once it has shown an error
Object.keys(rules).forEach(name => {
  const input = $(`#f-${name}`);
  const evt = input.type === 'checkbox' || input.tagName === 'SELECT' ? 'change' : 'blur';
  input.addEventListener(evt, () => checkField(name));
  input.addEventListener('input', () => { if (input.getAttribute('aria-invalid') === 'true') checkField(name); });
});

const showResult = (kind, html, focus = true) => {
  formResult.className = `form-result is-${kind}`;
  formResult.innerHTML = html;
  if (focus) formResult.focus({preventScroll: true});
  formResult.scrollIntoView({block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth'});
};

const mailtoFor = (d) => {
  const body = [
    d.description, '',
    `Name: ${d.name}`,
    d.organization && `Organization: ${d.organization}`,
    `Project type: ${d.projectType}`,
    `Budget: ${d.budget}`,
    d.timeline && `Timeline: ${d.timeline}`,
    d.links && `Links: ${d.links}`
  ].filter(line => line !== '' && line !== undefined && line !== false).join('\n');
  return `mailto:${siteContent.email}?subject=${encodeURIComponent(`${d.projectType} from ${d.name}`)}&body=${encodeURIComponent(body)}`;
};

const setBusy = (busy) => {
  submitBtn.disabled = busy;
  form.setAttribute('aria-busy', String(busy));
  submitBtn.textContent = busy ? 'Sending…' : (connected ? 'Send message' : 'Open in my email app');
};

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = formData();
  const invalid = Object.keys(rules).filter(name => !checkField(name, data));
  if (invalid.length) {
    showResult('error', `<p>Please fix the ${invalid.length === 1 ? 'highlighted field' : `${invalid.length} highlighted fields`} and send again.</p>`, false);
    $(`#f-${invalid[0]}`).focus();
    return;
  }
  if (data.website) return; // honeypot filled: almost certainly a bot

  if (!connected) {
    window.location.href = mailtoFor(data);
    showResult('info', `<p><strong>Your email app should open now</strong> with your message filled in. Press send there to reach me.</p>
      <p>Nothing opened? Email me at <a href="mailto:${esc(siteContent.email)}">${esc(siteContent.email)}</a>.</p>`);
    return;
  }

  setBusy(true);
  formResult.className = 'form-result';
  formResult.textContent = '';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    // text/plain keeps this a "simple" request: Apps Script can't answer CORS preflights
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {'Content-Type': 'text/plain;charset=utf-8'},
      body: JSON.stringify(data),
      signal: controller.signal
    });
    const result = await response.json();
    if (result.ok) {
      form.reset();
      Object.keys(rules).forEach(name => setFieldError(name, ''));
      showResult('success', `<p><strong>Thanks, ${esc(data.name)}. Your message is in.</strong></p>
        <p>Your reference number is <strong class="ref">${esc(result.id)}</strong>. I'll reply to ${esc(data.email)}.</p>`);
    } else if (result.error === 'invalid' && Array.isArray(result.fields)) {
      result.fields.forEach(name => { if (rules[name]) setFieldError(name, 'Please check this field.'); });
      showResult('error', '<p>Some details need another look. Please fix the highlighted fields and send again.</p>');
    } else if (result.error === 'rate_limited') {
      showResult('error', `<p>You've sent a few messages in the last hour, so this one wasn't sent. Please <a href="${esc(mailtoFor(data))}">email me directly</a> instead.</p>`);
    } else {
      throw new Error(result.error || 'unknown');
    }
  } catch (error) {
    showResult('error', `<p><strong>Your message couldn't be sent</strong>, so nothing was saved. Please try again, or <a href="${esc(mailtoFor(data))}">send it by email</a> instead; your details are filled in.</p>`);
  } finally {
    clearTimeout(timer);
    setBusy(false);
  }
});

/* Section pager: one section on screen at a time, switched with tabs, arrows, keys or swipes.
   Each section still scrolls normally, and scrolling past its end moves on to the next one. */
const panels = [...document.querySelectorAll('.panel')];
const tabs = [...document.querySelectorAll('.tabs a')];
const header = $('.site-header');
const pager = $('#pager');
const prevBtn = $('#pagerPrev');
const nextBtn = $('#pagerNext');
const edgeHint = $('#edgeHint');
let current = -1;
let lastSwitch = 0;

document.documentElement.classList.add('paged');
pager.hidden = false;

const counts = {
  services: `Services & how I work`,
  work: `${siteContent.projects.length} projects`,
  games: `${siteContent.games.length} games`,
  art: 'Illustration, 3D & sketches',
  tools: `${siteContent.tools.length} tools for a medical faculty`,
  experience: `${siteContent.experience.length} roles`,
  about: 'Skills & background',
  contact: 'Email, WhatsApp & links'
};
$('#tour').innerHTML = `<p class="tour-label">Jump to</p><div class="tour-links">${panels.slice(1).map((panel, i) => `
  <a class="tour-link" href="#${panel.id}"><span class="tour-num">${String(i + 1).padStart(2, '0')}</span><strong>${esc(panel.dataset.title)}</strong><small>${esc(counts[panel.id] || '')}</small></a>
`).join('')}</div>`;

$('#pagerDots').innerHTML = panels.map((panel, i) =>
  `<button class="pager-dot" type="button" data-index="${i}" aria-label="Go to ${esc(panel.dataset.title)}"></button>`
).join('');
const dots = [...document.querySelectorAll('.pager-dot')];

// Every section ends with a next step and the same small footer
const footer = `<footer class="footer wrap">
  <div class="footer-row">
    <p class="footer-name">© ${new Date().getFullYear()} ${esc(siteContent.nameFull)}</p>
    <a class="footer-cta" href="#contact">Work with me →</a>
  </div>
  <ul class="footer-links">
    <li><a href="${esc(mailto)}">${esc(siteContent.email)}</a></li>
    ${siteContent.contact.map(link => `<li><a href="${esc(link.url)}" ${external}>${esc(link.label)}</a></li>`).join('')}
  </ul>
</footer>`;

panels.forEach((panel, i) => {
  panel.tabIndex = -1;
  const next = panels[i + 1];
  const end = next
    ? `<div class="panel-end wrap"><a class="panel-next" href="#${next.id}"><small>Next</small><span>${esc(next.dataset.title)} →</span></a><p class="panel-end-hint">${panel.id === 'contact' ? '' : '<a href="#contact">Ready to talk? Work with me</a> · '}or keep scrolling</p></div>`
    : `<div class="panel-end wrap"><a class="panel-next" href="#${panels[0].id}"><small>That's everything</small><span>Back to start ↺</span></a></div>`;
  panel.insertAdjacentHTML('beforeend', end + footer);
});

/* Menu button (below 900 px the section tabs fold into a dropdown) */
const menuBtn = $('#menuBtn');
const setMenu = (open) => {
  header.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? 'Close' : 'Menu';
};
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (menuBtn.getAttribute('aria-expanded') !== 'true') return;
  if (event.target.closest('.tabs a') || !event.target.closest('.site-header')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
});

const atTop = (panel) => panel.scrollTop <= 1;
const atBottom = (panel) => panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2;

/* Tabs, dots and pager buttons follow the section being shown (or about to be) */
const markNav = (index) => {
  const panel = panels[index];
  tabs.forEach(tab => {
    const on = tab.getAttribute('href') === `#${panel.id}`;
    if (on) tab.setAttribute('aria-current', 'page'); else tab.removeAttribute('aria-current');
    if (on) {
      const nav = tab.parentElement;
      nav.scrollTo({left: tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2, behavior: reducedMotion ? 'auto' : 'smooth'});
    }
  });
  dots.forEach((dot, i) => dot.setAttribute('aria-current', i === index ? 'true' : 'false'));
  const prev = panels[index - 1];
  const next = panels[index + 1];
  prevBtn.disabled = !prev;
  nextBtn.disabled = !next;
  prevBtn.querySelector('.pager-label').textContent = prev ? prev.dataset.title : '';
  nextBtn.querySelector('.pager-label').textContent = next ? next.dataset.title : '';
  prevBtn.setAttribute('aria-label', prev ? `Previous section: ${prev.dataset.title}` : 'Previous section');
  nextBtn.setAttribute('aria-label', next ? `Next section: ${next.dataset.title}` : 'Next section');
};

/* Swap the visible section */
const show = (index, {landAt = 'top', push = true, focus = false} = {}) => {
  const panel = panels[index];
  panels.forEach((p, i) => {
    const active = i === index;
    p.classList.toggle('is-active', active);
    p.inert = !active;
  });
  panel.scrollTop = landAt === 'bottom' ? panel.scrollHeight : 0;
  current = index;
  lastSwitch = Date.now();
  hideHint();
  markNav(index);
  header.classList.toggle('is-scrolled', panel.scrollTop > 8);

  const hash = `#${panel.id}`;
  if (push && location.hash !== hash) history.pushState(null, '', hash);
  if (focus) panel.focus({preventScroll: true});
};

/* Chapter curtain: a dark sheet wipes across the stage carrying the next section's number and name,
   the section is swapped in underneath, then the sheet wipes off the far side as the new section
   rises in. A gold hairline rides the moving edge. Another switch mid-way cuts straight to it. */
const stage = $('#stage');
stage.insertAdjacentHTML('beforeend', `<div class="curtain-wrap" id="curtain" aria-hidden="true">
  <div class="curtain"><div class="curtain-card">
    <span class="curtain-ghost"></span>
    <p class="curtain-kicker"><span></span></p>
    <p class="curtain-title"><span></span></p>
  </div></div>
  <span class="curtain-edge"></span>
</div>`);
const curtain = $('#curtain');
const sheet = $('.curtain', curtain);
const card = $('.curtain-card', curtain);
const edge = $('.curtain-edge', curtain);
const kicker = $('.curtain-kicker span', curtain);
const chapter = $('.curtain-title span', curtain);
const ghost = $('.curtain-ghost', curtain);
const pad = (n) => String(n).padStart(2, '0');
const SWEEP = 'cubic-bezier(.76, 0, .24, 1)';
let curtainRun = 0;
let curtainAnims = [];
let heading = -1; // the section the curtain is carrying, while it runs

const stopCurtain = () => {
  curtainRun++;
  curtainAnims.forEach(a => a.cancel());
  curtainAnims = [];
  curtain.classList.remove('is-on');
  heading = -1;
};

const playCurtain = (index, options) => {
  const run = ++curtainRun;
  const dir = index > current ? 1 : -1;
  const panel = panels[index];
  heading = index;
  markNav(index);
  lastSwitch = Date.now();
  hideHint();
  kicker.textContent = index ? `${pad(index)} / ${pad(panels.length - 1)}` : 'Start';
  chapter.textContent = panel.dataset.title;
  ghost.textContent = index ? pad(index) : '';
  curtain.classList.add('is-on');

  // Moving forward the sheet comes in from the right and leaves to the left; backward, the reverse
  const open = dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
  const gone = dir > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
  const edgePath = [{transform: `translateX(${dir > 0 ? 100 : 0}%)`}, {transform: `translateX(${dir > 0 ? 0 : 100}%)`}];
  const COVER = 440, HOLD = 170, OFF = 620;
  const cover = sheet.animate([{clipPath: open}, {clipPath: 'inset(0 0 0 0)'}], {duration: COVER, easing: SWEEP, fill: 'forwards'});
  curtainAnims = [
    cover,
    edge.animate(edgePath, {duration: COVER, easing: SWEEP, fill: 'forwards'}),
    kicker.animate([{transform: 'translateY(115%)'}, {transform: 'none'}], {duration: 650, delay: 150, easing: Motion.EXPO, fill: 'both'}),
    chapter.animate([{transform: 'translateY(115%)'}, {transform: 'none'}], {duration: 800, delay: 190, easing: Motion.EXPO, fill: 'both'}),
    ghost.animate([{opacity: 0, transform: `translateX(${dir * 60}px)`}, {opacity: 1, transform: 'none'}], {duration: 1000, delay: 90, easing: Motion.EXPO, fill: 'both'})
  ];

  cover.finished.then(() => {
    if (run !== curtainRun) return;
    show(index, options);
    Motion.enter(panel, HOLD + 260);
    const leave = {duration: OFF, delay: HOLD, easing: SWEEP, fill: 'forwards'};
    const off = sheet.animate([{clipPath: 'inset(0 0 0 0)'}, {clipPath: gone}], leave);
    curtainAnims.push(
      off,
      edge.animate(edgePath, leave),
      card.animate([{transform: 'none'}, {transform: `translateX(${-dir * 80}px)`}], leave)
    );
    return off.finished.then(() => { if (run === curtainRun) stopCurtain(); });
  }).catch(() => {}); // a cancelled run is expected when another switch cuts in
};

const go = (index, options = {}) => {
  index = Math.max(0, Math.min(panels.length - 1, index));
  if (heading !== -1) {
    // Mid-transition: the same target again is ignored, a different one cuts straight to it
    if (index === heading) return;
    stopCurtain();
    if (index !== current) show(index, options); else markNav(index);
    Motion.enter(panels[index], 0);
    return;
  }
  if (index === current) return;
  if (current === -1 || !Motion.canAnimate) {
    show(index, options);
    Motion.enter(panels[index], 80);
    return;
  }
  playCurtain(index, options);
};

const step = (delta, options) => go((heading !== -1 ? heading : current) + delta, options);
const indexOf = (hash) => panels.findIndex(p => `#${p.id}` === hash);

prevBtn.addEventListener('click', () => step(-1, {focus: true}));
nextBtn.addEventListener('click', () => step(1, {focus: true}));
dots.forEach(dot => dot.addEventListener('click', () => go(Number(dot.dataset.index), {focus: true})));

// Any in-page link to a section (tabs, hero buttons, "Next" links) switches instead of jumping
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const index = indexOf(link.getAttribute('href'));
  if (index === -1) return;
  event.preventDefault();
  go(index, {focus: true});
});

window.addEventListener('popstate', () => {
  const index = indexOf(location.hash);
  go(index === -1 ? 0 : index, {push: false});
});

document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target.closest?.('input, textarea, select, [contenteditable]')) return;
  if (event.key === 'ArrowRight') { event.preventDefault(); step(1, {focus: true}); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1, {focus: true}); }
});

/* Scrolling past the top or bottom of a section moves to the neighbouring one */
const EDGE_PULL = 260;
let pull = 0;
let pullTimer;
const hideHint = () => { pull = 0; edgeHint.classList.remove('is-visible'); };
const showHint = (direction) => {
  const target = panels[current + (direction > 0 ? 1 : -1)];
  if (!target) return;
  edgeHint.textContent = direction > 0 ? `Keep scrolling for ${target.dataset.title} ↓` : `Keep scrolling for ${target.dataset.title} ↑`;
  edgeHint.style.setProperty('--pull', Math.min(1, Math.abs(pull) / EDGE_PULL));
  edgeHint.classList.toggle('is-top', direction < 0);
  edgeHint.classList.add('is-visible');
};

panels.forEach(panel => {
  panel.addEventListener('scroll', () => {
    if (panel === panels[current]) header.classList.toggle('is-scrolled', panel.scrollTop > 8);
  }, {passive: true});

  panel.addEventListener('wheel', event => {
    if (panel !== panels[current] || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (heading !== -1 || Date.now() - lastSwitch < 700) return; // let momentum from the last switch die down
    const down = event.deltaY > 0;
    if ((down && !atBottom(panel)) || (!down && !atTop(panel))) { hideHint(); return; }
    if ((down && pull < 0) || (!down && pull > 0)) pull = 0;
    pull += event.deltaY * (event.deltaMode === 1 ? 33 : 1);
    clearTimeout(pullTimer);
    pullTimer = setTimeout(hideHint, 900);
    if (Math.abs(pull) >= EDGE_PULL) {
      step(down ? 1 : -1, {landAt: down ? 'top' : 'bottom'});
    } else {
      showHint(down ? 1 : -1);
    }
  }, {passive: true});
});

/* Touch: swipe sideways to switch, or keep pulling past the end of a section */
let touchStart = null;
$('#stage').addEventListener('touchstart', event => {
  const panel = panels[current];
  const t = event.changedTouches[0];
  touchStart = {x: t.clientX, y: t.clientY, top: atTop(panel), bottom: atBottom(panel), inCarousel: !!event.target.closest('.game-media, .inquiry')};
}, {passive: true});
$('#stage').addEventListener('touchend', event => {
  if (!touchStart) return;
  const t = event.changedTouches[0];
  const dx = t.clientX - touchStart.x;
  const dy = t.clientY - touchStart.y;
  const panel = panels[current];
  if (!touchStart.inCarousel && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    step(dx < 0 ? 1 : -1);
  } else if (touchStart.bottom && atBottom(panel) && dy < -90) {
    step(1);
  } else if (touchStart.top && atTop(panel) && dy > 90 && current > 0) {
    step(-1, {landAt: 'bottom'});
  }
  touchStart = null;
}, {passive: true});

/* Motion: what rises in each time a section opens (in page order), what lifts in the first time
   it scrolls into view, and pill buttons whose label rolls on hover. See motion.js. */
const tag = (selector, kind = '') => document.querySelectorAll(selector).forEach(el => el.setAttribute('data-enter', kind));
tag('#home .banner img', 'media');
tag('#home .hero-label, #heroAudience, #home .hero .actions, #heroIntro, #home .hero-recent, #heroChips, #home .hero-meta');
tag('#heroTitle', 'words');
tag('#diorama', 'float');
tag('.section-head .label, .section-head > p, #about [data-num] > .label, #about .about-text, #contact .contact > p');
tag('.section-head h2, #about [data-num] > h2, #contact .contact > h2', 'words');
tag('#contact .deco-band img', 'media');
tag('.deco', 'fade');
Motion.reveal(document.querySelectorAll(`.tour-link, .service, .step, .sub-head, .track-switch, .mission, .tool, .game, .more-link,
  .art-feature, .art-card, .now-item, .job, #skillsPanel > div, .about-art, #facts > div, .inquiry, .contact-direct, .panel-end`));
Motion.roll(document.querySelectorAll('a.btn, button.btn:not(#formSubmit)'));

const startIndex = indexOf(location.hash);
go(startIndex === -1 ? 0 : startIndex, {push: false});

/* Visit counter (third-party; fails quietly) */
const visitorCount = $('#visitorCount');
fetch('https://countapi.mileshilliard.com/api/v1/hit/thelegokid4455-portfolio-visits-2026', {cache: 'no-store'})
  .then(response => {
    if (!response.ok) throw new Error('Visitor counter unavailable');
    return response.json();
  })
  .then(data => {
    const count = Number(data.value ?? data.count);
    if (Number.isFinite(count)) visitorCount.textContent = count.toLocaleString();
  })
  .catch(() => { visitorCount.closest('.visitor-counter').hidden = true; });
