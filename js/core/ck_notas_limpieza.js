'use strict';
/* Borra las notas de prueba ya hechas, con sus trazos (pedidos del dueño: "al terminar, las notas q puse borralas, así meto y
   si hay nuevas por hacer pinto los detalles" (15/11) y "quitá las notas y los trazos que ya fueron corregidos" (16/11)).
   Las notas se guardan en el navegador (IndexedDB "ck_notas_prueba", ck_notas_prueba.js) y cada una lleva sus trazos adentro:
   al borrar la nota se van también sus trazos del mapa.
   - TANDA 1: las 142 notas del 14/11 (notas_para_corregir.json, creadas hasta las 19:30 de Argentina).
   - TANDA 2: las 48 notas del 15/11 (notas_para_corregir_1.json), por su número de nota exacto.
   - TANDA 3 (23/11, v3, pedido: "poné de 0 las notas y eliminá las que ya fueron hechas"): las 35 notas de
     notas_para_corregir (2).json, hechas en las tandas 8a a 8d: todas las creadas hasta que llegó ese archivo (23/11, 16:29 de
     Argentina). La lista queda en cero; las que se hagan después no se tocan.
   - TANDA 4 (23/11, v4): las 14 notas de notas_para_corregir (5).json, hechas en las tandas 9a a 9c, por su número de nota
     exacto (las que se hagan después no se tocan).
   - TANDA 5 (23/11, v5): las 12 notas de notas_para_corregir (6).json, hechas en las tandas 11a a 11c, por su número de nota
     exacto (las que se hagan después no se tocan).
   - TANDA 6 (24/11, v6): las 51 notas de notas_para_corregir (7).json, hechas en las tandas 12a a 12e, por su número de nota
     exacto (las que se hagan después no se tocan).
   - TANDA 7 (25/11, v7): las 39 notas de notas_para_corregir (8).json, hechas en las tandas 14a a 14d, por su número de nota
     exacto (las que se hagan después no se tocan).
   - TANDA 8 (29/11, v8): las 18 notas de notas_para_corregir (9).json, hechas el 29/11 (ck_notas_arreglos_13.js y los demás),
     por su número de nota exacto (las que se hagan después no se tocan).
   - TANDA 9 (29/11, v9): las 12 notas de notas_para_corregir (10).json, hechas el 29/11 a la noche (ck_notas_arreglos_14.js y
     los demás), por su número de nota exacto.
   - TANDA 10 (30/11, v10): las 44 notas de notas_para_corregir (11).json, hechas el 30/11 (ck_notas_arreglos_15.js,
     ck_castillo_guerra.js, ck_cierre_cap2.js y los demás), por su número de nota exacto.
   - TANDA 11 (30/11, v11): las 10 notas de notas_para_corregir (12).json (la muralla con Elia, Lancent en el salón, la tensión
     después de las peleas del castillo, el gólem que trepa y Bruno que salta), por su número de nota exacto.
   - TANDA 12 (02/12, v12, pedido: "limpiá las notas del juego"): las 9 notas de notas_para_corregir (13).json (el sendero de
     la Aldea a Brumavieja, Seravel y la entrada de los jefes, el jardinero y más bichos en el jardín, la muralla al final, la
     viñeta de "Son… demasiados" y el gólem detrás del muro), hechas el 01–02/12 (ck_notas_arreglos_17.js,
     ck_reino_criaturas.js v4, ck_castillo_guerra.js v3), por su número de nota exacto.
   - TANDA 13 (03/12, v13): las 5 notas de notas_para_corregir (14).json (elegir el guardado al caer, Ruy en la fogata, la roca
     de la cerca del camino, no caer en el entrenamiento y los aldeanos del patio), hechas el 03/12 (ck_reintentar.js v4,
     ck_partidas.js v9, ck_notas_arreglos_13.js v3, ck_notas_arreglos_18.js, ck_escala_mapas.js v13), por su número exacto.
   Cada tanda se borra UNA sola vez: queda anotado en el navegador (localStorage) y no vuelve a borrar nada. Las notas nuevas
   (las que se hagan después) no se tocan. Se puede sacar su línea de index.html cuando quieras. */
(function () {
  const TANDAS = [
    { marca: 'ck_notas_limpias_20261115', hasta: 1794695445617 },
    { marca: 'ck_notas_limpias_20261116', hasta: 1794762932957, ids: [
    'mwi1kxa9wzj8', 'mwi1mdy3t5ff', 'mwi1ntfnfzd8', 'mwi1o1gyn5uo', 'mwi1oh6mso3x', 'mwi1p4jzyb3u', 'mwi1pv838mbq', 'mwi1q6u2ul8q',
    'mwi1s13xi3ar', 'mwi1t219rpqd', 'mwi1tetffjmq', 'mwi1w3i8vabd', 'mwi1wy0414vz', 'mwi1x9z30cfk', 'mwi1xyfwnwbo', 'mwi1ygl80c02',
    'mwi1zzno7j6w', 'mwi22xv7iwh0', 'mwi2449hkauj', 'mwi26etxx2qc', 'mwi27l71f2pf', 'mwi2ash3kmvc', 'mwi2b6ce5pi6', 'mwi2bi809sl4',
    'mwi2bw3e8a30', 'mwi2dquf4nen', 'mwi2e48ndyww', 'mwi2itiq8u6o', 'mwi2lavs9xdk', 'mwi2milyddnk', 'mwi2nkjchu6y', 'mwi2ny3t42qp',
    'mwi2pkv4kzk7', 'mwi2qdnnqc1q', 'mwi2qpcolsqj', 'mwi2r6e4rr42', 'mwi2rlhrd70d', 'mwi2s28vyhn4', 'mwi2szrt2syy', 'mwi2v4ehxe9a',
    'mwi2w3kl9tkn', 'mwi2wtfo5png', 'mwi2x9vy89oc', 'mwi2y1rww82k', 'mwi2ysr6yxlr', 'mwi37jjao7mt', 'mwi3f9ig429t', 'mwi3ie3h9f8s'
    ] },
    { marca: 'ck_notas_limpias_20261123', hasta: 1795462140000 },
    { marca: 'ck_notas_limpias_20261123_9', hasta: 1795471118850, ids: [
    'mwtt59tu6v3y', 'mwtt3pn7lmf1', 'mwtt0dwb7jvh', 'mwtsychc2h7e', 'mwtsw620ky1t', 'mwtstn7fi1uy', 'mwtssx7djj0k', 'mwtsra3g83iz',
    'mwtspdamci94', 'mwtsobl3zvye', 'mwtsm0w9ws1l', 'mwtsl3c3xrag', 'mwtsjopz3x1v', 'mwtsiinnifcb'
    ] },
    { marca: 'ck_notas_limpias_20261123_11', hasta: 1795479931786, ids: [
    'mwtye5xmabud', 'mwtyalb2zp4r', 'mwtya9hr8owv', 'mwty8abmwhyk', 'mwty7nke4cqm', 'mwty7183dzjn', 'mwty56rj9ucl', 'mwty4bsrif75',
    'mwty2acl5o88', 'mwty1yeu63u3', 'mwtxz22mz40y', 'mwtxwb0ivea4'
    ] },
    { marca: 'ck_notas_limpias_20261124_12', hasta: 1795559916359, ids: [
    'mwva0ifbqmvy', 'mwv9zdlgf9hr', 'mwv9yohb2qcc', 'mwv9y3f8n20n', 'mwv9wv36tegx', 'mwv9wkscogr6', 'mwv9tt3nblp2', 'mwv9sxyvfgpe',
    'mwv9rkbc47ko', 'mwv9r0dee8ql', 'mwv9pt0ap81l', 'mwv9p7fq7jzx', 'mwv9opobuuep', 'mwv9o8mifrz7', 'mwv9nzowx0hy', 'mwv9nba1ger7',
    'mwv9mwwsetsf', 'mwv9krp7t3ue', 'mwv9jpf73oc8', 'mwv9j2uc0ljt', 'mwv9isuljrf1', 'mwv9ggqcfmu5', 'mwv9fzqngubq', 'mwv9dp8by4qi',
    'mwv9daa2hp02', 'mwv9bwadh0lr', 'mwv9ai6bd5gg', 'mwv99wneo0md', 'mwv999mecva0', 'mwv98flydpq2', 'mwv94teq6fn0', 'mwv92zqis7j4',
    'mwv90mu1d64b', 'mwv8yu7zk210', 'mwv8vj9yfpje', 'mwv8u20zzaqm', 'mwv8sfoon4ci', 'mwv8rs8uhtzx', 'mwv8qjmhn0ib', 'mwv8q3i85yn9',
    'mwv8ls5ruco3', 'mwv8lavdxs24', 'mwv8klhgoe7d', 'mwv8jsuk0ggg', 'mwv8j0hgsw35', 'mwv8hdpxl3za', 'mwv6o1tq7572', 'mwv6mn7xkv1t',
    'mwv6l1g9rd4z', 'mwv6ixq7s2er', 'mwv6dkikce5c'
    ] },
    { marca: 'ck_notas_limpias_20261125_14', hasta: 1795637234712, ids: [
    'mwwk1pncbl59', 'mwwjymxhkwkp', 'mwwjxuwowr2u', 'mwwjwn501a1w', 'mwwjtx6v50g8', 'mwwjtkhp8q43', 'mwwjsyvjp4kx', 'mwwjr51wzp6r',
    'mwwjpx8nnv7y', 'mwwjo8z8gx99', 'mwwjlvkouo5d', 'mwwjl1w3560l', 'mwwjjfa8zqvw', 'mwwji9hd53uk', 'mwwjgsxjx8wk', 'mwwjgi5o7xn6',
    'mwwjfr3g8ux0', 'mwwjfba3ntms', 'mwwjexzvoj8i', 'mwwjdmh21g22', 'mwwj9183vkau', 'mwwj8fs8mtee', 'mwwj69zqshs3', 'mwwj5hi1ozbw',
    'mwwj3z90luex', 'mwwj3bq3kxnf', 'mwwj24m958l1', 'mwwizaimmiji', 'mwwiy2ic9lj8', 'mwwiuq8rmry5', 'mwwiu3jfllem', 'mwwit0t6vje6',
    'mwwirluv5dow', 'mwwimhhhx514', 'mwwil9swt3zn', 'mwwikrtn47ae', 'mwwijw3bvct3', 'mwwiim40u247', 'mwvb2pxf203w'
    ] },
    { marca: 'ck_notas_limpias_20261129_9', hasta: 1795990986253, ids: [
    'mx2enu31h0p2', 'mx2em5jxjhtb', 'mx2ejubi83pp', 'mx2eh19vvy0e', 'mx2ecjaif2sh', 'mx2e8spy46ef', 'mx2e77rg8mf0', 'mx2e5gqcxyib',
    'mx2dzx698n87', 'mx2dwvqgdv77', 'mx2duij1tnsn', 'mx2dr5qaa1h6', 'mx2dpm0p1vdq', 'mx2dlgh80ai6', 'mx2dl5fdr9c1', 'mx2dkcow9gda',
    'mx2ddhm6dy4s', 'mx2dcsdevd4r'
    ] },
    { marca: 'ck_notas_limpias_20261130_11', hasta: 1796072844059, ids: [
    'mx3rebyzwkum', 'mx3rd00oalq4', 'mx3r9prk9gp7', 'mx3r8nr3wv41', 'mx3r6ctgub1j', 'mx3r4atzj2nx', 'mx3qyygqqno0', 'mx3qy4p9j0id',
    'mx3qtlm61hjj', 'mx3qskz0nygv', 'mx3qrfu2xpo6', 'mx3qqu864b6o', 'mx3qo6xgeio5', 'mx3qloxj81qr', 'mx3ql1yl5evr', 'mx3qiv6v9ufp',
    'mx3qhygo1nvg', 'mx3qhp1q0av4', 'mx3qge988jf2', 'mx3qf5weih83', 'mx3qej8mu2w6', 'mx3qdtyxhu0e', 'mx3qd1lp1tll', 'mx3qbvdgq2ko',
    'mx3qatvfvzym', 'mx3q9t7h2r7i', 'mx3q9i0wyib2', 'mx3q7v082io7', 'mx3q4r9ts9p2', 'mx3q4ckmupd9', 'mx3q43b64naa', 'mx3q2jgylhvw',
    'mx3q11nczn26', 'mx3pv7ju52sh', 'mx3ptchrydyc', 'mx3psi8dr5n4', 'mx3prvfbhahh', 'mx3po7quhwkl', 'mx3pnly1lcop', 'mx3pleulo07s',
    'mx3pk8l78ccu', 'mx3pgc8rh5mz', 'mx3pb2mizowq', 'mx3p6jxl0d32'
    ] },
    { marca: 'ck_notas_limpias_20261129_10', hasta: 1796002069478, ids: [
    'mx2l9dyeqp6a', 'mx2l7xov2sc1', 'mx2l64a53l2o', 'mx2kzypi50bb', 'mx2kvioskqte', 'mx2ksn5f228a', 'mx2krt8mwryv', 'mx2kmo91be8l',
    'mx2kmdsba978', 'mx2kigctl25u', 'mx2ki2scnddq', 'mx2kgqx8hn15'
    ] },
    { marca: 'ck_notas_limpias_20261130_12', hasta: 1796078611466, ids: [
    'mx3uty4qad86', 'mx3usmuj4a1k', 'mx3usc4y70mh', 'mx3uqt14788n', 'mx3uplqhbphn', 'mx3unt65m97d', 'mx3umv7i0vgq', 'mx3ulvycexw9',
    'mx3uis9gtk4y', 'mx3uifbgg5l3'
    ] },
    { marca: 'ck_notas_limpias_20261202_13', hasta: 1796175742201, ids: [
    'mx5gnsopnxed', 'mx5gmbrx8pyd', 'mx5glpheo9yb', 'mx5gig9bvqeb', 'mx5gi8idp11k', 'mx5ggz5jvs0n', 'mx5geyvkcsrc', 'mx5gdtt64a0m',
    'mx5gd9nnbivj'
    ] },
    { marca: 'ck_notas_limpias_20261203_14', hasta: 1796334364329, ids: [
    'mx833maxi3mm', 'mx830sue2jq0', 'mx82zq4p4qvp', 'mx82ypwcueqh', 'mx82xtt6xq72'
    ] }
  ];
  const pendientes = TANDAS.filter(t => { try { return !localStorage.getItem(t.marca); } catch (e) { return false; } });
  if (!pendientes.length) return;
  const borrar = n => pendientes.some(t => {
    if (!n || (n.creado || 0) > t.hasta) return false;
    return !t.ids || t.ids.indexOf(n.id) >= 0;
  });
  try {
    const r = indexedDB.open('ck_notas_prueba', 1);
    r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('notas')) d.createObjectStore('notas', { keyPath: 'id' }); if (!d.objectStoreNames.contains('ajustes')) d.createObjectStore('ajustes'); };
    r.onsuccess = () => {
      const d = r.result;
      try {
        const t = d.transaction('notas', 'readwrite'), s = t.objectStore('notas');
        let n = 0;
        const c = s.openCursor();
        c.onsuccess = () => {
          const k = c.result; if (!k) return;
          if (borrar(k.value)) { k.delete(); n++; }
          k.continue();
        };
        t.oncomplete = () => {
          try { pendientes.forEach(p => localStorage.setItem(p.marca, String(n))); } catch (e) {}
          console.info('[notas] se borraron ' + n + ' notas ya arregladas (con sus trazos)');
          d.close();
        };
        t.onerror = () => d.close();
      } catch (e) { d.close(); }
    };
  } catch (e) {}
})();
