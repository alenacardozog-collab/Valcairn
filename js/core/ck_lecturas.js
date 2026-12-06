'use strict';
/* Notas y libros que se abren para leer (11/11, pedidos del dueño: "cuando agarremos notas o libros se abra una nota o libro para
   leer el contenido"; "las notas pueden estar en cofres regados por el mapa y los libros en lugares más habitados o interiores";
   "y siempre dan pistas o información sobre el lore, a veces entre NPC de lo que piensan o cosas así").
   - EL LECTOR: una NOTA es un pergamino suelto con su sello; un LIBRO se abre en dos páginas y se hojea con ← → (o haciendo
     clic en las esquinas), con el ruido de la hoja. T, ENTER o ESC lo cierran. El mundo queda en pausa mientras leés.
   - NOTAS EN LOS COFRES: al abrir un cofre sale una nota. Si el lugar tiene su nota (las de ck_notas.js), sale esa y ya no
     aparece tirada en el piso; si no, sale una de las notas sueltas de abajo (pensamientos de la gente, cartas, listas).
     Las notas del piso que quedan (lugares sin cofres) también se abren en el lector.
   - LIBROS EN LOS INTERIORES: biblioteca, aposentos del Rey, salón del trono, taberna, almacén, herrería y cocina tienen un libro
     apoyado en algún rincón (brilla de vez en cuando hasta que lo leés). T · Leer.
   - LIBROS DE LA HISTORIA: el Libro del Sello y el Códice de las Brumas se abren solos al conseguirlos.
   - Todo lo leído queda en el inventario (M → Inventario → "Notas y libros") para volver a leerlo.
   Se guarda en story.flags.lecturas (leídos), notas_cofre (qué nota salió de qué cofre) y libros_pos.
   Borrar su línea de index.html: las notas vuelven al cuadro de diálogo y los libros nuevos no aparecen. */
/* (29/11) el reino es Valcairn, la princesa es Elia y los tres cristales son los de la historia (el verde, el rojo y la sangre real), sin el "de escarcha" ni las torres de hielo. */
/* (29/11, v4, nota 8 de notas_para_corregir (9).json) los libros que se leen se levantan: al cerrar el lector el libro vuela al
   héroe ("quedó en tu inventario") y ya no vuelve a aparecer en su lugar; se relee desde M → Inventario → "Notas y libros". */
/* (01/12, v5, pedidos del dueño: "las notas que encontramos por el mapa cuando las tomamos no me sale el papel de la nota en
   pantalla como la animación de los libros de códice, tendría que aparecer como la nota en pantalla y que se pueda leer de
   allí, luego estará en el inventario" y "arreglá la animación de cuando encontramos libros con códices, el libro se
   despliega raro, tiene glitch"):
   - LAS NOTAS DEL PISO no abrían el lector: el panel de notas de prueba (ck_notas_prueba.js) también se llama
     window.CK_NOTAS y tapaba al de las notas del mapa, así que acá no se encontraban (y salían en el cuadro de diálogo).
     Ahora se buscan en CK_NOTAS_MAPA (ck_notas.js v2). Abren el papel, quedan en el inventario y cuentan en el total.
   - LA NOTA aparece desplegándose: llega doblada, se abre en dos tiempos y se apoya, con el ruido del papel.
   - EL LIBRO: llega cerrado (la tapa con su título), se suelta y la tapa se abre despacio mientras el libro se corre al
     centro; la cara de adentro de la tapa es la primera página. Antes aparecía de golpe con un rebote.
   - LAS HOJAS: al pasar, la hoja lleva la página que se va de un lado y la que llega del otro (antes era una hoja en blanco,
     la página nueva ya estaba puesta abajo y TODO el libro volvía a aparecer transparente en cada vuelta: el glitch). */
/* (04/12, v7) las notas y los libros ya no van al piso: los pone arriba de un mueble, o adentro de algo que se rompe,
   ck_notas_lugar.js. Acá sólo cambia que la nota de la Casa de la Peste ("Una carta en la mesa servida") no sale del cofre
   del lugar: queda en la mesa (enMesa). */
/* (02/12, v6, pedido: "la animación de los libros al abrirlos está bugueada, no se abren con naturalidad, igual que las
   notas, se despliegan raro"): había DOS animaciones de entrada una encima de la otra: ésta y la de ck_lecturas_anim.js (la
   del 24/11), que le ponía al libro su propia tapa y su propio vuelo desde el héroe, y a la nota su propio desenrollado; las
   dos peleaban por el mismo dibujo (la nota aparecía entera, se volvía a encoger y se abría de nuevo; el libro mostraba dos
   tapas a destiempo). Ahora la entrada es ésta sola (ck_lecturas_anim.js v2 sólo deja las chispitas), y más natural:
   - EL LIBRO sube cerrado y se asienta; la tapa gira de una vez, con una sola curva (antes frenaba en la mitad), mientras el
     libro se corre al centro; su cara de adentro trae la tabla de la tapa con la primera página, así lo de la izquierda
     aparece con la tapa y no de golpe; cuando la tapa se apoya, queda el libro abierto tal cual (1,3 s).
   - LA NOTA llega doblada en cuatro (la mitad de ancho y un tercio de alto); primero se abre a lo ancho, después se
     despliegan los dos pliegues de abajo, uno por vez, con su sombrita de papel, y apoya; el texto aparece al final. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const NM = () => window.CK_NOTAS_MAPA || (window.CK_NOTAS && window.CK_NOTAS.NOTAS ? window.CK_NOTAS : null);   // (v5)
  const ESCENA = () => window.activeGameScene || (window.game && window.game.scene && window.game.scene.scenes.find(s => s.startCampaign));
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fl = s => (s.flags = s.flags || {});

  // ================================================================== los textos
  // notas sueltas: salen de los cofres de los lugares que no tienen nota propia (o cuando la propia ya salió)
  const NOTAS_COFRE = [
    { id: 'nc_mercader', t: 'Carta de un mercader', de: 'Tomás, el mercader', l: [
      '«Mira: si leés esto, ya sé que revolviste el cofre. No vayas al camino del norte. Las caravanas ya ni lo nombran.»',
      '«En la Frontera la sal vale el triple y los soldados pagan con promesas. Si me pasa algo, el libro de cuentas está en el almacén. Ahí también anoté quién me debe.»',
      '«Y no le hagas caso al buhonero Ruy. Dice que vio luces que cantan. Ruy ve de todo después de la tercera jarra.»'] },
    { id: 'nc_guardia', t: 'Pensamientos de un guardia', de: 'un guardia de la muralla', l: [
      'Tercera noche de guardia en la muralla. Desde acá arriba se ve todo el este.',
      'Hay una luz verde, quieta, donde dicen que está el monolito. No parpadea como un fuego. Late, como un corazón.',
      'El Capitán dice que es un fuego de orcos. Yo no le conté que la luz se apagó justo cuando dejé de mirarla.'] },
    { id: 'nc_herrero', t: 'Recibo de la herrería', de: 'Berto, el herrero', l: [
      '«Una (1) llave de hierro negro, para el portón de la Frontera. Encargo de la Corona. Pagada.»',
      'Debajo, con carbón y letra apurada: «Hice UNA sola. El molde lo rompí yo mismo. ¿Entonces de dónde sacó otra el encapuchado que vi salir por el portón?»'] },
    { id: 'nc_aby', t: 'Una carta sin destinatario', de: 'Aby', l: [
      '«No sé a quién le escribo. Capaz a vos, abuela, aunque ya no estés para leer.»',
      '«En Brumavieja la niebla no entró de golpe. Primero se callaron los perros. Después los grillos. Después la gente empezó a caminar dormida hacia el cementerio.»',
      '«Yo no me dormí. Por eso estoy acá. A veces pienso que hubiera sido más fácil.»'] },
    { id: 'nc_gorak', t: 'Marcas en un cuero', de: 'Gorak', l: [
      'Marcas de orco, torcidas, como de alguien que aprendió a escribir de grande.',
      '«Grushak dice: la voz verde da fuerza. Gorak dice: la voz verde da hambre. Gorak lo dijo en voz alta. Ahora Gorak come solo.»',
      '«Si un humano lee esto: el campeón Gorvak pelea con el escudo, pero mira siempre al jefe antes de pegar. El jefe le dice cuándo.»'] },
    { id: 'nc_oswin', t: 'Una oración copiada', de: 'el Padre Oswin', l: [
      '«Lo que no muere, se ata. Lo que se ata, se nombra. Lo que se nombra, se va.»',
      'En el margen: «Para el que tenga que usar el Libro del Sello: no alcanza con pegarle. Cuando caiga de rodillas, leé. Y no tardes, que no se queda abajo mucho tiempo.»'] },
    { id: 'nc_contrabando', t: 'Lista de un contrabandista', de: 'alguien sin nombre', l: [
      '«Sal, 4 bolsas. Hierro, 2 barras. Vino del sur, 1 tonel (para el sargento, así no mira).»',
      '«Si la barricada del paso está cerrada: por las galerías de la cueva se llega igual. Llevar antorcha. Y no tocar las paredes que brillan.»'] },
    { id: 'nc_pastor', t: 'Hoja de un pastor', de: 'Anselmo, el pastor', l: [
      '«Anoche la niebla me dijo mi nombre. Con la voz de mi hermana, que se murió hace diez inviernos.»',
      '«No fui. Me até al poste del corral con la soga de las ovejas. Si alguien encuentra esto y yo no estoy, no sigan las luces. Las luces mienten.»'] },
    { id: 'nc_lancent', t: 'Una nota arrugada', de: 'Lancent', l: [
      '«Cosas que no le voy a contar a nadie: 1. Le tengo miedo a la oscuridad. 2. El escudo de mi viejo me queda grande. 3. Ninguna de las anteriores.»',
      '«Mañana, de nuevo adelante. Si voy adelante nadie me ve la cara.»'] },
    { id: 'nc_horos', t: 'Apuntes de Horos', de: 'Horos', l: [
      '«El monolito no es una piedra: es una cerradura con tres guardas. Tres llaves la abren: el cristal verde, el rojo y una tercera que no es de piedra.»',
      '«El verde lo tiene lo que mandó en la niebla. El rojo, los clanes del este, que lo cuidan sin saber qué cuidan. La tercera… todavía no sé. Me da miedo saber.»'] },
    { id: 'nc_mira', t: 'Una carta doblada en cuatro', de: 'Mira', l: [
      '«Papá: ya sé que me vas a retar. Fui hasta el campo del oeste a buscar a los de la aldea. No encontré a nadie, pero encontré huellas que van hacia Brumavieja y vuelven. Solas. Sin nadie que las haga.»',
      '«Le avisé al Capitán. Me dijo que me quede en casa. Me quedé en casa. Bueno, más o menos.»'] }
  ];
  // libros de los interiores
  const LIBROS = [
    { id: 'lb_cronica', zona: 'ed_biblioteca.main', t: 'Crónica de Valcairn', autor: 'Maestre Eloy', color: '#7a2418', p: [
      'Antes de Valcairn no había reino: había un bosque, un río y una piedra verde que los viejos no nombraban.',
      'Cuentan que una noche la piedra se abrió como un ojo, y del otro lado salió el Abismo. No era fuego ni agua: era hambre.',
      'Tres guerreros lo empujaron de vuelta y cerraron la piedra con dos cristales y con su propia sangre. El que se quedó a cuidarla fue el primer rey; los otros dos se llevaron los cristales lejos, para que nadie pudiera juntarlos.',
      'Sobre el lugar donde descansaron levantaron el castillo. Por eso Valcairn mira al este: para no perder de vista la piedra.',
      'Nota al margen, letra de Eloy: «Varek me preguntó una vez dónde estaban los cristales. Le dije que era una leyenda. Ojalá le hubiera mentido mejor.»'] },
    { id: 'lb_nieblas', zona: 'ed_biblioteca.main', t: 'Tratado de las nieblas', autor: 'Maestre Eloy', color: '#2f4f7a', p: [
      'De las nieblas comunes no hay que temer nada. De la niebla que baja del norte en verano, sí.',
      'Esta niebla no moja. Llama. Usa las voces de los que uno quiere, y casi siempre las de los muertos.',
      'Quien la sigue camina dormido hasta un lugar donde la tierra está floja: un cementerio, una ruina, un pozo viejo. Ahí la niebla se queda con algo. A veces devuelve el resto.',
      'Remedios: atarse, cantar fuerte, la ruda macho colgada en la puerta. Y la luz: la niebla no entra donde arde un fuego que alguien cuida.'] },
    { id: 'lb_aldric', zona: 'ed_aposentos_del_rey.main', t: 'Diario del Rey', autor: 'Aldric', color: '#4a2a6a', p: [
      'Elia volvió a soñar con la piedra del este. Dice que alguien la llama desde abajo, con una voz que no es de hombre ni de mujer.',
      'Bruno quiere mandar soldados a los caminos. No tengo soldados para mandar. Gaspar dice que conoce caballeros que pelean por oro. Tengo una muralla vieja, un portón y una llave.',
      'Varek era el mejor alumno que tuvo Eloy. Yo mismo le di permiso para entrar en la biblioteca de noche. Si lo que temo es cierto, la niebla entró al reino por la puerta que le abrí yo.',
      'Hoy llegó un forastero. Tiene la mirada de los que no saben que van a ser importantes. Ojalá esté a la altura. Ojalá yo también.'] },
    { id: 'lb_gestas', zona: 'ed_salon_del_trono_3.main', t: 'Las gestas de los Tres', autor: 'cantado por los juglares', color: '#8a6a1a', p: [
      'Canto primero: el del escudo, que no retrocedía. Decían que dormía parado para no tener que levantarse.',
      'Canto segundo: la de las dagas, que peleaba sin hacer ruido. Nadie la vio llegar, y nadie la vio irse.',
      'Canto tercero: el de las estrellas, que leía el cielo como un libro. Fue el que entendió que la piedra no se podía romper: sólo cerrar.',
      'Los juglares dicen que los Tres vuelven cuando la piedra se abre. Los viejos dicen que los juglares dicen cualquier cosa por una jarra.'] },
    { id: 'lb_cancionero', zona: 'ed_taberna_2.main', t: 'Cancionero de la taberna', autor: 'varios borrachos', color: '#6a3a1a', p: [
      '«Si la niebla te llama / no le contestes, hermano / que la niebla no tiene / ni corazón ni mano.» (copla de Anselmo)',
      '«Grushak tiene un hacha / tan grande como un portón / y le habla una piedra / que le come el corazón.» (anónima, tachada por el posadero)',
      'Anotado abajo, por el posadero: «Prohibido cantar la del Rey después de medianoche. Prohibido apostar a cuántos orcos baja el forastero. (Yo digo seis.)»'] },
    { id: 'lb_cuentas', zona: 'ed_tienda_de_viveres.main', t: 'Libro de cuentas del almacén', autor: 'Tomás', color: '#3a5a2a', p: [
      'Ruy el buhonero: debe 4 de bronce y una explicación por las velas que «se le cayeron al río».',
      'La Abuela Mirta: paga siempre con tortas fritas. No me quejo.',
      'Mira: se llevó pan, una soga y una lámpara. Dijo «para el campo». No volvió a la hora de la cena.',
      'Un encapuchado, el mes pasado: compró toda la ruda que tenía. Toda. Y pagó con una moneda que no es de este reino.'] },
    { id: 'lb_herrero', zona: 'ed_herreria.main', t: 'Manual del herrero', autor: 'Berto', color: '#4a4a52', p: [
      'Una piedra de afilar bien usada le saca un golpe más a cualquier espada. Dos piedras, dos golpes. Más de dos, y la hoja se quiebra.',
      'El hierro negro no se forja: se convence. Hay que calentarlo de noche y enfriarlo en agua de pozo viejo. No sé por qué funciona. Funciona.',
      'Una llave de hierro negro abre lo que fue cerrado con hierro negro. Por eso el portón de la Frontera y la jaula de la fortaleza orca tienen la misma cerradura. Eso no lo sabe nadie. Bueno, ahora vos.'] },
    { id: 'lb_recetas', zona: 'ed_cocina_real.main', t: 'Recetario de la cocinera', autor: 'Doña Pepa', color: '#8a3a2a', p: [
      'Guiso de lentejas para la guardia: lentejas, chorizo, paciencia. Al Capitán Bruno, doble, que después no rinde.',
      'Dulce de leche para la princesa Elia. Desde que sueña con la piedra no lo prueba. Le pongo canela igual, por si un día vuelve el hambre.',
      'El joven Varek comía de noche, solo, en la punta de la mesa. Siempre pedía pan negro y nunca lo terminaba. Lo dejaba sobre los libros, «para que no se vuelen las hojas».'] },
    { id: 'lb_aldea', zona: 'village', t: 'Registro de la aldea', autor: 'el alcalde', color: '#5a4a2a', p: [
      'Vecinos de la Aldea del Roble: ciento doce. Ovejas: cuatrocientas, más o menos. Gatos: uno, Garufa, que no es de nadie y es de todos.',
      'Anoche faltaron tres vecinos. Salieron al campo del oeste detrás de unas luces. El Capitán dice que manda a alguien.',
      'Se pide a los vecinos no dejar los fogones apagados de noche. Los viejos dicen que la niebla no entra donde arde un fuego que alguien cuida.'] }
  ];
  // los libros de la historia (los dan ck_libro_sello.js y ck_historia.js)
  const HISTORIA = {
    sello: { id: 'lb_sello', t: 'Libro del Sello', autor: 'la orden de Oswin', color: '#8a6a1a', p: [
      'Lo que ya está muerto no se mata. Se ata.',
      'Cuando el que no muere caiga de rodillas —y caerá, porque hasta lo muerto se cansa—, el portador del Sello se le acerca y lee. MANTENÉ la lectura (T) sin soltarla.',
      'Las letras se encienden una por una. Si el portador se distrae, el muerto se levanta con la mitad de su fuerza. Si termina, el nombre queda atado y la carne se suelta.',
      'Lo que dejó el muerto, guardalo. Lo que guardaba el muerto, también. Ninguna de las dos cosas es tuya.'] },
    codice: { id: 'lb_codice', t: 'Códice de las Brumas', autor: 'desconocido', color: '#3a2a5a', p: [
      'Las primeras páginas están en una lengua que nadie habla. Las letras se mueven cuando no las mirás.',
      '«La piedra es una cerradura. La cerradura tiene tres guardas. El verde se gana con la muerte. El rojo se gana con la guerra. El de sangre se gana con la traición.»',
      'Una página arrancada. En la siguiente, con letra humana, temblorosa: «Ya tengo el verde. Lo tuve siempre: era yo. Que me sellen, si pueden. Las otras dos guardas ya están en camino.»',
      'La última página está en blanco. Si la mirás mucho rato, aparece tu nombre.'] }
  };
  const TODOS = {}; NOTAS_COFRE.forEach(n => (TODOS[n.id] = Object.assign({ tipo: 'nota' }, n))); LIBROS.forEach(b => (TODOS[b.id] = Object.assign({ tipo: 'libro' }, b)));
  Object.values(HISTORIA).forEach(b => (TODOS[b.id] = Object.assign({ tipo: 'libro' }, b)));
  // las notas del piso de ck_notas.js también entran al registro
  const notaDeLugar = z => { const N = NM() && NM().NOTAS; return N && N[z] ? { id: 'np_' + z, tipo: 'nota', t: N[z].t, l: N[z].l, de: '' } : null; };
  const obtener = id => TODOS[id] || (id && id.indexOf('np_') === 0 ? notaDeLugar(id.slice(3)) : null);

  // ================================================================== el lector
  const css = `
#ck-lector { position: absolute; inset: 0; z-index: 75; display: none; align-items: center; justify-content: center; background: radial-gradient(ellipse at center, rgba(10,6,4,.55), rgba(4,2,2,.86)); }
#ck-lector.on { display: flex; animation: cklFondo .25s ease-out; }
@keyframes cklFondo { from { opacity: 0; } to { opacity: 1; } }
#ck-lector .ayuda { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); font: 600 15px var(--ck2-f, Grenze, serif); color: #e8d8b8; text-shadow: 0 2px 0 #000; white-space: nowrap; }
#ck-lector .ayuda b { color: #ffd77a; }
/* la nota */
#ck-lector .nota { position: relative; width: min(560px, 88%); max-height: 84%; overflow: auto; padding: 34px 42px 30px; box-sizing: border-box; transform: rotate(-1.2deg);
  background: radial-gradient(ellipse at 30% 20%, #f8ecd0, #ead6a8 60%, #d8bd85); color: #2e1c0e; font-family: var(--ck2-f, Grenze, serif);
  box-shadow: 0 18px 40px rgba(0,0,0,.6), inset 0 0 40px rgba(120,80,30,.35); clip-path: polygon(0 2%, 3% 0, 30% 1.2%, 60% 0, 97% 1%, 100% 4%, 99% 40%, 100% 75%, 98% 100%, 70% 98.6%, 35% 100%, 2% 98.8%, 0 96%, 1% 60%);
  transform-origin: 50% 0; animation: cklNota 1.05s both; }
/* (v6) llega doblada en cuatro y se despliega: a lo ancho y después los dos pliegues de abajo */
@keyframes cklNota {
  0%   { transform: translateY(46px) rotate(-5deg) scale(.5, .34); opacity: 0; filter: brightness(.78); animation-timing-function: cubic-bezier(.2,.8,.3,1); }
  20%  { transform: translateY(0) rotate(-3deg) scale(.5, .34); opacity: 1; filter: brightness(.82); animation-timing-function: cubic-bezier(.5,0,.3,1); }
  42%  { transform: rotate(-2.4deg) scale(1, .34); filter: brightness(.86); animation-timing-function: cubic-bezier(.5,0,.3,1); }
  62%  { transform: rotate(-1.9deg) scale(1, .67); filter: brightness(.92); animation-timing-function: cubic-bezier(.5,0,.3,1); }
  84%  { transform: rotate(-1.2deg) scale(1, 1.012); filter: brightness(1); animation-timing-function: ease-out; }
  100% { transform: rotate(-1.2deg) scale(1); opacity: 1; filter: none; } }
/* los pliegues: dos líneas de sombra donde estaba doblada, que se van al alisarse */
#ck-lector .nota::before { content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 2;
  background: linear-gradient(180deg, transparent calc(33.3% - 3px), rgba(90,55,20,.28) 33.3%, transparent calc(33.3% + 4px), transparent calc(66.6% - 3px), rgba(90,55,20,.28) 66.6%, transparent calc(66.6% + 4px)),
    linear-gradient(90deg, transparent calc(50% - 3px), rgba(90,55,20,.22) 50%, transparent calc(50% + 4px));
  animation: cklPliegues 1.05s both; }
@keyframes cklPliegues { 0%, 70% { opacity: 1; } 100% { opacity: .18; } }
#ck-lector .nota > * { animation: cklNotaTexto 1.05s ease both; }
@keyframes cklNotaTexto { 0%, 66% { opacity: 0; } 100% { opacity: 1; } }
#ck-lector .nota h2 { margin: 0 0 4px; font-size: 27px; font-weight: 700; color: #4a1a0c; }
#ck-lector .nota .de { font-size: 15px; font-style: italic; color: #7a5a3a; margin-bottom: 14px; }
#ck-lector .nota p { margin: 0 0 12px; font-size: 19px; line-height: 1.38; }
#ck-lector .nota .ckl-sello { position: absolute; right: 22px; bottom: 16px; width: 46px; height: 46px; border-radius: 50% !important; background: radial-gradient(circle at 40% 35%, #d84a3a, #8a1a12 70%); box-shadow: 0 2px 0 rgba(0,0,0,.35), inset 0 0 0 4px rgba(0,0,0,.18); }
#ck-lector .nota .ckl-sello::after { content: '✦'; position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: rgba(255,220,200,.6); font-size: 20px; }
#ck-lector .nota .cuenta { margin-top: 18px; font-size: 14px; color: #8a6a4a; }
/* el libro */
#ck-lector .libro { position: relative; width: min(860px, 94%); aspect-ratio: 16 / 10; max-height: 84%; display: flex; perspective: 1800px; }
/* (v5) la apertura: llega cerrado al centro, la tapa se abre y el libro se corre a su lugar (1,1 s) */
#ck-lector .libro.abre { animation: cklLibro 1.3s both; }
/* (v6) sube cerrado y se asienta (0–28 %); la tapa gira y el libro se corre al centro juntos, con la misma curva (28–90 %) */
@keyframes cklLibro {
  0%   { transform: translateX(-25%) translateY(34px) scale(.94); opacity: 0; animation-timing-function: cubic-bezier(.2,.8,.3,1); }
  22%  { transform: translateX(-25%) translateY(0) scale(1); opacity: 1; }
  28%  { transform: translateX(-25%) translateY(0) scale(1); animation-timing-function: cubic-bezier(.55,.05,.3,1); }
  90%, 100% { transform: none; opacity: 1; } }
#ck-lector .libro.abre::before { animation: cklTabla 1.3s both; }
@keyframes cklTabla { 0%, 89.9% { clip-path: inset(-30px -30px -30px 50%); } 90%, 100% { clip-path: inset(-30px); } }
#ck-lector .libro.abre > .pag.izq { animation: cklIzq 1.3s both; }
@keyframes cklIzq { 0%, 89.9% { visibility: hidden; } 90%, 100% { visibility: visible; } }
#ck-lector .libro.abre > .flecha { animation: cklFlecha 1.3s both; }
@keyframes cklFlecha { 0%, 88% { opacity: 0; } 100% { opacity: 1; } }
#ck-lector .tapa { position: absolute; z-index: 5; top: -14px; bottom: -18px; left: 50%; width: calc(50% + 16px); transform-origin: left center; transform-style: preserve-3d;
  pointer-events: none; animation: cklTapa 1.3s both; }
@keyframes cklTapa {
  0%, 28% { transform: perspective(2200px) rotateY(0deg); animation-timing-function: cubic-bezier(.55,.05,.3,1); }
  90%     { transform: perspective(2200px) rotateY(-180deg); visibility: visible; }
  90.1%, 100% { transform: perspective(2200px) rotateY(-180deg); visibility: hidden; } }
/* (sin opacidad en la tapa: una opacidad animada aplana el 3D y la cara de adentro no se ve) */
#ck-lector .tapa .cara { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
#ck-lector .tapa .frente { border-radius: 0 8px 8px 0; background: var(--tapa, #7a2418);
  box-shadow: inset 0 0 0 3px rgba(0,0,0,.35), inset 0 0 0 7px rgba(255,220,150,.28), inset 0 0 40px rgba(0,0,0,.45), 8px 14px 26px rgba(0,0,0,.5);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; text-align: center; padding: 0 30px; box-sizing: border-box; }
#ck-lector .tapa .frente b { font: 700 28px/1.1 var(--ck2-f, Grenze, serif); color: #f6d27a; text-shadow: 0 2px 0 rgba(0,0,0,.55); }
#ck-lector .tapa .frente i { font: italic 16px var(--ck2-f, Grenze, serif); color: #ead29a; opacity: .85; }
#ck-lector .tapa .frente::before, #ck-lector .tapa .frente::after { content: '✦'; color: #f6d27a; opacity: .8; font-size: 20px; }
#ck-lector .tapa .dorso { transform: rotateY(180deg); background: var(--tapa, #7a2418); border-radius: 8px 0 0 8px;
  box-shadow: inset 0 0 0 3px rgba(0,0,0,.35), inset 0 0 0 7px rgba(255,220,150,.25); }   /* (v6) la tabla de la tapa por dentro */
#ck-lector .tapa .dorso .pag { position: absolute; top: 14px; bottom: 18px; left: 16px; right: 0; }
#ck-lector .tapa .sombra { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, rgba(0,0,0,.45), rgba(0,0,0,.1)); opacity: 0; animation: cklTapaSombra 1.3s both; }
@keyframes cklTapaSombra { 0%, 28% { opacity: 0; } 58% { opacity: .75; } 90%, 100% { opacity: 0; } }
#ck-lector .libro::before { content: ''; position: absolute; inset: -14px -16px -18px; background: var(--tapa, #7a2418); border-radius: 8px; box-shadow: 0 20px 40px rgba(0,0,0,.65), inset 0 0 0 3px rgba(0,0,0,.35), inset 0 0 0 7px rgba(255,220,150,.25); z-index: 0; }
#ck-lector .pag { position: relative; z-index: 1; flex: 1 1 50%; box-sizing: border-box; padding: 34px 36px 40px; overflow: hidden; color: #2e1c0e; font-family: var(--ck2-f, Grenze, serif);
  background: linear-gradient(90deg, #f3e4c2, #f8eed6 70%, #e4cf9e); }
#ck-lector .pag.izq { border-radius: 4px 0 0 4px; background: linear-gradient(270deg, #d9c08a, #f3e4c2 8%, #f8eed6 70%, #efe0bc); }
#ck-lector .pag.der { border-radius: 0 4px 4px 0; background: linear-gradient(90deg, #d9c08a, #f3e4c2 8%, #f8eed6 70%, #efe0bc); }
#ck-lector .pag h2 { margin: 0 0 4px; font-size: 26px; color: #4a1a0c; line-height: 1.1; }
#ck-lector .pag .de { font-size: 14px; font-style: italic; color: #7a5a3a; margin-bottom: 14px; }
#ck-lector .pag p { margin: 0; font-size: 21px; line-height: 1.45; }
body:has(#ck-lector.on) #ck-ayuda, body:has(#ck-lector.on) #ck-nota, body:has(#ck-lector.on) #ck-recoge { display: none !important; }
#ck-lector .pag p::first-letter { font-size: 1.9em; font-weight: 700; color: #7a2418; float: left; line-height: .9; margin: 4px 6px 0 0; }
#ck-lector .pag .num { position: absolute; bottom: 12px; left: 0; right: 0; text-align: center; font-size: 14px; color: #8a6a4a; }
#ck-lector .pag .fin { margin-top: 18px; text-align: center; color: #8a6a4a; font-size: 18px; }
#ck-lector .pag.vacia::after { content: '❦'; position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 46px; color: rgba(120,80,40,.25); }
/* (v5) la hoja que pasa lleva sus dos páginas: la que se va en el frente y la que llega en el dorso */
#ck-lector .hoja { position: absolute; z-index: 3; top: 0; bottom: 0; width: 50%; transform-origin: left center; left: 50%; pointer-events: none; transform-style: preserve-3d; }
#ck-lector .hoja .cara { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; display: flex; }
#ck-lector .hoja .cara .pag { flex: 1 1 100%; }
#ck-lector .hoja .dorso { transform: rotateY(180deg); }
#ck-lector .hoja .cara::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, rgba(60,35,10,.35), rgba(60,35,10,0) 60%); opacity: 0; animation: cklHojaSombra .55s ease-in-out both; }
#ck-lector .hoja.vuelve .cara::after { background: linear-gradient(270deg, rgba(60,35,10,.35), rgba(60,35,10,0) 60%); }
@keyframes cklHojaSombra { 0% { opacity: 0; } 50% { opacity: 1; } 100% { opacity: 0; } }
#ck-lector .hoja.va { animation: cklHoja .55s cubic-bezier(.45,.05,.4,1) forwards; }
#ck-lector .hoja.vuelve { transform-origin: right center; left: 0; animation: cklHojaV .55s cubic-bezier(.45,.05,.4,1) forwards; }
@keyframes cklHoja { from { transform: rotateY(0); } to { transform: rotateY(-180deg); } }
@keyframes cklHojaV { from { transform: rotateY(0); } to { transform: rotateY(180deg); } }
#ck-lector .flecha { position: absolute; z-index: 4; top: 50%; width: 44px; height: 44px; margin-top: -22px; border-radius: 50%; border: 2px solid #1a0f08; background: #f3e4c2; color: #4a1a0c;
  font: 700 24px/40px var(--ck2-f, serif); text-align: center; cursor: pointer; box-shadow: 0 3px 0 rgba(0,0,0,.4); user-select: none; }
#ck-lector .flecha.izq { left: -34px; } #ck-lector .flecha.der { right: -34px; }
#ck-lector .flecha.no { opacity: .25; cursor: default; }
@media (max-width: 700px) { #ck-lector .pag { padding: 18px 16px 30px; } #ck-lector .pag p { font-size: 15px; } #ck-lector .pag h2 { font-size: 19px; } #ck-lector .nota p { font-size: 16px; } }
`;
  let caja = null, actual = null, hoja = 0, alCerrar = null;
  const host = () => document.fullscreenElement || document.getElementById('game-wrapper') || document.body;
  const armar = () => {
    if (!document.getElementById('ckl-css')) { const s = document.createElement('style'); s.id = 'ckl-css'; s.textContent = css; document.head.append(s); }
    if (!caja) { caja = document.createElement('div'); caja.id = 'ck-lector'; caja.addEventListener('pointerdown', e => { if (e.target === caja) cerrar(); }); }
    if (caja.parentElement !== host()) host().appendChild(caja);
  };
  const pintarNota = (x, extra) => {
    caja.innerHTML = `<div class="nota"><h2>${esc(x.t)}</h2>${x.de ? `<div class="de">de ${esc(x.de)}</div>` : '<div class="de">&nbsp;</div>'}` +
      x.l.map(l => `<p>${esc(l)}</p>`).join('') + (extra ? `<div class="cuenta">${esc(extra)}</div>` : '') + '<div class="ckl-sello"></div></div>' +
      '<div class="ayuda"><b>T</b> o <b>ESC</b> para guardar la nota</div>';
  };
  // las páginas del libro, de a dos: la primera izquierda lleva el título
  const paginas = x => [{ titulo: true }].concat(x.p.map(t => ({ t }))).concat([{ fin: true }]);
  const pintarLibro = (x, voltea, desde, abre) => {
    const P_ = paginas(x), n = P_.length, i = hoja * 2;
    const una = (pg, k) => {
      if (!pg) return `<div class="pag ${k} vacia"></div>`;
      const num = `<div class="num">${(P_.indexOf(pg) + 1)}</div>`;
      if (pg.titulo) return `<div class="pag ${k}"><h2>${esc(x.t)}</h2><div class="de">${esc(x.autor || '')}</div><p>${esc(x.p[0] ? '' : '')}</p>${num}</div>`.replace('<p></p>', '');
      if (pg.fin) return `<div class="pag ${k}"><div class="fin">— Fin —</div>${num}</div>`;
      return `<div class="pag ${k}"><p>${esc(pg.t)}</p>${num}</div>`;
    };
    const ult = Math.ceil(n / 2) - 1;
    // (v5) mientras pasa la hoja: abajo quedan la página vieja del lado que se tapa y la nueva del otro; la hoja lleva las
    // dos que se mueven (frente: la que se va; dorso: la que llega)
    let izq = P_[i], der = P_[i + 1], extra = '';
    if (voltea && desde !== undefined && desde !== hoja) {
      const j = desde * 2;
      if (voltea === 'va') { izq = P_[j]; extra = `<div class="hoja va"><div class="cara frente">${una(P_[j + 1], 'der')}</div><div class="cara dorso">${una(P_[i], 'izq')}</div></div>`; }
      else { der = P_[j + 1]; extra = `<div class="hoja vuelve"><div class="cara frente">${una(P_[j], 'izq')}</div><div class="cara dorso">${una(P_[i + 1], 'der')}</div></div>`; }
    }
    if (abre) extra += `<div class="tapa"><div class="cara frente"><b>${esc(x.t)}</b>${x.autor ? `<i>${esc(x.autor)}</i>` : ''}</div><div class="cara dorso">${una(P_[i], 'izq')}<div class="sombra"></div></div></div>`;
    caja.innerHTML = `<div class="libro${abre ? ' abre' : ''}" style="--tapa:${x.color || '#7a2418'}">${una(izq, 'izq')}${una(der, 'der')}` +
      `<div class="flecha izq${hoja <= 0 ? ' no' : ''}">‹</div><div class="flecha der${hoja >= ult ? ' no' : ''}">›</div>` +
      extra + '</div>' +
      `<div class="ayuda"><b>← →</b> pasar la hoja · <b>T</b> o <b>ESC</b> cerrar</div>`;
    caja.querySelector('.flecha.izq').onclick = () => pasar(-1);
    caja.querySelector('.flecha.der').onclick = () => pasar(1);
    // al terminar de pasar (o de abrirse), el libro queda quieto con sus dos páginas
    const h = caja.querySelector('.hoja');
    if (h) h.addEventListener('animationend', e => { if (e.target === h && actual === x && hoja * 2 === i) pintarLibro(x); });
    const tp = caja.querySelector('.tapa');
    if (tp) tp.addEventListener('animationend', e => { if (e.target === tp) { tp.remove(); const lb = caja.querySelector('.libro'); if (lb) lb.classList.remove('abre'); } });
  };
  const pasar = d => {
    if (!actual || actual.tipo !== 'libro') return;
    const ult = Math.ceil(paginas(actual).length / 2) - 1, h = Math.max(0, Math.min(ult, hoja + d));
    if (h === hoja) return;
    const desde = hoja;
    hoja = h; son('page_flip', 0.6, { rate: 0.9 + Math.random() * 0.2 });
    pintarLibro(actual, d > 0 ? 'va' : 'vuelve', desde);
  };
  const cola = [];
  const abrir = (S, x, extra, fin) => {
    if (!x || !S) return false;
    armar();
    if (caja.classList.contains('on')) { if (!cola.some(c => c.x.id === x.id) && (!actual || actual.id !== x.id)) cola.push({ S, x, extra, fin }); return true; }
    if (S._overlay && S._overlay !== 'ck-lector') return false;
    if (!S._overlay && S.openOverlay && !S.openOverlay('ck-lector')) return false;
    actual = x; hoja = 0; alCerrar = fin || null;
    if (x.tipo === 'libro') { pintarLibro(x, null, undefined, true); setTimeout(() => son('book_clasp', 0.45), 280); setTimeout(() => son('book_open', 0.6) || son('page_flip', 0.6), 380); }
    else { pintarNota(x, extra); [220, 470, 680].forEach((ms, i) => setTimeout(() => son('page_flip', [0.55, 0.45, 0.4][i], { rate: [1.15, 1.3, 1.4][i] }), ms)); }
    caja.classList.add('on');
    // queda leído
    const s = st(S); if (s) { const f = fl(s); f.lecturas = f.lecturas || {}; if (!f.lecturas[x.id]) { f.lecturas[x.id] = Date.now(); S.saveStory && S.saveStory(); } }
    return true;
  };
  const cerrar = () => {
    if (!caja || !caja.classList.contains('on')) return;
    caja.classList.remove('on'); actual = null;
    const S = ESCENA(); if (S && S._overlay === 'ck-lector' && S.closeOverlay) S.closeOverlay();
    son('book_clasp', 0.4);
    const f = alCerrar; alCerrar = null; if (f) try { f(); } catch (e) {}
    if (cola.length) { const c = cola.shift(); setTimeout(() => esperarLibre(c.S, () => abrir(c.S, c.x, c.extra, c.fin)), 350); }
  };
  // closeOverlay de otro lado (por ejemplo ESC del juego): el lector también se va
  const co0 = P.closeOverlay;
  if (co0) P.closeOverlay = function () { const era = this._overlay === 'ck-lector'; const r = co0.apply(this, arguments); if (era && caja) { caja.classList.remove('on'); actual = null; } return r; };
  window.addEventListener('keydown', e => {
    if (!caja || !caja.classList.contains('on')) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'd' || k === 'D') pasar(1);
    else if (k === 'ArrowLeft' || k === 'a' || k === 'A') pasar(-1);
    else if (k === 'Escape' || k === 't' || k === 'T' || k === 'Enter' || k === ' ') cerrar();
    else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);

  // ================================================================== las notas del piso (ck_notas.js) se abren en el lector
  const od0 = P.openDialog;
  P.openDialog = function (name, lines, onEnd, face) {
    try {
      const N = NM() && NM().NOTAS;
      if (N && !face && Array.isArray(lines) && /Notas encontradas/.test(lines[lines.length - 1] || '')) {
        const z = Object.keys(N).find(k => N[k].t === name);
        if (z) { const x = notaDeLugar(z); if (abrir(this, x, lines[lines.length - 1].replace(/[()]/g, ''), onEnd)) return; }
      }
    } catch (e) {}
    return od0.apply(this, arguments);
  };

  // ================================================================== notas en los cofres
  const R = () => window.CK_ROMPIBLES;
  // (04/12, v7) la nota de estos lugares va en su mueble aunque haya cofre ("Una carta en la mesa servida": ck_notas_lugar.js)
  const enMesa = z => !!(window.CK_NOTAS_LUGAR && CK_NOTAS_LUGAR.enMesa(z));
  const notaParaCofre = (S, zona) => {
    const s = st(S), f = fl(s), leidas = f.notas || {}, lect = f.lecturas || {};
    if (NM() && NM().NOTAS[zona] && !leidas[zona] && !enMesa(zona)) return { x: notaDeLugar(zona), lugar: zona };
    const n = NOTAS_COFRE.find(n => !lect[n.id]);
    return n ? { x: TODOS[n.id] } : null;
  };
  // se mira en cada cuadro: un cofre que pasa a abierto (por T, por trampa, por lo que sea) larga su nota
  const engancharCofres = () => {};
  const revisarCofres = S => {
    const L = S._ckRomp; if (!L || !L.length) return;
    const s = st(S); if (!s) return;
    L.forEach(o => {
      if (!o.cofre) return;
      if (o._ckl === undefined) { o._ckl = !!o.abierto; return; }        // los que ya estaban abiertos al llegar, no
      if (o._ckl || !o.abierto) return;
      o._ckl = true;
      const f = fl(s); f.notas_cofre = f.notas_cofre || {};
      if (f.notas_cofre[o.cofre]) return;
      const zona = S.currentZoneKey ? S.currentZoneKey() : '';
      const q = notaParaCofre(S, zona); if (!q || !q.x) return;
      f.notas_cofre[o.cofre] = q.x.id;
      if (q.lugar) { f.notas = f.notas || {}; f.notas[q.lugar] = true; }
      S.saveStory && S.saveStory();
      // si lo abriste vos con T, la nota se abre; si se abrió de otra forma (un golpe, una trampa), queda guardada y avisa
      if (Date.now() - ultT < 2500) setTimeout(() => esperarLibre(S, () => abrir(S, q.x, 'Estaba en el cofre')), 750);
      else try { window.CK_TEXTOS && CK_TEXTOS.avisar({ k: 'nota:' + q.x.id, n: 1, txt: () => 'Nota: ' + q.x.t + ' (M → Inventario)', ic: 'libro' }); } catch (e) {}
    });
  };
  // en el modo de pruebas automáticas (?pruebas=1) nada se abre solo: las pruebas apretan T para hablar y lo cerrarían
  const PRUEBAS = /[?&]pruebas=1/.test(location.search);
  const esperarLibre = (S, f, n, g) => {
    if (PRUEBAS) return;
    n = n || 0; if (g === undefined) g = gen;
    if (g !== gen) return;
    if (!S.player || n > 60) return;
    if (S.dialogOpen || S._overlay || S._ckEscena || S._cutscene || S._doorTransition) { setTimeout(() => esperarLibre(S, f, n + 1, g), 300); return; }
    f();
  };

  // ================================================================== libros en los interiores
  const texLibro = (S, color) => {
    const key = 'ckl_libro_' + color.replace('#', '');
    if (S.textures.exists(key)) return key;
    const c = document.createElement('canvas'); c.width = 13; c.height = 10; const g = c.getContext('2d');
    const px = (col, r) => { g.fillStyle = col; r.forEach(([x, y, w = 1, h = 1]) => g.fillRect(x, y, w, h)); };
    px('#1a0f08', [[1, 1, 11, 1], [0, 2, 1, 7], [12, 2, 1, 6], [1, 9, 11, 1]]);
    px(color, [[1, 2, 11, 6]]);
    px('#f1e2bf', [[1, 8, 11, 1], [11, 3, 1, 5]]);
    px('#e2b04a', [[3, 4, 6, 1], [3, 6, 4, 1]]);
    px('rgba(255,255,255,.35)', [[1, 2, 11, 1]]);
    S.textures.addCanvas(key, c);
    return key;
  };
  const quitarLibros = S => { (S._ckLibros || []).forEach(o => { [o.sp, o.brillo].forEach(x => x && x.active && x.destroy()); if (o.ev) o.ev.remove(); }); S._ckLibros = []; };
  const ponerLibros = S => {
    quitarLibros(S);
    const s = st(S); if (!s || !S.player) return;
    const zona = S.currentZoneKey(), f0 = fl(s), lect0 = f0.lecturas || {};
    // (29/11, v4) los libros que ya leíste te los llevaste: quedan en el inventario, no en el lugar
    const aca = LIBROS.filter(b => b.zona === zona && !lect0[b.id]); if (!aca.length) return;
    const f = f0, pos = (f.libros_pos = f.libros_pos || {}), lect = lect0;
    const a = S.currentInterior ? S.currentInterior.area : { x: 0, y: 0 };
    aca.forEach((b, i) => {
      if (!pos[b.id]) {
        // un rincón al que se llega caminando (el mismo buscador de ck_notas.js); que dos libros o la nota no queden pegados
        const otros = aca.filter(o => pos[o.id]).map(o => pos[o.id]).concat(f.notas_pos && f.notas_pos[zona] ? [f.notas_pos[zona]] : []);
        let p = null, cualquiera = null;
        for (let k = 0; k < 24 && NM() && NM().elegir; k++) {
          const q = NM().elegir(S, zona); if (q && !cualquiera) cualquiera = q;
          if (q && !otros.some(o => Math.hypot(o.x - q.x, o.y - q.y) < 40)) { p = q; break; }
        }
        if (!p && cualquiera) {
          // corrido a un costado que se pueda pisar y lejos de lo que ya hay
          const libre = (x, y) => !S.navIsFree || S.navIsFree(a.x + x, a.y + y);
          for (const [dx, dy] of [[44, 0], [-44, 0], [0, 40], [0, -40], [64, 0], [-64, 0], [44, 40], [-44, 40]]) {
            const q = { x: cualquiera.x + dx, y: cualquiera.y + dy };
            if (libre(q.x, q.y) && !otros.some(o => Math.hypot(o.x - q.x, o.y - q.y) < 40)) { p = q; break; }
          }
        }
        if (!p) return;
        pos[b.id] = p; S.saveStory && S.saveStory();
      }
      const x = a.x + pos[b.id].x, y = a.y + pos[b.id].y;
      const sp = S.add.image(x, y, texLibro(S, b.color)).setOrigin(0.5, 1).setDepth(y - 3).setAngle(i % 2 ? 6 : -5).setScale(1.35);
      const brillo = S.add.star(x + 3, y - 8, 4, 1, 3.5, 0xfff6c0).setDepth(y - 2).setAlpha(0).setBlendMode(1);
      const ev = lect[b.id] ? null : S.time.addEvent({ delay: 2300 + i * 400, loop: true, callback: () => { if (brillo.active) S.tweens.add({ targets: brillo, alpha: { from: 0, to: 0.95 }, angle: 90, duration: 380, yoyo: true }); } });
      S._ckLibros.push({ b, x, y, sp, brillo, ev });
    });
  };
  // (29/11, v4, nota 8 del dueño: "las notas y libros que encontremos nos los podemos quedar en el inventario y volverlos a
  // leer luego") al cerrar el lector, el libro que leíste se levanta del lugar y queda en el inventario (M → Inventario →
  // "Notas y libros"), como las notas
  const guardarLeidos = S => {
    if (!S._ckLibros || !S._ckLibros.length || S.dialogOpen || S._overlay || S._ckEscena || !S.player) return;
    const s = st(S); if (!s) return;
    const lect = fl(s).lecturas || {};
    S._ckLibros = S._ckLibros.filter(o => {
      if (!lect[o.b.id]) return true;
      if (o.ev) o.ev.remove();
      if (o.brillo && o.brillo.active) o.brillo.destroy();
      if (o.sp && o.sp.active) {
        S.tweens.add({ targets: o.sp, x: S.player.x, y: S.player.y - 26, scale: 0.6, alpha: 0, angle: 0, duration: 420, ease: 'Quad.easeIn', onComplete: () => o.sp.destroy() });
        S.createFloatingText(S.player.x, S.player.y - 58, '📖 «' + o.b.t + '» quedó en tu inventario (M)', 0xfde68a);
        son('page_flip', 0.5, { rate: 1.2 });
      }
      return false;
    });
  };
  const libroCerca = S => {
    const b = S.player && S.player.body; if (!b) return null;
    return (S._ckLibros || []).find(o => Math.hypot(o.x - b.center.x, o.y - b.bottom) < 26) || null;
  };
  let ultT = 0;
  const i0 = P.interact;
  P.interact = function () {
    ultT = Date.now();
    try {
      if (!this.dialogOpen && !this._overlay && !(this.nearbyStoryNPC && this.nearbyStoryNPC())) {
        const o = libroCerca(this);
        if (o) { if (o.ev) { o.ev.remove(); o.ev = null; } abrir(this, TODOS[o.b.id]); return; }
      }
    } catch (e) { console.warn('[lecturas]', e); }
    return i0.apply(this, arguments);
  };
  const us0 = P.updateStory;
  P.updateStory = function () {
    const r = us0.apply(this, arguments);
    try {
      // las notas del lugar que todavía tiene cofres cerrados no van al piso: salen del cofre
      const n = this._ckNota, Rr = R();
      if (n && Rr && Rr.COFRES[n.zona] && !enMesa(n.zona) && (this._ckRomp || []).some(o => o.cofre && !o.abierto)) {
        [n.sp, n.brillo].forEach(o => o && o.active && o.destroy()); if (n.ev) n.ev.remove(); this._ckNota = null;
      }
      revisarCofres(this); revisarHistoria(this); guardarLeidos(this);
      const o = !this.dialogOpen && !this._overlay && libroCerca(this), pr = document.getElementById('ck-prompt');
      if (o && pr) { pr.textContent = 'T · Leer «' + o.b.t + '»'; pr.classList.add('on'); this._ckLibroPrompt = true; }
      else if (this._ckLibroPrompt && pr) { this._ckLibroPrompt = false; if (/^T · Leer «/.test(pr.textContent)) pr.classList.remove('on'); }
    } catch (e) {}
    return r;
  };
  const cuando = S => {
    quitarLibros(S);
    const z = S.currentZoneKey(), t0 = Date.now();
    // (05/12) se arma debajo de la pantalla de carga o del fundido, no después (aparecía de golpe con el mapa ya a la vista)
    const M = window.CK_CARGA_MEDIDA;
    if (M && M.cuandoArmado && M.cuandoArmado(S, () => ponerLibros(S))) return;
    const iv = setInterval(() => {
      if (!S.player || S.currentZoneKey() !== z || Date.now() - t0 > 12000) { clearInterval(iv); return; }
      if (S._doorTransition || document.querySelector('.ck-carga.on, #ck-carga.on')) return;
      clearInterval(iv);
      try { ponerLibros(S); } catch (e) { console.warn('[lecturas]', e); }
    }, 400);
  };
  ['onAreaShown', 'onVillageShown'].forEach(k => {
    const f0 = P[k];
    if (f0) P[k] = function () { const r = f0.apply(this, arguments); try { cuando(this); engancharCofres(); } catch (e) {} return r; };
  });

  // ================================================================== los libros de la historia se abren solos
  // (se mira la marca que deja la historia al darlos: flags.libro_sello y flags.codice; sin tocar createFloatingText)
  const vistos = {};
  const revisarHistoria = S => {
    const s = st(S); if (!s) return;
    const f = fl(s), L = f.lecturas || {};
    [['libro_sello', HISTORIA.sello], ['codice', HISTORIA.codice]].forEach(([k, x]) => {
      if (!f[k]) { vistos[k] = false; return; }
      if (vistos[k] === undefined) { vistos[k] = true; return; }        // ya lo tenía al cargar la partida
      if (vistos[k] || L[x.id]) { vistos[k] = true; return; }
      vistos[k] = true;
      setTimeout(() => esperarLibre(S, () => abrir(S, TODOS[x.id])), 1600);
    });
  };

  // al empezar otra partida o volver al menú: lo pendiente se descarta y el lector se cierra
  ['startCampaign', 'returnToStartMenu', 'startPractice'].forEach(k => {
    const f0 = P[k];
    if (typeof f0 === 'function') P[k] = function () { cola.length = 0; if (caja && caja.classList.contains('on')) { caja.classList.remove('on'); actual = null; if (this._overlay === 'ck-lector') { try { this.closeOverlay(); } catch (e) { this._overlay = null; } } } return f0.apply(this, arguments); };
  });
  let gen = 0;
  ['startCampaign', 'returnToStartMenu'].forEach(k => { const f0 = P[k]; if (typeof f0 === 'function') P[k] = function () { gen++; return f0.apply(this, arguments); }; });

  // ================================================================== para el inventario
  const leidas = S => {
    const s = st(S); if (!s) return [];
    const L = (fl(s).lecturas) || {}, N = (fl(s).notas) || {};
    const ids = Object.keys(L);
    Object.keys(N).forEach(z => { const id = 'np_' + z; if (!L[id] && notaDeLugar(z)) ids.push(id); });
    return ids.map(obtener).filter(Boolean).sort((a, b) => (a.tipo === b.tipo ? 0 : a.tipo === 'libro' ? -1 : 1));
  };
  const total = () => NOTAS_COFRE.length + LIBROS.length + Object.keys(HISTORIA).length + ((NM() && NM().TOTAL) || 0);
  // (23/11, v2) otros archivos pueden sumar un libro (con zona, aparece en ese lugar como los demás; sin zona, sólo se abre
  // con abrir): lo usa ck_brumavieja_historia.js para el diario de Varek en la capilla
  const sumar = b => { if (!b || !b.id || TODOS[b.id]) return TODOS[b && b.id] || null; TODOS[b.id] = Object.assign({ tipo: 'libro' }, b); if (b.zona) LIBROS.push(b); return TODOS[b.id]; };
  window.CK_LECTURAS = { abrir: (S, id) => abrir(S || ESCENA(), obtener(id)), cerrar, leidas, total, NOTAS_COFRE, LIBROS, HISTORIA, sumar };
})();
