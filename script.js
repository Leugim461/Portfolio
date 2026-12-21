const root = document.documentElement;
const nav = document.getElementById('nav');

/* Menu mobile */
document.getElementById('menuBtn').addEventListener('click', () => nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

/* Ano do rodapé */
document.getElementById('ano').textContent = new Date().getFullYear();

/* Tema claro/escuro */
const themeBtn = document.getElementById('themeBtn');
let saved = null;
try { saved = localStorage.getItem('tema'); } catch (e) {}
const system = matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light';
function applyTheme(t) {
  root.dataset.theme = t;
  themeBtn.textContent = t === 'dark' ? '☀️' : '🌙';
}
applyTheme(saved || 'dark');
themeBtn.addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(t);
  try { localStorage.setItem('tema', t); } catch (e) {}
});

/* Efeito de digitação */
const typed = document.getElementById('typed');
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

/* Animação de entrada das seções */
const reveal = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('show'); reveal.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => reveal.observe(el));

/* Destaca no menu a seção visível */
const links = [...nav.querySelectorAll('a')];
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.hash === '#' + e.target.id));
  });
}, { rootMargin: '-40% 0px -55% 0px' });
links.forEach(l => { const s = document.querySelector(l.hash); if (s) spy.observe(s); });

/* Botão voltar ao topo */
const toTop = document.getElementById('toTop');
addEventListener('scroll', () => toTop.classList.toggle('show', scrollY > 600), { passive: true });
toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

/* Formulário de contato (Formspree) */
const form = document.getElementById('contactForm');
const msg = document.getElementById('formMsg');
form.addEventListener('submit', async e => {
  e.preventDefault();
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

/* Popup "Leia mais" dos projetos */
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');
const modalClose = document.getElementById('modalClose');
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
  if (lastFocus) lastFocus.focus();
}
document.querySelectorAll('.read-more').forEach(btn =>
  btn.addEventListener('click', () => openModal(btn.closest('.card'))));
modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });