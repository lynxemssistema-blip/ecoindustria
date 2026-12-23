import { SITE_CONFIG } from './config.js';

const GALLERY_ITEMS = [
  {
    src: './assets/img/hero-corte-dobra.webp',
    category: 'Corte CNC',
    title: 'Corte de chapa de aço com precisão industrial',
    caption: 'Equipamentos de corte e conformação preparados para lotes seriados e peças sob desenho.',
  },
  {
    src: './assets/img/servico-corte-dobra.webp',
    category: 'Dobra Hidráulica',
    title: 'Dobra CNC em chapas de aço carbono, galvanizado e inox',
    caption: 'Ângulos precisos e repetibilidade dimensional para montagem sem retrabalho.',
  },
  {
    src: './assets/img/servico-pintura-eletrostatica.webp',
    category: 'Acabamento',
    title: 'Linha de pintura eletrostática a pó',
    caption: 'Camada uniforme de alta resistência anticorrosiva para ambientes internos e externos.',
  },
  {
    src: './assets/img/espec-paineis-eletricos.webp',
    category: 'Painéis Elétricos',
    title: 'Estruturas e invólucros para painéis elétricos',
    caption: 'Quadros modulares, cubículos, portas, placas de montagem e bases soleira.',
  },
  {
    src: './assets/img/espec-transformador-oleo.webp',
    category: 'Transformadores a Óleo',
    title: 'Tanques, radiadores e tampas para transformadores banhados a óleo',
    caption: 'Chaparia reforçada e soldagem técnica com rigor estrutural para o setor elétrico.',
  },
  {
    src: './assets/img/espec-transformador-seco.webp',
    category: 'Transformadores a Seco',
    title: 'Invólucros ventilados para transformadores a seco',
    caption: 'Venezianas de ventilação, painéis de acesso aparafusados e bases rígidas.',
  },
];

function hydrateContactData() {
  const cleanPhone = SITE_CONFIG.whatsappDigits.replace(/\D/g, '');
  const defaultWaText = encodeURIComponent(
    `Olá, ${SITE_CONFIG.companyName}! Gostaria de solicitar um orçamento de corte, dobra e pintura eletrostática.`
  );
  const waHref = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${defaultWaText}`
    : `mailto:${SITE_CONFIG.email}`;

  document.querySelectorAll('[data-config-email]').forEach((el) => {
    el.textContent = SITE_CONFIG.email;
    if (el.tagName === 'A') el.href = `mailto:${SITE_CONFIG.email}`;
  });

  document.querySelectorAll('[data-config-phone]').forEach((el) => {
    el.textContent = SITE_CONFIG.phoneDisplay;
  });

  document.querySelectorAll('[data-config-contact-person]').forEach((el) => {
    el.textContent = SITE_CONFIG.contactPerson;
  });

  document.querySelectorAll('[data-config-address]').forEach((el) => {
    el.textContent = SITE_CONFIG.address;
  });

  document.querySelectorAll('[data-config-city]').forEach((el) => {
    el.textContent = SITE_CONFIG.cityState;
  });

  document.querySelectorAll('[data-config-hours]').forEach((el) => {
    el.textContent = SITE_CONFIG.hours;
  });

  document.querySelectorAll('[data-config-whatsapp]').forEach((el) => {
    el.href = waHref;
    if (cleanPhone) {
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    }
  });
}

function initHeaderAndNav() {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('primary-nav');

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (!toggle || !nav) return;

  const closeMenu = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-locked');
  };

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('nav-locked', isOpen);
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      closeMenu();
    }
  });
}

function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const img = document.getElementById('lightbox-img');
  const category = document.getElementById('lightbox-category');
  const title = document.getElementById('lightbox-title');
  const caption = document.getElementById('lightbox-caption');
  const counter = document.getElementById('lightbox-counter');
  const btnClose = document.getElementById('lightbox-close');
  const btnPrev = document.getElementById('lightbox-prev');
  const btnNext = document.getElementById('lightbox-next');
  const triggers = document.querySelectorAll('[data-gallery-index]');

  if (!lightbox || !img || !triggers.length) return;

  let currentIndex = 0;
  let lastFocused = null;

  const renderSlide = (index) => {
    const total = GALLERY_ITEMS.length;
    currentIndex = (index + total) % total;
    const item = GALLERY_ITEMS[currentIndex];
    img.src = item.src;
    img.alt = item.title;
    if (category) category.textContent = item.category;
    if (title) title.textContent = item.title;
    if (caption) caption.textContent = item.caption;
    if (counter) counter.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  };

  const open = (index) => {
    lastFocused = document.activeElement;
    renderSlide(index);
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add('is-open'));
    document.body.classList.add('modal-open');
    btnClose?.focus();
  };

  const close = () => {
    lightbox.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    setTimeout(() => {
      if (!lightbox.classList.contains('is-open')) {
        lightbox.hidden = true;
      }
    }, 200);
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-gallery-index'));
      if (!Number.isNaN(idx)) open(idx);
    });
  });

  btnClose?.addEventListener('click', close);
  btnPrev?.addEventListener('click', () => renderSlide(currentIndex - 1));
  btnNext?.addEventListener('click', () => renderSlide(currentIndex + 1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.classList.contains('lightbox__backdrop')) {
      close();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') renderSlide(currentIndex - 1);
    if (e.key === 'ArrowRight') renderSlide(currentIndex + 1);
  });
}

function initQuoteForm() {
  const form = document.getElementById('quote-form');
  const feedback = document.getElementById('form-feedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const data = new FormData(form);
    const nome = String(data.get('nome') || '').trim();
    const empresa = String(data.get('empresa') || '').trim();
    const telefone = String(data.get('telefone') || '').trim();
    const servico = String(data.get('servico') || '').trim();
    const mensagem = String(data.get('mensagem') || '').trim();

    if (!nome || !telefone || !mensagem) {
      feedback.className = 'form-feedback is-error';
      feedback.textContent = 'Preencha pelo menos seu nome, telefone/WhatsApp e a descrição do serviço.';
      feedback.hidden = false;
      return;
    }

    const lines = [
      `Solicitação de Orçamento — ${SITE_CONFIG.companyName}`,
      `Nome: ${nome}`,
      empresa ? `Empresa: ${empresa}` : null,
      `Telefone/WhatsApp: ${telefone}`,
      servico ? `Serviço de interesse: ${servico}` : null,
      `Detalhes: ${mensagem}`,
    ].filter(Boolean);

    const bodyText = lines.join('\n');
    const cleanPhone = SITE_CONFIG.whatsappDigits.replace(/\D/g, '');
    const mailtoUrl = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
      `Orçamento — ${servico || 'Chaparia Industrial'} (${nome})`
    )}&body=${encodeURIComponent(bodyText)}`;

    if (cleanPhone) {
      const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(bodyText)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      feedback.className = 'form-feedback is-success';
      feedback.innerHTML = '';
      const strong = document.createElement('strong');
      strong.textContent = 'Mensagem preparada para o WhatsApp.';
      const sep = document.createTextNode(' Se a janela não abriu automaticamente, ');
      const mailLink = document.createElement('a');
      mailLink.href = mailtoUrl;
      mailLink.textContent = 'clique aqui para enviar por e-mail';
      feedback.append(strong, sep, mailLink, document.createTextNode('.'));
    } else {
      window.location.href = mailtoUrl;
      feedback.className = 'form-feedback is-success';
      feedback.textContent = 'Seu aplicativo de e-mail foi aberto com os dados do orçamento preenchidos.';
    }

    feedback.hidden = false;
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  hydrateContactData();
  initHeaderAndNav();
  initScrollReveal();
  initLightbox();
  initQuoteForm();

  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
