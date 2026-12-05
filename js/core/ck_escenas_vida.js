'use strict';
/* La vida de las escenas: música según el momento, golpes de efecto, pasos y diálogos con más ida y vuelta (25/11, pedido
   del dueño: "faltan sonidos para los momentos que acompañen al sentimiento; extendé un poco más los diálogos en las
   animaciones para más interacción entre los personajes, que tiren chistes o gags o que intimiden acorde a su rol y
   personalidad, que no sólo se termine; en la parte de sonidos también me refiero a la música, con énfasis: buscá
   referencias de cómo y cuál música poner para los momentos de cinemática; también foley y demás").
   Cómo se hizo (las referencias: un tema para cada emoción y para los villanos, el leitmotiv, como en los RPG clásicos; la
   música cambia cuando cambia lo que se siente, no a cada frase, y un golpe corto marca las revelaciones):
   - LA MÚSICA DE LAS ESCENAS (sólo mientras corre una escena, CK_ESCENA.correr): según quién habla y qué dice, la música
     pasa a uno de cinco temas (ElevenLabs, en assets/Music/, en bucle):
     · cine_amenaza: el tema de los villanos (metales graves, tambores lentos, coro sin palabras): Varek, Grushak, Gorvak,
       Malakar, Azrath, Garra Negra, los mercenarios, y el Rey Aldric y Sir Gaspar en el Capítulo 3; o una amenaza.
     · cine_triste: cello, arpa y piano (pérdidas, traiciones, despedidas).
     · cine_heroico: cornos y timbales (victorias, juramentos, "¡larga vida!").
     · cine_misterio: celesta y arpa (el Sello, runas, portales, reliquias, el Maestre Eloy explicando).
     · tension (el de siempre): alertas, emboscadas, "¿oíste eso?".
     Cambia como mucho cada 5 s (para que no salte), con el fundido de siempre, y al terminar la escena vuelve sola la del
     lugar (o la del jefe, si empieza la pelea).
   - LOS GOLPES DE EFECTO: al entrar el tema de un villano, un golpe grave (ck_golpe_drama); al entrar uno triste, una
     frase corta de piano (ck_sting_triste); al heroico, una fanfarria (ck_fanfarria); los chistes, con su "wah-wah"
     (ck_sting_comico) o las risas de la gente (ck_risas).
   - LOS PASOS: los personajes que caminan en las escenas suenan (armadura para soldados y el rey; piedra, madera o pasto
     según el lugar), más fuerte cuanto más cerca de la cámara.
   - MÁS DIÁLOGO: después de ciertas frases de las escenas siguen un par de líneas más: Bruno y sus muchachos, Urso y su
     abuela, Eloy y su "café", el Rey burlándose, Varek y Grushak intimidando… (EXTRA, abajo; cada una una vez por partida).
   Va al final (después de ck_lecturas_anim.js). Borrar su línea de index.html deja las escenas como antes.
   (25/11, v2, nota 36 del dueño en el Salón del Trono: "cuando salen los textos suena música de pelea, cuidado con eso, o sea
   los textos de las elipsis de las cinemáticas"):
   - LOS CARTELES SOBRE NEGRO ("Esa misma tarde…", "Esa noche, en la Taberna…"): mientras están, la música no cambia (antes,
     al cambiar de lugar por debajo, entraba la del Camino, la del castillo o la de pelea) y baja a la mitad; si no venía un
     tema de escena, suena el de misterio, suave. Al irse el cartel sigue la del lugar.
   - En el juicio el Rey ya no trae el tema de los villanos (es el acusado): sólo antes del juicio.
   (nota 24) Urso, más serio: sus líneas de más ya no hacen chistes. */
/* (29/11) la línea del Rey ahora dice "el héroe de Valcairn" (ck_capitulo3.js v13): se reconoce con los dos textos. */
(function () {
  if (typeof MainGameScene === 'undefined' || !window.CK_ESCENA) return;
  const P = MainGameScene.prototype, E = window.CK_ESCENA;
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const f = S => { const s = st(S); return (s && s.flags) || {}; };
  const heroe = S => { const h = (typeof HEROES !== 'undefined' && (HEROES[S.playerHero] || HEROES.soldier)) || { name: 'HÉROE' }; return h.name.charAt(0) + h.name.slice(1).toLowerCase(); };
  const ELOY = S => { const k = window.CK_ELOY && window.CK_ELOY.tex; return k && S.textures.exists(k) ? k : 'npc6_villager'; };
  const TEMAS = ['cine_triste', 'cine_heroico', 'cine_amenaza', 'cine_misterio', 'tension'];

  // ================================================================== la música según el momento
  const precargar = S => {
    if (P._cineCarga || typeof music === 'undefined' || !music.audioElements) return;
    P._cineCarga = true;
    TEMAS.forEach(n => {
      if (music.audioElements[n] !== undefined) return;
      const a = new Audio('assets/Music/' + n + '.mp3');
      a.loop = true; a.preload = 'auto'; a.volume = music.enabled ? music.volume : 0;
      a.addEventListener('error', () => { if (music.audioElements[n] === a) music.audioElements[n] = null; });
      a.addEventListener('canplaythrough', () => { if (S && S._zoneMusic === n && music.currentTrack !== n && S.playZoneMusic) S.playZoneMusic(n); });
      music.audioElements[n] = a;
    });
  };
  const VILLANOS = /Varek|Nigromante|Grushak|Caudillo|Gorvak|Malakar|Brujo|Azrath|Garra Negra|Mercenario|Voz del Sello|Demonio/i;
  const MOODS = [
    ['cine_heroico', null, /¡larga vida|¡viva |¡vivan|victoria|lo logramos|ganamos|caballero de valcairn|dama de valcairn|¡por valcairn|está a salvo|en paz|lo venciste|lo vencimos|libres?!/i],
    ['cine_amenaza', null, /vas a morir|te voy a|aplast|arderás|ardés|tu fin|tus huesos|esclav|cadáver|nadie sale|¡a él!|¡mátenlo|morirás|de rodillas|me obedece/i],
    ['cine_triste', null, /lo siento|perdón|murió|murieron|perdimos|llor|lágrim|adiós|nunca más|tumba|encadenad|me tiraste|traición|traicion|quemaron|ardió|ya no está|enterr|pobre /i],
    ['tension', null, /¡cuidado|¡alto|¡rápido|¡corran|se acerca|¿oíste|¡ahí vienen|emboscada|¡guardias|¡alerta|escuchá/i],
    ['cine_misterio', /Eloy|Oswin|Espectro|Fantasma|Voz\b/i, /portal|el sello|runa|reliquia|magia|cristal|profec|antigu|hechiz|libro de|tres llaves|la puerta/i]
  ];
  const moodDe = (S, nombre, lineas) => {
    const n = String(nombre || ''), t = (lineas || []).join(' '), F = f(S), c3 = (F.c3 || 0) >= 1;
    if (/¡larga vida|¡viva /i.test(t)) return 'cine_heroico';
    if (VILLANOS.test(n) || (c3 && (F.c3 || 0) < 9 && /Rey Aldric|Sir Gaspar/.test(n) && !F.cap3_fin)) return 'cine_amenaza';   // (v2) en el juicio, no
    for (const [m, quien, que] of MOODS) if ((quien && quien.test(n)) || que.test(t)) return m;
    return null;
  };
  const GOLPE = { cine_amenaza: ['ck_golpe_drama', 0.5], cine_triste: ['ck_sting_triste', 0.45], cine_heroico: ['ck_fanfarria', 0.4] };
  const ponerMood = (S, m) => {
    const c = S._ckCine; if (!c || !m || c.mood === m) return;
    const now = S.time.now; if (c.mood && now - c.t < 5000) return;
    c.mood = m; c.t = now;
    const g = GOLPE[m]; if (g && now > (c.golpe || 0)) { c.golpe = now + 8000; son(g[0], g[1]); }
  };
  // (v2) los carteles sobre negro de las elipsis
  const ELIPSIS = ['.ck-final-cartel', '#ck-lb-negro', '#ck-pro-negro'];
  const enElipsis = () => ELIPSIS.some(q => { const el = document.querySelector(q); return el && el.isConnected && parseFloat(getComputedStyle(el).opacity || '0') > 0.25; });
  const bajar = (S, si) => {
    try {
      const el = music.audioElements && music.audioElements[music.currentTrack]; if (!el) return;
      if (si) { if (!S._ckElipVol) S._ckElipVol = true; el.volume = (music.enabled ? music.volume : 0) * 0.5; }
      else if (S._ckElipVol) { S._ckElipVol = false; el.volume = music.enabled ? music.volume : 0; }
    } catch (e) {}
  };
  const m0 = P.musicForZone;
  P.musicForZone = function () {
    const r = m0.apply(this, arguments);
    // (v2) durante un cartel de elipsis: la música que venía (o la de misterio), más baja
    if (enElipsis()) {
      precargar(this);
      if (!this._ckElip) this._ckElip = /^cine_/.test(this._zoneMusic || '') ? this._zoneMusic : 'cine_misterio';
      bajar(this, true);
      return this._ckElip;
    }
    if (this._ckElip) { this._ckElip = null; bajar(this, false); }
    const c = this._ckCine;
    if (c && c.mood && (this._ckEscena || this.time.now < (c.hasta || 0))) return c.mood;
    // (25/11, nota 29: "hay música y sonidos que se pisan, que se respete el timing de las cinemáticas") mientras la escena
    // todavía no eligió su tema, sigue el que venía sonando (antes entraba y salía la de pelea por los enemigos de atrás)
    if (c && this._ckEscena && !c.mood && c.hold && music.audioElements && music.audioElements[c.hold]) return c.hold;
    return r;
  };
  const c0 = E.correr;
  E.correr = function (S) {
    // (nota 29) una escena que sigue enseguida de otra (la caída y el ritual) conserva el tema; si no, guarda el que sonaba
    try {
      precargar(S);
      const v = S._ckCine, sigue = v && v.mood && S.time.now < (v.hasta || 0) + 1000;
      if (!v || (!S._ckEscena && !sigue)) S._ckCine = { mood: null, t: 0, hold: (typeof music !== 'undefined' && music.currentTrack) || null };
      else if (!S._ckEscena && sigue) v.hasta = 0;
    } catch (e) {}
    const r = c0.apply(this, arguments);
    Promise.resolve(r).then(() => {
      const c = S._ckCine; if (!c) return;
      c.hasta = S.time.now + 1500;
      S.time.delayedCall(1700, () => { if (S._ckCine === c && !S._ckEscena) S._ckCine = null; });
    });
    return r;
  };

  // ================================================================== los pasos
  const PIEDRA = /castle\.(?!road)|salon|trono|muralla|mazmorra|cementerio|capilla|cripta|fortaleza|coliseo|cueva|galer|sello|torre|calabozo/i;   // (04/12) + la muralla
  const MADERA = /aposentos|biblioteca|library|taberna|posada|casa|choza|establo|carpa/i;
  const pasoDe = (S, sp) => {
    const k = (sp.texture && sp.texture.key) || '', z = (S.currentZoneKey && S.currentZoneKey()) || '';
    if (/^g_|knight|templar|lancer|king|soldier/.test(k)) return ['ck_paso_armadura', 0.12];
    if (MADERA.test(z)) return [Math.random() < 0.5 ? 'step_wood1' : 'step_wood2', 0.16];
    if (PIEDRA.test(z)) return ['step_stone1', 0.15];
    return [Math.random() < 0.5 ? 'step_grass1' : 'step_grass2', 0.14];
  };
  const ca0 = E.caminar;
  E.caminar = function (S, sp, x, y, vel) {
    const r = ca0.apply(this, arguments);
    try {
      if (sp && sp.active && S._ckEscena) {
        const cada = Math.max(240, Math.min(520, 16000 / (vel || 42))), t0 = S.time.now;
        const ev = S.time.addEvent({ delay: cada, loop: true, callback: () => {
          if (!sp.active || S.time.now - t0 > 20000) { ev.remove(); return; }
          const v = S.cameras.main.worldView; if (!v.contains(sp.x, sp.y)) return;
          // (nota 29) con muchos caminando a la vez los pasos tapaban los golpes: como mucho uno cada 110 ms entre todos
          const ya = S.time.now; if (ya - (S._ckPasoT || 0) < 110) return; S._ckPasoT = ya;
          const [k, vol] = pasoDe(S, sp), cx = v.centerX, d = Math.min(1, Math.abs(sp.x - cx) / (v.width * 0.6));
          son(k, vol * (1 - d * 0.6), { rate: 0.9 + Math.random() * 0.2, minGap: 60 });
        } });
        Promise.resolve(r).then(() => ev.remove());
      }
    } catch (e) {}
    return r;
  };

  // ================================================================== más diálogo
  // { id, quien, linea (el comienzo de la primera línea), son (al terminar esa), luego: S => [[nombre, líneas, cara, sonido]] }
  const BRUNO = 'g_knight_idle', ELIA = 'npc8_villager', REY = 'king_idle';
  const EXTRA = [
    { id: 'bruno_carpa', quien: /Capitán Bruno/, linea: /^Ayudame a salir de esta carpa/, luego: S => [
      [heroe(S), ['Despacio, Capitán. Recién le sacaron una flecha.']],
      ['Capitán Bruno', ['Me sacaron cosas peores. Una vez, una muela. Con la tenaza del herrero.', 'Y el herrero tenía hipo.'], BRUNO, 'ck_sting_comico']] },
    { id: 'bruno_noche', quien: /Capitán Bruno/, linea: /^Esta noche dormimos acá/, luego: S => [
      ['Capitán Bruno', ['…Y el que ronque duerme con los caballos. Lo digo por vos, Tomás.'], BRUNO],
      ['Soldado Tomás', ['¡Yo no ronco, Capitán!'], 'g_templar_idle'],
      ['Capitán Bruno', ['Los caballos opinan distinto.'], BRUNO, 'ck_risas']] },
    { id: 'bruno_gorak', quien: /Capitán Bruno/, linea: /^¡Quietos! ¡Bajen las lanzas!/, luego: S => [
      ['Soldado', ['¿Un orco… de los nuestros, Capitán?'], 'g_templar_idle'],
      ['Capitán Bruno', ['Me salvó el pellejo dos veces. A vos, ninguna.', 'Bajá. Esa. Lanza.'], BRUNO]] },
    { id: 'bruno_despiertos', quien: /Capitán Bruno/, linea: /^Y si algo vuelve a salir de ahí abajo/, luego: S => [
      ['Maestre Eloy', ['Despiertos y con café, Capitán.'], ELOY(S)],
      ['Capitán Bruno', ['¿Qué es "café"?'], BRUNO],
      ['Maestre Eloy', ['Un invento del sur. Amargo, negro y te deja sin dormir. Te va a encantar.'], ELOY(S), 'ck_risas']] },
    { id: 'eloy_medio', quien: /Maestre Eloy/, linea: /^Parate ahí, en el medio/, luego: S => [
      [heroe(S), ['¿Esto duele?']],
      ['Maestre Eloy', ['A mí no.'], ELOY(S), 'ck_sting_comico']] },
    { id: 'grushak_basta', quien: /Grushak, el Caudillo/, linea: /^¡BASTA!/, luego: S => [
      ['Grushak, el Caudillo', ['Mirá a tu alrededor, humano. Cada piedra de esta fortaleza la levantaron mis abuelos sobre los huesos de los tuyos.', 'Vos vas a ser una piedra más.'], null, 'ck_golpe_drama']] },
    { id: 'varek_cruzar', quien: /Varek/, linea: /^¿Sabés cuánto me costó cruzar\?/, luego: S => [
      ['Varek, el Nigromante', ['Y venís con tu espadita a pedirme que me vaya. Qué ternura.', 'Cuando termine, vas a cuidar la puerta de mi cementerio. Para siempre. Sin cansarte nunca.'], null, 'ck_golpe_drama']] },
    { id: 'rey_heroe', quien: /Rey Aldric/, linea: /^Mírenlo\. El "héroe" de(l Roble| Valcairn)/, luego: S => [
      ['Rey Aldric', ['Lindo uniforme de mandadero. ¿Te lo plancha tu madre?'], REY],
      ['Capitán Bruno', ['(…respirá, Bruno. Respirá.)'], BRUNO, 'ck_sting_comico']] },
    { id: 'rey_agradece', quien: /Rey Aldric/, linea: /^Y el reino te lo agradece\. Yo no/, luego: S => [
      ['Rey Aldric', ['Los héroes son útiles mientras duran. Después son estatuas… o tumbas.', 'Elegí rápido cuál querés ser.'], REY, 'ck_golpe_drama']] },
    { id: 'rey_guardias', quien: /Rey Aldric/, linea: /^¡¿Quién anda ahí\?!/, luego: S => [
      [heroe(S), ['Los guardias están ocupados, Majestad. Afuera, con la gente que usted mandó quemar.']],
      ['Rey Aldric', ['…'], REY, 'ck_golpe_drama']] },
    { id: 'gaspar_deuda', quien: /Sir Gaspar/, linea: /^Gracias… gracias\. Te debo la vida/, luego: S => [
      ['Sir Gaspar', ['Y yo no me olvido de las deudas. Las cobro… digo, las pago. Las pago, claro.'], null, 'ck_sting_comico']] },
    // (v2, nota 24: Urso más serio, sin chistes)
    { id: 'urso_oiste', quien: /^Urso/, linea: /^¿Oíste eso\?/, luego: S => [
      ['Urso', ['Cuando el bosque se calla así, es porque algo grande está escuchando.']],
      [heroe(S), ['¿Estás listo?']],
      ['Urso', ['Hace tres inviernos que estoy listo.']]] },
    { id: 'urso_juntos', quien: /^Urso/, linea: /^Juntos, humano/, luego: S => [
      ['Urso', ['No te separes de mí. Sus lobos atacan por los costados.']]] },
    { id: 'elia_venciste', quien: /Princesa Elia/, linea: /^¡Lo venciste!/, luego: S => [
      ['Princesa Elia', ['Ahí adentro no pasa el tiempo. Me puse a contar las grietas del piso: cuatrocientas doce.'], ELIA],
      ['Princesa Elia', ['Cuatrocientas trece, con la que hiciste recién.'], ELIA, 'ck_sting_comico']] },
    { id: 'elia_tiraste', quien: /Princesa Elia/, linea: /^Me tiraste al portal, padre/, son: 'ck_sting_triste', luego: S => [] },
    { id: 'rey_hija', quien: /Rey Aldric/, linea: /^Hija… ¡hija! Estás viva/, son: 'ck_suspiro', luego: S => [] }
  ];
  const d0 = E.dialogo;
  E.dialogo = async function (S, nombre, lineas, cara) {
    try { if (S && S._ckCine && S._ckEscena) ponerMood(S, moodDe(S, nombre, lineas)); } catch (e) {}
    const r = await d0.apply(this, arguments);
    try {
      if (!S || !S._ckEscena || !lineas || !lineas.length) return r;
      const x = EXTRA.find(q => q.quien.test(String(nombre || '')) && q.linea.test(String(lineas[0])));
      if (!x) return r;
      const F = f(S), hechos = F.ck_extras || (F.ck_extras = {});
      if (hechos[x.id]) return r;
      hechos[x.id] = 1;
      if (x.son) son(x.son, 0.5);
      for (const [q, l, c, s2] of x.luego(S)) {
        try { if (S._ckCine) ponerMood(S, moodDe(S, q, l)); } catch (e) {}
        await d0.call(this, S, q, l, c || undefined);
        if (s2) son(s2, s2 === 'ck_risas' ? 0.45 : 0.5);
      }
    } catch (e) { console.warn('[escenas]', e); }
    return r;
  };

  // el tema de la escena se carga apenas arranca el juego
  const u0 = P.update;
  P.update = function () { const r = u0.apply(this, arguments); if (!P._cineCarga) try { precargar(this); } catch (e) {} return r; };
  window.CK_ESCENAS_VIDA = { EXTRA, MOODS, moodDe, TEMAS };
})();
