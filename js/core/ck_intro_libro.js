'use strict';
/* El intro en el Libro de Héroes (01/12, pedido del dueño: "el libro aparecerá cuando le demos empezar a la campaña por
   primera vez, luego solo si empezamos partida nueva; si tenemos partida guardada no sale; la elección de héroes va
   después de esa intro del libro").
   - Cuándo: cada vez que el libro se abre para EMPEZAR una campaña (con ck_partidas.js eso es sólo "Nueva partida": al
     continuar una partida guardada el libro no se abre). Sin ck_partidas.js, sólo si no hay ninguna partida guardada.
     En práctica o al cambiar de héroe con Eloy no sale.
   - Qué: el libro se abre como siempre, pero en sus páginas se cuenta la historia: 26 láminas (assets/intro/libro/) que
     pasan con vueltas de hoja (la hoja se curva, tiene luz, brillo y sombra, y al caer el borde aletea y se apoya), la
     voz del narrador, la música y los sonidos (todo en assets/intro/libro/relato.mp3, que marca el tiempo), y el texto
     abajo. Al terminar, la última hoja pasa a las páginas de los héroes y aparecen el título y los botones.
   - Saltar: botón "Saltar", Esc, Enter o Espacio. La hoja pasa directo a los héroes.
   - Después de esto la partida nueva ya no muestra los pergaminos de ck_intro.js (S._ckRelatoContado); el despertar en
     la posada sigue igual.
   Borrar su línea de index.html lo saca (vuelven los pergaminos).
   v2 (01/12, noche; pedidos del dueño: "cambia la tipografía del botón saltar", "que los subtítulos estén más centrados,
   salen muy abajo del libro", "dale más tiempo al libro, una animación más acorde y que demore un poco más en abrir y
   contarnos la historia" y "al elegir personaje y empezar a jugar, que salga pantalla negra y el caballo de cargando y en
   un fundido ya empiece el juego"):
   - SALTAR con la letra de los botones del juego (CK Grenze) y la tecla Esc en una teclita ámbar (Pixuf).
   - El texto del narrador va justo debajo del libro (se mide en cada cuadro).
   - La apertura propia del relato dura 9 s (antes la de siempre, 4,4 s): el libro sale de la oscuridad bajo la luz, un
     destello cruza la tapa, se suelta el broche, la tapa se abre despacio (polvo), se hojean seis páginas y recién ahí
     aparece la primera lámina. Queda en pausa hasta que el relato empieza a sonar, así van juntos. El relato (relato.mp3,
     v2) empieza 4,3 s más tarde (PRE) con su propio sonido de apertura (un aire grave, el broche, la tapa, las hojas).
   - De la elección al juego: el libro se zambulle en la página como siempre y queda la pantalla negra con el caballero
     que galopa (el de la carga del juego) al menos 3 s, sin música (sólo el ambiente); la fiesta aparece con un fundido
     lento. ck_intro.js v7 espera CK_INTRO_LIBRO.carga(S). */
/* (02/12, v3, pedido: "el libro al iniciar la campaña hace un sonido extraño, como de interferencia"): los primeros 4 s del
   relato (el aire grave de la apertura) eran un efecto de ElevenLabs que venía casi en silencio (pico -51 dB); la mezcla lo
   subía 46 dB y se oían su siseo, un zumbido de armónicos y el granulado del audio: sonaba a radio mal sintonizada. Ahora ese
   aire es un retumbo grave limpio (35 a 110 Hz, hecho en la mezcla, que respira despacio). Todo lo demás del relato queda
   igual (mismos tiempos). relato.mp3?v=3. */
(function () {
  if (typeof MainGameScene === 'undefined' || typeof document === 'undefined') return;
  const P = MainGameScene.prototype;
  const DIR = 'assets/intro/libro/';
  const AUDIO = DIR + 'relato.mp3?v=3';   // (v2) con la apertura más larga; (v3) sin el ruido de interferencia
  const PRE = 4.30;   // segundos de la apertura del libro antes de la primera lámina (ya sumados abajo)
  const TOMAS = [   // [lámina, segundo en que queda entera, duración de la vuelta de hoja]
    ['01_castillo', 8.800, 0.70],
    ['02_paz', 17.860, 1.00],
    ['03_coronacion', 25.190, 1.00],
    ['04_tesoros', 32.690, 1.00],
    ['05_campos', 40.980, 1.00],
    ['06_desaparecidos', 50.440, 1.00],
    ['07_bosque', 56.580, 1.00],
    ['08_suplicas', 65.230, 1.00],
    ['09_senal', 72.540, 1.00],
    ['10_caballeros', 80.400, 1.00],
    ['11_armaduras', 87.960, 1.00],
    ['12_gaspar', 92.750, 1.00],
    ['13_mercenarios_pueblo', 109.180, 1.00],
    ['14_elia_implora', 123.440, 1.00],
    ['15_elia_bruno', 134.870, 1.00],
    ['16_orcos', 143.360, 1.00],
    ['17_saqueos', 152.760, 1.00],
    ['18_bruno_frontera', 165.990, 1.00],
    ['19_elia_eloy', 170.820, 1.00],
    ['20_mensajeros', 180.640, 1.00],
    ['21_lancent', 187.470, 1.00],
    ['22_horos', 190.070, 0.75],
    ['23_aby', 191.690, 0.75],
    ['24_triptico', 197.460, 1.00],
    ['25_camino', 202.470, 1.00],
    ['26_sorprendidos', 206.685, 0.75]
  ];
  const SUBS = [    // [desde, hasta, texto]
    [10.200, 17.060, "Valcairn... Un reino próspero... impoluto... como lo había sido siempre."],
    [18.560, 24.390, "Sus habitantes vivían una larga paz. Una paz que había forjado el rey Desmond."],
    [25.890, 31.890, "Pero Desmond falleció... y la corona pasó a su hijo. Aldric."],
    [33.390, 39.980, "Y los ideales de Aldric... estaban puestos en otra cosa. En sus propios lujos."],
    [41.680, 49.640, "Todo parecía estar bien. Pero estaba lejos de serlo. En el norte... sucedían cosas extrañas."],
    [51.140, 55.280, "Desapariciones... que inquietaban al pueblo."],
    [57.280, 64.130, "Y el pueblo observaba cómo el bosque del norte... de repente... empezaba a pudrirse."],
    [65.930, 71.740, "En sus súplicas, le pidieron al rey que los ayudara... con aquello que los afligía."],
    [73.240, 79.600, "El rey pareció acatar sus ruegos. Y el respetado capitán Bruno... se puso en marcha."],
    [81.100, 87.160, "Los soldados del reino se adentraron en el bosque... en busca de lo desconocido."],
    [88.860, 90.650, "Pero pocos regresaron."],
    [93.450, 108.380, "El rey, lejos de mostrar preocupación, parecía hacer negocios con quien creía su nuevo aliado. Sir Gaspar... un caballero mercenario, que había aparecido para brindar su ayuda. Pero a un costo muy alto."],
    [109.880, 122.540, "Y el rey, lejos de pagarlo él mismo... permitió que se cobrara con los bienes de su pueblo. Aquellos mercenarios estaban lejos de ser una ayuda... para lo que ya afligía al reino."],
    [124.140, 134.070, "Desesperada... Elia, la hija del rey, le imploró a su padre que pidiera ayuda al reino vecino. El reino de los orcos."],
    [135.570, 142.560, "El rey dejó esa decisión en manos de Elia. Y ella le pidió al capitán Bruno que la acompañara."],
    [144.260, 150.260, "Entre risas y burlas... los orcos se mofaron de sus desesperados invitados."],
    [153.460, 165.290, "No hubo solución. Los orcos vieron la debilidad del reino... y rompieron la alianza que llevaba años en pie. Las fronteras se infestaron de saqueos."],
    [166.890, 168.520, "El reino sangraba."],
    [171.520, 179.840, "Fue entonces cuando Elia habló con Eloy. Y él convenció al rey de pedir ayuda... a todo el reino."],
    [181.340, 186.570, "El rey envió mensajeros... que llegaron a cada rincón del reino."],
    [188.170, 190.170, "Y viajeros del este..."],
    [190.020, 191.790, "...del norte..."],
    [191.640, 196.510, "...y de las tierras de las amazonas... se vieron atraídos."],
    [198.160, 201.470, "Pues el rey había puesto una jugosa recompensa."],
    [203.170, 206.635, "La convocatoria los llevaba al Pueblo del Roble..."],
    [206.635, 211.280, "...que ya esperaba... a quienes pudieran liberarlo de sus desdichas."]
  ];
  const FIN = 214.780;   // la última lámina termina: la hoja pasa a los héroes
  const IW = 344, IH = 192, X4 = 4;          // láminas de 344x192; se agrandan x4 (píxel nítido) para el zoom suave
  const PERSP = 1800;                         // perspectiva de la hoja que pasa (px del libro)

  // ------------------------------------------------------------------ estilos
  const css = () => {
    if (document.getElementById('ck-relato-css')) return;
    const st = document.createElement('style'); st.id = 'ck-relato-css';
    const FR = 'radial-gradient(circle at 16px 16px, #f6d27a 0 3px, #6b4a14 4px 5px, transparent 6px), radial-gradient(circle at calc(100% - 16px) 16px, #f6d27a 0 3px, #6b4a14 4px 5px, transparent 6px), radial-gradient(circle at 16px calc(100% - 16px), #f6d27a 0 3px, #6b4a14 4px 5px, transparent 6px), radial-gradient(circle at calc(100% - 16px) calc(100% - 16px), #f6d27a 0 3px, #6b4a14 4px 5px, transparent 6px), linear-gradient(90deg, #2a0f0c 0, #5b1f18 7%, #6f271d 50%, #54190f 100%)';
    const IN = 'linear-gradient(90deg, rgba(0, 0, 0, 0.35) 0, rgba(0, 0, 0, 0) 12%), linear-gradient(90deg, #4a1711 0%, #5f2219 100%)';
    st.textContent = `
.ckr-relato .hero-modal-header, .ckr-relato .hero-modal-actions, .ckr-relato .book-turn-btn, .ckr-relato #book-page-num,
.ckr-relato .hero-select-card { visibility: hidden !important; }
.hero-selection-modal-box { transition: transform .9s ease; }
.hero-selection-modal-box.ckr-relato { transform: translateY(-5.5vh) scale(.93); }
.ckr-cv { position: absolute; pointer-events: none; }
#ckr-pag { z-index: 3; } #ckr-hoja { z-index: 7; }
/* (v2) el texto del narrador va justo debajo del libro (su lugar lo marca cada cuadro) */
#ckr-sub { position: absolute; left: 0; right: 0; top: 80%; display: flex; justify-content: center; pointer-events: none; z-index: 30;
  opacity: 0; transition: opacity .8s; }
#ckr-sub.on { opacity: 1; }
#ckr-sub span { max-width: min(980px, 84vw); padding: .5vh 4vw .8vh; text-align: center; font-family: 'AntiquityPrint', 'MedievalSharp', serif;
  font-size: clamp(16px, 2.9vh, 28px); line-height: 1.28; color: #f1e3bd; text-shadow: 0 2px 0 #000, 0 0 12px rgba(0,0,0,.95);
  background: radial-gradient(ellipse 62% 75% at 50% 50%, rgba(0,0,0,.62) 0%, rgba(0,0,0,.34) 58%, rgba(0,0,0,0) 100%); }
/* (v2) SALTAR con la letra de los botones del juego (CK Grenze) y la tecla en una teclita ámbar */
#ckr-saltar { position: absolute; right: 2.4vw; bottom: 3vh; z-index: 31; cursor: pointer; display: flex; align-items: center; gap: 10px;
  font-family: 'CK Grenze', 'Pixuf', serif; font-weight: 700; font-size: clamp(14px, 2.1vh, 20px); letter-spacing: 2px; line-height: 1;
  color: #f1e3bd; text-shadow: 0 2px 0 #000; background: linear-gradient(180deg, rgba(52,26,12,.88), rgba(24,11,5,.9));
  border: 2px solid #8c6a2a; box-shadow: 0 0 0 2px #1c0a06, inset 0 0 0 1px rgba(246,210,122,.16), 0 6px 14px rgba(0,0,0,.5);
  padding: 8px 10px 8px 16px; opacity: 0; transition: opacity .6s, background .2s, border-color .2s; }
#ckr-saltar.on { opacity: .9; }
#ckr-saltar:hover { opacity: 1; border-color: #d9b25a; background: linear-gradient(180deg, rgba(84,40,16,.92), rgba(40,18,8,.92)); }
#ckr-saltar kbd { font-family: Pixuf, monospace; font-size: 11px; font-weight: 400; letter-spacing: 0; line-height: 1; color: #2a1206; text-shadow: none;
  background: #f1c860; border: 1px solid #7a5516; box-shadow: 0 2px 0 #7a5516; padding: 4px 5px 3px; border-radius: 2px; }
.ckr-aparecen .hero-select-card, .ckr-aparecen .hero-modal-header, .ckr-aparecen .hero-modal-actions, .ckr-aparecen .book-turn-btn,
.ckr-aparecen #book-page-num { animation: ckrAparece .8s ease both; }
@keyframes ckrAparece { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
/* (v2) la apertura del relato, más lenta (9 s): el libro sale de la oscuridad bajo la luz, un destello cruza la tapa, se
   suelta el broche, la tapa se abre despacio, se hojean las páginas y recién ahí aparece la primera lámina */
.ckr-espera, .ckr-espera *, .ckr-espera .hero-selection-grid::before { animation-play-state: paused !important; }
.ckr-abre .hero-selection-grid { animation: ckrLibro 9s both; pointer-events: none; }
.ckr-abre .hero-book-spot { animation: ckrLuz 9s both; }
.ckr-abre .hero-book-cover { animation: ckrTapa 9s both; }
.ckr-abre .hero-book-cover-inner, .ckr-abre .hero-book-corner { animation: ckrArte 9s both; }
.ckr-abre .hero-book-clasp { animation: ckrBroche 9s both; }
.ckr-abre .hero-book-page-left { animation: ckrIzq 9s both; }
.ckr-abre .hero-selection-grid::before { animation: ckrLomo 9s both; }
.ckr-abre .hero-book-flip { animation: bookFlip .62s cubic-bezier(0.45, 0.05, 0.55, 0.95) both; }
.ckr-abre .hero-book-flip.f1 { animation-delay: 6.55s; } .ckr-abre .hero-book-flip.f2 { animation-delay: 6.7s; }
.ckr-abre .hero-book-flip.f3 { animation-delay: 6.85s; } .ckr-abre .hero-book-flip.f4 { animation-delay: 7s; }
.ckr-abre .hero-book-flip.f5 { animation-delay: 7.15s; } .ckr-abre .hero-book-flip.f6 { animation-delay: 7.3s; }
.ckr-brillo { position: absolute; inset: 0; pointer-events: none; mix-blend-mode: screen; opacity: 0; background-repeat: no-repeat; background-size: 260% 100%;
  background-image: linear-gradient(110deg, rgba(255,236,190,0) 38%, rgba(255,236,190,.45) 50%, rgba(255,236,190,0) 62%); animation: ckrBrillo 9s linear both; }
@keyframes ckrLibro {
  0% { transform: translateX(-25%) translateY(30px) scale(0.84); opacity: 0; animation-timing-function: cubic-bezier(0.25, 0.6, 0.3, 1); }
  20% { opacity: 1; }
  31% { transform: translateX(-25%) translateY(0) scale(1); animation-timing-function: ease-in-out; }
  40% { transform: translateX(-25%) translateY(-3px) scale(1.004); animation-timing-function: ease-in-out; }
  48.9% { transform: translateX(-25%) translateY(0) scale(1); opacity: 1; animation-timing-function: cubic-bezier(0.45, 0, 0.3, 1); }
  73.3%, 100% { transform: translateX(0) translateY(0) scale(1); opacity: 1; }
}
@keyframes ckrLuz { 0% { opacity: 0; transform: scale(1.3); } 26% { opacity: 1; transform: scale(1); } 80% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.06); } }
@keyframes ckrTapa {
  0%, 48.9% { transform: rotateY(0deg); z-index: 8; filter: brightness(1); background: ${FR}; animation-timing-function: cubic-bezier(0.45, 0, 0.75, 0.5); }
  61.6% { transform: rotateY(-90deg); z-index: 8; filter: brightness(0.6); background: ${FR}; }
  61.7% { transform: rotateY(-90deg); z-index: 8; filter: brightness(0.6); background: ${IN}; animation-timing-function: cubic-bezier(0.25, 0.5, 0.55, 1); }
  73.3% { transform: rotateY(-180deg); z-index: 8; filter: brightness(1); background: ${IN}; }
  73.4%, 100% { transform: rotateY(-180deg); z-index: 0; filter: brightness(1); background: ${IN}; }
}
@keyframes ckrArte { 0%, 61.6% { opacity: 1; } 61.7%, 100% { opacity: 0; } }
@keyframes ckrBroche {
  0%, 44.4% { opacity: 1; transform: rotateY(0deg) translateX(0); animation-timing-function: cubic-bezier(0.3, 0, 0.2, 1.4); }
  46.7% { opacity: 1; transform: rotateY(0deg) translateX(-5px); }
  49.4% { opacity: 1; transform: rotateY(-70deg) translateX(8px); }
  50.6%, 100% { opacity: 0; transform: rotateY(-88deg) translateX(8px); }
}
@keyframes ckrIzq { 0%, 79.6% { opacity: 0; } 79.7%, 100% { opacity: 1; } }
@keyframes ckrLomo { 0%, 66% { opacity: 0; } 72%, 100% { opacity: 1; } }
@keyframes ckrBrillo { 0%, 31% { opacity: 1; background-position: 130% 0; } 43% { opacity: 1; background-position: -30% 0; } 44%, 100% { opacity: 0; background-position: -30% 0; } }`;
    document.head.appendChild(st);
  };

  // ------------------------------------------------------------------ láminas (agrandadas x4 a pedido, con caché chica)
  const imgs = {}, grandes = new Map();
  const cargar = n => { if (!imgs[n]) { const im = new Image(); im.src = DIR + n + '.png'; imgs[n] = im; } return imgs[n]; };
  const grande = n => {
    if (grandes.has(n)) { const c = grandes.get(n); grandes.delete(n); grandes.set(n, c); return c; }
    const im = cargar(n); if (!im.complete || !im.naturalWidth) return null;
    const c = document.createElement('canvas'); c.width = IW * X4; c.height = IH * X4;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, c.width, c.height);
    grandes.set(n, c); while (grandes.size > 4) grandes.delete(grandes.keys().next().value);
    return c;
  };

  // ------------------------------------------------------------------ física de la hoja (igual que en el video)
  let LX = -0.35, LZ = 1; { const n = Math.hypot(LX, LZ); LX /= n; LZ /= n; }
  let HX = LX, HZ = LZ + 1; { const n = Math.hypot(HX, HZ); HX /= n; HZ /= n; }
  const brillo = th => {
    const nx = -Math.sin(th), nz = Math.cos(th);
    const d = Math.abs(nx * LX + nz * LZ);
    const b = (0.45 + 0.55 * d) / (0.45 + 0.55 * Math.abs(LZ));
    const sp = Math.max(0, Math.min(1, Math.pow(Math.abs(nx * HX + nz * HZ), 40) - Math.pow(Math.abs(HZ), 40))) * 0.28;
    return [b, sp];
  };
  const perfil = u => {
    const v = Math.min(1, u / 0.8);
    const T = v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
    let B = u < 0.34 ? 42 * Math.sin(Math.PI * u / 0.34) : -55 * Math.sin(Math.PI * Math.min(1, (u - 0.34) / 0.66));
    if (u > 0.8) { const w = (u - 0.8) / 0.2; B += -7 * Math.sin(w * Math.PI * 2) * (1 - w); }
    return [Math.PI * T, B * Math.PI / 180];
  };
  const NS = 48;
  // la forma de la hoja: ángulo a lo largo del papel (s = 0 en el lomo) -> puntos x, z
  const forma = (u, ww) => {
    const [Th, Bv] = perfil(u), th = [], x = [0], z = [0];
    for (let j = 0; j <= NS; j++) th.push(Math.max(0, Math.min(Math.PI, Th + Bv * Math.pow(j / NS, 1.6))));
    const ds = ww / NS;
    for (let j = 0; j < NS; j++) { const m = (th[j] + th[j + 1]) / 2; x.push(x[j] + Math.cos(m) * ds); z.push(z[j] + Math.sin(m) * ds); }
    return { th, x, z };
  };
  // dibuja el triángulo de textura (s0,s1,s2) en (d0,d1,d2)
  const tri = (ctx, img, s, d) => {
    const cx = (d[0] + d[2] + d[4]) / 3, cy = (d[1] + d[3] + d[5]) / 3, e = [];
    for (let i = 0; i < 6; i += 2) { const dx = d[i] - cx, dy = d[i + 1] - cy, l = Math.hypot(dx, dy) || 1; e.push(d[i] + dx / l * 0.9, d[i + 1] + dy / l * 0.9); }
    const det = s[0] * (s[3] - s[5]) - s[1] * (s[2] - s[4]) + (s[2] * s[5] - s[4] * s[3]);
    if (Math.abs(det) < 1e-9) return;
    const sol = (v0, v1, v2) => [
      (v0 * (s[3] - s[5]) - s[1] * (v1 - v2) + (v1 * s[5] - v2 * s[3])) / det,
      (s[0] * (v1 - v2) - v0 * (s[2] - s[4]) + (s[2] * v2 - s[4] * v1)) / det,
      (s[0] * (s[3] * v2 - s[5] * v1) - s[1] * (s[2] * v2 - s[4] * v1) + v0 * (s[2] * s[5] - s[4] * s[3])) / det];
    const [a, c, ee] = sol(d[0], d[2], d[4]), [b, dd, f] = sol(d[1], d[3], d[5]);
    ctx.save(); ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(e[2], e[3]); ctx.lineTo(e[4], e[5]); ctx.closePath(); ctx.clip();
    ctx.setTransform(a, b, c, dd, ee, f);
    const sx = Math.max(0, Math.floor(Math.min(s[0], s[2], s[4])) - 3), sx2 = Math.min(img.width, Math.ceil(Math.max(s[0], s[2], s[4])) + 3);
    if (sx2 > sx) ctx.drawImage(img, sx, 0, sx2 - sx, img.height, sx, 0, sx2 - sx, img.height);
    ctx.restore();
  };

  const tira = (ctx, img, a0, a1, h, xL, tL, bL, xR, tR, bR) => {
    const da = a1 - a0; if (Math.abs(da) < 1e-6) return;
    const sx = (xR - xL) / da, sy = (tR - tL) / da, Hm = Math.max(bL - tL, bR - tR);
    const e = 0.75, iz = xL <= xR ? -e : e, de = -iz;
    ctx.save(); ctx.beginPath();
    ctx.moveTo(xL + iz, tL - e); ctx.lineTo(xR + de, tR - e); ctx.lineTo(xR + de, bR + e); ctx.lineTo(xL + iz, bL + e); ctx.closePath(); ctx.clip();
    ctx.setTransform(sx, sy, 0, Hm / h, xL - a0 * sx, tL - a0 * sy);
    const c0 = Math.max(0, Math.floor(Math.min(a0, a1)) - 3), c1 = Math.min(img.width, Math.ceil(Math.max(a0, a1)) + 3);
    if (c1 > c0) ctx.drawImage(img, c0, 0, c1 - c0, img.height, c0, 0, c1 - c0, img.height);
    ctx.restore();
  };
  // ------------------------------------------------------------------ el relato
  let R = null;
  const reloj = () => {
    if (!R) return 0;
    if (R.fijo !== undefined) return R.fijo;   // (pruebas)
    if (!R.andando) return 0;                  // (v2) todavía no empezó a sonar
    const a = R.audio;
    if (a && !a.paused && a.currentTime > 0.05) { R.ultA = a.currentTime; R.ultP = performance.now(); return a.currentTime; }
    if (R.ultA !== undefined) return R.ultA + (performance.now() - R.ultP) / 1000;
    return (performance.now() - R.t0) / 1000;
  };
  const kb = (i, t) => {    // zoom y paneo lentos de la lámina i
    const s = TOMAS[i], t0 = s[1] - s[2], t1 = i + 1 < TOMAS.length ? TOMAS[i + 1][1] : FIN + 2.2;
    const u = Math.min(1, Math.max(0, (t - t0) / Math.max(1, t1 - t0))), dr = i % 2 ? 1 : -1;
    return [1.02 + 0.045 * u, dr * (0.012 - 0.024 * u)];
  };
  const medir = () => {
    const g = R.grid, pl = R.pl, pr = R.pr;
    const L = { x: pl.offsetLeft, y: pl.offsetTop, w: pl.offsetWidth, h: pl.offsetHeight };
    const Rr = { x: pr.offsetLeft, y: pr.offsetTop, w: pr.offsetWidth, h: pr.offsetHeight };
    const gr = g.getBoundingClientRect();
    const k = Math.max(1, (gr.width / Math.max(1, g.offsetWidth)) * (window.devicePixelRatio || 1));
    const SW = Rr.x + Rr.w - L.x, SH = L.h, LW = Rr.x - L.x, WW = Rr.w, MX = Math.round(WW * 0.6), MY = Math.round(SH * 0.35);
    Object.assign(R, { L, Rr, k, SW, SH, LW, WW, MX, MY });
    const pon = (cv, x, y, w, h) => { Object.assign(cv.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); cv.width = Math.round(w * k); cv.height = Math.round(h * k); };
    pon(R.cvP, L.x, L.y, SW, SH); pon(R.cvH, L.x - MX, L.y - MY, SW + 2 * MX, SH + 2 * MY);
    // tinte de cada página (sombra interior, como el papel del libro)
    const tn = R.tinte = document.createElement('canvas'); tn.width = R.cvP.width; tn.height = R.cvP.height;
    const x = tn.getContext('2d'), e = 18 * k;
    [[0, LW], [LW, WW]].forEach(([px, pw]) => {
      const X0 = px * k, W0 = pw * k, H0 = SH * k;
      const lado = (x0, y0, x1, y1, rx, ry, rw, rh) => { const gr2 = x.createLinearGradient(x0, y0, x1, y1); gr2.addColorStop(0, 'rgba(60,35,10,.5)'); gr2.addColorStop(1, 'rgba(60,35,10,0)'); x.fillStyle = gr2; x.fillRect(rx, ry, rw, rh); };
      lado(X0, 0, X0 + e, 0, X0, 0, e, H0); lado(X0 + W0, 0, X0 + W0 - e, 0, X0 + W0 - e, 0, e, H0);
      lado(0, 0, 0, e, X0, 0, W0, e); lado(0, H0, 0, H0 - e, X0, H0 - e, W0, e);
      x.strokeStyle = 'rgba(90,60,25,.7)'; x.lineWidth = Math.max(1, k); x.strokeRect(X0 + 0.5 * k, 0.5 * k, W0 - k, H0 - k);
    });
    R.hojaTex = null;
  };
  // dibuja la lámina n (zoom z, paneo p) en el contexto, recortada a [cx, cx+cw] del pliego (en px del libro)
  const lamina = (ctx, n, z, p, cx, cw, offX) => {
    const g = grande(n); if (!g) return;
    const { k, SW, SH } = R, base = Math.max(SW / IW, SH / IH), sc = base * z, dw = IW * sc, dh = IH * sc;
    const ox = (SW - dw) / 2 + p * SW, oy = (SH - dh) / 2;
    ctx.save(); ctx.beginPath(); ctx.rect((cx + (offX || 0)) * k, 0, cw * k, SH * k); ctx.clip();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(g, (ox + (offX || 0)) * k, oy * k, dw * k, dh * k);
    ctx.restore();
  };
  // texturas de la hoja que pasa: frente = mitad derecha de la lámina vieja; dorso = mitad izquierda de la nueva (o papel)
  const papel = (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#cdb682'); g.addColorStop(0.12, '#efe2bd'); g.addColorStop(0.6, '#f3e8c8'); g.addColorStop(1, '#e2d0a0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(110,80,30,0.16)'; for (let y = 15 * R.k; y < h; y += 16 * R.k) ctx.fillRect(0, y, w, Math.max(1, R.k));
  };
  const texturas = (vieja, nueva, tFlip) => {
    const { k, WW, LW, SH } = R, w = Math.round(WW * k), h = Math.round(SH * k);
    const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const fr = mk(), bk = mk(), fx = fr.getContext('2d'), bx = bk.getContext('2d');
    if (vieja !== null) { const [z, p] = kb(vieja, tFlip); papel(fx, w, h); lamina(fx, TOMAS[vieja][0], z, p, LW, WW, -LW); fx.drawImage(R.tinte, -LW * k, 0); }
    else papel(fx, w, h);
    if (nueva !== null) { const [z, p] = kb(nueva, tFlip); papel(bx, w, h); lamina(bx, TOMAS[nueva][0], z, p, 0, LW, 0); bx.drawImage(R.tinte, 0, 0); }
    else { papel(bx, w, h); bx.drawImage(R.tinte, 0, 0); }
    return { fr, bk };
  };
  // la hoja y su sombra
  const hoja = (u, tex) => {
    const { k, WW, SH, LW, MX, MY } = R, ctxH = R.cvH.getContext('2d'), ctxP = R.cvP.getContext('2d');
    const f = forma(u, WW), sxp = (LW + MX), cy = MY + SH / 2, Ppx = PERSP;
    const X = [], YT = [], YB = [];
    for (let j = 0; j <= NS; j++) { const q = Ppx / (Ppx - f.z[j]); X.push(sxp + f.x[j] * q); YT.push(cy - SH / 2 * q); YB.push(cy + SH / 2 * q); }
    // sombra sobre las páginas (difusa cuanto más alta está la hoja)
    let zmax = 0; for (const v of f.z) zmax = Math.max(zmax, v);
    if (zmax > 1) {
      const sc = 0.33, sw = Math.ceil(R.SW * sc), sh = Math.ceil(SH * sc);
      const sv = R.sombra || (R.sombra = document.createElement('canvas')); sv.width = sw; sv.height = sh;
      const s2 = sv.getContext('2d'); s2.clearRect(0, 0, sw, sh);
      for (let j = 0; j < NS; j++) {
        const zz = (f.z[j] + f.z[j + 1]) / 2, a = 0.5 * Math.min(1, zz / 45) * Math.exp(-zz / 520);
        if (a <= 0.004) continue;
        const off = zz * 0.22, xa = (LW + f.x[j] + off) * sc, xb = (LW + f.x[j + 1] + off) * sc;
        s2.fillStyle = 'rgba(0,0,0,' + a.toFixed(3) + ')'; s2.fillRect(Math.min(xa, xb), -4, Math.max(0.6, Math.abs(xb - xa) + 0.4), sh + 8);
      }
      ctxP.save(); try { ctxP.filter = 'blur(' + ((8 + zmax * 0.045) * k * 0.66).toFixed(1) + 'px)'; } catch (e) {}
      ctxP.drawImage(sv, 0, 0, R.cvP.width, R.cvP.height); ctxP.restore();
    }
    // luz de la hoja (sombreado y brillo por columna, horneados en una copia de cada cara)
    const sombrear = (src, dorso, key) => {
      const c = R[key] || (R[key] = document.createElement('canvas'));
      if (c.width !== src.width || c.height !== src.height) { c.width = src.width; c.height = src.height; }
      const x = c.getContext('2d'), w = src.width;
      x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, c.height); x.drawImage(src, 0, 0);
      const gB = x.createLinearGradient(0, 0, w, 0), gS = x.createLinearGradient(0, 0, w, 0);
      for (let j = 0; j <= NS; j++) {
        const [bb, sp] = brillo(f.th[j]), pos = dorso ? 1 - j / NS : j / NS, v = Math.round(Math.min(1, bb) * 255);
        gB.addColorStop(pos, 'rgb(' + v + ',' + v + ',' + v + ')');
        gS.addColorStop(pos, 'rgba(255,247,229,' + sp.toFixed(3) + ')');
      }
      x.globalCompositeOperation = 'multiply'; x.fillStyle = gB; x.fillRect(0, 0, w, c.height);
      x.globalCompositeOperation = 'lighter'; x.fillStyle = gS; x.fillRect(0, 0, w, c.height);
      x.globalCompositeOperation = 'source-over';
      return c;
    };
    let hayF = false, hayB = false;
    for (let j = 0; j < NS; j++) { if (X[j + 1] - X[j] > 1e-3) hayF = true; else if (X[j + 1] - X[j] < -1e-3) hayB = true; }
    const texF = hayF ? sombrear(tex.fr, false, 'shF') : null, texB = hayB ? sombrear(tex.bk, true, 'shB') : null;
    // tiras de papel, de la más lejana a la más cercana
    const orden = []; for (let j = 0; j < NS; j++) orden.push(j);
    orden.sort((a, b) => (f.z[a] + f.z[a + 1]) - (f.z[b] + f.z[b + 1]));
    const ds = WW / NS;
    ctxH.setTransform(1, 0, 0, 1, 0, 0);
    for (const j of orden) {
      const dx = X[j + 1] - X[j]; if (Math.abs(dx) < 1e-3) continue;
      const s0 = j * ds * k, s1 = (j + 1) * ds * k, h = SH * k, frente = dx > 0, img = frente ? texF : texB;
      const a0 = frente ? s0 : (WW * k - s0), a1 = frente ? s1 : (WW * k - s1);
      const d = [X[j] * k, YT[j] * k, X[j] * k, YB[j] * k, X[j + 1] * k, YB[j + 1] * k, X[j + 1] * k, YT[j + 1] * k];
      tira(ctxH, img, a0, a1, h, X[j] * k, YT[j] * k, YB[j] * k, X[j + 1] * k, YT[j + 1] * k, YB[j + 1] * k);
    }
    if (u > 0.002 && u < 0.998) {   // canto del papel
      ctxH.strokeStyle = 'rgb(122,96,58)'; ctxH.lineWidth = 2; ctxH.beginPath(); ctxH.moveTo(X[NS] * k, YT[NS] * k); ctxH.lineTo(X[NS] * k, YB[NS] * k); ctxH.stroke();
    }
  };
  const subtitulo = t => {
    // (v2) justo debajo del libro (se mide en la pantalla: el libro sube y se achica un poco mientras se cuenta)
    try {
      const gr = R.grid.getBoundingClientRect(), mr = R.modal.getBoundingClientRect();
      const top = Math.round(gr.bottom - mr.top + Math.max(12, mr.height * 0.024));
      if (top !== R.subTop && gr.height > 50) { R.subTop = top; R.sub.style.top = top + 'px'; }
    } catch (e) {}
    let txt = '', op = 0;
    for (const s of SUBS) if (t >= s[0] - 0.2 && t <= s[1] + 0.25) { txt = s[2]; op = Math.min(1, (t - s[0] + 0.2) / 0.3, (s[1] + 0.25 - t) / 0.3); }
    if (R.subTxt !== txt) { R.subSpan.textContent = txt; R.subTxt = txt; }
    R.subSpan.style.opacity = Math.max(0, op).toFixed(3);
  };
  // un cuadro
  const cuadro = () => {
    if (!R) return;
    const t = R.final ? R.final.t : reloj();
    const ctxP = R.cvP.getContext('2d'), ctxH = R.cvH.getContext('2d');
    ctxP.setTransform(1, 0, 0, 1, 0, 0); ctxP.clearRect(0, 0, R.cvP.width, R.cvP.height);
    ctxH.setTransform(1, 0, 0, 1, 0, 0); ctxH.clearRect(0, 0, R.cvH.width, R.cvH.height);
    const { LW, WW } = R;
    if (R.final) {          // la última hoja (o el salto) pasa a las páginas de los héroes
      const u = Math.min(1, (performance.now() - R.final.p0) / 1000 / R.final.dur);
      const v = R.final.vieja;
      if (v !== null) { const [z, p] = R.final.kb; if (u < 0.999) lamina(ctxP, TOMAS[v][0], z, p, 0, LW, 0); }
      if (u < 0.999 && !R.final.tex) R.final.tex = texturas(v, null, R.final.tFlip);
      if (u < 0.999) hoja(u, R.final.tex);
      if (v !== null && u < 0.999) ctxP.drawImage(R.tinte, 0, 0, LW * R.k, R.cvP.height, 0, 0, LW * R.k, R.cvP.height);
      R.subSpan.style.opacity = Math.max(0, 1 - u * 3).toFixed(3);
      if (u >= 1) return terminar(true);
    } else {
      let i = -1; for (let n = 0; n < TOMAS.length; n++) if (t >= TOMAS[n][1] - TOMAS[n][2]) i = n;
      if (t >= FIN) { arrancarFinal(i, t, 1.0); return; }
      if (i >= 0) {
        const s = TOMAS[i];
        if (i > 0 && t < s[1]) {      // vuelta de hoja
          const tf = s[1] - s[2], u = Math.min(1, Math.max(0, (t - tf) / s[2]));
          const [zp, pp] = kb(i - 1, tf), [zn, pn] = kb(i, t);
          lamina(ctxP, TOMAS[i - 1][0], zp, pp, 0, LW, 0); lamina(ctxP, s[0], zn, pn, LW, WW, 0);
          ctxP.drawImage(R.tinte, 0, 0);
          if (!R.hojaTex || R.hojaTex.i !== i) { R.hojaTex = texturas(i - 1, i, tf); R.hojaTex.i = i; }
          hoja(u, R.hojaTex);
        } else {
          const [z, p] = kb(i, t);
          ctxP.save(); if (i === 0) ctxP.globalAlpha = Math.min(1, Math.max(0, (t - (s[1] - s[2])) / 1.0));
          lamina(ctxP, s[0], z, p, 0, R.SW, 0); ctxP.drawImage(R.tinte, 0, 0); ctxP.restore();
          R.hojaTex = null;
        }
      }
      subtitulo(t);
    }
    R.raf = requestAnimationFrame(cuadro);
  };
  const arrancarFinal = (i, t, dur) => {
    if (!R || R.final) return;
    const v = i >= 0 ? i : null;
    R.final = { vieja: v, kb: v !== null ? kb(v, t) : [1, 0], tFlip: t, p0: performance.now(), dur, t };
    try { (R.box.getAnimations ? R.box.getAnimations({ subtree: true }) : []).forEach(a => { try { a.finish(); } catch (e) {} }); } catch (e) {}
    if (R.raf) cancelAnimationFrame(R.raf);
    R.raf = requestAnimationFrame(cuadro);
  };
  const saltar = () => {
    if (!R || R.final) return;
    const t = reloj();
    let i = -1; for (let n = 0; n < TOMAS.length; n++) if (t >= TOMAS[n][1] - TOMAS[n][2]) i = n;
    if (R.audio) apagar(R.audio, 0.5);
    try { if (typeof sfx !== 'undefined') sfx.fx('page_flip', 0.9); } catch (e) {}
    arrancarFinal(i >= 0 && t >= TOMAS[0][1] - TOMAS[0][2] + 0.3 ? i : null, t, 0.8);
  };
  const apagar = (a, seg) => {
    const v0 = a.volume, p0 = performance.now();
    const paso = () => { const u = (performance.now() - p0) / 1000 / seg; if (u >= 1) { try { a.pause(); } catch (e) {} return; } a.volume = Math.max(0, v0 * (1 - u)); requestAnimationFrame(paso); };
    paso();
  };
  const tecla = e => {
    if (!R || R.final) return;
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); saltar(); }
  };
  const limpiar = () => {
    if (!R) return;
    if (R.raf) cancelAnimationFrame(R.raf);
    window.removeEventListener('keydown', tecla, true);
    window.removeEventListener('resize', R.onResize);
    [R.cvP, R.cvH, R.sub, R.btn, R.brillo].forEach(el => el && el.remove());
    (R.tm || []).forEach(clearTimeout);
    R.box.classList.remove('ckr-relato', 'ckr-abre');
  };
  const terminar = (mostrar) => {
    if (!R) return;
    const S = R.S, box = R.box, aud = R.audio, mus = R.musica;
    limpiar(); R = null;
    if (aud && !aud.paused) apagar(aud, 1.5);
    S._ckRelatoContado = true;
    if (mostrar) { box.classList.remove('ckr-aparecen'); void box.offsetWidth; box.classList.add('ckr-aparecen'); setTimeout(() => box.classList.remove('ckr-aparecen'), 1200); }
    // vuelve la música del menú, suave
    if (mus && typeof music !== 'undefined' && music.audioElements && music.audioElements[mus]) {
      const el = music.audioElements[mus], vol = music.enabled ? music.volume : 0;
      try { el.volume = 0; const pr = el.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
      const p0 = performance.now(); const subir = () => { const u = (performance.now() - p0) / 2500; el.volume = Math.min(vol, vol * u); if (u < 1) requestAnimationFrame(subir); }; subir();
    }
  };
  const particulas = (S, box) => {
    const layer = box.querySelector('.hero-book-fx'); if (!layer) return;
    layer.innerHTML = ''; clearTimeout(S._bookFxTimer);
    const rnd = (a, b) => a + Math.random() * (b - a);
    const add = (cls, v) => { const el = document.createElement('i'); el.className = cls; Object.keys(v).forEach(k => el.style.setProperty(k, v[k])); layer.appendChild(el); };
    for (let i = 0; i < 34; i++) add('bk-mote', { '--x': rnd(22, 78).toFixed(1) + '%', '--y': rnd(-10, 96).toFixed(1) + '%', '--s': rnd(2, 4).toFixed(1) + 'px',
      '--dx': rnd(-26, 26).toFixed(0) + 'px', '--dy': rnd(-46, -12).toFixed(0) + 'px', '--d': rnd(3, 4.8).toFixed(2) + 's', '--delay': rnd(0.3, 3.4).toFixed(2) + 's', '--o': rnd(0.3, 0.8).toFixed(2) });
    for (let i = 0; i < 18; i++) add('bk-dust', { '--x': rnd(44, 74).toFixed(1) + '%', '--y': rnd(8, 92).toFixed(1) + '%', '--s': rnd(5, 12).toFixed(0) + 'px',
      '--dx': rnd(10, 90).toFixed(0) + 'px', '--dy': rnd(-40, 24).toFixed(0) + 'px', '--d': rnd(0.9, 1.6).toFixed(2) + 's', '--delay': (4.55 + rnd(0, 0.45)).toFixed(2) + 's' });
    const t1 = TOMAS[0][1] - TOMAS[0][2];
    for (let i = 0; i < 16; i++) { const lado = Math.random(); add('bk-spark', { '--x': (lado < 0.5 ? rnd(-3, 12) : rnd(88, 103)).toFixed(1) + '%', '--y': rnd(-4, 100).toFixed(1) + '%',
      '--s': rnd(5, 10).toFixed(0) + 'px', '--dy': rnd(-34, -10).toFixed(0) + 'px', '--d': rnd(0.7, 1.3).toFixed(2) + 's', '--delay': (t1 + rnd(0, 0.6)).toFixed(2) + 's' }); }
    S._bookFxTimer = setTimeout(() => { layer.innerHTML = ''; }, (t1 + 2.5) * 1000);
  };
  const empezar = (S, modal) => {
    const box = modal.querySelector('.hero-selection-modal-box'), grid = modal.querySelector('.hero-selection-grid');
    const pl = grid && grid.querySelector('.hero-book-page-left'), pr = grid && grid.querySelector('.hero-book-page-right');
    if (!box || !grid || !pl || !pr) return;
    css();
    if (R) limpiar();
    // los sonidos del libro ya vienen en el relato
    (S._bookSounds || []).forEach(clearTimeout); S._bookSounds = [];
    // (v2) la apertura propia del relato (9 s) en lugar de la de siempre (4,4 s)
    clearTimeout(S._bookTimer);
    box.classList.remove('book-opening', 'ckr-abre'); void box.offsetWidth;
    box.classList.add('ckr-relato', 'ckr-abre');
    const mk = id => { const c = document.createElement('canvas'); c.id = id; c.className = 'ckr-cv'; grid.appendChild(c); return c; };
    R = { S, box, grid, pl, pr, modal, cvP: mk('ckr-pag'), cvH: mk('ckr-hoja'), t0: performance.now(), tm: [] };
    const ci = grid.querySelector('.hero-book-cover-inner');
    if (ci) { const b = document.createElement('i'); b.className = 'ckr-brillo'; ci.appendChild(b); R.brillo = b; }
    box.classList.add('ckr-espera');
    particulas(S, box);
    const sub = document.createElement('div'); sub.id = 'ckr-sub'; sub.innerHTML = '<span></span>'; modal.appendChild(sub);
    R.sub = sub; R.subSpan = sub.firstChild;
    const btn = document.createElement('button'); btn.id = 'ckr-saltar'; btn.type = 'button'; btn.innerHTML = 'SALTAR<kbd>Esc</kbd>';
    btn.onclick = e => { e.stopPropagation(); saltar(); }; modal.appendChild(btn); R.btn = btn;
    // (v2) todo arranca junto cuando el relato empieza a sonar (o a los 1,5 s si el sonido no anda)
    const arrancar = () => {
      if (!R || R.box !== box || R.andando) return;
      R.andando = true; R.t0 = performance.now();
      box.classList.remove('ckr-espera');
      R.tm.push(setTimeout(() => { if (R && R.box === box) box.classList.remove('ckr-abre'); }, 9300));
      R.tm.push(setTimeout(() => btn.classList.add('on'), 1500));
      R.tm.push(setTimeout(() => sub.classList.add('on'), (TOMAS[0][1] + 1.0) * 1000));
    };
    R.arrancar = arrancar;
    R.tm.push(setTimeout(arrancar, 1500));
    // la música del menú se calla mientras se cuenta
    try {
      if (typeof music !== 'undefined' && music.currentTrack && music.audioElements[music.currentTrack]) {
        R.musica = music.currentTrack; apagar(music.audioElements[music.currentTrack], 0.8);
      }
    } catch (e) {}
    // el relato (voz, música y sonidos): marca el tiempo
    try {
      const a = new Audio(AUDIO); a.preload = 'auto';
      let vol = 0.95; try { if (typeof VolumeSettings !== 'undefined') vol = 0.95 * VolumeSettings.values.master; } catch (e) {}
      a.volume = Math.max(0, Math.min(1, vol));
      a.addEventListener('playing', () => { if (R && R.audio === a) R.arrancar(); }, { once: true });
      R.audio = a;
      const pr2 = a.play(); if (pr2 && pr2.catch) pr2.catch(() => { if (R && R.audio === a) R.arrancar(); });
    } catch (e) {}
    TOMAS.slice(0, 3).forEach(s => cargar(s[0]));
    R.tm.push(setTimeout(() => { if (R) TOMAS.forEach(s => cargar(s[0])); }, 1500));
    medir();
    R.onResize = () => { if (R) { medir(); } };
    window.addEventListener('resize', R.onResize);
    window.addEventListener('keydown', tecla, true);
    R.raf = requestAnimationFrame(cuadro);
  };

  // ------------------------------------------------------------------ cuándo
  const hayPartidas = S => {
    try { if (window.CK_PARTIDAS && CK_PARTIDAS.leer) return CK_PARTIDAS.leer().some(x => x && (x.story || x.heroe)); } catch (e) {}
    try { const s = S.loadSave && S.loadSave(); return !!(s && Object.keys(s).some(k => s[k])); } catch (e) { return false; }
  };
  const abrir0 = P.openHeroSelectionModal;
  if (abrir0) P.openHeroSelectionModal = function (mode) {
    const r = abrir0.apply(this, arguments);
    try {
      const modal = document.getElementById('hero-selection-modal');
      const toca = mode === 'campaign' && modal && modal.classList.contains('active') && (window.CK_PARTIDAS ? true : !hayPartidas(this));
      this._ckRelatoContado = false;
      if (toca) empezar(this, modal);
    } catch (e) { console.warn('[intro libro]', e); }
    return r;
  };
  ['closeHeroSelectionModal', 'finishHeroSelection'].forEach(nm => {
    const f0 = P[nm];
    if (f0) P[nm] = function () {
      if (R) { const aud = R.audio; limpiar(); R = null; if (aud) apagar(aud, 0.4); }
      return f0.apply(this, arguments);
    };
  });

  // ------------------------------------------------------------------ (v2) de la elección de héroe al juego
  // Al confirmar el héroe después del relato: el libro se zambulle en la página (como siempre), queda la pantalla negra con
  // el caballero que galopa abajo a la derecha (el mismo de la carga del juego) al menos NEGRO_MIN, y la fiesta de la aldea
  // aparece con un fundido lento. La escena espera (ck_intro.js v7 llama a carga()).
  const NEGRO_MIN = 3000;
  const cssCarga = () => {
    if (document.getElementById('ckr-carga-css')) return;
    let u = null;
    try { const pre = document.getElementById('ck-cargando-pre'), m = pre && pre.textContent.match(/url\("data:image\/svg\+xml[^"]+"\)/); u = m ? m[0] : null; } catch (e) {}
    const st = document.createElement('style'); st.id = 'ckr-carga-css';
    st.textContent = `#ck-telon.ckr-carga { transition: opacity 1.4s ease !important; }
#ck-telon.ckr-carga::after { content: ''; position: absolute; right: 34px; bottom: 30px; width: 96px; height: 66px; ${u ? 'background: ' + u + ' 0 0 / 192px 66px no-repeat;' : ''}
  image-rendering: pixelated; filter: drop-shadow(0 0 7px rgba(217, 164, 65, .55)); opacity: 0; animation: ckrGalope .36s steps(1, end) infinite, ckrLateC 1.6s ease-in-out .5s infinite; }
@keyframes ckrGalope { 0% { background-position: 0 0; } 50% { background-position: -96px 0; } }
@keyframes ckrLateC { 0%, 100% { opacity: .5; } 50% { opacity: 1; } }`;
    document.head.appendChild(st);
  };
  // mientras está negro la música no suena (la de la aldea arrancaba y se cortaba a los dos segundos): sólo el ambiente
  let mudo = false;
  try {
    if (typeof music !== 'undefined' && music && music.play && !music._ckrEnvuelto) {
      const mp = music.play;
      music.play = function (track) { const r = mp.apply(this, arguments); if (mudo) { try { const a = this.audioElements[track]; if (a) a.volume = 0; } catch (e) {} } return r; };
      music._ckrEnvuelto = true;
    }
  } catch (e) {}
  const callar = on => {
    mudo = on;
    try { if (on && typeof music !== 'undefined' && music.currentTrack && music.audioElements[music.currentTrack]) music.audioElements[music.currentTrack].volume = 0; } catch (e) {}
  };
  const carga = S => new Promise(res => {
    const t0 = S && S._ckrCarga;
    if (!t0) { res(); return; }
    setTimeout(() => {
      S._ckrCarga = 0; callar(false);
      // si nadie pone otra música en un rato, la que quedó vuelve a sonar
      setTimeout(() => { try { const a = music.audioElements[music.currentTrack]; if (a && music.enabled && a.volume < 0.01) a.volume = music.volume; } catch (e) {} }, 2500);
      res();
    }, Math.max(0, t0 + NEGRO_MIN - performance.now()));
  });
  const fin1 = P.finishHeroSelection;
  if (fin1) P.finishHeroSelection = function () {
    const conLibro = this.heroSelectionTargetMode === 'campaign' && !!this._ckRelatoContado;
    this._ckrCarga = conLibro ? performance.now() : 0;
    const r = fin1.apply(this, arguments);
    if (conLibro) {
      callar(true);
      try {
        cssCarga();
        const tel = document.getElementById('ck-telon');
        if (tel) {
          tel.classList.add('ckr-carga');
          const t0 = performance.now(); let visto = 0;
          const iv = setInterval(() => {
            const n = performance.now();
            if (tel.classList.contains('fuera')) { if (!visto) visto = n; else if (n - visto > 1600) { tel.classList.remove('ckr-carga'); clearInterval(iv); } }
            else visto = 0;
            if (n - t0 > 20000) { tel.classList.remove('ckr-carga'); clearInterval(iv); }
          }, 150);
        }
      } catch (e) {}
    }
    return r;
  };

  window.CK_INTRO_LIBRO = {
    TOMAS, SUBS, FIN,
    activo: () => !!R,
    tiempo: () => reloj(),
    saltar,
    audio: () => (R ? R.audio : null),
    _R: () => R,
    _fijar: t => { if (R) R.fijo = t; },
    contado: S => !!(S && S._ckRelatoContado),
    carga
  };
})();
