/* ==========================================================================
   ECOLIMP ANGOLA — script.js
   ========================================================================== */

/* ---------------- Toasts ---------------- */

function escapeHtml(str){
  if(str === null || str === undefined) return '';
  return String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

const ICON_CHECK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
const ICON_ALERT = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;

function ensureToastStack(){
  let stack = document.querySelector('.toast-stack');
  if(!stack){
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }
  return stack;
}

function showToast(message, type){
  type = type || 'success';
  const stack = ensureToastStack();
  const icon = type === 'error' ? ICON_ALERT : ICON_CHECK;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `${icon}<span>${escapeHtml(message)}</span>`;
  stack.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 220);
  }, 3800);
}

/* ---------------- Header scroll shadow ---------------- */

function initHeaderScroll(){
  const header = document.getElementById('site-header');
  if(!header) return;
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive:true });
  onScroll();
}

/* ---------------- Mobile menu ---------------- */

function initMobileMenu(){
  const overlay = document.getElementById('mobile-nav-overlay');
  const openBtn = document.getElementById('hamburger-btn');
  const closeBtn = document.getElementById('mn-close');
  if(!overlay || !openBtn) return;

  openBtn.addEventListener('click', () => overlay.classList.add('open'));
  closeBtn.addEventListener('click', () => overlay.classList.remove('open'));
  overlay.addEventListener('click', (e) => { if(e.target === overlay) overlay.classList.remove('open'); });
  overlay.querySelectorAll('a').forEach(a => a.addEventListener('click', () => overlay.classList.remove('open')));
}

/* ---------------- FAQ accordion ---------------- */

function initFaq(){
  document.querySelectorAll('.faq-item').forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(i => {
        if(i !== item){
          i.classList.remove('open');
          i.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('open', !wasOpen);
      question.setAttribute('aria-expanded', String(!wasOpen));
    });
  });
}

/* ---------------- Contact form ---------------- */

function initContactForm(){
  const form = document.getElementById('contact-form');
  if(!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    ['nome','email','telefone','servico','mensagem'].forEach(f => {
      const field = document.getElementById('field-' + f);
      if(field) field.classList.remove('has-error');
    });

    const nome = document.getElementById('cf-nome').value.trim();
    const email = document.getElementById('cf-email').value.trim();
    const telefone = document.getElementById('cf-telefone').value.trim();
    const servico = document.getElementById('cf-servico').value;
    const mensagem = document.getElementById('cf-mensagem').value.trim();

    let valid = true;
    if(nome.length < 3){ document.getElementById('field-nome').classList.add('has-error'); valid = false; }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ document.getElementById('field-email').classList.add('has-error'); valid = false; }
    if(telefone.length < 9){ document.getElementById('field-telefone').classList.add('has-error'); valid = false; }
    if(!servico){ document.getElementById('field-servico').classList.add('has-error'); valid = false; }
    if(mensagem.length < 10){ document.getElementById('field-mensagem').classList.add('has-error'); valid = false; }

    if(!valid){
      showToast('Por favor corrija os campos assinalados.', 'error');
      return;
    }

    const btn = document.getElementById('cf-submit');
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = 'A enviar...';

    setTimeout(() => {
      btn.disabled = false;
      btn.innerHTML = original;
      form.reset();
      showToast('Mensagem enviada com sucesso!', 'success');
    }, 700);
  });
}

/* ---------------- Animated counters ---------------- */

function animateCounter(el){
  const target = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const duration = 1600;
  const start = performance.now();

  function tick(now){
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * eased);
    el.textContent = value.toLocaleString('pt-PT') + suffix;
    if(progress < 1) requestAnimationFrame(tick);
    else el.textContent = target.toLocaleString('pt-PT') + suffix;
  }
  requestAnimationFrame(tick);
}

function initCounters(){
  const counters = document.querySelectorAll('[data-count]');
  if(!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting && !entry.target.dataset.animated){
        entry.target.dataset.animated = 'true';
        animateCounter(entry.target);
      }
    });
  }, { threshold: 0.4 });

  counters.forEach(c => observer.observe(c));
}

/* ---------------- Scroll reveal ---------------- */

function initRevealAnimations(){
  const items = document.querySelectorAll('.reveal');
  if(!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach(el => observer.observe(el));
}

/* ---------------- Init ---------------- */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileMenu();
  initFaq();
  initContactForm();
  initCounters();
  initRevealAnimations();
});
