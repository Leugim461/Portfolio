const $ = id => document.getElementById(id);
const root = document.documentElement;

/* Animação de entrada das seções (primeiro, para nunca deixar a página escondida) */
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); } });
  }, { threshold: 0.05, rootMargin: '0px 0px -8% 0px' });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('show'));
}

/* Menu mobile */
const nav = $('nav');
const menuBtn = $('menuBtn');
function setMenu(open) {
  nav?.classList.toggle('open', open);
  menuBtn?.setAttribute('aria-expanded', String(open));
}
menuBtn?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

/* Ano do rodapé */
if ($('ano')) $('ano').textContent = new Date().getFullYear();

/* Tema claro/escuro (padrão: escuro) */
const themeBtn = $('themeBtn');
let saved = null;
try { saved = localStorage.getItem('tema'); } catch (e) {}
function applyTheme(t) {
  root.dataset.theme = t;
  if (themeBtn) themeBtn.textContent = t === 'dark' ? '☀️' : '🌙';
}
applyTheme(saved === 'light' ? 'light' : 'dark');
themeBtn?.addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(t);
  try { localStorage.setItem('tema', t); } catch (e) {}
});

/* Efeito de digitação */
const typed = $('typed');
const words = ['Full Stack', 'Front-end', 'Back-end'];
if (typed && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  let w = 0, c = words[0].length, deleting = true;
  const tick = () => {
    const word = words[w];
    typed.textContent = word.slice(0, c);
    if (deleting) {
      c--;
      if (c < 0) { deleting = false; w = (w + 1) % words.length; c = 0; }
    } else {
      c++;
      if (c > word.length) { deleting = true; c = word.length; setTimeout(tick, 1600); return; }
    }
    setTimeout(tick, deleting ? 60 : 100);
  };
  setTimeout(tick, 1800);
}

/* Destaca no menu a seção visível */
if (nav && 'IntersectionObserver' in window) {
  const links = [...nav.querySelectorAll('a')];
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.hash === '#' + e.target.id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  links.forEach(l => { const s = document.querySelector(l.hash); if (s) spy.observe(s); });
}

/* Botão voltar ao topo */
const toTop = $('toTop');
addEventListener('scroll', () => toTop?.classList.toggle('show', scrollY > 600), { passive: true });
toTop?.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

/* Popup "Leia mais" dos projetos */
const modal = $('modal');
const modalBody = $('modalBody');
const modalClose = $('modalClose');
let lastFocus = null;
function openModal(card) {
  lastFocus = document.activeElement;
  modalBody.replaceChildren();
  ['.thumb', '.card-top', '.meta', '.detail', '.chips', '.card-links'].forEach(sel => {
    const el = card.querySelector(sel);
    if (!el) return;
    const copy = el.cloneNode(true);
    copy.removeAttribute('hidden');
    modalBody.appendChild(copy);
  });
  modal.hidden = false;
  document.body.classList.add('no-scroll');
  modalClose.focus();
}
function closeModal() {
  modal.hidden = true;
  document.body.classList.remove('no-scroll');
  lastFocus?.focus();
}
if (modal && modalBody && modalClose) {
  document.querySelectorAll('.read-more').forEach(btn =>
    btn.addEventListener('click', () => openModal(btn.closest('.card'))));
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!modal.hidden) closeModal(); setMenu(false); }
  });
  /* Mantém o foco do teclado dentro do popup */
  modal.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = [...modal.querySelectorAll('a[href], button')];
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}

/* Formulário de contato (Formspree) */
const form = $('contactForm');
const msg = $('formMsg');
form?.addEventListener('submit', async e => {
  e.preventDefault();
  if (form.action.includes('SEU_ID')) {
    msg.textContent = 'O formulário ainda não está configurado. Por enquanto, fale comigo por e-mail ou WhatsApp.';
    return;
  }
  msg.textContent = 'Enviando...';
  try {
    const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error();
    form.reset();
    msg.textContent = 'Mensagem enviada! Obrigado pelo contato.';
  } catch (err) {
    msg.textContent = 'Não foi possível enviar. Tente pelo e-mail ou pelo WhatsApp.';
  }
});