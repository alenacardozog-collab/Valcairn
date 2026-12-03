'use strict';
/* La animación de tomar una nota o un libro (24/11, pedido del dueño: "recordá las animaciones de las notas cuando las
   tomamos, y de los libros").
   Cuando se abre el lector (ck_lecturas.js):
   - LA NOTA sale de donde está el héroe, chiquita y enrollada, vuela girando al centro con un brillo, se desenrolla (de una
     tira a la hoja entera) y al final cae el sello de lacre con un golpecito. Suena el papel.
   - EL LIBRO llega cerrado desde el héroe (se ve la tapa con su título), se apoya, y la tapa se abre hacia la izquierda
     mostrando las dos páginas. Suena el libro al abrirse.
   - En los dos, unas chispitas doradas alrededor mientras llega.
   Pasar de página sigue igual (la hoja que se da vuelta de siempre). Va después de ck_lecturas.js.
   (02/12, v2, pedido: "los libros no se abren con naturalidad, las notas se despliegan raro"): este vuelo y esta tapa iban
   ENCIMA de la apertura de ck_lecturas.js (v5): dos animaciones peleando por el mismo dibujo, dos tapas y dos sonidos.
   Ahora la entrada la hace sólo ck_lecturas.js (v6); acá quedan las chispitas doradas. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const ESCENA = () => window.activeGameScene || (window.game && window.game.scene && window.game.scene.scenes.find(s => s.startCampaign));
  const css = `
#ck-lector .nota.ckla-entra { animation: cklaNota 1.05s cubic-bezier(.25,.9,.3,1) both; transform-origin: 50% 0; }
@keyframes cklaNota {
  0%   { transform: translate(var(--ckla-x,0), var(--ckla-y,30vh)) scale(.12, .03) rotate(-200deg); opacity: 0; filter: brightness(2.2); }
  12%  { opacity: 1; }
  45%  { transform: translate(0, 0) scale(.9, .05) rotate(-4deg); filter: brightness(1.6) drop-shadow(0 0 18px rgba(255,210,120,.8)); }
  62%  { transform: translate(0, 0) scale(1, .45) rotate(-2deg); }
  80%  { transform: translate(0, 0) scale(1, 1.04) rotate(0); filter: brightness(1.05); }
  100% { transform: none; filter: none; }
}
#ck-lector .nota.ckla-entra .ckl-sello { animation: cklaSello .35s .95s cubic-bezier(.3,1.6,.5,1) both; }
@keyframes cklaSello { 0% { transform: scale(2.4) rotate(-30deg); opacity: 0; } 100% { transform: none; opacity: 1; } }
#ck-lector .nota.ckla-entra > *:not(.ckl-sello) { animation: cklaTexto .5s .62s ease-out both; }
@keyframes cklaTexto { from { opacity: 0; } to { opacity: 1; } }
#ck-lector .libro.ckla-entra { animation: cklaLibro .7s cubic-bezier(.25,.9,.3,1) both; }
@keyframes cklaLibro {
  0%   { transform: translate(var(--ckla-x,0), var(--ckla-y,30vh)) scale(.1) rotate(-25deg); opacity: 0; filter: brightness(2); }
  15%  { opacity: 1; }
  75%  { transform: translate(0, -2%) scale(1.02) rotate(1deg); filter: drop-shadow(0 0 22px rgba(255,210,120,.7)); }
  100% { transform: none; filter: none; }
}
#ck-lector .libro .ckla-tapa { position: absolute; top: -14px; bottom: -18px; left: 50%; right: -16px; z-index: 50; transform-origin: 0 50%;
  background: var(--tapa, #7a2418); border-radius: 0 8px 8px 0; box-shadow: inset 0 0 0 3px rgba(255,220,150,.35), inset 10px 0 18px rgba(0,0,0,.35), 0 10px 30px rgba(0,0,0,.5);
  display: flex; align-items: center; justify-content: center; text-align: center; padding: 0 9%; box-sizing: border-box;
  font: 700 clamp(16px, 2.6vw, 28px) var(--ck2-f, Grenze, serif); color: #ffe3a8; text-shadow: 0 2px 0 rgba(0,0,0,.55);
  backface-visibility: hidden; animation: cklaTapa .75s .62s cubic-bezier(.5,0,.3,1) both; }
#ck-lector .libro .ckla-tapa::before { content: ''; position: absolute; inset: 14px; border: 2px solid rgba(255,215,140,.55); border-radius: 4px; }
@keyframes cklaTapa { 0% { transform: perspective(1600px) translateZ(6px) rotateY(0); } 100% { transform: perspective(1600px) translateZ(6px) rotateY(-178deg); opacity: .0; } }
#ck-lector .libro.ckla-entra .pag { animation: cklaTexto .4s .9s ease-out both; }
#ck-lector .ckla-chispa { position: absolute; width: 6px; height: 6px; border-radius: 50%; background: #ffe9a8; box-shadow: 0 0 8px 2px rgba(255,200,90,.9);
  pointer-events: none; animation: cklaChispa .9s ease-out forwards; }
@keyframes cklaChispa { from { opacity: 1; transform: translate(0,0) scale(1); } to { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.2); } }`;
  const poner = () => { if (document.getElementById('ckla-css')) return; const s = document.createElement('style'); s.id = 'ckla-css'; s.textContent = css; document.head.append(s); };
  // de dónde sale: el héroe en la pantalla, respecto del centro del lector
  const desde = caja => {
    try {
      const S = ESCENA(), cam = S && S.cameras && S.cameras.main, cv = S && S.game && S.game.canvas; if (!S || !S.player || !cam || !cv) return null;
      const r = cv.getBoundingClientRect(), k = r.width / cam.width;
      const x = r.left + (S.player.x - cam.worldView.x) * cam.zoom * k, y = r.top + (S.player.y - 20 - cam.worldView.y) * cam.zoom * k;
      const c = caja.getBoundingClientRect();
      return { x: x - (c.left + c.width / 2), y: y - (c.top + c.height / 2) };
    } catch (e) { return null; }
  };
  const chispas = (caja, n) => {
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div'); c.className = 'ckla-chispa';
      const an = Math.random() * Math.PI * 2, d = 80 + Math.random() * 160;
      c.style.left = (50 + Math.cos(an) * 8) + '%'; c.style.top = (50 + Math.sin(an) * 8) + '%';
      c.style.setProperty('--dx', Math.round(Math.cos(an) * d) + 'px'); c.style.setProperty('--dy', Math.round(Math.sin(an) * d) + 'px');
      c.style.animationDelay = (0.35 + Math.random() * 0.4) + 's';
      caja.appendChild(c); setTimeout(() => c.remove(), 1700);
    }
  };
  const entra = caja => {
    poner();
    const el = caja.querySelector('.nota, .libro'); if (!el) return;
    chispas(caja, 12);                        // (v2) sólo las chispitas: la apertura es de ck_lecturas.js
    if (true) return;
    const o = desde(caja);
    if (o) { el.style.setProperty('--ckla-x', Math.round(o.x) + 'px'); el.style.setProperty('--ckla-y', Math.round(o.y) + 'px'); }
    el.classList.add('ckla-entra');
    if (el.classList.contains('libro')) {
      const h2 = el.querySelector('h2'), t = document.createElement('div'); t.className = 'ckla-tapa'; t.textContent = h2 ? h2.textContent : '';
      el.appendChild(t);
      setTimeout(() => son('book_open', 0.55, { rate: 0.85 }) || son('page_flip', 0.6), 620);
      setTimeout(() => { t.remove(); el.classList.remove('ckla-entra'); }, 1500);
    } else {
      son('page_flip', 0.5, { rate: 1.3 });
      setTimeout(() => son('book_clasp', 0.35, { rate: 1.4 }), 980);
      setTimeout(() => el.classList.remove('ckla-entra'), 1500);
    }
    chispas(caja, 14);
  };
  // cada vez que se abre el lector (ck_lecturas.js pide su ventana con openOverlay('ck-lector') y enseguida lo muestra)
  const P = MainGameScene.prototype, oo0 = P.openOverlay;
  if (oo0) P.openOverlay = function (nombre) {
    const r = oo0.apply(this, arguments);
    if (nombre === 'ck-lector' && r !== false) requestAnimationFrame(() => { const c = document.getElementById('ck-lector'); if (c && c.classList.contains('on')) entra(c); });
    return r;
  };
})();
