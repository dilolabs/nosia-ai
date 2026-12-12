// Cards light up under the pointer or the keyboard focus, and tell the aurora where to glow.
function announce(x, y, active) {
  document.dispatchEvent(new CustomEvent('nosia:spot', { detail: { x: x / innerWidth, y: 1 - y / innerHeight, active } }));
}

export function initSpotlight() {
  document.querySelectorAll('[data-spotlight]').forEach(card => {
    const place = (x, y) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty('--x', `${x - box.left}px`);
      card.style.setProperty('--y', `${y - box.top}px`);
      announce(x, y, true);
    };
    card.addEventListener('pointermove', event => place(event.clientX, event.clientY));
    card.addEventListener('pointerleave', () => announce(0, 0, false));
    card.addEventListener('focusin', () => {
      const box = card.getBoundingClientRect();
      place(box.left + box.width / 2, box.top + box.height / 3);
    });
    card.addEventListener('focusout', () => announce(0, 0, false));
  });
}
