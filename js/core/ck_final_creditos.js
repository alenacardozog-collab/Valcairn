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
/* (03/12, v5, pedido del dueño: "me faltan los créditos: colocá la música que creamos en algunas canciones con nombre
   referente al juego; es un juego de Alen Cardozo, como creador, director y guionista; colocá también todo lo que se
   implementó"): los créditos completos, por partes. Alen Cardozo (creador, director y guionista); cómo se hizo (motor,
   editor, programación); el arte (PixelLab, Google Flow, pixelfx, los packs); la BANDA SONORA, 21 temas hechos con
   ElevenLabs Music, cada uno con un nombre del juego y dónde suena (tipo 'm'); voces y sonidos; letras; los héroes, el
   reino y los enemigos (los 18 jefes con su título). Lo que todavía falta saber (los autores de los packs de itch.io y de
   la letra Pixuf, quiénes probaron el juego, los agradecimientos) va en FALTA con el texto vacío: lo vacío no sale en
   pantalla; al completarlo, aparece. Los créditos duran lo que la canción (hasta 145 s) y suben a la velocidad de la v4.
   Y (mismo día: "mejorá el cartel que sale al final de cuántos monstruos matamos y demás, hacelo más acorde a la estética
   del juego"): el resumen es una ventana como la de pausa (marco de piedra y madera con pergamino, la cinta "✦ FIN DE LA
   AVENTURA ✦", el retrato del héroe en su arco de piedra, las cifras con su ícono y su cinta, la crónica en tinta y botones
   de piedra). Los créditos usan la letra del juego (CK Grenze) y "Saltar" es una tabla de madera. */
/* (03/12, v6, del dueño: "también usé Antigravity y Gemini Neon y Argon, también algunos assets de itch.io"): en Programación,
   Google Antigravity con Gemini 4 Neon y Gemini 4 Argon; en Arte, "Packs de pixel art de itch.io" (los nombres y autores de
   cada pack siguen en FALTA, y salen debajo cuando se completan). */
/* (03/12, v7, del dueño: "cambiá los nombres de las canciones, no lo hagas tan genérico"): los temas llevan nombres del
   juego (Ruy y su fogata, el Molle de San Roque, las velas negras de Varek, el escudo de Gorvak, la torre del oeste de
   Bruno, la sonrisa de Sir Gaspar, la Reina Elia…) y se suman dos: el de los villanos y el del Sello (23 en total). */
/* (03/12, v8, el dueño mandó el video del fondo, hecho en Gemini: "quitale el sonido y poné los créditos, el video ponelo en
   buena calidad y blurealo un poco"): assets/creditos/fondo_creditos.webm (VP9, 1280×720, 24 cuadros, 8,5 s, sin sonido,
   desenfoque suave). El video original no cerraba el ciclo (la niebla, las hojas y las luciérnagas saltaban al volver a
   empezar): se le fundió el último segundo y medio con el primero, así el bucle no tiene corte. El original quedó en
   trabajo/creditos_video. El video se dibuja suave (no pixelado: estaba desenfocado y a otro tamaño que la pantalla). */
/* (03/12, v9, del dueño: "cuando suben los créditos, donde dice 'Valcairn, una historia del reino de Valcairn', poné sólo
   'Valcairn, una historia de Alen Cardozo'; después ya agregá lo demás"): los créditos abren con VALCAIRN y "Una historia de
   Alen Cardozo", solos en la pantalla (un espacio de 60 % de la pantalla antes de lo demás, tipo 'gg'); sin el "Un juego
   de" que repetía lo mismo. Sigue "Creador, director y guionista". */
/* (03/12, v10) el pack de los personajes 100×100 es el "Tiny RPG Character Asset Pack", de Zerie (itch.io): sale en Arte,
   debajo de "Packs de pixel art de itch.io". */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const sonar = (k, v, o) => { try { if (typeof sfx !== 'undefined') return sfx.fx(k, v, o); } catch (e) {} return false; };
  const raiz = () => document.fullscreenElement || document.getElementById('game-wrapper') || document.body;
  const FONDO = 'assets/creditos/fondo_creditos';
  const nombreHeroe = S => { const h = (typeof HEROES !== 'undefined' && (HEROES[S.playerHero] || HEROES.soldier)) || { name: 'HÉROE' }; return h.name.charAt(0) + h.name.slice(1).toLowerCase(); };
  const dama = S => S.playerHero === 'swordsman';

  // ------------------------------------------------------------------ lo que dicen los créditos
  // (v5) para completar: lo que tenga el texto vacío no sale (poné el nombre entre las comillas y aparece en los créditos)
  const FALTA = {
    packPersonajes: 'Tiny RPG Character Asset Pack, de Zerie',   // (v10) los personajes 100×100 (soldados, orcos, esqueletos, bestias)
    packMago: '',                // el pack "Wizard" (Horos y sus hechizos)
    packAldeanos: '',            // "Minifolks Villagers" (los aldeanos, el noble, la princesa)
    packMapa: '',                // el tileset de afuera (edificios, suelo, árboles, rocas, agua)
    packMuebles: '',             // los muebles y materiales de adentro (32×32)
    packUI: '',                  // los marcos, barras y el pergamino de la interfaz (si es comprado)
    letraPixuf: '',              // el autor de la letra Pixuf
    pruebas: [],                 // quiénes probaron el juego: ['Nombre', 'Nombre']
    gracias: []                  // agradecimientos especiales: ['A mi familia', '…']
  };
  // la banda sonora: los temas hechos con ElevenLabs Music para el juego, con su nombre y dónde suenan
  const TEMAS = [   // (v7) nombres del juego (los personajes, los lugares y lo que pasa ahí), no genéricos
    ['El Juramento de Valcairn', 'los créditos, después del nombramiento'],          // creditos_valcairn
    ['Fuegos sobre el Roble', 'la fiesta de bienvenida en la Aldea del Roble'],       // fiesta
    ['La Fogata de Ruy', 'el Camino al Castillo'],                                   // camino
    ['A la Sombra del Molle', 'San Roque del Molle'],                                // pueblo_1 y pueblo_2
    ['Donde Arden las Velas Negras', 'el bosque del Nigromante'],                    // bosque_norte
    ['Noche de Ritual en el Monolito', 'el campamento del Capítulo 3'],              // tension
    ['La Guardia del Capitán Bruno', 'las peleas en las tierras del reino'],         // combate
    ['Los Tambores del Caudillo', 'las Tierras Orcas, el Pueblo y la Fortaleza'],    // orcos
    ['Ni un Paso Atrás en el Sendero', 'la batalla junto a Bruno contra los orcos'], // batalla_orca
    ['Rugen las Gradas del Coliseo', 'el Coliseo Orco'],                             // coliseo
    ['Huesos en la Fosa', 'la cueva de Garra Negra'],                                // cueva
    ['Zarpazo de Garra Negra', 'la pelea con el Señor de los osos'],                 // jefe_garra
    ['La Cacería de Ulrak y Colmillo', 'Kragmor, Ulrak y los huargos'],              // jefe_bestia
    ['El Escudo de Gorvak', 'Gorvak, Grushak y los campeones orcos'],                // jefe_orco
    ['Réquiem para Varek', 'el Nigromante y el Gran Esqueleto'],                     // jefe_muerto
    ['Azrath Abre el Abismo', 'Malakar, Azrath y los demonios'],                     // jefe_demonio
    ['Meteoros sobre el Jardín Real', 'el castillo invadido por los demonios'],      // guerra_castillo
    ['El Cuerno de la Torre del Oeste', 'Bruno y sus hombres llegan a la muralla'],  // refuerzos
    ['El Castillo Todavía Arde', 'el castillo después de la pelea'],                 // castillo_tension
    ['La Sonrisa de Sir Gaspar', 'el tema de los villanos'],                         // cine_amenaza
    ['Las Cuatro Reliquias de los Reyes', 'el Sello, las runas y los portales'],     // cine_misterio
    ['Lo que Quedó de Brumavieja', 'las escenas tristes'],                           // cine_triste
    ['Larga Vida a la Reina Elia', 'las victorias']                                  // cine_heroico
  ];
  const AUTOR = 'Alen Cardozo';
  const CREDITOS = () => {
    const L = [['t', 'VALCAIRN'], ['s', 'Una historia de ' + AUTOR], ['gg'],          // (v9) solos en la pantalla
      ['c', 'Creador, director y guionista'], ['n', AUTOR], ['g'],
      ['c', 'Hecho con'], ['n', 'Phaser 3 (motor del juego, licencia MIT)'], ['n', 'El Taller de Valcairn, el editor de mapas del juego'],
      ['g'], ['c', 'Programación'], ['n', 'Claude, de Anthropic'], ['n', 'Google Antigravity'], ['p', 'con Gemini 4 Neon y Gemini 4 Argon'],
      ['p', 'con la dirección de ' + AUTOR],
      ['g'], ['c', 'Arte'], ['n', 'Pixel art, personajes y animaciones con PixelLab'], ['n', 'Mapas, ilustraciones y pantallas de carga con Google Flow'],
      ['p', 'imágenes con Nano Banana Pro · videos con Veo'], ['n', 'Efectos de luz, fuego y magia: pixelfx'], ['p', 'de Patch y Hugo Duprez (licencia MIT)'],
      ['n', 'Packs de pixel art de itch.io']];
    [FALTA.packPersonajes, FALTA.packMago, FALTA.packAldeanos, FALTA.packMapa, FALTA.packMuebles, FALTA.packUI].forEach(x => { if (x) L.push(['p', x]); });   // (v10) chicos, debajo
    L.push(['g'], ['c', 'Banda sonora original'], ['p', 'compuesta con ElevenLabs Music']);
    TEMAS.forEach(([n, d]) => L.push(['m', '«' + n + '»', d]));
    L.push(['g'], ['c', 'Voces y sonidos'], ['n', 'ElevenLabs'], ['p', 'las voces de los personajes, el relato de la intro y los efectos de sonido'],
      ['g'], ['c', 'Letras'], ['n', 'Grenze, de Omnibus-Type'], ['n', 'Pirata One e Italianno'], ['p', 'licencia OFL']);
    if (FALTA.letraPixuf) L.push(['n', 'Pixuf, de ' + FALTA.letraPixuf]);
    L.push(['g'], ['c', 'Los héroes'], ['n', 'Lancent, el soldado'], ['n', 'Horos, el mago'], ['n', 'Aby, la espadachina'], ['n', 'Gork, el orco'],
      ['n', 'Urso, el último de su manada'],
      ['g'], ['c', 'El reino'], ['n', 'Elia, la princesa (y después, la reina)'], ['n', 'El Rey Aldric'], ['n', 'La Reina Elara'],
      ['n', 'El Capitán Bruno'], ['n', 'El Maestre Eloy'], ['n', 'Mira, la hija del mercader'], ['n', 'Gorak, el Desterrado'],
      ['n', 'Pipo, el paje del Rey'], ['n', 'Ruy, el buhonero'], ['n', 'Tobías, el ermitaño'], ['n', 'Doña Rosa, la posadera'],
      ['n', 'Juana, Nina, Don Rufino y los vecinos de la Aldea del Roble'],
      ['g'], ['c', 'Elenco de criaturas'], ['n', 'Varek, el Nigromante'], ['p', 'Señor de la Niebla'],
      ['n', 'Sir Gaspar'], ['p', 'Señor de los mercenarios'], ['n', 'Morvane'], ['p', 'El Caballero Negro'],
      ['n', 'Grushak'], ['p', 'Caudillo de los clanes'], ['n', 'Gorvak'], ['p', 'Campeón del Coliseo'],
      ['n', 'Garra Negra'], ['p', 'Señor de los osos'], ['n', 'Kragmor'], ['p', 'La Bestia de las Fosas'],
      ['n', 'Ulrak y Colmillo'], ['p', 'cazadores de huargos'], ['n', 'El Gran Esqueleto'], ['p', 'Guardián del Cementerio'],
      ['n', 'Malakar'], ['p', 'El Brujo del Sello'], ['n', 'Orbath'], ['p', 'El Ojo del Portal'], ['n', 'Fauces'], ['p', 'El Sabueso Mayor'],
      ['n', 'Seravel'], ['p', 'La Segadora'], ['n', 'Taurax'], ['p', 'El Minotauro de Brasa'], ['n', 'Gromm'], ['p', 'El Martillo del Abismo'],
      ['n', 'Brasagor'], ['p', 'El Gólem de Brasa'], ['n', 'Azrath'], ['p', 'El Rey Demonio']);   // (04/12) sin "los que no nos dejaron dormir" ni lo de los limos: el elenco y, al final, el agradecimiento
    const pr = (FALTA.pruebas || []).filter(Boolean), gr = (FALTA.gracias || []).filter(Boolean);
    if (pr.length) { L.push(['g'], ['c', 'Probaron el juego']); pr.forEach(x => L.push(['n', x])); }
    if (gr.length) { L.push(['g'], ['c', 'Agradecimientos especiales']); gr.forEach(x => L.push(['n', x])); }
    L.push(['g'], ['g'], ['t2', 'Gracias por jugar'], ['s', AUTOR]);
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
  // (v5) las piezas de la interfaz del juego (ck_ui_castillo.js)
  const arte = n => (window.CK_UI2_ARTE && window.CK_UI2_ARTE[n] ? 'url("' + window.CK_UI2_ARTE[n] + '")' : 'none');
  const css = () => {
    if (document.getElementById('ck-cred-css')) return;
    const x = document.createElement('style'); x.id = 'ck-cred-css';
    x.textContent = `#ck-cred{position:fixed;inset:0;z-index:100000;background:#000;overflow:hidden;opacity:0;transition:opacity 1s;font-family:var(--ck2-f,'CK Grenze'),Grenze,Georgia,serif;color:#f3e6c8}
      #ck-cred.on{opacity:1}
      #ck-cred .fondo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;image-rendering:pixelated;opacity:0;transition:opacity 2s}
      #ck-cred .fondo.on{opacity:.75}
      #ck-cred video.fondo{image-rendering:auto}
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
      #ck-cred .rollo .gg{height:60vh}
      #ck-cred .rollo .p{font-size:15px;font-style:italic;color:#cdb68d;margin-top:0}
      #ck-cred .rollo .m{font-size:20px;color:#f3e6c8;margin-top:8px;text-shadow:0 2px 0 rgba(0,0,0,.6)}
      #ck-cred .rollo .m small{display:block;font-size:14px;font-style:italic;color:#b9a27a;margin-top:-1px}
      #ck-cred .saltar{position:absolute;right:max(16px,env(safe-area-inset-right,0px));bottom:16px;font:700 15px var(--ck2-f,'CK Grenze'),Georgia,serif;color:#f3e6c8;background:rgba(0,0,0,.45);
        border:1px solid #8a6a38;border-radius:6px;padding:6px 14px;cursor:pointer;opacity:.85}
      body.ck-ui2 #ck-cred .saltar{padding:2px 12px 4px !important}
      #ck-cred .saltar:hover{opacity:1}
      #ck-cred .res{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;opacity:0;transition:opacity 1s;pointer-events:none}
      #ck-cred .res.on{opacity:1;pointer-events:auto}
      @keyframes ckcVentana{from{opacity:0;transform:translateY(22px) scale(.96)}to{opacity:1;transform:none}}
      #ck-cred .res .ckc-win{width:min(720px,100%);max-height:calc(100% - 4px);overflow-y:auto;box-sizing:border-box;padding:10px 30px 16px !important;text-align:center;
        background-color:#e2c596;animation:ckcVentana .6s cubic-bezier(.2,.9,.3,1.12) both}
      #ck-cred .res.on .ckc-win{animation-play-state:running}
      #ck-cred .ckc-cinta{display:inline-block;font:700 13px var(--ck2-f,'CK Grenze'),serif;letter-spacing:2px;color:#2e1d14;line-height:1;padding:0 6px;
        border-style:solid;border-color:transparent;border-width:8px 40px 8px 16px;border-image:${arte('cinta')} 4 20 4 8 fill / 8px 40px 8px 16px stretch;image-rendering:pixelated}
      body #ck-cred .ckc-win h3{margin:6px 0 2px !important;font-size:32px !important}
      body #ck-cred .ckc-win p.sub{margin:4px 0 12px !important;font-size:18px !important;font-style:italic;color:#4a3020 !important}
      body #ck-cred .ckc-win .ck2-pausa{margin:4px 0 36px;gap:20px}
      body #ck-cred .ckc-win .ck2-arco{width:132px;height:193px}
      body #ck-cred .ckc-win .ck2-atrs{gap:10px 12px}
      body #ck-cred .ckc-win .ck2-atr .t span{font-size:24px;padding-left:12px}
      body #ck-cred .ckc-win .ck2-atr:last-child:nth-child(odd){grid-column:1 / -1;justify-self:center}
      #ck-cred .ckc-win .ck2-atr i.marcado{box-sizing:border-box;background-color:#3a2418;background-position:center;background-size:40px 38px;background-repeat:no-repeat;
        border:3px solid #2b1a10;box-shadow:inset 0 0 0 3px #7a5434}
      #ck-cred .ckc-cron{margin:0 0 14px;padding:10px 4px 0;border-top:2px solid rgba(90,58,30,.45);text-align:left}
      body #ck-cred .ckc-cron h4{margin:0 0 6px !important;text-align:center;font-size:18px !important;color:#6b2414 !important;letter-spacing:1px}
      #ck-cred .ckc-cron ul{list-style:none;margin:0;padding:0;columns:2 260px;column-gap:22px;font-size:16px;line-height:1.35;color:#2e1d14}
      #ck-cred .ckc-cron li{position:relative;padding:0 0 6px 18px;break-inside:avoid}
      #ck-cred .ckc-cron li:before{content:'';position:absolute;left:2px;top:6px;width:7px;height:7px;background:#7a2418;transform:rotate(45deg);box-shadow:0 0 0 1px #e9c27a}
      #ck-cred .ckc-bot{display:flex;gap:16px;justify-content:center;flex-wrap:wrap}
      body #ck-cred .ckc-bot button{min-width:230px;min-height:46px;padding:0 8px 2px !important;font-size:18px !important;letter-spacing:1px !important;cursor:pointer}
      body #ck-cred .ckc-bot button:focus-visible{outline:none;filter:brightness(1.18) drop-shadow(0 0 8px rgba(255,214,130,.7)) !important}
      body:not(.ck-ui2) #ck-cred .ckc-win{border:4px solid #4a3324;color:#2e1d14}
      body:not(.ck-ui2) #ck-cred .ckc-bot button{background:#2e2522;color:#f3ead9;border:2px solid #8a7a6a;padding:8px 18px}`;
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
      <button type="button" class="saltar ck2-tabla" hidden>Saltar ›</button><div class="res"></div>`;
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
    saltarAhora = () => { if (!d.querySelector('.res.on')) saltar(); };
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
      // (v5) 'm' = un tema de la banda sonora (nombre y, abajo, dónde suena); lo vacío no sale
      r.innerHTML = CREDITOS().filter(([k, t]) => k === 'g' || k === 'gg' || t).map(([k, t, u]) => k === 'g' || k === 'gg' ? `<div class="${k}"></div>`
        : k === 'm' ? `<div class="m">${esc(t)}${u ? `<small>${esc(u)}</small>` : ''}</div>` : `<div class="${k}">${esc(t)}</div>`).join('');
      // (v4) más rápido (antes alto / 22); (v5) hasta 145 s, lo que dura la canción, así la lista larga no se apura
      const alto = r.offsetHeight + d.offsetHeight, dur = Math.max(40, Math.min(145, Math.round(alto / 34)));
      r.style.transition = `transform ${dur}s linear`;
      requestAnimationFrame(() => requestAnimationFrame(() => { r.style.transform = `translateY(-${alto}px)`; }));
      await esperar(dur * 1000 + 300);
    }
    // 3. el resumen
    btn.hidden = true;
    const r2 = d.querySelector('.rollo'); r2.style.transition = 'opacity .8s'; r2.style.opacity = '0';
    const s = S.story || {}, fl = s.flags || {};
    // (v5) la ventana del juego: retrato en su arco, las cifras con ícono y cinta, la crónica y botones de piedra
    const H0 = (typeof HEROES !== 'undefined' && (HEROES[S.playerHero] || HEROES.soldier)) || {};
    // el retrato y el ícono de monedas, los mismos de la pausa (ck_pausa2.js) si están
    const caraP = document.querySelector('#pause-modal .ck2-arco img.cara'), caraH = document.getElementById('hud-portrait-img');
    const cara = (caraP && caraP.getAttribute('src')) || (caraH && caraH.getAttribute('src')) || H0.portrait || '';
    const icMon = (() => { const i = document.querySelector('#pause-modal [data-k="monedas"]'), e = i && i.closest('.ck2-atr'), q = e && e.querySelector('i'); return q && q.style.backgroundImage || ''; })();
    const ic = (n, marcado) => `<i class="${marcado ? 'marcado' : ''}" style="background-image:${(n === 'monedas' ? icMon || arte('atr_inteligencia') : arte(n)).replace(/"/g, "'")}"></i>`;
    const stat = (icono, marcado, n, v) => `<div class="ck2-atr">${ic(icono, marcado)}<div class="t"><b>${esc(n)}</b><span>${esc(v)}</span></div></div>`;
    const lg = logros();
    const res = d.querySelector('.res');
    res.innerHTML = `<div class="ck-win ckc-win"><div class="ckc-cinta">✦ FIN DE LA AVENTURA ✦</div>
      <h3>Lo que hiciste en Valcairn</h3>
      <p class="sub">${esc((dama(S) ? 'Dama ' : 'Sir ') + nombreHeroe(S))}, ${dama(S) ? 'Dama' : 'Caballero'} de Valcairn</p>
      <div class="ck2-pausa"><div class="ck2-arco"><span class="fondo"></span><img class="cara${caraP && caraP.classList.contains('chica') ? ' chica' : ''}" alt="" src="${esc(cara)}"><span class="marco"></span><span class="nombre">${esc(nombreHeroe(S))}</span></div>
        <div class="ck2-atrs">${stat('ic_espada', true, 'BESTIAS', fl.bestias || S.kills || 0)}${stat('atr_fuerza', false, 'NIVEL', s.level || 1)}
          ${stat('monedas', false, 'MONEDAS', s.coins || 0)}${stat('ic_libro', true, 'TIEMPO', duracion(jugado(S)))}${lg ? stat('ic_escudo', true, 'LOGROS', lg) : ''}</div></div>
      <div class="ckc-cron"><h4>Tu crónica</h4><ul>${HECHOS(S).map(h => `<li>${esc(h)}</li>`).join('')}</ul></div>
      <div class="ckc-bot"><button type="button" class="b1 ck2-piedra">VOLVER AL REINO</button>${S.returnToStartMenu ? '<button type="button" class="b2 ck2-piedra">MENÚ PRINCIPAL</button>' : ''}</div></div>`;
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
  // (v5) Escape: el juego lo toma antes para cerrar su ventana abierta (extras.js, closeOverlay) y con los créditos fallaba
  // (no hay una ventana "creditos"): ahora salta los créditos, como Enter
  let saltarAhora = null;
  try {
    const P1 = MainGameScene.prototype, co0 = P1.closeOverlay;
    if (co0 && !co0._ckCred) { P1.closeOverlay = function () { if (this._overlay === 'creditos') { if (saltarAhora) saltarAhora(); return; } return co0.apply(this, arguments); }; P1.closeOverlay._ckCred = true; }
  } catch (e) {}
  window.CK_CREDITOS = { mostrar, CREDITOS, HECHOS, FONDO, FALTA, TEMAS, AUTOR };
})();
