
import Lenis from 'https://cdn.jsdelivr.net/npm/lenis@1.3.11/+esm';
import { animate, inView, hover } from 'https://cdn.jsdelivr.net/npm/motion@12.23.12/+esm';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion) {
  const lenis = new Lenis({ smoothWheel: true, lerp: 0.085 });
  window.__osisLenis = lenis;
  function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);
}
function splitWords(element) {
  if (element.dataset.wordsSplit === 'true') return;
  const original = element.textContent.trim();
  if (!original) return;
  element.dataset.wordsSplit = 'true';
  element.setAttribute('aria-label', original);
  // Keep nested styling (such as the gold accent in the hero title).
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  textNodes.forEach((node) => {
    const fragment = document.createDocumentFragment();
    node.textContent.split(/(\\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\\s+$/.test(part)) {
        fragment.appendChild(document.createTextNode(part));
      } else {
        const span = document.createElement('span');
        span.className = 'motion-word';
        span.textContent = part;
        span.setAttribute('aria-hidden', 'true');
        fragment.appendChild(span);
      }
    });
    node.parentNode.replaceChild(fragment, node);
  });
}
function initHeadings() {
  if (reduceMotion || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  document.querySelectorAll('.hero h1, .page-hero h1, .section h2').forEach((heading) => {
    splitWords(heading);
    gsap.fromTo(heading.querySelectorAll('.motion-word'),
      { y: 28, opacity: 0, filter: 'blur(5px)' },
      { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.72, stagger: 0.085,
        ease: 'power3.out', scrollTrigger: { trigger: heading, start: 'top 86%', once: true } });
  });
}
const observedCards = new WeakSet();
function enhanceCards(root = document) {
  root.querySelectorAll?.('.card').forEach((card) => {
    if (observedCards.has(card)) return;
    observedCards.add(card);
    card.classList.add('motion-card');
    if (!reduceMotion) {
      card.style.opacity = '0';
      card.style.transform = 'translateY(18px)';
      inView(card, () => animate(card, { opacity: [0, 1], y: [18, 0] },
        { duration: 0.55, easing: [0.22, 1, 0.36, 1] }), { once: true, amount: 0.12 });
      hover(card, () => {
        animate(card, { y: -5, scale: 1.012 }, { duration: 0.22, easing: 'ease-out' });
        return () => animate(card, { y: 0, scale: 1 }, { duration: 0.2, easing: 'ease-out' });
      });
    }
  });
}
function start() {
  initHeadings();
  enhanceCards();
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => mutation.addedNodes.forEach((node) => {
      if (node.nodeType === 1) {
        if (node.matches?.('.card')) enhanceCards(node.parentElement || document);
        else enhanceCards(node);
      }
    }));
  });
  observer.observe(document.body, { childList: true, subtree: true });
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
else start();
