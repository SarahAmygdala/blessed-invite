'use client';
import { useEffect } from 'react';

/** Marge gardée libre au bord de l'écran (px) */
const EDGE = 16;
const flat = (s: string | null) => (s ?? '').replace(/\s/g, '').toLowerCase();

/** Position gauche dans la page, avec les décalages fixes du modèle mais sans les animations d'apparition */
function layoutLeft(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  for (let n: HTMLElement | null = el; n && n !== root; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    if (n.getAnimations().length) continue;
    const cs = getComputedStyle(n);
    if (cs.transform !== 'none') x += new DOMMatrix(cs.transform).m41;
    if (cs.translate && cs.translate !== 'none') {
      const v = cs.translate.split(' ')[0];
      x += v.endsWith('%') ? (parseFloat(v) / 100) * n.offsetWidth : parseFloat(v) || 0;
    }
  }
  return x;
}

/** Largeur du plus long mot, sans jamais le couper (ou de la ligne entière si elle ne se coupe pas) */
function neededWidth(el: HTMLElement) {
  const copy = el.cloneNode(true) as HTMLElement;
  copy.style.cssText += ';position:absolute!important;visibility:hidden!important;display:block!important;width:min-content!important;min-width:0!important;max-width:none!important;margin:0!important;padding:0!important;animation:none!important;transition:none!important';
  for (const n of [copy, ...copy.querySelectorAll<HTMLElement>('*')]) {
    n.style.setProperty('overflow-wrap', 'normal', 'important');
    n.style.setProperty('word-break', 'normal', 'important');
  }
  el.parentElement!.appendChild(copy);
  const w = copy.offsetWidth;
  copy.remove();
  return w;
}

const px = (v: string) => parseFloat(v) || 0;

/** Place laissée par le cadre du bloc et celui de son parent (avant toute réduction) */
function frameRoom(box: HTMLElement, root: HTMLElement) {
  const cs = getComputedStyle(box);
  const pad = px(cs.paddingLeft) + px(cs.paddingRight);
  const rooms = [box.clientWidth - pad];
  const parent = box.parentElement;
  if (parent && parent !== root && !getComputedStyle(parent).display.startsWith('inline')) {
    const ps = getComputedStyle(parent);
    rooms.push(parent.clientWidth - px(ps.paddingLeft) - px(ps.paddingRight) - pad);
  }
  return Math.min(...rooms.filter((r) => r > 40));
}

/** Place laissée par l'écran, là où le bloc se trouve */
function screenRoom(box: HTMLElement, root: HTMLElement, need: number) {
  const left = layoutLeft(box, root) + px(getComputedStyle(box).paddingLeft);
  // Bloc centré qui déborde à gauche : il déborde autant à droite
  if (left < -1) return need - 2 * (EDGE - left);
  return root.clientWidth - EDGE - Math.max(left, EDGE);
}

/** Les plus petits éléments qui contiennent un prénom en entier */
function nameElements(root: HTMLElement, keys: string[]) {
  const out: HTMLElement[] = [];
  const visit = (el: Element) => {
    const text = flat(el.textContent);
    if (!keys.some((k) => text.includes(k))) return;
    const before = out.length;
    for (const child of el.children) visit(child);
    if (out.length === before && el instanceof HTMLElement && el !== root && el.offsetWidth > 1) out.push(el);
  };
  visit(root);
  return out;
}

function fit(root: HTMLElement, keys: string[]) {
  root.querySelectorAll<HTMLElement>('[data-fit]').forEach((el) => {
    el.style.fontSize = '';
    delete el.dataset.fit;
  });
  // On règle le bloc qui porte le prénom ; les prénoms d'un même titre gardent la même proportion entre eux
  const groups = new Map<Element, Set<HTMLElement>>();
  for (const el of nameElements(root, keys)) {
    let box: HTMLElement = el;
    while (box.parentElement && box.parentElement !== root && getComputedStyle(box).display.startsWith('inline')) box = box.parentElement;
    const key = box.closest('h1, h2, h3, p') ?? box;
    groups.set(key, (groups.get(key) ?? new Set()).add(box));
  }
  for (const set of groups.values()) {
    const boxes = [...set];
    const sizes = boxes.map((el) => parseFloat(getComputedStyle(el).fontSize));
    const frames = boxes.map((el) => frameRoom(el, root));
    let ratio = 1;
    // Réduire peut déplacer le texte : on vérifie plusieurs fois
    for (let pass = 0; pass < 4; pass++) {
      let next = 1;
      boxes.forEach((el, i) => {
        const need = neededWidth(el);
        const room = Math.min(frames[i], screenRoom(el, root, need));
        if (need > room + 1 && room > 40) next = Math.min(next, room / need);
      });
      if (next > 0.995) break;
      ratio *= next * 0.985;
      boxes.forEach((el, i) => {
        el.style.fontSize = `${(sizes[i] * ratio).toFixed(2)}px`;
        el.dataset.fit = '';
      });
    }
  }
}

/**
 * Prénoms longs (« Andriamanantena ») : la taille s'adapte pour tenir dans l'écran, quel que soit le modèle.
 * Un prénom qui tient déjà n'est pas touché.
 */
export default function FitNames({ hosts }: { hosts: string[] }) {
  const joined = hosts.join('\n');
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('main');
    const keys = joined.split('\n').map(flat).filter(Boolean);
    if (!root || !keys.length) return;
    let raf = 0;
    const observer = new MutationObserver(() => later());
    const run = () => {
      observer.disconnect();
      fit(root, keys);
      observer.observe(root, { childList: true, characterData: true, subtree: true });
    };
    const later = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(run);
    };
    run();
    // Les polices du modèle arrivent après le texte ; l'ouverture de l'enveloppe et la rotation changent la largeur
    document.fonts.addEventListener('loadingdone', later);
    document.fonts.ready.then(later);
    const sizes = new ResizeObserver(later);
    sizes.observe(root);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      sizes.disconnect();
      document.fonts.removeEventListener('loadingdone', later);
    };
  }, [joined]);
  return null;
}
