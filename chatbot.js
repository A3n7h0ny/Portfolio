/* ============================================================
   chatbot.js — guided FAQ assistant for Anthony's portfolio
   No backend, no dependencies. Builds its own DOM.
   To change what it says, edit the KB array below.
   ============================================================ */
(() => {
  'use strict';
  if (document.getElementById('abBot')) return;

  /* ---------- 1. SETTINGS (edit these) ---------- */
  const CFG = {
    botName:      "Anthony's Assistant",
    avatar:       'images/Cinematic.png',
    whatsapp:     '27731753476',
    phoneDisplay: '073 175 3476',
    email:        'bompetshitony@gmail.com',
    resume:       { href: 'resume/cv.pdf', file: 'Anthony_Bompetshi_Resume.pdf' },
    studioSite:   'https://neemodesign.netlify.app/',
    github:       'https://github.com/A3n7h0ny',
    instagram:    'https://instagram.com/its.juss_tony',
    tiktok:       'https://tiktok.com/@its.juss_tony',
    youtube:      'https://youtube.com/@tonybompetshi2329',
    liveSite:     'https://bsapplianceexpectrepairs.co.za/',
    liveSiteCode: 'https://github.com/A3n7h0ny/BC-Appliance-Expect-Repair',
    scrollOffset: 80,      // matches your fixed nav
    hintDelay:    4000     // ms before the "Questions?" bubble appears (once per visit)
  };

  const WA_PROJECT = "Hi Anthony, I found your portfolio and I'd like to talk about a project.";
  const waLink = (text) => `https://wa.me/${CFG.whatsapp}` + (text ? `?text=${encodeURIComponent(text)}` : '');

  /* ---------- 2. KNOWLEDGE BASE ----------
     keys   : words/phrases to match (lowercase). A trailing * matches word starts
              ("project*" matches project, projects, projected).
     say    : array of parts -> string = paragraph (HTML allowed),
              {ul:[...]} = bullet list, {actions:[...]} = buttons/links.
     chips  : follow-up quick replies (ids from CHIPS below).
     Order matters: on a tie the first entry wins, so specific ones go first. */
  const A = (label, href, o = {}) => Object.assign({ label, href }, o);

  const CHIPS = {
    skills: 'Skills', projects: 'Projects', education: 'Background',
    availability: 'Are you available?', contact: 'Contact', about: 'About Anthony',
    studio: 'Neemo Design Studio', tools: 'Tools he uses', resume: 'Download CV',
    location: 'Location', help: 'What can you answer?'
  };
  const DEFAULT_CHIPS = ['skills', 'projects', 'education', 'availability', 'contact'];

  const KB = [
    { id: 'greeting', maxWords: 4,
      keys: ['hi', 'hello', 'hey', 'howzit', 'heita', 'sawubona', 'yo', 'hola', 'good morning', 'good afternoon', 'good evening'],
      say: ['Hi. What would you like to know about Anthony?'],
      chips: DEFAULT_CHIPS },

    { id: 'thanks',
      keys: ['thanks', 'thank you', 'thx', 'cheers', 'appreciate*', 'dankie', 'ngiyabonga'],
      say: ["You're welcome. Anything else?"],
      chips: ['projects', 'availability', 'contact'] },

    { id: 'bye',
      keys: ['bye', 'goodbye', 'cya', 'see you', 'later', 'sharp'],
      say: ['Take care. If you want to connect with Anthony, WhatsApp is the fastest way to reach him.',
            { actions: [A('WhatsApp Anthony', waLink(WA_PROJECT), { primary: true })] }],
      chips: [] },

    { id: 'bot',
      keys: ['bot', 'robot', 'human', 'real person', 'are you ai', 'chatgpt', 'automated', 'who am i talking'],
      say: ["I'm an automated assistant on Anthony's portfolio, not Anthony himself. My answers are pre-written, so for anything specific it's better to message him directly.",
            { actions: [A('WhatsApp Anthony', waLink(WA_PROJECT), { primary: true })] }],
      chips: ['about', 'contact'] },

    { id: 'repair', boost: 3,
      keys: ['repair*', 'appliance*', 'bs appliance', 'live site', 'live website', 'client*'],
      say: ['<strong>BS Appliance Expect Repair</strong> is a Johannesburg service business Anthony supports—he built and deployed their website (<a href="https://bsapplianceexpectrepairs.co.za/" target="_blank" rel="noopener">bsapplianceexpectrepairs.co.za</a>) with SEO, POPIA-compliant forms, and SSL, and manages their Google Business Profile and Google Ads search campaigns.',
            { actions: [A('Visit live site', CFG.liveSite, { primary: true }), A('View code', CFG.liveSiteCode)] }],
      chips: ['projects', 'skills', 'studio'] },

    { id: 'marketing', boost: 2,
      keys: ['google ads', 'ads', 'adwords', 'ppc', 'seo', 'schema', 'search console', 'google business', 'gbp', 'campaign*', 'digital marketing', 'marketing'],
      say: ['Alongside software development, Anthony handles search marketing and technical SEO—running Google Ads search campaigns, optimizing Google Business Profiles, and setting up schema markup and Search Console for local businesses like BS Appliance Expect Repair.'],
      chips: ['repair', 'skills', 'studio'] },

    { id: 'python', boost: 2,
      keys: ['python', 'fastapi', 'flet', 'rest', 'api*', 'cravetrail', 'backend'],
      say: ['Python is one of Anthony\'s strongest languages. He works with Object-Oriented Programming (OOP), REST APIs with <strong>FastAPI</strong>, and multi-view apps with <strong>Flet</strong>—including his FNB App Academy capstone project, <em>CraveTrail</em>.',
            { actions: [A('See projects', '#PR', { scroll: 'PR' })] }],
      chips: ['skills', 'projects', 'education'] },

    { id: 'java', boost: 1,
      keys: ['java', 'swing', 'desktop app*', 'clinic', 'redstone', 'game*', 'c++'],
      say: ['Anthony has a solid foundation in Java (Swing, NetBeans) and SQL, having built the <strong>Redstone Health Center</strong> hospital management interface and a desktop Rock, Paper, Scissors game with score history. He also has academic experience in C++.',
            { actions: [A('See projects', '#PR', { scroll: 'PR' })] }],
      chips: ['skills', 'projects'] },

    { id: 'availability',
      keys: ['available', 'availability', 'open to work', 'hire*', 'job*', 'intern*', 'employ*', 'junior', 'position*', 'opportunit*', 'recruit*', 'vacanc*', 'full time', 'part time', 'freelanc*', 'free to work', 'taking on', 'work with'],
      say: ['Yes. Anthony is open to junior software and front-end developer roles or internships, and he also takes on freelance web and Google Ads projects.',
            { actions: [A('Download CV', CFG.resume.href, { download: CFG.resume.file }), A('WhatsApp', waLink(WA_PROJECT), { primary: true })] }],
      chips: ['education', 'skills', 'contact'] },

    { id: 'resume',
      keys: ['resume', 'cv', 'curriculum', 'download*'],
      say: ["Here's Anthony's CV.",
            { actions: [A('Download CV', CFG.resume.href, { download: CFG.resume.file, primary: true })] }],
      chips: ['education', 'availability', 'contact'] },

    { id: 'contact',
      keys: ['contact*', 'email', 'e-mail', 'phone', 'number', 'call', 'reach', 'whatsapp', 'message', 'get in touch', 'talk', 'speak', 'dm'],
      say: ['You can reach Anthony directly here:',
            { ul: [`WhatsApp: <a href="${waLink()}" target="_blank" rel="noopener">${CFG.phoneDisplay}</a>`,
                   `Email: <a href="mailto:${CFG.email}">${CFG.email}</a>`] },
            { actions: [A('WhatsApp', waLink(WA_PROJECT), { primary: true }), A('Contact form', '#CX', { scroll: 'CX' })] }],
      chips: ['availability', 'resume'] },

    { id: 'location',
      keys: ['where are you', 'where is he', 'where do you live', 'where is anthony', 'location', 'located', 'based', 'live in', 'city', 'gauteng', 'south africa', 'johannesburg', 'pretoria', 'remote*', 'province'],
      say: ['Anthony is based in Johannesburg, South Africa. He works with clients across Gauteng and is open to both on-site and remote developer roles.'],
      chips: ['availability', 'contact'] },

    { id: 'studio',
      keys: ['neemo', 'studio', 'agency', 'company', 'business name', 'founder', 'your business'],
      say: ['<strong>Neemo Design Studio</strong> is Anthony\'s freelance web development and digital marketing studio, where he builds fast, modern websites and manages SEO and Google Ads for local businesses.',
            { actions: [A('Visit Neemo Design Studio', CFG.studioSite, { primary: true })] }],
      chips: ['repair', 'projects', 'skills'] },

    { id: 'tools',
      keys: ['tool*', 'git', 'github', 'intellij', 'vs code', 'vscode', 'netbeans', 'canva', 'netlify', 'adobe', 'figma', 'vector*', 'logo*', 'wirefram*', 'editor*', 'ide', 'deploy*', 'hosting', 'ai'],
      say: ['He works in VS Code and Apache NetBeans, uses Git and GitHub for version control, deploys via Netlify and GitHub Pages, uses <strong>Figma</strong> for UI/UX and wireframing, does basic graphic design and vector logo/design work in <strong>Adobe</strong> and Canva, and integrates modern AI workflows into his development process to build faster and cleaner.'],
      chips: ['skills', 'projects'] },

    { id: 'skills',
      keys: ['skill*', 'stack', 'technolog*', 'language*', 'what do you know', 'proficien*', 'expert*', 'good at', 'strong*', 'html', 'css', 'javascript', 'js', 'sql', 'ui/ux', 'ux', 'ui', 'figma', 'adobe', 'vector*', 'logo*', 'wirefram*', 'database*', 'what does he do', 'what do you do'],
      say: ['Anthony works across front-end web development, UI/UX & design, software engineering, and search marketing—combining strong core fundamentals with modern AI-assisted workflows:',
            { ul: ['<strong>Front-End & UI/UX:</strong> HTML5, CSS3, and Vanilla JavaScript, plus wireframing and UI/UX in Figma and basic graphic design & vector logo/design in Adobe and Canva',
                   '<strong>Software & Backend:</strong> Python (OOP, FastAPI, Flet, REST APIs), Java (Swing), SQL, and foundational C++',
                   '<strong>Search & Digital:</strong> Technical SEO, Google Business Profile management, and Google Ads search campaigns'] },
            { actions: [A('See skills', '#MS', { scroll: 'MS' })] }],
      chips: ['tools', 'projects', 'education'] },

    { id: 'projects',
      keys: ['project*', 'work', 'portfolio', 'built', 'example*', 'case stud*', 'demo*', 'sample*', 'previous', 'show me', 'apex', 'fixflow', 'dandy', 'eccentric'],
      say: ["Here's what he's built across software apps and live client websites:",
            { ul: ['<strong>BS Appliance Expect Repair:</strong> Live multi-page website, technical SEO, Google Business Profile, and active Google Ads campaigns',
                   '<strong>CraveTrail (FNB App Academy Capstone):</strong> Full-stack application built with a Python FastAPI backend and Flet multi-view frontend',
                   '<strong>Redstone Health Center:</strong> Desktop hospital management interface built in Java Swing and SQL',
                   '<strong>Neemo Design Studio & Web Concepts:</strong> Studio site and front-end builds including <em>APEX Auto Wash</em>, <em>FixFlow Repair</em>, and <em>Dandy Hair</em>'] },
            { actions: [A('Open projects', '#PR', { scroll: 'PR', primary: true }), A('Visit live client site', CFG.liveSite)] }],
      chips: ['skills', 'education', 'availability'] },

    { id: 'education',
      keys: ['education', 'study', 'studied', 'studying', 'school', 'qualif*', 'certificat*', 'credential*', 'degree', 'diploma', 'nqf', 'seta', 'fnb', 'learn*', 'journey', 'background', 'history', 'experience'],
      say: ['Anthony holds verified credentials in software development and digital marketing:',
            { ul: ['<strong>Systems Development (NQF Level 4 & Level 5):</strong> MICT SETA-accredited qualification (131 credits) completed at Gauteng City College',
                   '<strong>FNB App Academy Graduate:</strong> Completed the Python and Mobile & Web Application Development curriculum, shipping a full-stack capstone app',
                   '<strong>Technical & Marketing Assessments:</strong> Completed Google Ads Fundamentals, AI Automation, Computer Components, and Operating Systems assessments'] },
            { actions: [A('See his journey', '#JY', { scroll: 'JY' }), A('Download CV', CFG.resume.href, { download: CFG.resume.file })] }],
      chips: ['skills', 'projects', 'availability'] },

    { id: 'social',
      keys: ['instagram', 'tiktok', 'youtube', 'social*', 'follow*', 'insta'],
      say: ["You'll find Anthony here:",
            { actions: [A('GitHub', CFG.github), A('Neemo Design Studio', CFG.studioSite), A('Instagram', CFG.instagram), A('TikTok', CFG.tiktok), A('YouTube', CFG.youtube)] }],
      chips: ['contact', 'projects'] },

    { id: 'about',
      keys: ['who is', 'who are you', 'about', 'yourself', 'introduce*', 'tell me about', 'bio', 'profile'],
      say: ['Anthony Bompetshi is a Johannesburg-based software and front-end web developer. He holds an MICT SETA NQF Level 5 qualification in Systems Development, completed the FNB App Academy, and runs <strong>Neemo Design Studio</strong>—building modern websites and managing Google Ads for local businesses.'],
      chips: ['education', 'skills', 'projects'] },

    { id: 'help',
      keys: ['help', 'menu', 'options', 'what can you answer', 'topics'],
      say: ['I can answer questions about Anthony\'s skills, background, projects, Google Ads experience, availability, and how to contact him. Pick one below or type your own.'],
      chips: DEFAULT_CHIPS.concat(['studio', 'tools']) }
  ];

  const WELCOME = ["Hi, I'm Anthony's assistant. I can answer questions about his skills, background, projects, and availability. Pick one below or type your own."];
  const FALLBACK = [
    "I don't have an answer for that one. Try one of these, or message Anthony directly and he'll reply himself.",
    { actions: [A('WhatsApp Anthony', waLink(WA_PROJECT), { primary: true }), A('Email', `mailto:${CFG.email}`)] }
  ];

  /* ---------- 3. MATCHING ---------- */
  const norm = (s) => s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
  const esc  = (s) => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
  const compile = (k) => {
    const stem = k.endsWith('*');
    const body = esc(stem ? k.slice(0, -1) : k);
    return {
      rx: new RegExp('(?:^|[^a-z0-9])' + body + (stem ? '' : '(?![a-z0-9])')),
      w: (k.includes(' ') || k.replace('*', '').length >= 7) ? 3 : 2
    };
  };
  KB.forEach((it) => { it.rx = it.keys.map(compile); });

  const byId = (id) => KB.find((k) => k.id === id);

  function detect(text) {
    const t = norm(text);
    const words = t.split(' ').length;
    let best = null, bestScore = 0;
    for (const it of KB) {
      if (it.maxWords && words > it.maxWords) continue;
      let s = 0;
      for (const k of it.rx) if (k.rx.test(t)) s += k.w + (it.boost || 0);
      if (s > bestScore) { best = it; bestScore = s; }
    }
    return bestScore >= 2 ? best : null;
  }

  /* ---------- 4. RENDERING ---------- */
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse  = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  function actionHTML(a) {
    const cls = 'ab-action' + (a.primary ? ' ab-action--primary' : '');
    if (a.scroll) return `<a class="${cls}" href="#${a.scroll}" data-scroll="${a.scroll}">${a.label}</a>`;
    const ext = /^https?:/.test(a.href) ? ' target="_blank" rel="noopener"' : '';
    const dl  = a.download ? ` download="${a.download}"` : '';
    return `<a class="${cls}" href="${a.href}"${ext}${dl}>${a.label}</a>`;
  }
  function partsHTML(parts) {
    return parts.map((p) => {
      if (typeof p === 'string') return `<p>${p}</p>`;
      if (p.ul)      return `<ul>${p.ul.map((i) => `<li>${i}</li>`).join('')}</ul>`;
      if (p.actions) return `<div class="ab-actions">${p.actions.map(actionHTML).join('')}</div>`;
      return '';
    }).join('');
  }
  const plainLength = (parts) => parts.reduce((n, p) => n + (typeof p === 'string' ? p.length : 40), 0);

  const ICON_CHAT  = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.5 1.2 4.7 3.2 6.3-.2 1.4-.8 2.7-1.7 3.7a.5.5 0 0 0 .5.8c2-.2 3.7-1 4.9-1.9 1 .3 2 .4 3.1.4 5.5 0 10-3.9 10-8.8S17.500 3 12 3z"/></svg>';
  const ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const ICON_SEND  = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5.500 11.500L12 5l6.500 6.500"/></svg>';

  const root = document.createElement('div');
  root.id = 'abBot';
  root.className = 'ab-bot';
  root.innerHTML = `
    <div class="ab-hint" id="abHint" role="status">Questions? Ask me.</div>
    <div class="ab-panel" id="abPanel" role="dialog" aria-modal="false" aria-label="Chat with ${CFG.botName}">
      <div class="ab-head">
        <span class="ab-avatar" id="abAvatar"><img src="${CFG.avatar}" alt=""><span class="ab-dot"></span></span>
        <div class="ab-title"><strong>${CFG.botName}</strong><span>Automated assistant</span></div>
        <button type="button" class="ab-btn ab-close" id="abClose" aria-label="Close chat">${ICON_CLOSE}</button>
      </div>
      <div class="ab-log" id="abLog" role="log" aria-live="polite" aria-relevant="additions"></div>
      <form class="ab-form" id="abForm" autocomplete="off">
        <input class="ab-input" id="abInput" type="text" maxlength="200" enterkeyhint="send"
               placeholder="Ask anything" aria-label="Your message">
        <button type="submit" class="ab-btn ab-send" aria-label="Send message">${ICON_SEND}</button>
      </form>
      <p class="ab-note">Pre-written answers. For anything else, message Anthony directly.</p>
    </div>
    <button type="button" class="ab-btn ab-launcher" id="abLauncher" aria-label="Open chat" aria-expanded="false" aria-controls="abPanel">
      <span class="ab-icon ab-icon--chat">${ICON_CHAT}</span>
      <span class="ab-icon ab-icon--close">${ICON_CLOSE}</span>
      <span class="ab-pulse"></span>
    </button>`;
  document.body.appendChild(root);

  const $ = (id) => document.getElementById(id);
  const panel = $('abPanel'), log = $('abLog'), form = $('abForm'), input = $('abInput');
  const launcher = $('abLauncher'), hint = $('abHint');

  // avatar fallback if the image path is wrong
  const avatarImg = root.querySelector('.ab-avatar img');
  avatarImg.addEventListener('error', () => { avatarImg.remove(); $('abAvatar').insertAdjacentText('afterbegin', 'AB'); });

  /* ---------- 5. CHAT FLOW ---------- */
  let opened = false, busy = false, misses = 0;

  const toBottom = () => requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
  const clearChips = () => log.querySelectorAll('.ab-chips').forEach((n) => n.remove());

  function addUser(text) {
    const m = document.createElement('div');
    m.className = 'ab-msg ab-msg--user';
    m.textContent = text;            // user text is never injected as HTML
    log.appendChild(m);
    toBottom();
  }

  function addChips(ids) {
    if (!ids || !ids.length) return;
    const wrap = document.createElement('div');
    wrap.className = 'ab-chips';
    ids.forEach((id, n) => {
      const b = document.createElement('button');
      b.style.setProperty('--n', n);
      b.type = 'button';
      b.className = 'ab-btn ab-chip';
      b.dataset.intent = id;
      b.textContent = CHIPS[id];
      wrap.appendChild(b);
    });
    log.appendChild(wrap);
    toBottom();
  }

  function botSay(parts, chips) {
    busy = true;
    form.classList.add('is-busy');
    const typing = document.createElement('div');
    typing.className = 'ab-typing';
    typing.setAttribute('aria-hidden', 'true');
    typing.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(typing);
    toBottom();
    const delay = reduced ? 120 : Math.min(1100, 380 + plainLength(parts) * 5);
    return new Promise((resolve) => {
      setTimeout(() => {
        typing.remove();
        const m = document.createElement('div');
        m.className = 'ab-msg ab-msg--bot';
        m.innerHTML = partsHTML(parts);
        log.appendChild(m);
        addChips(chips);
        busy = false;
        form.classList.remove('is-busy');
        toBottom();
        resolve();
      }, delay);
    });
  }

  function answer(item) {
    if (!item) {
      misses++;
      const chips = misses >= 2 ? ['help', 'contact'] : DEFAULT_CHIPS;
      return botSay(FALLBACK, chips);
    }
    misses = 0;
    return botSay(item.say, item.chips);
  }

  function handleText(text) {
    if (busy) return;
    clearChips();
    addUser(text);
    answer(detect(text));
  }

  function handleChip(id) {
    if (busy) return;
    clearChips();
    addUser(CHIPS[id]);
    misses = 0;
    answer(byId(id));
  }

  /* ---------- 6. OPEN / CLOSE ---------- */
  function openChat() {
    root.classList.add('is-open');
    launcher.setAttribute('aria-expanded', 'true');
    launcher.setAttribute('aria-label', 'Close chat');
    hint.classList.remove('is-visible');
    sessionStorage.setItem('abHint', '1');
    if (!opened) {
      opened = true;
      const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      log.insertAdjacentHTML('beforeend', `<div class="ab-stamp">Today ${t}</div>`);
      botSay(WELCOME, DEFAULT_CHIPS);
    }
    if (!coarse) setTimeout(() => input.focus(), 220);
  }
  function closeChat(returnFocus) {
    root.classList.remove('is-open');
    launcher.setAttribute('aria-expanded', 'false');
    launcher.setAttribute('aria-label', 'Open chat');
    if (returnFocus) launcher.focus();
  }
  const isOpen = () => root.classList.contains('is-open');

  launcher.addEventListener('click', () => (isOpen() ? closeChat(false) : openChat()));
  $('abClose').addEventListener('click', () => closeChat(true));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || busy) return;
    input.value = '';
    form.classList.remove('has-text');
    handleText(text);
  });

  input.addEventListener('input', () => form.classList.toggle('has-text', input.value.trim().length > 0));

  log.addEventListener('click', (e) => {
    const chip = e.target.closest('.ab-chip');
    if (chip) { handleChip(chip.dataset.intent); return; }
    const link = e.target.closest('a[data-scroll]');
    if (link) {
      e.preventDefault();
      const target = document.getElementById(link.dataset.scroll);
      if (target) {
        const y = target.getBoundingClientRect().top + window.scrollY - CFG.scrollOffset;
        window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
      }
      closeChat(false);
    }
  });

  // Keep keys inside the widget: your page has a window-level ArrowLeft/ArrowRight
  // handler that scrolls the project carousels, which would fire while typing.
  panel.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') closeChat(true);
  });

  // Use the site's custom cursor ring on interactive widget elements
  const ring = document.querySelector('.cursor-outline');
  if (ring) {
    root.addEventListener('mouseover', (e) => { if (e.target.closest('a, button')) ring.classList.add('cursor-hover'); });
    root.addEventListener('mouseout',  (e) => {
      if (e.target.closest('a, button') && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('a, button'))) {
        ring.classList.remove('cursor-hover');
      }
    });
  }

  /* ---------- 7. "Questions?" hint (once per visit) ---------- */
  if (!sessionStorage.getItem('abHint')) {
    setTimeout(() => {
      if (isOpen()) return;
      hint.classList.add('is-visible');
      setTimeout(() => hint.classList.remove('is-visible'), 7000);
      sessionStorage.setItem('abHint', '1');
    }, CFG.hintDelay);
  }

})();