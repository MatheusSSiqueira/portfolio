'use strict';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ──────────────────────────────────────────────────
   1. TYPEWRITER — cicla frases no hero
────────────────────────────────────────────────── */
const phrases = [
  '"Automação, CI/CD, Docker e GitHub Actions."',
  '"Confiabilidade operacional, redes e Azure AZ-900."',
  '"Pipelines reprodutíveis, testes e DevSecOps."',
  '"Entregas técnicas delimitadas sob demanda."',
];

let phraseIdx = 0, charIdx = 0, deleting = false;
const typeEl  = document.getElementById('typewriter');

function type() {
  if (!typeEl) return;
  if (prefersReducedMotion) {
    typeEl.textContent = phrases[0];
    return;
  }
  const current = phrases[phraseIdx];
  typeEl.textContent = deleting
    ? current.substring(0, charIdx - 1)
    : current.substring(0, charIdx + 1);

  deleting ? charIdx-- : charIdx++;

  let delay = deleting ? 35 : 75;
  if (!deleting && charIdx === current.length) { delay = 2200; deleting = true; }
  else if (deleting && charIdx === 0) { deleting = false; phraseIdx = (phraseIdx + 1) % phrases.length; delay = 400; }

  setTimeout(type, delay);
}
type();


/* ──────────────────────────────────────────────────
   2. NAV SHADOW — sombra ao rolar
────────────────────────────────────────────────── */
const nav = document.getElementById('navBar');
window.addEventListener('scroll', () => {
  nav?.classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });


/* ──────────────────────────────────────────────────
   3. SCROLL REVEAL — fade-in ao entrar no viewport
────────────────────────────────────────────────── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 65);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


/* ──────────────────────────────────────────────────
   4. CONTADOR ANIMADO — nunca exibe 0 estático
────────────────────────────────────────────────── */
function animateCount(el, target, duration = 900) {
  if (prefersReducedMotion) {
    el.textContent = target;
    el.classList.add('counted');
    return;
  }
  const from = Math.max(1, Math.floor(target * 0.4));
  const start = performance.now();
  (function update(now) {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(from + (1 - Math.pow(1 - p, 3)) * (target - from));
    if (p < 1) requestAnimationFrame(update);
    else {
      el.textContent = target;
      el.classList.add('counted');
    }
  })(start);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      if (!Number.isNaN(target)) animateCount(el, target);
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.25 });

document.querySelectorAll('.stat-n[data-target]').forEach(el => {
  // Garante valor real visível imediatamente mesmo antes de rolar
  if (!el.textContent.trim() || el.textContent.trim() === '0') {
    el.textContent = el.dataset.target;
  }
  counterObserver.observe(el);
});


/* ──────────────────────────────────────────────────
   5. ACTIVE NAV — destaca seção visível
────────────────────────────────────────────────── */
const navItems = document.querySelectorAll('#navLinks a');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navItems.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

document.querySelectorAll('section[id], footer[id]').forEach(s => navObserver.observe(s));


/* ──────────────────────────────────────────────────
   6. BACK TO TOP — aparece após 400px de scroll
────────────────────────────────────────────────── */
const backTop = document.getElementById('backTop');
window.addEventListener('scroll', () => {
  backTop?.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });
backTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));


/* ──────────────────────────────────────────────────
   7. GITHUB API — atualiza contagem de repos em tempo real
────────────────────────────────────────────────── */
const repoEl = document.querySelector('.stat-n[data-key="repos"]');

if (repoEl) {
  fetch('https://api.github.com/users/MatheusSSiqueira')
    .then(r => r.ok ? r.json() : null)
    .then(data => {
      if (!data || typeof data.public_repos !== 'number') return;
      const real = data.public_repos;
      repoEl.dataset.target = real;
      repoEl.textContent = real;
    })
    .catch(() => {}); // falha silenciosa — mantém valor real inicial
}


/* ──────────────────────────────────────────────────
   8. PARALAXE INTERATIVA — plano de fundo isométrico
────────────────────────────────────────────────── */
const bgSvg = document.querySelector('.bg-iso-svg');

if (bgSvg && !prefersReducedMotion) {
  let targetX = 0, targetY = 0, currentX = 0, currentY = 0;

  window.addEventListener('mousemove', (e) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    targetX = -nx * 14;
    targetY = -ny * 10;
  }, { passive: true });

  (function animateParallax() {
    const scrollOffset = Math.min(window.scrollY * 0.025, 22);
    currentX += (targetX - currentX) * 0.06;
    currentY += (targetY - scrollOffset - currentY) * 0.06;
    bgSvg.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
    requestAnimationFrame(animateParallax);
  })();
}