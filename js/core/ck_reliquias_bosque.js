'use strict';
/* Las cuatro reliquias de los reyes, escondidas en el Bosque Embrujado, y el Nigromante con su aura (24/11, nota 50 de
   notas_para_corregir (7).json: "ajustá los 4 ítems a la paleta de color del mapa; estos ítems estarán esparcidos por el mapa de
   la entrada del bosque, escondidos en puntos clave o después de algún jefe, algo que no sea tan fácil; si al jugador le falta
   alguno no se activará el Nigromante; cada objeto se activará, hará la animación y se irá cada uno a una de las estatuas del
   centro; luego invocarán al Nigromante y este tiene un aura que lo hace inmortal: para derrotarlo hay que ir rompiendo los
   objetos, cada uno tiene cierta vida, y al romperlo le hacemos un poco de daño y pierde una de sus estelas; rompiendo las 4
   le baja hasta media vida y recién ahí lo podemos lastimar; él también se puede mover y golpearnos de cerca o lanzarnos
   habilidades, no se mantendrá quieto, pero esto sólo en la segunda parte").
   Con ck_brumavieja_historia.js v5 (que lee window.CK_RELIQUIAS_BOSQUE: ya no hay reliquias en las tumbas del cementerio).
   - EL BOSQUE EMBRUJADO (Capítulo 1, mientras el Nigromante siga suelto):
     · LA CORONA DE ALDEMAR, en lo hueco del tocón: T delante del tronco y salen arañitas de adentro; vencidas, la corona.
     · EL ANILLO DE BERENGAR, en el anillo de hongos: al pisar el centro los hongos se prenden y suben los que se quedaron
       bailando (esqueletos y murciélagos); vencidos, el anillo queda en el medio.
     · LA ESPADA DE DAGOBERTO, en el santuario de las velas: T y las velas llamean; sube SIR RODRIK, el guardián del santuario
       (un Gran Esqueleto con más vida); al caer suelta la espada.
     · EL SONAJERO DE CASIMIRO (el Rey Niño), en la tumba chiquita: las tres lápidas del bosque se rompen a golpes; la del niño
       tiene el sonajero, las otras largan veneno o un esqueleto.
     Cada reliquia salta al piso y se junta pasando por encima (o con T). Después de oír a Varek en el cementerio, los lugares
     que faltan echan chispas verdes (la pista) y el objetivo dice cuántas van.
   - EL CEMENTERIO REAL: sin las cuatro el círculo no responde. Con las cuatro, cada reliquia se enciende y vuela a la estatua de
     su rey, las estatuas largan un rayo verde al centro y sale el Nigromante (la escena de siempre). PRIMERA PARTE: el aura lo
     hace inmortal, se queda en el centro (lanza sus hechizos y llama a sus muertos) y cuatro estelas verdes le giran alrededor.
     Las reliquias de las estatuas se rompen a golpes (6 cada una); cada una que se rompe le saca un octavo de la vida y apaga una
     estela. Con las cuatro rotas el aura se rompe: queda a media vida y empieza la SEGUNDA PARTE: camina más rápido y se
     acerca, pega de cerca y elige al azar entre las manos de la tumba (ck_jefes_pixelfx.js), el paso de niebla (si estás
     lejos aparece al lado tuyo) y el golpe de tierra (y después se sella con el Libro del Sello, como siempre).
   - El arte de las reliquias, llevado a la paleta del bosque y del cementerio (acá abajo, ARTE).
   Guardado en story.flags.bv: halladas (las que se juntaron), bsuelo (las que quedaron en el piso del bosque), bosque (el
   estado de cada lugar). Va después de ck_brumavieja_historia.js. Borrar su línea de index.html deja todo como antes. (29/11, v2, nota 4 de notas_para_corregir (9).json, en el Cementerio Real: "hacé que las reliquias estén escondidas por los 3
   mapas de esta zona: el bosque, la capilla y acá"): ya no están las cuatro en el Bosque Embrujado.
     · Bosque Embrujado: la corona (el tocón hueco y las arañitas) y el anillo (el baile de hongos), como antes.
     · Cementerio Real: la espada de Dagoberto, bajo el banco roto al pie de la estatua de Aldemar (797, 352): T y sube Sir
       Rodrik, el guardián (un Gran Esqueleto con más vida); al caer suelta la espada.
     · Capilla de Brumavieja: el sonajero de Casimiro (el Rey Niño). T en el banco del medio (205, 214): el nene fantasma de la
       muñeca se ríe ("¿jugás conmigo?"), juega un poco y lo deja caer.
   La tumba chiquita del bosque ya no tiene el sonajero (larga veneno o un esqueleto, como las otras). Las chispas verdes y el
   objetivo, en los tres mapas. Lo que quedó en el piso queda en el mapa donde cayó (bv.bsuelo guarda el mapa). */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const ZB = 'ed_bosque_embrujado.main', ZCM = 'ed_cementerio_real.main', ZCP = 'ed_capilla_brumavieja.main';
  // (29/11, v2) dónde está cada una: dos en el Bosque, una en el Cementerio y una en la capilla de Brumavieja
  const ZONA_DE = { corona: ZB, anillo: ZB, espada: ZCM, sonajero: ZCP };
  const ZONAS = [ZB, ZCM, ZCP];
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const area = S => (S && S.currentInterior ? S.currentInterior.area : null);
  const R = (a, b) => a + Math.random() * (b - a);
  const UNO = l => l[Math.floor(Math.random() * l.length)];
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const vivo = e => e && e.active && !e.isDead;
  const guardar = S => { try { S.saveStory && S.saveStory(); } catch (e) {} };
  const E = () => window.CK_ESCENA;
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fl = s => (s.flags = s.flags || {});
  const bv = s => (fl(s).bv = fl(s).bv || {});
  const H = () => window.CK_BRUMA_HIST;
  const pies = S => { const b = S.player && S.player.body; return b ? { x: b.center.x, y: b.bottom } : { x: S.player.x, y: S.player.y }; };
  const activo = S => { const s = st(S); return !!s && !(window.CK_LIBRE && CK_LIBRE()) && !fl(s).boss_necromancer && (s.step || 0) <= 6; };
  const halladas = s => Object.keys(bv(s).halladas || {}).length;

  // ------------------------------------------------------------------ el arte, a la paleta del mapa
  // las mismas cuatro de ck_cementerio_arte.js, con los colores llevados a los del piso del bosque y del cementerio (menos
  // saturados, un poco más oscuros y tirando a sus verdes y marrones). Se cargan con la misma llave que usa
  // ck_brumavieja_historia.js ('ckcm_<id>'), así la reliquia es igual en el bosque, en la mano y en la estatua.
  const ARTE = {
    corona: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAAOCAYAAAAfSC3RAAAAvUlEQVR4XmNgoBQoyUn9RzYDxMcmhmIPSMGdC7PgCmF8bGIww1hgJnx6eh7FMHQ+CCCLMSGrXjPdH8PJIACyBSSHDOA2wgC6AnQ+DKDYyCdtCJd4Nf8Dig3IciCAohHmh5DMjWBJGI3uPxDAcCoIwJy3JhHVX1j9eOroHZKSAtxGM2sVsL/EEgXgBszll2ZI/vgUzIfLLbmK6lSwjWoMDA+OvoFr1GW4w3AKxkOTY4SJoycvXODeo2dwPWQBANQ2VQJyB8IHAAAAAElFTkSuQmCC',
    anillo: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAAOCAYAAAAfSC3RAAAAlklEQVR4XmNgIBMwYtOnJCf1H1n83qNnGOowBECaPJdlMXhImIP17nhxkmF71DQMzSy4XArSgA9Q16lrpvsz8Ekbgi389PQ8Q0jmRqz+hAOQ/+5cmPUfRCPjc1szwXysTgdJ4FKATY4J2RSY87CBU0fvoAijaAT5hyyAzUkgsRlVrhh+xJoAQKEKc5qZtQrWUCU7HskGAJ6gVggmDk9hAAAAAElFTkSuQmCC',
    espada: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAAOCAYAAAAfSC3RAAAAiUlEQVR4XmNgIAEoyUn9B2GQFiZi9YE0bNyxB66cKI0wTddv3SHWHgawpsvXrv1ftWET3JkEAe00wUIKBoixCR4457ZmEu8HZACyBaaZmMBgRNe8Zro/WCgkcyOYvvfoGYoaGIA7FWSjt5EyXAPMALwApCk3wBbFj8hOx6oZnwL00MYIFLwKcAAA5+5kNqBbId4AAAAASUVORK5CYII=',
    sonajero: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAAOCAYAAAAfSC3RAAAAnklEQVR4XmNgIBMwYtOnJCf1H1n83qNnGOowBECadi3bBNb3/Mp9MB3flo+hmQnZZGyaQABkELorUDTCAMgmkC0gjAtgaIQ5DxlgE2NBN1FSRxGscGHVRLgUSAwdoNgICj23KD8MRSAxbCGLAUABcW5rJhijBwpBANLQmuSFUyPWUCUGkK0RZ5JbM90fbnFI5kaMwMGqEQSQAwVbiAIAneFGoQeOwZMAAAAASUVORK5CYII='
  };
  const IM = {};
  Object.keys(ARTE).forEach(k => { const im = IM[k] = new Image(); im.src = ARTE[k]; });
  try { const A = window.CK_CEMENTERIO_ARTE; if (A && A.reliquias) Object.keys(ARTE).forEach(k => { A.reliquias[k] = ARTE[k]; }); } catch (e) {}
  const ponerArte = S => {
    const T = S.textures; if (!T || T._rbArte) return;
    let n = 0;
    Object.keys(IM).forEach(k => {
      const im = IM[k], key = 'ckcm_' + k; if (!im.complete || !im.naturalWidth) return;
      if (T.exists(key)) { if (T.get(key).source[0].image === im) { n++; return; } T.remove(key); }
      T.addImage(key, im); n++;
    });
    if (n === 4) T._rbArte = true;
  };

  // ------------------------------------------------------------------ dónde (pies, en el mapa del bosque)
  const NOMBRE = { corona: 'la Corona de Aldemar', anillo: 'el Anillo de Berengar', espada: 'la Espada de Dagoberto', sonajero: 'el Sonajero de Casimiro' };
  const SITIO = {
    corona: { x: 500, y: 306, r: 44, cae: [514, 318] },          // delante del tocón hueco
    anillo: { x: 337, y: 270, r: 34, cae: [337, 272] },          // el centro del anillo de hongos
    espada: { x: 797, y: 352, r: 46, cae: [797, 376] },          // (v2) Cementerio: el banco roto al pie de la estatua de Aldemar
    sonajero: { x: 205, y: 214, r: 36, cae: [214, 224] }         // (v2) capilla de Brumavieja: el banco del nene fantasma
  };
  const LAPIDAS = { 'ed_be_lapida_4': null, 'ed_be_lapida': null, 'ed_be_lapida_2': null, 'ed_be_lapida_3': null };   // (v2) el sonajero ya no está en la tumba chiquita
  // las cuatro lápidas del bosque se rompen (ck_terreno_rompible.js: una pieza con el pie en una de estas cajas)
  try {
    const TR = window.CK_TERRENO_ROMPIBLE;
    if (TR && TR.MAPAS && !TR.MAPAS.bosque_embrujado) TR.MAPAS.bosque_embrujado = { cajas: [[1058, 498, 1092, 520, 3], [1162, 484, 1208, 504, 4], [966, 558, 1012, 580, 4], [850, 600, 898, 624, 4]] };
  } catch (e) {}
  // lo que queda en el piso donde estaba cada lápida: el pasto de la capa de suelo vacío del dueño
  // (trabajo/nuevos_flow/bosque_embrujado/suelo_vacio.jpg, a la escala y con la luz del mapa), no un relleno borroso.
  // x, y: esquina en el mapa. Va arriba del suelo (y de lo que el terreno rompible haya rellenado) y abajo de todo lo demás.
  const PISO = {
    'ed_be_lapida': { x: 1157, y: 427, w: 55, h: 71, img: 'data:image/png;base64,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' },
    'ed_be_lapida_2': { x: 957, y: 497, w: 64, h: 76, img: 'data:image/png;base64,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' },
    'ed_be_lapida_3': { x: 845, y: 545, w: 58, h: 70, img: 'data:image/png;base64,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' },
    'ed_be_lapida_4': { x: 1052, y: 480, w: 46, h: 33, img: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAC4AAAAhCAIAAAApjQ61AAAFK0lEQVR42o1Yy27cNhQ955KasScOkCJIUgTorp/QZVddddd9P7co0E23Tf+hCeI6jseZkXhPF3yI0oynIWSNnuTlPY9Lmb/8+jMNrQldEyECFF0SAJL1HgHiiSaJJAX3KYQgpPqOARTKq1LqXmIUHGKNgWUwUWWkfGqQhCQ5ZASkJEoAQcAFJ2kCBKdgbmkHIjBCTpjoAEBB/QRyDjyfRGMAAuAiAHfJLCT3EIKE5GkIw/Fx5JBylKLnaREtRSRCTiIIwqEgHjQNNkSBMAjm8giBiXV65aB2Y5hnXyCQZBbMgiePFtOYbOOn6JUL/bZqcTQzgBLkgsPdO0B83ufHQZfmjj05LRBK0zTEYZy+5CySeIpQZw7rw2N6OH5B3AwhWIwm9wbHaUdWIKTnG2ZmoDF40pQOmYOASEKQno7jNFsAgM0VHz/tNSqNDhhkVQ2Fwe3UAEhFIBDkcHlKRzAVGhNyyXVuwIut3n/2YvP7b3/c/3vvOmZKTFNq46rOMDb5IRMMgkon7s6qK0kdSDoTCZ+IhgDw408/5FPHOMRrMxunQwjWm0KUhBqByxfzkVS9hGY53EugnA2rSb62cXqUIw5R8o4nbvXI1Meh3EWJo0hAXwHKkivCSR5ztwb3tJqBkUTnO+r+SDJLUZJ8HcdlJS/Iu4xLsx2xtgqQRsKQ+TATO0PblMwT7egcdbgCaMkxzwMACIyuJJauSFievdGkNfCNMefm/VRChCz6Vaha5kcoRa2zh5i9REkdy9ZILUPUBSlzTolKIllllPNTNZWUrKTLs9cbZBIkLmIvx1qmYL6qC3ydnTBnCM0dSk6Eer0h5yUr7h44+EzwjuzlXLP5/6+G6lMsxb5kRpx/MNd0FZFCkSQRpumoXnla2gsArTxMFw2GQG/uBRoBpCDmsCSGMLh7DiiSTKkaf5eWnIViLo0B+jpfaRrMOeEsJKlGAziSeZRkNBLR3Xma+dn9ibP8Pev+7Cg7x1SXWNV2Z3lLZkEJLgc9kjZN08Lq+yxjxqZVxBV+OAG2KIl1DszLQhQ3zdGAIo7jPtg2WHSN4e13byelaLbwgXkUL5JotXtx9xJzW6LY8IaVCwVzgtzfHQJpwWy3u37+7KbTbTeSVMWIUstPjWu1rfwve5mqIIv/qapaEKYp7R/2ZZltxrVvLXStsxZ33uh61qOvbHmhX3CSxMqbm2+20+dJ7tHIlHy73R0O+w4cLQZeu/aFYNh9ughtRb40fs7RSKKZAYjbzSC1Dxyu3VFrRf2fpJU/ggpVparOQpqZObn8gqR4bSTj/u6zJLuKJ/42s+cJpJb1vneVWY+qdakWIgrK2sr3ch4EV3h2HeW6utmdjWPWzQqyZWBcLQva5dmj2ZYo8xua3x3CEMfD8cX3LxdzlRZFqw9COBuLtESvWZjUfLvLeSnQuQTksjSOYxws4EzXXRzquDJnpX5ArEWV+agVjjU7XssJu8kR0O3tXXz5+tVKAAW88iHN9jT7R9QqzerW7CW16Kh9ekpOVgoXrGpkI43G44dPS8p2GSi+pN7Q6mq3OVtbu7UGCPB6Nx84unfLPo8w3Y2bzcZ2z2+Gq+348f6MetVhJLXB6hjzVr7Z8pa9WWVt3oIr+7wI0Lz/68+/H/Zfrq+v4+5md/d4cGD/4S7U5QDrfzdCyBm2KSULwd2DBQshJQ8hOhBDOB7TP+/fAxynkWRK3GyvNtshxmgGkFdXO1icpsksbjabb9+8effu3bPrq4eH+/3D/cfb21evXwv4DzjIXhgTnEbgAAAAAElFTkSuQmCC' }
  };
  const IMP = {};
  Object.keys(PISO).forEach(k => { const im = IMP[k] = new Image(); im.src = PISO[k].img; });
  const baseDe = k => String(k || '').replace(/(_esp)?(_rc\d+)?(_p\d+)?(_na\d+)?$/, '');
  const ponerPiso = (S, k) => {
    const a = area(S), Q = PISO[k], im = IMP[k]; if (!a || !Q || !im || !im.complete || !im.naturalWidth) return;
    const key = 'ckrb_piso_' + k; if (!S.textures.exists(key)) S.textures.addImage(key, im);
    const L = (S._rbPisos = S._rbPisos || {}); if (L[k] && L[k].active) return;
    const sp = S.add.image(a.x + Q.x, a.y + Q.y, key).setOrigin(0, 0).setDepth(7.5);
    (a.objs = a.objs || []).push(sp); L[k] = sp;
  };

  // ------------------------------------------------------------------ la reliquia en el piso
  const icono = (S, id, x, y) => {
    const B = H(), R0 = B && B.RELIQ.find(q => q.id === id);
    const sp = R0 ? B.iconoRel(S, R0, x, y) : S.add.star(x, y - 10, 5, 4, 9, 0xb8c4a0);
    return sp;
  };
  const enPiso = (S, id) => {
    const s = st(S), a = area(S), b = bv(s), q = b.bsuelo && b.bsuelo[id]; if (!q || !a) return null;
    if ((q.z || ZB) !== zona(S)) return null;                     // (v2) cada una en el piso de su mapa
    const L = (S._rbPiso = S._rbPiso || {}); if (L[id] && L[id].sp.active) return L[id];
    const x = a.x + q.x, y = a.y + q.y;
    const halo = S.add.ellipse(x, y, 30, 10, 0x9dffb0, 0.35).setDepth(y - 2).setBlendMode(Phaser.BlendModes.ADD);
    const sp = icono(S, id, x, y - 6).setDepth(y + 1);
    S.tweens.add({ targets: sp, y: y - 16, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    S.tweens.add({ targets: halo, alpha: { from: 0.12, to: 0.5 }, duration: 700, yoyo: true, repeat: -1 });
    (a.objs = a.objs || []).push(sp, halo);
    return (L[id] = { id, x, y, sp, halo, t0: S.time.now + 900 });
  };
  const soltar = (S, id, wx, wy) => {
    const s = st(S), a = area(S); if (!s || !a) return;
    const b = bv(s); b.bsuelo = b.bsuelo || {}; b.bosque = b.bosque || {};
    if ((b.halladas && b.halladas[id]) || b.bsuelo[id]) return;
    b.bsuelo[id] = { x: Math.round(wx - a.x), y: Math.round(wy - a.y), z: zona(S) }; b.bosque[id] = 'suelo'; guardar(S);
    son('chest_open', 0.6) || son('quest_done', 0.5);
    S.createFloatingText(wx, wy - 50, '¡Algo brilla! ' + NOMBRE[id].charAt(0).toUpperCase() + NOMBRE[id].slice(1), 0x9dffb0);
    const o = enPiso(S, id);
    if (o) { S.tweens.killTweensOf(o.sp); o.sp.y = wy - 50; S.tweens.add({ targets: o.sp, y: wy - 6, duration: 520, ease: 'Bounce.easeOut', onComplete: () => S.tweens.add({ targets: o.sp, y: wy - 16, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }) }); }
  };
  const juntar = (S, o) => {
    const s = st(S); if (!s || !o) return;
    const b = bv(s); (b.halladas = b.halladas || {})[o.id] = true;
    if (b.bsuelo) delete b.bsuelo[o.id];
    (b.bosque = b.bosque || {})[o.id] = 'hallada';
    delete S._rbPiso[o.id];
    S.tweens.killTweensOf(o.sp); S.tweens.killTweensOf(o.halo); o.halo.destroy();
    S.tweens.add({ targets: o.sp, x: S.player.x, y: S.player.y - 30, scale: 0.6, alpha: 0, duration: 380, onComplete: () => o.sp.destroy() });
    const n = halladas(s);
    S.createFloatingText(S.player.x, S.player.y - 60, '◆ ' + NOMBRE[o.id].toUpperCase() + ' ◆  (' + n + ' de 4)', 0x9dffb0);
    son('quest_done', 0.7) || son('chest_open', 0.7);
    if (n >= 4) S.time.delayedCall(1400, () => S.player && S.createFloatingText(S.player.x, S.player.y - 60, 'Las cuatro reliquias. Al círculo del Cementerio Real', 0xd9f99d));
    guardar(S); S.updateObjective && S.updateObjective();
  };

  // ------------------------------------------------------------------ los lugares del bosque
  const traer = (S, tipo, wx, wy, id, o) => {
    if (typeof ENEMY_TYPES === 'undefined') return null;
    const t = ENEMY_TYPES[tipo] ? tipo : 'skeleton';
    let x = wx, y = wy;
    try { const G = S.navGrid(true), c = S.navNearestCell(G, wx, wy, 8); if (c) { x = G.x + c[0] * 8 + 4; y = G.y + c[1] * 8 + 4; } } catch (e) {}
    const ya = S._ckPermitirBestias; S._ckPermitirBestias = true;
    let e = null; try { e = S.spawnEnemy(x, y - 14, t); } finally { S._ckPermitirBestias = ya; }
    if (!e) return null;
    if (S.placeEnemyClear && !S.placeEnemyClear(e)) { e.destroy(); return null; }
    e.zone = zona(S); e._rbSitio = id;
    if (o && o.vida) { e.maxHp = e.hp = Math.round(e.maxHp * o.vida); }
    if (o && o.nombre) { e._ckNombre = o.nombre; e._ckJefe = true; }
    e.setAlpha(0); S.tweens.add({ targets: e, alpha: 1, duration: 500 });
    S.time.delayedCall(600, () => vivo(e) && S.alertEnemy && S.alertEnemy(e));
    return e;
  };
  const despertar = (S, id) => {
    const s = st(S), a = area(S), b = bv(s); b.bosque = b.bosque || {};
    if (b.bosque[id]) return;
    b.bosque[id] = 'pelea'; guardar(S);
    const Q = SITIO[id], x = a.x + Q.x, y = a.y + Q.y;
    if (id === 'corona') {
      S.createFloatingText(x, y - 60, 'Algo brilla en lo hueco del tronco… ¡y algo se mueve!', 0xd9f99d);
      son('ck_aranas', 0.8) || son('beast_growl', 0.5, { rate: 1.6 });
      for (let i = 0; i < 6; i++) S.time.delayedCall(i * 180, () => zona(S) === ZONA_DE.corona && traer(S, 'aranita', x + R(-26, 26), y - R(0, 16), id));
    } else if (id === 'anillo') {
      S.createFloatingText(x, y - 56, '…bailá con nosotros… para siempre…', 0xa7f3d0);
      son('ck_fantasma_susurro', 0.8); son('necro_cast', 0.5, { rate: 0.8 });
      const g = S.add.ellipse(x, y + 4, 120, 56, 0x7dffa0, 0.0).setBlendMode(Phaser.BlendModes.ADD).setDepth(7.7);
      S.tweens.add({ targets: g, fillAlpha: 0.32, duration: 600, yoyo: true, repeat: 4, onComplete: () => g.destroy() });
      [[-46, 6, 'skeleton'], [46, 6, 'skeleton'], [0, 40, 'skeleton_armored']].forEach(([dx, dy, t], i) => S.time.delayedCall(400 + i * 260, () => zona(S) === ZONA_DE.anillo && traer(S, t, x + dx, y + dy, id)));
      for (let i = 0; i < 3; i++) S.time.delayedCall(1200 + i * 200, () => zona(S) === ZONA_DE.anillo && traer(S, 'bat', x + R(-40, 40), y - R(10, 40), id));
    } else if (id === 'espada') {
      S.createFloatingText(x, y - 70, 'Debajo del banco la tierra está removida… algo sube de la tumba', 0xfde68a);
      son('ck_antorcha_on', 0.8); son('bone_hit', 0.7, { rate: 0.5 }); S.cameras.main.shake(600, 0.006);
      const fl2 = S.add.ellipse(x, y - 30, 160, 90, 0xffd27a, 0.35).setBlendMode(Phaser.BlendModes.ADD).setDepth(y + 50);
      S.tweens.add({ targets: fl2, alpha: 0, scale: 1.6, duration: 900, onComplete: () => fl2.destroy() });
      const pv = (fl(s).presentados = fl(s).presentados || {}); if (!pv.esqueleto) { pv.esqueleto = 1; S._rbPres = true; }
      S.time.delayedCall(700, () => { if (zona(S) !== ZONA_DE.espada) return; const e = traer(S, 'skeleton_great', x, y + 46, id, { vida: 1.5, nombre: 'Sir Rodrik, guardián de Aldemar' }); if (e) S.createFloatingText(e.x, e.y - 70, 'SIR RODRIK, GUARDIÁN DE ALDEMAR', 0xfca5a5); });
    } else if (id === 'sonajero') {
      // (v2) en la capilla: el nene fantasma de la muñeca tenía el sonajero; se ríe, juega un rato y lo deja caer
      b.bosque[id] = 'juego'; guardar(S);
      const F = window.CK_FANTASMAS, ks = F && F.tex ? F.tex(S) : [], k = ks[1] || ks[0];
      son('ck_fantasma_aparece', 0.55, { rate: 1.25 });
      if (!k) { soltar(S, 'sonajero', a.x + Q.cae[0], a.y + Q.cae[1]); return; }
      const g = S.add.image(x - 10, y - 4, k).setOrigin(0.5, 1).setScale(1.7).setAlpha(0).setDepth(y + 40);
      S.tweens.add({ targets: g, alpha: 0.8, duration: 500 });
      const t = S.add.text(x, y - 46, '…¿jugás conmigo?… jijiji…', { fontFamily: "'CK Grenze', Georgia, serif", fontSize: '13px', fontStyle: 'italic', color: '#cfe6ff', stroke: '#0b1420', strokeThickness: 3 }).setOrigin(0.5, 1).setDepth(30000);
      son('ck_fantasma_susurro', 0.6, { rate: 1.35 });
      S.tweens.add({ targets: g, x: x + 46, y: y - 22, duration: 700, yoyo: true, repeat: 1, ease: 'Sine.easeInOut' });
      S.time.delayedCall(2900, () => {
        try { t.destroy(); } catch (e) {}
        S.tweens.add({ targets: g, alpha: 0, y: g.y - 16, duration: 700, onComplete: () => g.destroy() });
        if (zona(S) === ZONA_DE.sonajero) soltar(S, 'sonajero', a.x + Q.cae[0], a.y + Q.cae[1]);
        else delete b.bosque[id];
      });
    }
    S.updateObjective && S.updateObjective();
  };
  // la pista verde (después de oír a Varek): chispas en los lugares que faltan
  const pista = S => {
    const s = st(S), a = area(S), b = bv(s); if (!s || !a || !b.voz1 || !S.player) return;
    if (S.time.now < (S._rbPista || 0)) return; S._rbPista = S.time.now + 1500;
    const p = pies(S);
    Object.keys(SITIO).forEach(id => {
      if (ZONA_DE[id] !== zona(S)) return;
      if ((b.halladas && b.halladas[id]) || (b.bsuelo && b.bsuelo[id]) || (b.bosque && b.bosque[id] === 'pelea')) return;
      const Q = SITIO[id], x = a.x + Q.x, y = a.y + Q.y - 10;
      if (Math.hypot(p.x - x, p.y - y) > 420) return;
      for (let i = 0; i < 4; i++) {
        const c = S.add.circle(x + R(-14, 14), y - R(0, 18), R(1.5, 3), 0x9dffb0, 0).setDepth(y + 40).setBlendMode(Phaser.BlendModes.ADD);
        S.tweens.add({ targets: c, alpha: { from: 0.85, to: 0 }, y: c.y - R(20, 40), delay: i * 180, duration: R(900, 1400), onComplete: () => c.destroy() });
      }
    });
  };
  const presOk = S => { if (!S._rbPres) return; S._rbPres = false; try { delete fl(S.story).presentados.esqueleto; } catch (e) {} };
  const armarBosque = S => {
    const s = st(S), z = zona(S); if (!s || ZONAS.indexOf(z) < 0) return;
    const b = bv(s);
    S.updateObjective && S.updateObjective();
    Object.keys(b.bsuelo || {}).forEach(id => enPiso(S, id));
    // una pelea cortada (se fue a la mitad): el lugar vuelve a estar como antes
    Object.keys(b.bosque || {}).forEach(id => { if ((b.bosque[id] === 'pelea' || b.bosque[id] === 'juego') && ZONA_DE[id] === z) delete b.bosque[id]; });
    if (z !== ZB) return;
    S._rbLapidas = null; S._rbPisos = {};
    try {
      const rotos = (s.flags.terrenoRoto && s.flags.terrenoRoto.bosque_embrujado) || [];
      rotos.forEach(u => { const k = baseDe(String(u).split('@')[0]); if (PISO[k]) ponerPiso(S, k); });
    } catch (e) {}
    S.time.delayedCall(600, () => {
      const TR = window.CK_TERRENO_ROMPIBLE; if (!TR || zona(S) !== ZB) return;
      S._rbLapidas = TR.lista(S).filter(r => Object.prototype.hasOwnProperty.call(LAPIDAS, baseDe(r.key)));
    });
  };

  // ------------------------------------------------------------------ el cementerio: la invocación y el aura
  const invocar = S => new Promise(listo => {
    const B = H(), a = area(S); if (!B || !a) { listo(); return; }
    const cx = a.x + B.CENTRO.x, cy = a.y + B.CENTRO.y;
    son('necro_cast', 0.8, { rate: 0.7 });
    B.REYES.forEach((r, i) => S.time.delayedCall(i * 260, () => {
      const g = S.add.graphics().setDepth(30500).setBlendMode(Phaser.BlendModes.ADD), x0 = a.x + r.x, y0 = a.y + r.y - 46;
      [[8, 0x2bff6a, 0.3], [3, 0x9dffb6, 0.9], [1, 0xffffff, 1]].forEach(([w, c, al]) => { g.lineStyle(w, c, al); g.beginPath(); g.moveTo(x0, y0); g.lineTo(cx, cy - 20); g.strokePath(); });
      S.tweens.add({ targets: g, alpha: 0, duration: 900, delay: 500, onComplete: () => g.destroy() });
      son('thunder_strike', 0.35, { rate: 1.4, minGap: 80 });
    }));
    S.time.delayedCall(1500, () => { S.cameras.main.flash(260, 140, 255, 170); S.cameras.main.shake(500, 0.008); listo(); });
  });
  const aura = (S, boss) => {
    const B = H(), s = st(S); if (!B || !s || !vivo(boss) || boss._rbAura !== undefined) return;
    const b = bv(s); b.rotas = {}; guardar(S);
    boss._rbAura = true; boss._rbCentro = { x: boss.x, y: boss.y };
    try { const ES = window.CK_ESPECIALES; if (ES && ES.PLAN) { baseN(ES); ES.PLAN.necromancer = []; } } catch (e) {}   // la primera parte: sin especiales
    boss._rbHalo = S.add.ellipse(boss.x, boss.y, 92, 34, 0x7dffa0, 0.28).setBlendMode(Phaser.BlendModes.ADD).setDepth(7.6);
    S.tweens.add({ targets: boss._rbHalo, scaleX: 1.18, scaleY: 1.18, alpha: 0.12, duration: 650, yoyo: true, repeat: -1 });
    { const a = area(S); if (a) (a.objs = a.objs || []).push(boss._rbHalo); }
    son('ck_portal_abre', 0.4, { rate: 1.3 });
    boss._rbEstelas = B.RELIQ.map((R0, i) => {
      const c = S.add.circle(boss.x, boss.y, 6, 0x7dffa0, 0.95).setBlendMode(Phaser.BlendModes.ADD).setDepth(boss.depth + 2);
      c._ang = i * Math.PI / 2; return c;
    });
    S._rbRel = [];
    B.RELIQ.forEach(R0 => {
      const sp = (S._bvPuntas || {})[R0.id], rey = B.REYES[R0.rey], a = area(S); if (!sp || !sp.active || !a) return;
      const halo = S.add.ellipse(sp.x, sp.y - 12, 40, 40, 0x7dffa0, 0.22).setBlendMode(Phaser.BlendModes.ADD).setDepth(sp.depth - 1);
      S.tweens.add({ targets: halo, scale: 1.25, alpha: 0.08, duration: 700, yoyo: true, repeat: -1 });
      (a.objs = a.objs || []).push(halo);
      // (ck_terreno_rompible.js no saca pedazos de un dibujo de 14 px: se le da la marca de "ya hechos" y los pedazos van acá, en quebrar)
      S._ckTerrPed = S._ckTerrPed || {};
      const pk = 'ckt_' + sp.texture.key + '_p0'; if (!S.textures.exists(pk)) { const cv = document.createElement('canvas'); cv.width = cv.height = 2; S.textures.addCanvas(pk, cv); }
      const r = { uid: 'ckrel_' + R0.id, key: sp.texture.key, sp, zonas: [], vida: 6, max: 6, peso: 'liviano', X: sp.x, puerta: { corta: [0, 0, 0, 0] }, color: 0xd8d0a4,
        caja: { x0: sp.x - 18, x1: sp.x + 18, y0: sp.y - 34, y1: a.y + rey.y + 16 }, abre: null, premio: false, _rb: R0, _rbHalo: halo };
      S._ckTerr = S._ckTerr || []; S._ckTerr.push(r); S._rbRel.push(r);
    });
    S.time.delayedCall(800, () => { if (S.player) S.createFloatingText(S.player.x, S.player.y - 64, 'El aura de las reliquias lo hace inmortal: ¡rompé las reliquias de las estatuas!', 0xd9f99d); S.updateObjective && S.updateObjective(); });
  };
  const quebrar = (S, boss, r) => {
    const s = st(S); if (!s) return;
    const b = bv(s); (b.rotas = b.rotas || {})[r._rb.id] = 1; guardar(S);
    try { r._rbHalo.destroy(); } catch (e) {}
    { // los pedazos de la reliquia y una columna de luz verde que se apaga
      const x = r.X, y = r.caja.y0 + 20, cs = [0xe8d27a, 0xb8c4a0, 0x9dffb0, 0x6b5a3a];
      for (let i = 0; i < 10; i++) {
        const q = S.add.rectangle(x + R(-6, 6), y + R(-6, 6), Math.round(R(2, 4)), Math.round(R(2, 4)), cs[i % 4]).setDepth(r.caja.y1 + 4);
        S.tweens.add({ targets: q, x: q.x + R(-34, 34), y: q.y + R(-26, -6), angle: R(-200, 200), duration: R(240, 380), ease: 'Quad.easeOut',
          onComplete: () => S.tweens.add({ targets: q, y: r.caja.y1 + R(-6, 6), duration: R(220, 360), ease: 'Bounce.easeOut', onComplete: () => S.tweens.add({ targets: q, alpha: 0, delay: 2500, duration: 600, onComplete: () => q.destroy() }) }) });
      }
      const col = S.add.rectangle(x, y - 40, 18, 110, 0x9dffb0, 0.5).setBlendMode(Phaser.BlendModes.ADD).setDepth(r.caja.y1 + 5);
      S.tweens.add({ targets: col, scaleX: 0.1, alpha: 0, duration: 520, ease: 'Quad.easeIn', onComplete: () => col.destroy() });
    }
    son('ck_piedra', 0.85, { rate: 1.6 }); son('chest_open', 0.4, { rate: 1.4 }); son('necro_death', 0.6, { rate: 1.5 });
    S.cameras.main.flash(160, 160, 255, 190);
    if (vivo(boss)) {
      const d = Math.max(1, Math.round(boss.maxHp / 8));
      boss.hp = Math.max(1, boss.hp - d);
      S.createFloatingText(boss.x, boss.y - 70, '-' + d + '  ' + r._rb.n.toUpperCase() + ' SE QUIEBRA', 0xa7f3d0);
      const e = boss._rbEstelas && boss._rbEstelas.pop();
      if (e) S.tweens.add({ targets: e, scale: 3, alpha: 0, duration: 420, onComplete: () => e.destroy() });
      if (boss.hpBar && boss.hpBar.update) try { boss.hpBar.update(); } catch (er) {}
    }
    if (Object.keys(b.rotas).length >= 4) romperAura(S, boss); else S.updateObjective && S.updateObjective();
  };
  const romperAura = (S, boss) => {
    if (!vivo(boss) || !boss._rbAura) return;
    boss._rbAura = false;
    if (boss._rbHalo) { const h = boss._rbHalo; boss._rbHalo = null; S.tweens.killTweensOf(h); S.tweens.add({ targets: h, scaleX: 3, scaleY: 3, alpha: 0, duration: 500, onComplete: () => h.destroy() }); }
    boss.hp = Math.min(boss.hp, Math.round(boss.maxHp * 0.5));
    const F = boss._ckFases || (boss._ckFases = {}); F.velo0 = true;       // (ck_jefes_fases.js: el velo de la mitad ya no)
    boss.setAlpha(1); boss.clearTint();
    (boss._rbEstelas || []).forEach(c => c.destroy()); boss._rbEstelas = [];
    S.cameras.main.flash(400, 200, 255, 210); S.cameras.main.shake(700, 0.01);
    son('necro_death', 0.9, { rate: 0.8 }); son('ck_f_impacto', 0.7);
    S.createFloatingText(boss.x, boss.y - 80, '¡EL AURA SE ROMPE! ¡Ahora sí se le puede pegar!', 0xfde68a);
    boss.state = 'chase';
    S.updateObjective && S.updateObjective();
    delete boss._ckEspVio; boss._ckEspCd = {};                               // los especiales nuevos arrancan a mitad de su espera
    // la segunda parte: se mueve, pega de cerca y tira lo suyo (ck_jefes_especiales.js elige uno al azar de los que sirven)
    // se mueve más (camina más rápido y el hechizo de lejos sólo a 170 px: se acerca), y el paso de niebla si estás lejos
    try { const d = boss.def; boss.def = Object.assign({}, d, { speed: Math.round((d.speed || 55) * 1.35), ranged: d.ranged ? Object.assign({}, d.ranged, { range: 170 }) : d.ranged }); } catch (e) {}
    // (las manos de la tumba de ck_jefes_pixelfx.js si están; si no, las de acá)
    try {
      const ES = window.CK_ESPECIALES;
      if (ES && ES.PLAN && ES.HACER) {
        ES.HACER.ck_manos = manos; ES.HACER.ck_niebla = niebla;
        const B = baseN(ES).slice(); if (!B.some(f => /manos/.test(f[0]))) B.push(['ck_manos', 7000, 70, 420]);
        ES.PLAN.necromancer = B.concat([['ck_niebla', 8500, 190, 700], ['tierra', 6500, 0, 90]]);
      }
    } catch (e) {}
  };
  // los especiales que el Nigromante ya traía (los de ck_jefes_pixelfx.js), sin los que se suman acá
  let BASE_N = null;
  const baseN = ES => {
    if (!BASE_N || !BASE_N.length) { const L = (ES.PLAN.necromancer || []).filter(f => !/^ck_|^tierra$/.test(f[0])); if (L.length || !BASE_N) BASE_N = L; }
    return BASE_N;
  };
  // el paso de niebla: se deshace en humo verde y aparece al lado tuyo
  const niebla = (S, e) => {
    if (!vivo(e) || !S.player || !e.body) return;
    e._ckEsp = S.time.now; e.setVelocity(0, 0);
    const humo = (x, y) => {
      for (let i = 0; i < 12; i++) {
        const luz = !(i % 3), c = S.add.circle(x + R(-18, 18), y + R(-30, 10), R(6, 12), luz ? 0x9dffb0 : 0x3d5a45, luz ? 0.4 : 0.55).setDepth(e.depth + 1);
        if (luz) c.setBlendMode(Phaser.BlendModes.ADD);
        S.tweens.add({ targets: c, y: c.y - R(10, 30), scale: R(1.6, 2.4), alpha: 0, duration: R(450, 750), onComplete: () => c.destroy() });
      }
    };
    son('necro_cast', 0.6, { rate: 1.5 }); son('ck_fantasma_susurro', 0.4, { rate: 1.2 });
    humo(e.x, e.y);
    S.tweens.add({ targets: e, alpha: 0, duration: 220, onComplete: () => {
      if (!vivo(e) || !S.player) return;
      const h = pies(S), lado = Math.random() < 0.5 ? -1 : 1, dy = e.body.bottom - e.y;
      let x = h.x + lado * 64, y = h.y;
      try { const G = S.navGrid(true), c = S.navNearestCell(G, x, y, 10); if (c) { x = G.x + c[0] * 8 + 4; y = G.y + c[1] * 8 + 4; } } catch (er) {}
      e.body.reset(x, y - dy); e.setFlipX(h.x < x);
      humo(e.x, e.y); S.tweens.add({ targets: e, alpha: 1, duration: 260 });
      S.time.delayedCall(300, () => { if (vivo(e)) { e._ckEsp = 0; e.state = 'chase'; } });
    } });
  };
  // las manos de la tumba: tres avisos en el piso (donde estás y al lado) y salen manos de hueso; si seguís ahí, duele
  const manos = (S, e) => {
    if (!vivo(e) || !S.player) return;
    const FX = window.CK_JEFES_FX, h = pies(S), AV = 900, Rr = 30;
    e.setVelocity && e.setVelocity(0, 0); e._ckEsp = S.time.now;
    try { if (S.anims.exists('necromancer_attack2')) e.play('necromancer_attack2', true); } catch (er) {}
    S.createFloatingText(e.x, e.y - 70, '¡LEVÁNTENSE!', 0xa7f3d0);
    son('necro_cast', 0.7, { rate: 0.9 }); son('ck_fantasma_susurro', 0.5);
    const lug = [[h.x, h.y], [h.x + R(-70, -40), h.y + R(-30, 30)], [h.x + R(40, 70), h.y + R(-30, 30)]];
    lug.forEach(([x, y], i) => S.time.delayedCall(i * 120, () => {
      if (FX && FX.zona) FX.zona(S, x, y, Rr, 0x5dff8a, AV);
      else { const g = S.add.ellipse(x, y, Rr * 2, Rr * 1.24, 0x5dff8a, 0.25).setDepth(9); S.tweens.add({ targets: g, alpha: 0.5, duration: AV, onComplete: () => g.destroy() }); }
      S.time.delayedCall(AV, () => {
        if (!S.player) return;
        mano(S, x, y);
        const p = pies(S), dx = (p.x - x) / Rr, dy = (p.y - y) / (Rr * 0.62);
        if (dx * dx + dy * dy < 1) { S.damagePlayer(e.def.damage || e.def.dmg || 1); S.createFloatingText(p.x, p.y - 50, '¡Te agarran los muertos!', 0xa7f3d0); }
      });
    }));
    S.time.delayedCall(450, () => { if (vivo(e)) { e._ckEsp = 0; e.state = 'chase'; } });
  };
  const mano = (S, x, y) => {
    son('bone_hit', 0.55, { rate: R(0.7, 1), minGap: 60 });
    const g = S.add.graphics().setDepth(y + 2), HU = 0xd8d2bc, OS = 0x2a2622;
    // tierra que se abre
    const t = S.add.ellipse(x, y, 34, 12, 0x2b2418, 0.85).setDepth(y - 1);
    [[-9, 0, -16, -26], [-3, 0, -4, -32], [3, 0, 6, -30], [9, 0, 16, -22], [-12, 2, -22, -10]].forEach(([x0, y0, x1, y1]) => {
      g.lineStyle(6, OS, 1); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokePath();
      g.lineStyle(3, HU, 1); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokePath();
    });
    g.fillStyle(OS, 1); g.fillRect(-11, -6, 22, 10); g.fillStyle(HU, 1); g.fillRect(-9, -5, 18, 7);
    g.setPosition(x, y + 26); g.setScale(1, 0.2);
    S.tweens.add({ targets: g, y: y + 2, scaleY: 1, duration: 160, ease: 'Back.easeOut' });
    S.tweens.add({ targets: g, y: y + 30, scaleY: 0.2, alpha: 0, delay: 700, duration: 300, ease: 'Quad.easeIn', onComplete: () => g.destroy() });
    S.tweens.add({ targets: t, alpha: 0, delay: 900, duration: 400, onComplete: () => t.destroy() });
    for (let i = 0; i < 5; i++) { const c = S.add.circle(x + R(-14, 14), y + R(-3, 3), R(2, 3.5), 0x5a4a34, 0.9).setDepth(y + 3); S.tweens.add({ targets: c, x: c.x + R(-16, 16), y: c.y - R(8, 18), alpha: 0, duration: R(380, 600), onComplete: () => c.destroy() }); }
  };

  // ------------------------------------------------------------------ enganches
  const a0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = a0 ? a0.apply(this, arguments) : undefined;
    try { const S = this; ponerArte(S); S._rbPiso = {}; S._rbRel = []; presOk(S); if (ZONAS.indexOf(zona(S)) >= 0) S.time.delayedCall(350, () => armarBosque(S)); } catch (e) { console.warn('[reliquias]', e); }
    return r;
  };
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      const S = this, z = zona(S); if (!S.player || !S.player.body) return r;
      if (ZONAS.indexOf(z) >= 0 && st(S)) {
        const s = st(S), b = bv(s), a = area(S), p = pies(S), libre = !S.dialogOpen && !S._overlay && !S._ckEscena && !S.isDead;
        // juntar lo que está en el piso
        Object.keys(S._rbPiso || {}).forEach(id => { const o = S._rbPiso[id]; if (o && o.sp.active && libre && S.time.now > o.t0 && Math.hypot(p.x - o.x, (p.y - o.y) * 1.4) < 20) juntar(S, o); });
        if (activo(S)) {
          if (!S._rbT || S.time.now > S._rbT) {
            S._rbT = S.time.now + 200;
            pista(S);
            // el anillo de hongos: pisar el centro
            const Q = SITIO.anillo;
            if (z === ZB && libre && !(b.bosque && b.bosque.anillo) && !(b.halladas && b.halladas.anillo) && Math.hypot(p.x - (a.x + Q.x), (p.y - (a.y + Q.y)) * 1.3) < Q.r) despertar(S, 'anillo');
            // las peleas: cuando no queda ninguno del lugar, la reliquia
            ['corona', 'anillo', 'espada'].forEach(id => {
              if (ZONA_DE[id] !== z || !(b.bosque && b.bosque[id] === 'pelea')) return;
              const L = S.enemies.getChildren().filter(e => vivo(e) && e._rbSitio === id);
              if (!L.length && S.time.now - (S['_rbVio_' + id] || 0) > 1500) { S['_rbVio_' + id] = 0; if (S['_rbHubo_' + id]) { S['_rbHubo_' + id] = false; if (id === 'espada') presOk(S); const c = SITIO[id].cae; soltar(S, id, (S['_rbX_' + id] || a.x + c[0]), (S['_rbY_' + id] || a.y + c[1])); } }
              else if (L.length) { S['_rbVio_' + id] = S.time.now; S['_rbHubo_' + id] = true; if (id === 'espada') { S._rbX_espada = L[0].x; S._rbY_espada = L[0].body ? L[0].body.bottom : L[0].y; } }
            });
            // la tumba del Rey Niño
            (S._rbLapidas || []).forEach(t => {
              if (!t.roto || t._rbHecha) return; t._rbHecha = true;
              const base = baseDe(t.key), x = (t.caja.x0 + t.caja.x1) / 2, y = t.caja.y1;
              ponerPiso(S, base);
              if (LAPIDAS[base] === 'sonajero') { if (!(b.halladas && b.halladas.sonajero)) soltar(S, 'sonajero', x, y + 12); return; }
              if (Math.random() < 0.5) { const T = window.CK_TRAMPAS; if (T && T.disparar) T.disparar(S, { x, y: y + 4, trampa: 'veneno' }); S.createFloatingText(x, y - 40, '¡Veneno de tumba!', 0x86efac); }
              else { traer(S, 'skeleton', x, y + 20, null); S.createFloatingText(x, y - 40, '¡No estaba vacía!', 0xd9f99d); }
            });
          }
          // los carteles de T
          let txt = null;
          const cerca = id => { const Q = SITIO[id]; return ZONA_DE[id] === z && Math.hypot(p.x - (a.x + Q.x), (p.y - (a.y + Q.y)) * 1.3) < Q.r; };
          ['corona', 'espada', 'sonajero'].forEach(id => { if (!txt && libre && cerca(id) && !(b.bosque && b.bosque[id]) && !(b.halladas && b.halladas[id])) txt = id; });
          S._rbCerca = txt;
        } else {
          S._rbCerca = null;
          if (!S._rbT || S.time.now > S._rbT) { S._rbT = S.time.now + 300; (S._rbLapidas || []).forEach(t => { if (t.roto && !t._rbHecha) { t._rbHecha = true; ponerPiso(S, baseDe(t.key)); } }); }
        }
      }
      // el cementerio: el Nigromante con el aura
      if (z === ZCM && S.enemies) {
        const boss = S.enemies.getChildren().find(e => vivo(e) && e.type === 'necromancer' && e._rbAura);
        if (boss) {
          const c = boss._rbCentro; boss.setVelocity && boss.setVelocity(0, 0);
          if (boss._rbHalo) boss._rbHalo.setPosition(boss.x, boss.body ? boss.body.bottom - 4 : boss.y + 30);
          if (c && (Math.abs(boss.x - c.x) > 2 || Math.abs(boss.y - c.y) > 2) && boss.body) boss.body.reset(c.x, c.y);
          try { if (!boss.isAttacking && boss.anims.currentAnim && boss.anims.currentAnim.key === 'necromancer_walk') boss.play('necromancer_idle'); } catch (er) {}   // quieto, sin caminar en el lugar
          const t = S.time.now / 600;
          (boss._rbEstelas || []).forEach((o, i) => {
            const an = t + i * Math.PI / 2, x = boss.x + Math.cos(an) * 34, y = boss.y - 10 + Math.sin(an) * 14;
            o.setPosition(x, y).setDepth(Math.sin(an) > 0 ? boss.depth + 2 : boss.depth - 1);
            if (Math.random() < 0.25) { const q = S.add.circle(x, y, 2.5, 0x9dffb6, 0.7).setBlendMode(Phaser.BlendModes.ADD).setDepth(o.depth); S.tweens.add({ targets: q, alpha: 0, scale: 0.3, duration: 360, onComplete: () => q.destroy() }); }
          });
          (S._rbRel || []).forEach(q => { if (q.roto && !q._rbHecha) { q._rbHecha = true; quebrar(S, boss, q); } });
        }
      }
    } catch (e) { if (!P._rbErr) { P._rbErr = 1; console.warn('[reliquias]', e); } }
    return r;
  };
  const i0 = P.interact;
  P.interact = function () {
    try {
      if (this._rbCerca && ZONAS.indexOf(zona(this)) >= 0 && activo(this) && !this.dialogOpen && !this._ckEscena) { const id = this._rbCerca; this._rbCerca = null; despertar(this, id); return; }
    } catch (e) {}
    return i0.apply(this, arguments);
  };
  // con el aura, los golpes no entran (ni los grandes)
  const de0 = P.damageEnemy;
  P.damageEnemy = function (enemy) {
    if (enemy && enemy._rbAura && !enemy.isDead) {
      const now = this.time.now;
      if (now > (enemy._rbAviso || 0)) { enemy._rbAviso = now + 900; this.createFloatingText(enemy.x, enemy.y - 46, '¡EL AURA DE LAS RELIQUIAS!', 0xa7f3d0); son('necro_cast', 0.4, { rate: 1.7, minGap: 300 }); }
      return;
    }
    return de0.apply(this, arguments);
  };
  // el objetivo en el bosque (y, en el cementerio, mientras dura el aura)
  const ob0 = P.updateObjective;
  P.updateObjective = function () {
    const r = ob0.apply(this, arguments);
    try {
      const S = this, s = st(S);
      if (s && zona(S) === ZCM && S.enemies && S.enemies.getChildren().some(e => vivo(e) && e._rbAura)) {
        const el = document.querySelector('#ck-objective .ck-obj-text');
        if (el) el.textContent = 'El aura de las reliquias lo hace inmortal: rompé las reliquias de las estatuas (' + Object.keys(bv(s).rotas || {}).length + ' de 4 rotas)';
        return r;
      }
      if (!s || ZONAS.indexOf(zona(S)) < 0 || !activo(S) || (s.step || 0) !== 6 || bv(s).puzzle) return r;
      const el = document.querySelector('#ck-objective .ck-obj-text'); if (!el) return r;
      const n = halladas(s);
      el.textContent = n >= 4 ? 'Las cuatro reliquias: llevalas al círculo del Cementerio Real'
        : 'Las reliquias de los reyes (' + n + ' de 4): lo hueco y el baile del Bosque, el guardián del Cementerio y el niño de la capilla';
    } catch (e) {}
    return r;
  };
  window.CK_RELIQUIAS_BOSQUE = { ARTE, PISO, SITIO, NOMBRE, ZONA_DE, manos, niebla, invocar, aura, romperAura, soltar, despertar };
})();
