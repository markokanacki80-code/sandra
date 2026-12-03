'use strict';

const pages = [...document.querySelectorAll('.page')];
const heartsLayer = document.querySelector('#hearts');
const canvas = document.querySelector('#fireworks');
const context = canvas.getContext('2d');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let currentPage = 1;
let transitionLock = false;
let heartTimer;
let animationFrame;
let particles = [];
let lastBurst = 0;

function showPage(number) {
  if (transitionLock || number === currentPage) return;
  const outgoing = document.querySelector(`#page-${currentPage}`);
  const incoming = document.querySelector(`#page-${number}`);
  if (!outgoing || !incoming) return;
  transitionLock = true;
  outgoing.classList.add('page-leaving');
  outgoing.setAttribute('aria-hidden', 'true');
  outgoing.inert = true;
  window.setTimeout(() => {
    outgoing.classList.remove('page-active', 'page-leaving');
    incoming.inert = false;
    incoming.setAttribute('aria-hidden', 'false');
    incoming.classList.add('page-active');
    currentPage = number;
    transitionLock = false;
    document.body.classList.toggle('fireworks-on', number === 2);
    if (number === 2 && !reduceMotion.matches) burst();
  }, reduceMotion.matches ? 0 : 350);
}

document.querySelectorAll('[data-next]').forEach((button) => {
  button.addEventListener('click', () => showPage(Number(button.dataset.next)));
});

function addHeart() {
  if (reduceMotion.matches || document.hidden) return;
  const heart = document.createElement('span');
  heart.className = 'floating-heart';
  heart.textContent = Math.random() > .35 ? '♥' : '♡';
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.fontSize = `${12 + Math.random() * 20}px`;
  heart.style.setProperty('--drift', `${Math.random() * 130 - 65}px`);
  heart.style.setProperty('--spin', `${Math.random() * 50 - 25}deg`);
  heart.style.animationDuration = `${7 + Math.random() * 7}s`;
  heartsLayer.appendChild(heart);
  window.setTimeout(() => heart.remove(), 15000);
}

function fitCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function burst() {
  const x = window.innerWidth * (.2 + Math.random() * .6);
  const y = window.innerHeight * (.16 + Math.random() * .38);
  const hue = 335 + Math.random() * 55;
  const count = 38;
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count;
    const speed = 1.1 + Math.random() * 3.1;
    particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, decay: .009 + Math.random() * .012, hue, size: 1 + Math.random() * 2 });
  }
}

function drawFireworks(time) {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  if (currentPage === 2 && time - lastBurst > 1350) {
    burst();
    lastBurst = time;
  }
  particles = particles.filter((particle) => particle.life > 0);
  for (const particle of particles) {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += .018;
    particle.vx *= .994;
    particle.vy *= .994;
    particle.life -= particle.decay;
    context.beginPath();
    context.fillStyle = `hsla(${particle.hue}, 83%, 68%, ${Math.max(0, particle.life)})`;
    context.shadowBlur = 12;
    context.shadowColor = `hsla(${particle.hue}, 90%, 65%, .75)`;
    context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    context.fill();
  }
  context.shadowBlur = 0;
  animationFrame = window.requestAnimationFrame(drawFireworks);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);
if (!reduceMotion.matches) {
  heartTimer = window.setInterval(addHeart, 620);
  animationFrame = window.requestAnimationFrame(drawFireworks);
}
window.addEventListener('pagehide', () => {
  window.clearInterval(heartTimer);
  window.cancelAnimationFrame(animationFrame);
});
