// Sankofa Digital ZA — Interactive Studio Experience
// Zero external dependencies. Accessible, keyboard-safe, reduced-motion aware.

const header = document.querySelector('[data-header]');
const menuToggle = document.querySelector('[data-menu-toggle]');
const nav = document.querySelector('[data-nav]');
const progressBar = document.getElementById('scrollProgressBar');
const backToTopBtn = document.getElementById('backToTopBtn');

// 1. Dynamic Year
document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// 2. Scroll Progress & Header State
const onScroll = () => {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

  if (progressBar) progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  if (header) header.classList.toggle('scrolled', scrollTop > 20);
  if (backToTopBtn) backToTopBtn.classList.toggle('visible', scrollTop > 480);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

backToTopBtn?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// 3. Accessible Mobile Navigation
const closeMenu = (returnFocus = false) => {
  if (!nav || !menuToggle) return;
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
  if (returnFocus) menuToggle.focus();
};

menuToggle?.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  if (isOpen) {
    closeMenu(false);
  } else {
    nav?.classList.add('open');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
    nav?.querySelector('a')?.focus();
  }
});

nav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => closeMenu(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav?.classList.contains('open')) {
    closeMenu(true);
  }
});

// 4. Hero Studio Lens Switcher
const LENS_SCENARIOS = {
  local: {
    title: 'A Warm Home for Your Local Business',
    desc: 'Built for coffee shops, bakeries, salons, family brands, and local services that want customers to feel welcome and buy or book fast.',
    outcomes: [
      'Menu, hours, story, and Google visibility ready in days—not months',
      'Instant WhatsApp order or booking buttons that work on any phone',
      'Clean, fast pages that load easily on South African mobile data'
    ],
    hood: 'Semantic HTML5 + compressed WebP media + Schema.org rich snippets + Paystack / WhatsApp integration (proven on Golden Grace Legacy & Phekong).'
  },
  operations: {
    title: 'Calm Control for Growing Teams',
    desc: 'When spreadsheets, WhatsApp groups, and paper clipboards start slowing your business down, we turn them into one clear system.',
    outcomes: [
      'Staff see only what belongs to their role—field, office, or leadership',
      'Automated PDF quotes, Excel audit packs, and traceable approvals',
      'Works reliably in the field even when signal drops'
    ],
    hood: 'Angular 22 / Next.js 16 + Supabase PostgreSQL Row-Level Security + Capacitor mobile hooks + ExcelJS / Python OpenPyXL engines (Senatla Ops & Costing Engine).'
  },
  systems: {
    title: 'High-Trust, Civic & EdTech Platforms',
    desc: 'For municipalities, schools, colleges, and safety initiatives that demand privacy, diagnostics, and hardware-level resilience.',
    outcomes: [
      'Offline-first learning and safety workflows that work with zero airtime',
      'Encrypted personal vaults and accountable audit trails',
      'Sensor, GPS geofencing, and diagnostic feedback loops'
    ],
    hood: 'AES-256-GCM + Android StrongBox + PostGIS 15m geofencing + LoRaWAN/ChirpStack HMAC ingest + 231/231 Vitest & Playwright gates.'
  }
};

const lensButtons = document.querySelectorAll('[data-lens-tab]');
const lensTitle = document.querySelector('[data-lens-title]');
const lensDesc = document.querySelector('[data-lens-desc]');
const lensOutcomes = document.querySelector('[data-lens-outcomes]');
const lensHoodText = document.querySelector('[data-lens-hood-text]');
const lensHoodToggle = document.querySelector('[data-lens-hood-toggle]');

if (lensButtons.length && lensTitle && lensDesc && lensOutcomes && lensHoodText) {
  lensButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-lens-tab');
      const data = LENS_SCENARIOS[key];
      if (!data) return;

      lensButtons.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
      lensTitle.textContent = data.title;
      lensDesc.textContent = data.desc;
      lensOutcomes.innerHTML = data.outcomes.map((item) => `<li>${item}</li>`).join('');
      lensHoodText.textContent = data.hood;
    });
  });

  lensHoodToggle?.addEventListener('click', () => {
    const expanded = lensHoodToggle.getAttribute('aria-expanded') === 'true';
    lensHoodToggle.setAttribute('aria-expanded', String(!expanded));
    lensHoodText.hidden = expanded;
    lensHoodToggle.textContent = expanded ? 'Peek under the hood ↓' : 'Hide technical details ↑';
  });
}

// 5. Interactive "What Are You Building?" Fit Finder
const FIT_PATHS = {
  shop: {
    eyebrow: 'Recommended path · Everyday Business Web',
    title: 'Welcoming Brand Website',
    summary: 'Perfect for a coffee shop, restaurant, guesthouse, salon, or local service. Clear storytelling, mobile speed, maps, menu/pricing, and 1-tap WhatsApp contact.',
    deliverables: [
      'Custom design rooted in your brand—no bloated templates',
      'Mobile-first layout tested on real phones',
      'WhatsApp & email enquiry integration',
      'Google-friendly structure & fast loading'
    ],
    proofLabel: 'Real Sankofa proof: Golden Grace Legacy & Senatla Trading Blueprint',
    proofHref: 'work.html#golden-grace',
    ctaHref: 'contact.html?goal=shop'
  },
  store: {
    eyebrow: 'Recommended path · Online Store & Bookings',
    title: 'Commerce, Payments & Appointments',
    summary: 'Ideal if you want customers to pay online with methods South Africans actually use (Paystack, Apple Pay, Capitec Pay, Ozow) or book time slots directly.',
    deliverables: [
      'Clean product catalogue & smooth mobile basket',
      'Trusted South African payment gateway setup',
      'Booking calendar & automated order confirmations',
      'Stock & customer privacy protection built in'
    ],
    proofLabel: 'Real Sankofa proof: Golden Grace Honey & Phekong Commerce Platform',
    proofHref: 'work.html#phekong',
    ctaHref: 'contact.html?goal=store'
  },
  ops: {
    eyebrow: 'Recommended path · Operations & Automation',
    title: 'Custom Team Platform & Reporting',
    summary: 'Built for growing businesses drowning in scattered spreadsheets. Connect attendance, stock, approvals, costing, and audit-ready PDF or Excel reports.',
    deliverables: [
      'Workflow mapping before writing a single line of code',
      'Role-based access for field staff, office & management',
      'Offline-ready capture for low-signal sites',
      'Automated Excel & PDF compliance reporting'
    ],
    proofLabel: 'Real Sankofa proof: Senatla Ops & Industrial Rehabilitation Costing Engine',
    proofHref: 'work.html#senatla-ops',
    ctaHref: 'contact.html?goal=ops'
  },
  platform: {
    eyebrow: 'Recommended path · EdTech, Civic & Safety Apps',
    title: 'Purpose-Built Digital Product or Pilot',
    summary: 'For schools, colleges, municipalities, and social-impact initiatives needing diagnostic learning portals, offline mobile apps, or privacy-hardened workflows.',
    deliverables: [
      'Bounded pilot architecture you can test with real users fast',
      'Offline-first PWA or native Android delivery',
      'Encryption, privacy & audit-trail engineering',
      'Automated test gates & clear handover docs'
    ],
    proofLabel: 'Real Sankofa proof: Computer Master Class, Matjhabeng Water & Umkhuseli',
    proofHref: 'work.html#umkhuseli',
    ctaHref: 'contact.html?goal=platform'
  }
};

const fitButtons = document.querySelectorAll('[data-fit-choice]');
const fitEyebrow = document.querySelector('[data-fit-eyebrow]');
const fitTitle = document.querySelector('[data-fit-title]');
const fitSummary = document.querySelector('[data-fit-summary]');
const fitDeliverables = document.querySelector('[data-fit-deliverables]');
const fitProofLink = document.querySelector('[data-fit-proof-link]');
const fitCtaLink = document.querySelector('[data-fit-cta]');

if (fitButtons.length && fitTitle) {
  fitButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-fit-choice');
      const data = FIT_PATHS[key];
      if (!data) return;

      fitButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (fitEyebrow) fitEyebrow.textContent = data.eyebrow;
      fitTitle.textContent = data.title;
      if (fitSummary) fitSummary.textContent = data.summary;
      if (fitDeliverables) {
        fitDeliverables.innerHTML = data.deliverables.map((d) => `<li>${d}</li>`).join('');
      }
      if (fitProofLink) {
        fitProofLink.textContent = `${data.proofLabel} →`;
        fitProofLink.setAttribute('href', data.proofHref);
      }
      if (fitCtaLink) fitCtaLink.setAttribute('href', data.ctaHref);
    });
  });
}

// 6. Portfolio Filtering & Architecture Dialog Modal
const projectFilterBtns = document.querySelectorAll('[data-project-filter]');
const projectCards = document.querySelectorAll('[data-project-card]');
const projectCountEl = document.querySelector('[data-project-count]');

if (projectFilterBtns.length && projectCards.length) {
  projectFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-project-filter');
      projectFilterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

      let visible = 0;
      projectCards.forEach((card) => {
        const match = cat === 'all' || card.getAttribute('data-category') === cat;
        card.hidden = !match;
        if (match) visible++;
      });

      if (projectCountEl) {
        projectCountEl.textContent = `Showing ${visible} ${visible === 1 ? 'project' : 'projects'}`;
      }
    });
  });
}

const archDialog = document.getElementById('archDialog');
const projectsDataEl = document.getElementById('projectsDataJson');
let projectsMap = {};
if (projectsDataEl) {
  try {
    const parsed = JSON.parse(projectsDataEl.textContent);
    parsed.forEach((p) => { projectsMap[p.id] = p; });
  } catch { /* ignore */ }
}

const openProjectDialog = (projectId) => {
  const project = projectsMap[projectId];
  if (!archDialog || !project) return;

  const setText = (sel, val) => {
    const el = archDialog.querySelector(sel);
    if (el) el.textContent = val;
  };
  setText('[data-dialog-status]', `${project.categoryLabel} · ${project.status}`);
  setText('[data-dialog-title]', project.title);
  setText('[data-dialog-plain]', project.audiencePlain);

  const flowEl = archDialog.querySelector('[data-dialog-flow]');
  if (flowEl) {
    flowEl.innerHTML = (project.archFlow || [])
      .map((node, idx) => `<div class="arch-node"><small style="display:block;opacity:.7;font-size:.68rem;">0${idx + 1}</small>${node}</div>`)
      .join('');
  }

  const wentEl = archDialog.querySelector('[data-dialog-went]');
  if (wentEl) {
    wentEl.innerHTML = (project.whatWentIntoIt || []).map((item) => `<li>${item}</li>`).join('');
  }

  const techEl = archDialog.querySelector('[data-dialog-tech]');
  if (techEl) {
    techEl.innerHTML = (project.telemetryAndArch || []).map((item) => `<li>${item}</li>`).join('');
  }

  const liveBtn = archDialog.querySelector('[data-dialog-live]');
  if (liveBtn) {
    if (project.liveUrl) {
      liveBtn.href = project.liveUrl;
      liveBtn.textContent = `${project.liveLabel || 'Visit Live Site'} ↗`;
      liveBtn.hidden = false;
    } else {
      liveBtn.hidden = true;
    }
  }

  archDialog.showModal();
};

document.querySelectorAll('[data-open-arch]').forEach((btn) => {
  btn.addEventListener('click', () => openProjectDialog(btn.getAttribute('data-open-arch')));
});

archDialog?.querySelector('[data-dialog-close]')?.addEventListener('click', () => archDialog.close());
archDialog?.addEventListener('click', (event) => {
  if (event.target === archDialog) archDialog.close();
});

// 7. Skills Matrix Filtering & Cross-Highlighting
const skillFilterBtns = document.querySelectorAll('[data-skill-filter]');
const skillCards = document.querySelectorAll('[data-skill-card]');
const skillCountEl = document.querySelector('[data-skill-count]');

if (skillFilterBtns.length && skillCards.length) {
  skillFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-skill-filter');
      skillFilterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

      let visible = 0;
      skillCards.forEach((card) => {
        const match = cat === 'all' || card.getAttribute('data-skill-category') === cat;
        card.hidden = !match;
        if (match) visible++;
      });

      if (skillCountEl) {
        skillCountEl.textContent = `Showing ${visible} ${visible === 1 ? 'capability' : 'capabilities'} across 14 scanned repositories`;
      }
    });
  });
}

// Allow clicking project chips inside skills matrix to inspect project modal if present
document.querySelectorAll('[data-inspect-project]').forEach((chip) => {
  chip.addEventListener('click', () => {
    const id = chip.getAttribute('data-inspect-project');
    if (projectsMap[id] && archDialog) {
      openProjectDialog(id);
    } else if (id) {
      window.location.href = `work.html#${id}`;
    }
  });
});

// 8. Contact Form Prefill + Email / WhatsApp Handoff
const form = document.querySelector('[data-enquiry-form]');
const statusEl = document.querySelector('[data-form-status]');

if (form) {
  const params = new URLSearchParams(window.location.search);
  const goal = params.get('goal');
  const goalMap = {
    shop: {
      type: 'Local business or brand website',
      msg: 'Hi Ntula, I would like a clean, welcoming website for my business (e.g. menu/services, hours, location, and WhatsApp enquiries).'
    },
    store: {
      type: 'Online store & bookings',
      msg: 'Hi Ntula, I would like to sell products or accept bookings online with South African payments and WhatsApp updates.'
    },
    ops: {
      type: 'Team operations & automation',
      msg: 'Hi Ntula, we want to replace manual spreadsheets with a clear system for our team workflows and reporting.'
    },
    platform: {
      type: 'Custom app, EdTech or civic pilot',
      msg: 'Hi Ntula, we have a platform or pilot idea and would like to plan a practical first version.'
    }
  };
  if (goal && goalMap[goal]) {
    const select = form.querySelector('#projectType');
    const msgBox = form.querySelector('#message');
    if (select) select.value = goalMap[goal].type;
    if (msgBox && !msgBox.value) msgBox.value = goalMap[goal].msg;
  }

  const enquiryText = (data) => [
    `Website enquiry from ${data.get('name') || ''}`,
    '',
    `Name: ${data.get('name') || ''}`,
    `Email: ${data.get('email') || ''}`,
    `Business / Organisation: ${data.get('organisation') || 'Not supplied'}`,
    `What they are building: ${data.get('projectType') || 'Not selected'}`,
    `Current stage: ${data.get('stage') || 'Not selected'}`,
    '',
    'Notes:',
    data.get('message') || ''
  ].join('\n');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const subject = encodeURIComponent(`Sankofa Digital ZA enquiry from ${data.get('name')}`);
    const body = encodeURIComponent(enquiryText(data));
    if (statusEl) statusEl.textContent = 'Opening your email app with your message prepared.';
    window.location.href = `mailto:sankofa.digital.studios@gmail.com?subject=${subject}&body=${body}`;
  });

  document.querySelector('[data-whatsapp-enquiry]')?.addEventListener('click', () => {
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const message = encodeURIComponent(enquiryText(data));
    if (statusEl) statusEl.textContent = 'Opening WhatsApp with your message prepared.';
    window.open(`https://wa.me/27754654865?text=${message}`, '_blank', 'noopener,noreferrer');
  });
}
