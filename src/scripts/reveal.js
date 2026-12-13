/* Entrada escalonada de las tarjetas de servicios al hacer scroll (pedido de dirección: «el portafolio también animado»).
   Solo se ocultan (.reveal-wait) las tarjetas de [data-reveal] que aún no están en pantalla al cargar; al entrar en el
   viewport pasan a .reveal-in, que reproduce la animación `reveal` de global.css una sola vez (el retraso escalonado lo
   da :nth-child). Sin JavaScript no se oculta nada; con prefers-reduced-motion no se oculta ni se anima nada. */
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const items = Array.from(document.querySelectorAll('[data-reveal] > *'));
if (items.length && !reduce.matches && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.replace('reveal-wait', 'reveal-in'); io.unobserve(e.target); }
  }, { threshold: 0.2 });
  for (const el of items) {
    if (el.getBoundingClientRect().top >= innerHeight) { el.classList.add('reveal-wait'); io.observe(el); }   // lo ya visible no parpadea
  }
}
