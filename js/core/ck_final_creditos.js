'use strict';
/* El FIN, los créditos y el resumen (24/11, pedido del dueño: "cuando terminemos el juego nos dirá FIN; arreglá el cartel del
   final donde dirá FIN y aparecerán los créditos con una canción final, y un fondo de pantalla animado en loop que luego haré
   para los créditos; luego de que pasen, poner el cartel de todo lo que hicimos durante el juego y si queremos volver al mapa
   a jugar").
   Lo llama ck_final.js v3 al terminar el epílogo (window.CK_CREDITOS.mostrar). Tres partes, sobre la pantalla:
   1. EL FIN: "FIN" grande, dorado, que entra letra por letra con su brillo, y "Valcairn" debajo. Empieza la canción final
      (assets/Music/creditos.mp3, ElevenLabs: balada medieval que crece hasta un final heroico y se apaga en paz).
   2. LOS CRÉDITOS: suben despacio, al ritmo de la canción (quien hizo el juego, con qué, los personajes). "Saltar ›" (o Esc /
      Enter) pasa al resumen.
      EL FONDO ANIMADO: si existe assets/creditos/fondo_creditos.webm (o .mp4), se pasa en loop, sin sonido, detrás de los
      créditos; si no, assets/creditos/fondo_creditos.webp (o .gif). Mientras no esté, uno dibujado acá: el cielo de noche
      sobre el castillo, con estrellas que titilan y luciérnagas.
   3. EL RESUMEN, "LO QUE HICISTE EN VALCAIRN": el tiempo jugado, bestias, monedas, nivel y logros; los jefes vencidos y
      las decisiones (Urso, Sir Gaspar, el destino del Rey…), según lo que se jugó. Botones: "Volver al reino" (se sigue
      jugando, con el reino en paz) y "Menú principal".
   Va después de ck_final.js. Sin este archivo, el final muestra el cartel de FIN de antes. */
/* (29/11) el reino es Valcairn (antes, "Una historia del Reino del Roble"). */
/* (29/11, v3, pedido del dueño: "colocale una música a los créditos finales, algo más emotivo y medieval, inspirado en la onda
   del juego"): canción nueva, assets/Music/creditos_valcairn.mp3 (ElevenLabs, 2:29, instrumental): laúd y arpa solos con una
   melodía agridulce, se suman flauta dulce y chelo, crece con cuerdas, coro sin palabras y un tambor hasta un final heroico y
   vuelve a calmarse con laúd y arpa. Otro nombre de archivo para que el navegador no toque la vieja (creditos.mp3 queda).
   Original en trabajo/nuevos_flow/sonidos_16. */
/* (30/11, v4, nota 2 de notas_para_corregir (11).json: "haz que la música del final sea otra exclusivamente para el cierre, no cuando
   nos nombran dama sino cuando salen los créditos… y los créditos que suban un poco más rápido"): la canción de los créditos no
   llegaba a sonar (la música del Gran Salón la pisaba al instante y quedaba la del nombramiento o la del castillo); ahora suena
   desde el FIN hasta que se cierra el resumen. Los créditos suben un 50 % más rápido. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const sonar = (k, v, o) => { try { if (typeof sfx !== 'undefined') return sfx.fx(k, v, o); } catch (e) {} return false; };
  const raiz = () => document.fullscreenElement || document.getElementById('game-wrapper') || document.body;
  const FONDO = 'assets/creditos/fondo_creditos';
  const nombreHeroe = S => { const h = (typeof HEROES !== 'undefined' && (HEROES[S.playerHero] || HEROES.soldier)) || { name: 'HÉROE' }; return h.name.charAt(0) + h.name.slice(1).toLowerCase(); };
  const dama = S => S.playerHero === 'swordsman';

  // ------------------------------------------------------------------ lo que dicen los créditos
  const CREDITOS = () => {
    const base = (window.CK_FINAL && window.CK_FINAL.CREDITOS) || [];
    const L = [['t', 'VALCAIRN'], ['s', 'Una historia del reino de Valcairn'], ['g']];
    base.forEach(([a, b]) => { if (a) L.push(['c', a], ['n', b]); });
    L.push(['g'], ['c', 'Música'], ['n', 'ElevenLabs Music'], ['n', '"Valcairn", la canción de los créditos'],
      ['g'], ['c', 'Los héroes'], ['n', 'Lancent, el soldado'], ['n', 'Horos, el guerrero'], ['n', 'Aby, la espadachina'], ['n', 'Urso, el último de su manada'],
      ['g'], ['c', 'El reino'], ['n', 'Elia, la princesa (y después, la reina)'], ['n', 'El Capitán Bruno'], ['n', 'El Maestre Eloy'], ['n', 'El Rey Aldric'],
      ['n', 'La Reina Elara'], ['n', 'Juana, Nina, Don Rufino y los vecinos de la Aldea'],
      ['g'], ['c', 'Los que no nos dejaron dormir'], ['n', 'Varek, el Nigromante'], ['n', 'Grushak, el Caudillo'], ['n', 'Gorvak y sus legiones'],
      ['n', 'Garra Negra'], ['n', 'Malakar, el Brujo del Sello'], ['n', 'Azrath, el Rey Demonio'],
      ['g'], ['c', 'Y'], ['n', 'cada limo, murciélago y esqueleto que cayó en el camino'],
      ['g'], ['g'], ['t2', 'Gracias por jugar']);
    return L;
  };

  // ------------------------------------------------------------------ lo que se hizo
  const duracion = seg => { seg = Math.max(0, Math.round(seg || 0)); const h = Math.floor(seg / 3600), m = Math.floor((seg % 3600) / 60); return h ? `${h} h ${m} min` : `${m} min`; };
  const jugado = S => {
    try { const PA = window.CK_PARTIDAS, i = PA && PA.activa(); const slot = i !== null && i !== undefined ? PA.leer()[i] : null; return (slot && slot.tiempo || 0) + (S._ckJugado || 0); }
    catch (e) { return S._ckJugado || 0; }
  };
  const logros = () => { try { const L = window.CK_LOGROS; if (L && L.LOGROS && L.datos) return Object.keys(L.datos().hechos || {}).length + ' / ' + L.LOGROS.length; } catch (e) {} return ''; };
  const HECHOS = S => {
    const f = (S.story && S.story.flags) || {}, H = [];
    const si = (c, t) => { if (c) H.push(t); };
    si(f.boss_necromancer, 'Sellaste a Varek, el Nigromante, con las cuatro reliquias de los reyes');
    const bo = f.batalla_orca; si(bo && bo.n, 'Defendiste el Sendero junto a Bruno: ' + ((bo && bo.n) || 0) + ' orcos caídos');
    si(f.oso_garra, 'Venciste a Garra Negra en la Fosa');
    si(f.urso_bando === 'si' || f.urso_bando === true || f.urso_bando === 1, 'Urso se sumó a tu bando');
    si(f.urso_bando === 'no' || f.urso_bando === 0, 'Urso siguió su camino (pero sigue en el Libro de Héroes)');
    si(f.grushak, 'Venciste a Grushak, el Caudillo, en el Coliseo');
    const mz = f.mz || {}; si(mz.brujo, 'Venciste a Malakar, el Brujo del Sello'); si(mz.demonio, 'Venciste a Azrath, el Rey Demonio, en el Abismo');
    si(f.gaspar_fin === 'derrotado', 'Le ganaste a Sir Gaspar (lo mandaron a limpiar los establos)');
    si(f.gaspar_fin === 'perdonado', 'Perdonaste a Sir Gaspar (dicen que cruzó la frontera orca a pie)');
    si(f.rey_destino === 'humillado', 'El Rey Aldric vaga sin corona por el reino, pidiendo pan');
    si(f.rey_destino === 'destierro', 'El Rey Aldric fue desterrado del reino');
    H.push((dama(S) ? 'Sos Dama' : 'Sos Caballero') + ' de Valcairn');
    return H;
  };

  // ------------------------------------------------------------------ estilos
  const css = () => {
    if (document.getElementById('ck-cred-css')) return;
    const x = document.createElement('style'); x.id = 'ck-cred-css';
    x.textContent = `#ck-cred{position:fixed;inset:0;z-index:100000;background:#000;overflow:hidden;opacity:0;transition:opacity 1s;font-family:Grenze,Georgia,serif;color:#f3e6c8}
      #ck-cred.on{opacity:1}
      #ck-cred .fondo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;image-rendering:pixelated;opacity:0;transition:opacity 2s}
      #ck-cred .fondo.on{opacity:.75}
      #ck-cred .vel{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,.15),rgba(0,0,0,.75));pointer-events:none}
      #ck-cred .fin{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:opacity 1.2s}
      #ck-cred .fin h1{margin:0;font-size:min(26vw,170px);letter-spacing:.12em;line-height:1;background:linear-gradient(180deg,#fff6d0 0%,#ffd77a 45%,#b07a28 100%);
        -webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 18px rgba(255,200,90,.45)) drop-shadow(0 4px 0 #4a3010)}
      #ck-cred .fin h1 span{display:inline-block;opacity:0;transform:translateY(30px) scale(1.6);transition:opacity .9s,transform 1.1s cubic-bezier(.2,.9,.3,1.2)}
      #ck-cred .fin h1 span.on{opacity:1;transform:none}
      #ck-cred .fin p{margin:10px 0 0;font-size:min(5vw,26px);letter-spacing:.35em;color:#e8c98a;opacity:0;transition:opacity 1.4s}
      #ck-cred .fin p.on{opacity:1}
      #ck-cred .rollo{position:absolute;left:0;right:0;top:100%;text-align:center;padding:0 16px;will-change:transform}
      #ck-cred .rollo .t{font-size:min(10vw,58px);letter-spacing:.14em;color:#ffd77a;text-shadow:0 0 18px rgba(255,200,90,.4),0 3px 0 #4a3010}
      #ck-cred .rollo .t2{font-size:min(8vw,40px);color:#ffe9b0;text-shadow:0 0 14px rgba(255,200,90,.4)}
      #ck-cred .rollo .s{font-style:italic;color:#d9c39a;font-size:20px;margin-top:4px}
      #ck-cred .rollo .c{margin-top:26px;font-size:15px;letter-spacing:.28em;text-transform:uppercase;color:#b9a27a}
      #ck-cred .rollo .n{font-size:22px;color:#f3e6c8;margin-top:4px;text-shadow:0 2px 0 rgba(0,0,0,.6)}
      #ck-cred .rollo .g{height:46px}
      #ck-cred .saltar{position:absolute;right:max(16px,env(safe-area-inset-right,0px));bottom:16px;font:600 15px Grenze,Georgia,serif;color:#f3e6c8;background:rgba(0,0,0,.45);
        border:1px solid #8a6a38;border-radius:6px;padding:6px 14px;cursor:pointer;opacity:.75}
      #ck-cred .saltar:hover{opacity:1}
      #ck-cred .res{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;opacity:0;transition:opacity 1s;pointer-events:none}
      #ck-cred .res.on{opacity:1;pointer-events:auto}
      #ck-cred .res .c{width:min(660px,100%);max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;padding:24px 28px 20px;background:linear-gradient(180deg,rgba(58,38,20,.96),rgba(30,18,8,.97));
        border:3px solid #b08a48;border-radius:8px;box-shadow:0 18px 60px rgba(0,0,0,.7);text-align:center}
      #ck-cred .res h2{margin:0;font-size:30px;color:#ffd77a;letter-spacing:.08em;text-shadow:0 2px 0 #6b4a1c}
      #ck-cred .res .sub{margin:4px 0 16px;color:#d9c39a;font-style:italic}
      #ck-cred .res .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:10px;margin:0 0 16px}
      #ck-cred .res .stats div{background:rgba(0,0,0,.28);border:1px solid #6b5230;border-radius:6px;padding:8px 6px}
      #ck-cred .res .stats b{display:block;font-size:21px;color:#ffe9b0}
      #ck-cred .res .stats span{font-size:13px;color:#cdb68d}
      #ck-cred .res ul{list-style:none;margin:0 0 18px;padding:12px 0 0;border-top:1px solid #6b5230;text-align:left;font-size:16px;line-height:1.55;color:#ecdcb8}
      #ck-cred .res li{padding-left:22px;position:relative}
      #ck-cred .res li:before{content:'✦';position:absolute;left:2px;color:#d9a441}
      #ck-cred .res .bot{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
      #ck-cred .res button{font:600 17px Grenze,Georgia,serif;color:#2a1a0a;background:linear-gradient(180deg,#ffd77a,#d9a441);border:2px solid #6b4a1c;border-radius:6px;padding:8px 22px;cursor:pointer}
      #ck-cred .res button.b2{background:linear-gradient(180deg,#9a8a70,#6b5d48);color:#f3e6c8}`;
    document.head.append(x);
  };

  // ------------------------------------------------------------------ el fondo: el del dueño (video o imagen) o uno dibujado
  const existe = url => new Promise(r => {
    if (/\.(webm|mp4)$/.test(url)) { const v = document.createElement('video'); v.muted = true; v.preload = 'metadata'; v.onloadedmetadata = () => r(true); v.onerror = () => r(false); v.src = url; setTimeout(() => r(false), 2500); }
    else { const i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); i.src = url; setTimeout(() => r(false), 2500); }
  });
  const fondo = async caja => {
    for (const ext of ['webm', 'mp4']) {
      const u = FONDO + '.' + ext;
      if (await existe(u)) { const v = document.createElement('video'); v.className = 'fondo'; v.src = u; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; caja.prepend(v); try { await v.play(); } catch (e) {} return () => v.classList.add('on'); }
    }
    for (const ext of ['webp', 'gif', 'png']) {
      const u = FONDO + '.' + ext;
      if (await existe(u)) { const i = document.createElement('img'); i.className = 'fondo'; i.src = u; caja.prepend(i); return () => i.classList.add('on'); }
    }
    return dibujado(caja);
  };
  // el cielo de noche sobre el castillo (320×180, agrandado a píxeles)
  const dibujado = caja => {
    const W = 320, H = 180, cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'fondo';
    const g = cv.getContext('2d'); caja.prepend(cv);
    let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    const est = Array.from({ length: 90 }, () => ({ x: rnd() * W, y: rnd() * H * 0.62, f: rnd() * 6.28, b: 0.4 + rnd() * 0.6 }));
    const luc = Array.from({ length: 22 }, () => ({ x: rnd() * W, y: 120 + rnd() * 55, f: rnd() * 6.28, v: 0.1 + rnd() * 0.25 }));
    const montes = Array.from({ length: W }, (_, x) => 118 + Math.round(10 * Math.sin(x / 23) + 6 * Math.sin(x / 9 + 1) + 4 * Math.sin(x / 4.3)));
    const colina = Array.from({ length: W }, (_, x) => 140 + Math.round(6 * Math.sin(x / 31 + 2) + 3 * Math.sin(x / 11)));
    let vivo = true, t0 = performance.now();
    const pinta = () => {
      if (!vivo || !cv.isConnected) return;
      const t = (performance.now() - t0) / 1000;
      const cielo = g.createLinearGradient(0, 0, 0, H); cielo.addColorStop(0, '#0a0c24'); cielo.addColorStop(0.55, '#1c1f4a'); cielo.addColorStop(1, '#3a2c4e');
      g.fillStyle = cielo; g.fillRect(0, 0, W, H);
      // luna
      g.fillStyle = 'rgba(255,240,200,.12)'; g.beginPath(); g.arc(252, 40, 22, 0, 7); g.fill();
      g.fillStyle = '#f4ecd0'; g.beginPath(); g.arc(252, 40, 13, 0, 7); g.fill();
      g.fillStyle = '#d8ccaa'; g.fillRect(246, 36, 3, 3); g.fillRect(256, 44, 2, 2);
      est.forEach(s => { const a = s.b * (0.55 + 0.45 * Math.sin(t * 2 + s.f)); g.fillStyle = `rgba(255,250,230,${a.toFixed(2)})`; g.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); });
      // montañas lejanas, el castillo y la colina
      g.fillStyle = '#1a1a3a'; montes.forEach((y, x) => g.fillRect(x, y, 1, H - y));
      g.fillStyle = '#0c0b1c';
      [[118, 92, 16, 40], [134, 104, 52, 28], [186, 88, 16, 44], [150, 80, 20, 52], [204, 100, 10, 32], [102, 104, 12, 30]].forEach(([x, y, w, h]) => g.fillRect(x, y, w, h));
      [[118, 92], [186, 88], [150, 80], [102, 104], [204, 100]].forEach(([x, y]) => { for (let i = 0; i < 3; i++) g.fillRect(x + 1 + i * 5, y - 3, 3, 3); });
      g.fillStyle = '#0c0b1c'; g.beginPath(); g.moveTo(150, 80); g.lineTo(160, 62); g.lineTo(170, 80); g.fill();
      g.fillStyle = '#ffd77a'; [[124, 106], [140, 112], [156, 92], [172, 112], [192, 100], [162, 112]].forEach(([x, y], i) => { if (Math.sin(t * 0.7 + i * 1.7) > -0.6) g.fillRect(x, y, 2, 3); });
      g.fillStyle = '#0a1410'; colina.forEach((y, x) => g.fillRect(x, y, 1, H - y));
      // luciérnagas
      luc.forEach(l => { const x = (l.x + t * 6 * l.v + 4 * Math.sin(t + l.f)) % W, y = l.y + 3 * Math.sin(t * 1.3 + l.f), a = 0.4 + 0.6 * Math.max(0, Math.sin(t * 2.2 + l.f));
        g.fillStyle = `rgba(220,255,140,${(a * 0.35).toFixed(2)})`; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); g.fillStyle = `rgba(240,255,190,${a.toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); });
      requestAnimationFrame(pinta);
    };
    requestAnimationFrame(pinta);
    return () => cv.classList.add('on');
  };

  // ------------------------------------------------------------------ la música
  const musica = (S, n) => {
    try { S._zoneMusic = n; S.playZoneMusic && S.playZoneMusic(n); } catch (e) {}
  };
  // (30/11, v4, nota 2 de notas_para_corregir (11).json: "la música del final que sea otra, exclusivamente para el cierre… cuando
  // salen los créditos"): la canción de los créditos nunca se oía: la música del lugar (castle) la pisaba enseguida. Mientras
  // están los créditos, cualquier pedido de música se vuelve la canción del cierre.
  const CANCION = 'creditos_valcairn';
  const pz0 = P0 => {
    const f0 = P0.playZoneMusic; if (!f0 || f0._ckCred) return;
    P0.playZoneMusic = function (n) {
      if (document.getElementById('ck-cred') && n !== CANCION) { this._zoneMusic = CANCION; return f0.call(this, CANCION); }
      return f0.apply(this, arguments);
    };
    P0.playZoneMusic._ckCred = true;
  };
  const instalarMusica = () => { try { pz0(MainGameScene.prototype); } catch (e) {} };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', instalarMusica); else instalarMusica();
  setTimeout(instalarMusica, 0);
  const volverMusica = S => {
    try { const n = S.musicForZone ? S.musicForZone(S.currentZoneKey ? S.currentZoneKey() : '') : null; if (n) musica(S, n); } catch (e) {}
  };

  // ------------------------------------------------------------------ todo junto
  const mostrar = async (S, o = {}) => {
    if (document.getElementById('ck-cred')) return;
    css();
    const d = document.createElement('div'); d.id = 'ck-cred';
    d.innerHTML = `<div class="vel"></div><div class="fin"><h1>${'FIN'.split('').map(c => `<span>${c}</span>`).join('')}</h1><p>VALCAIRN</p></div><div class="rollo"></div>
      <button type="button" class="saltar" hidden>Saltar ›</button><div class="res"></div>`;
    raiz().append(d);
    S._overlay = 'creditos';
    try { S.physics.pause(); } catch (e) {}
    const prender = fondo(d);
    requestAnimationFrame(() => d.classList.add('on'));
    musica(S, 'creditos_valcairn');                                  // (29/11, v3) la canción nueva
    let saltado = false, fin = null;
    const esperar = ms => new Promise(r => { const t = setTimeout(r, ms); fin = () => { clearTimeout(t); r(); }; });
    const saltar = () => { if (saltado) return; saltado = true; if (fin) fin(); };
    const btn = d.querySelector('.saltar');
    btn.onclick = saltar;
    const tecla = e => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!d.querySelector('.res.on')) saltar(); } };
    document.addEventListener('keydown', tecla, true);
    // 1. el FIN
    await esperar(900);
    d.querySelectorAll('.fin h1 span').forEach((s, i) => setTimeout(() => s.classList.add('on'), i * 420));
    sonar('ck_logro', 0.5, { rate: 0.7 }) || sonar('quest_done', 0.5, { rate: 0.6 });
    setTimeout(() => { const p = d.querySelector('.fin p'); if (p) p.classList.add('on'); }, 1500);
    if (!saltado) await esperar(4600);
    // 2. los créditos, sobre el fondo animado
    const f = d.querySelector('.fin'); f.style.opacity = '0';
    (await prender)();
    btn.hidden = false;
    if (!saltado) {
      const r = d.querySelector('.rollo');
      r.innerHTML = CREDITOS().map(([k, t]) => k === 'g' ? '<div class="g"></div>' : `<div class="${k}">${esc(t)}</div>`).join('');
      const alto = r.offsetHeight + d.offsetHeight, dur = Math.max(40, Math.min(88, Math.round(alto / 34)));   // (v4) más rápido (antes alto / 22, de 60 a 132 s)
      r.style.transition = `transform ${dur}s linear`;
      requestAnimationFrame(() => requestAnimationFrame(() => { r.style.transform = `translateY(-${alto}px)`; }));
      await esperar(dur * 1000 + 300);
    }
    // 3. el resumen
    btn.hidden = true;
    const r2 = d.querySelector('.rollo'); r2.style.transition = 'opacity .8s'; r2.style.opacity = '0';
    const s = S.story || {}, fl = s.flags || {};
    const stat = (v, n) => `<div><b>${esc(v)}</b><span>${esc(n)}</span></div>`;
    const res = d.querySelector('.res');
    res.innerHTML = `<div class="c"><h2>LO QUE HICISTE EN VALCAIRN</h2>
      <div class="sub">${esc((dama(S) ? 'Dama ' : 'Sir ') + nombreHeroe(S))}, ${dama(S) ? 'Dama' : 'Caballero'} de Valcairn</div>
      <div class="stats">${stat(duracion(jugado(S)), 'jugado')}${stat(fl.bestias || S.kills || 0, 'bestias vencidas')}${stat(s.coins || 0, 'monedas')}${stat(s.level || 1, 'nivel')}${logros() ? stat(logros(), 'logros') : ''}</div>
      <ul>${HECHOS(S).map(h => `<li>${esc(h)}</li>`).join('')}</ul>
      <div class="bot"><button type="button" class="b1">Volver al reino</button>${S.returnToStartMenu ? '<button type="button" class="b2">Menú principal</button>' : ''}</div></div>`;
    await new Promise(r => setTimeout(r, saltado ? 100 : 600));
    res.classList.add('on');
    sonar('quest_done', 0.6, { rate: 0.8 });
    await new Promise(r => {
      const cerrar = menu => {
        document.removeEventListener('keydown', tecla, true);
        d.classList.remove('on'); setTimeout(() => d.remove(), 1000);
        if (S._overlay === 'creditos') S._overlay = null;
        try { S.physics.resume(); } catch (e) {}
        if (o.alCerrar) o.alCerrar();
        if (menu) { try { S.returnToStartMenu(); } catch (e) { console.warn('[créditos]', e); } }
        else { volverMusica(S); S.time.delayedCall(900, () => S.player && S.showZoneTitle && S.showZoneTitle('Valcairn', 'El reino está en paz')); }
        r();
      };
      res.querySelector('.b1').onclick = () => cerrar(false);
      const b2 = res.querySelector('.b2'); if (b2) b2.onclick = () => cerrar(true);
    });
  };
  window.CK_CREDITOS = { mostrar, CREDITOS, HECHOS, FONDO };
})();
