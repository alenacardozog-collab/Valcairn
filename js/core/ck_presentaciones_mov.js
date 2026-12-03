'use strict';
/* Movimientos de las presentaciones de personajes (23/11, pedido del dueño: "acomoda las pantallas de presentacion de los
   personajes, deja las fotos como estan y la paleta de colores y tipografia, pero haz una animacion de motion diferente,
   acorde a cada personaje estilo y tema, puede variar entre tapar una parte de la pantalla o toda, segun recurra").
   ck_presentaciones.js (v3) arma la tarjeta como siempre (la franja, el retrato, el nombre en su letra, el título, los
   efectos y el sonido) y le pasa a cada personaje su movimiento: cómo entra, cómo sale, qué tapa y cuánto dura.
   TAPA TODA LA PANTALLA:
     · Rey Aldric ......... Telón real: dos cortinas de terciopelo se cierran, la franja se abre en el medio y el Rey sube.
     · Mira ............... Farol: todo se oscurece menos la luz de su farol, que tiembla.
     · Grushak ............ Estandarte de guerra: un estandarte gigante cae de arriba con un golpe que sacude todo.
     · El Nigromante ...... Niebla que lo traga todo: sube desde abajo y él aparece de la bruma.
     · Garra Negra ........ Sombra de la manada: la oscuridad se cierra desde los bordes y cuatro zarpazos cruzan la pantalla.
     · Orbath, el Ojo ..... Ojo que se abre: dos párpados cubren la pantalla y se abren dejando ver sólo la franja.
     · Gromm, el Martillo . Martillazo: fogonazo, la franja cae de golpe y la pantalla se raja.
     · Malakar ............ Círculo rúnico: un círculo de runas crece desde el centro hasta cubrir todo.
     · Azrath ............. Infierno: el fuego sube desde abajo y él sale de las llamas.
   TAPA UNA PARTE (la franja):
     · Bruno .............. Tajo de espada: un tajo blanco cruza y la franja se abre desde el corte; sale partida.
     · Eloy ............... Página: la franja se abre como una hoja que se da vuelta.
     · Elia ............... Destello: la franja se abre en un círculo de luz desde ella.
     · Gorak .............. La tierra se parte: la franja sube desde abajo de un salto.
     · Gorvak ............. Reja del coliseo: una reja tapa la franja y se levanta.
     · Kragmor ............ Zarpazos: la franja se abre en tres desgarros.
     · Ulrak .............. Flecha: una flecha cruza y la franja se despliega desde su estela.
     · Gran Esqueleto ..... Huesos: la franja entra a los tirones, traqueteando, y sale desarmándose.
     · Sir Gaspar ......... Carta sellada: la franja se despliega como una carta y cae un sello de lacre.
     · Fauces, el Sabueso . Carrera: entra y sale a toda velocidad, inclinada, con líneas de velocidad.
     · Seravel, Segadora .. Guadaña: un barrido curvo la descubre de un lado al otro.
     · Taurax (Minotauro) . Embestida: entra a la carga desde lejos y frena de golpe.
     · Morvane (Caballero)  Visera: dos placas de acero tapan la franja y se abren como una visera.
   Borrar su línea de index.html vuelve a la entrada de antes (la franja de costado para todos). */
(function () {
  if (typeof document === 'undefined') return;
  const css = `
#ckp.mov .ckp-banda, #ckp.mov.on .ckp-banda, #ckp.mov.sale .ckp-banda, #ckp.mov .ckp-tira, #ckp.mov.on .ckp-tira, #ckp.mov.sale .ckp-tira { transform: none; transition: none; }
#ckp.ret-mov .ckp-retrato, #ckp.ret-mov.on .ckp-retrato, #ckp.ret-mov.sale .ckp-retrato { animation: none; }
#ckp.mov:not(.on) { visibility: hidden; }
#ckp.ret-mov .ckp-sombra { display: none; }
#ckp .mv { position: absolute; pointer-events: none; }
`;
  const estilo = () => { if (!document.getElementById('ckp-mov-css')) { const s = document.createElement('style'); s.id = 'ckp-mov-css'; s.textContent = css; document.head.appendChild(s); } };

  // ------------------------------------------------------------------ ayudas
  const ani = (el, kf, o) => el.animate(kf, Object.assign({ fill: 'both' }, o || {}));
  const capa = (k, css, antes) => {
    const d = document.createElement('div'); d.className = 'mv'; d.style.cssText += css;
    const rr = /border-radius:\s*([^;]+);/.exec(css); if (rr) d.style.setProperty('border-radius', rr[1].trim(), 'important');   // (styles.css cuadra todas las esquinas con !important)
    if (antes) k.el.insertBefore(d, antes); else k.el.appendChild(d);
    return d;
  };
  const M = k => (k.der ? -1 : 1);
  const tr = (k, t) => (t || '') + ' scaleX(' + M(k) + ')';
  const sacude = (k, f, ms, delay) => ani(k.el, [0, 1, 2, 3, 4, 5, 6].map(i => ({ translate: i === 6 ? '0 0' : (i % 2 ? -1 : 1) * f * (1 - i / 6) + 'px ' + (i % 2 ? 1 : -1) * f * 0.6 * (1 - i / 6) + 'px' })),
    { duration: ms || 280, delay: delay || 0, fill: 'none' });
  const destello = (k, delay, op) => ani(k.flash, [{ opacity: op || 0.6 }, { opacity: 0 }], { duration: 280, delay: delay || 0, fill: 'none' });
  const poly = pts => 'polygon(' + pts.map(([x, y]) => x.toFixed(2) + '% ' + y.toFixed(2) + '%').join(',') + ')';
  const forma = k => (k.der ? [[0, 0], [100, 10], [100, 100], [0, 90]] : [[0, 10], [100, 0], [100, 90], [0, 100]]);
  const respira = (k, delay) => ani(k.img, [{ translate: '0 0' }, { translate: '0 -2%' }, { translate: '0 0' }], { duration: 2400, delay: delay || 600, iterations: Infinity, fill: 'none', easing: 'ease-in-out' });
  const tiras = (k, kf, o) => { ani(k.tira1, kf, o); ani(k.tira2, kf, o); };
  const T = (k, o) => ani(k.txt, [{ opacity: 1, transform: 'none', filter: 'none' }, o], { duration: 260, easing: 'ease-in' });   // (el texto al salir)
  const banda = k => k.banda;
  const mitadY = k => k.top + k.H / 2;
  const acento = k => k.c.acento;

  // ------------------------------------------------------------------ los movimientos
  const MOV = {
    // ============================== TAPAN TODA LA PANTALLA
    rey: {
      retrato: true, dura: 3500, salida: 560,
      entrar(k) {
        const c = k.c, tela = (lado) => capa(k, `top:0;bottom:0;${lado}:0;width:51%;background:linear-gradient(${lado === 'left' ? 90 : 270}deg,rgba(0,0,0,.35),transparent 18%,transparent 80%,rgba(0,0,0,.6)),
          linear-gradient(180deg,rgba(0,0,0,0) 60%,rgba(0,0,0,.45)),repeating-linear-gradient(90deg,${c.banda[0]} 0,${c.banda[1]} 24px,${c.banda[1]} 30px,${c.banda[0]} 54px);
          box-shadow:inset 0 -9px 0 ${c.acento},inset 0 -12px 0 rgba(0,0,0,.55);`, k.banda);
        const iz = tela('left'), de = tela('right');
        const alto = Math.round(k.top * 0.5);
        const cenefa = capa(k, `left:0;right:0;top:0;height:${alto + 20}px;background:radial-gradient(ellipse 50% 100% at 50% 0,${c.banda[1]} 94%,${c.acento} 95% 99%,transparent 100%) 0 ${alto}px/72px 20px repeat-x,
          linear-gradient(180deg,${c.banda[0]},${c.banda[1]}) 0 0/100% ${alto}px no-repeat;box-shadow:inset 0 ${alto - 3}px 0 -${alto - 6}px ${c.acento};`, k.banda);
        k.telas = [iz, de, cenefa];
        ani(iz, [{ transform: 'translateX(-102%)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.9,.3,1)' });
        ani(de, [{ transform: 'translateX(102%)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.9,.3,1)' });
        ani(cenefa, [{ transform: 'translateY(-110%)' }, { transform: 'none' }], { duration: 420, delay: 120, easing: 'cubic-bezier(.3,1.3,.4,1)' });
        ani(banda(k), [{ clipPath: poly([[50, 50], [50, 50], [50, 50], [50, 50]]) }, { clipPath: poly(forma(k)) }], { duration: 420, delay: 430, easing: 'cubic-bezier(.2,.9,.3,1)' });
        tiras(k, [{ opacity: 0, transform: 'scaleX(0)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 560 });
        ani(k.img, [{ opacity: 0, transform: tr(k, 'translateY(35%)') }, { opacity: 1, transform: tr(k, 'translateY(-3%)'), offset: 0.75 }, { opacity: 1, transform: tr(k) }], { duration: 560, delay: 520, easing: 'ease-out' });
        destello(k, 560, 0.7); respira(k, 1200);
      },
      salir(k) {
        ani(k.telas[0], [{ transform: 'none' }, { transform: 'translateX(-102%)' }], { duration: 520, easing: 'cubic-bezier(.6,0,.4,1)' });
        ani(k.telas[1], [{ transform: 'none' }, { transform: 'translateX(102%)' }], { duration: 520, easing: 'cubic-bezier(.6,0,.4,1)' });
        ani(k.telas[2], [{ transform: 'none' }, { transform: 'translateY(-110%)' }], { duration: 420, delay: 120, easing: 'ease-in' });
        ani(banda(k), [{ clipPath: poly(forma(k)) }, { clipPath: poly([[50, 50], [50, 50], [50, 50], [50, 50]]) }], { duration: 300, easing: 'ease-in' });
        tiras(k, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
        ani(k.img, [{ opacity: 1, transform: tr(k) }, { opacity: 0, transform: tr(k, 'translateY(20%)') }], { duration: 320, easing: 'ease-in' });
      }
    },
    mira: {
      dura: 3600, salida: 520,
      entrar(k) {
        // (un agujero de luz en la oscuridad: un círculo enorme con el centro transparente, que se agranda y tiembla)
        const D = Math.max(k.R.w, k.R.h) * 3, cy = k.py + k.PW * 0.42;
        const os = capa(k, `left:${k.px - D / 2}px;top:${cy - D / 2}px;width:${D}px;height:${D}px;border-radius:50%;background:radial-gradient(circle,rgba(255,214,140,.10) 0,rgba(255,214,140,.05) 5%,rgba(4,10,12,.94) 11%,rgba(4,10,12,.96) 100%);`, k.banda);
        k.oscuro = os;
        ani(os, [{ opacity: 0, transform: 'scale(.55)' }, { opacity: 1, transform: 'scale(.6)', offset: 0.2 }, { opacity: 1, transform: 'scale(1.45)' }], { duration: 1300, easing: 'cubic-bezier(.3,.6,.3,1)' });
        ani(os, [{ translate: '0 0' }, { translate: '3px -2px' }, { translate: '-2px 1px' }, { translate: '0 0' }], { duration: 420, delay: 1300, iterations: Infinity, composite: 'add', fill: 'none' });
        ani(banda(k), [{ opacity: 0, transform: 'translateX(' + (k.der ? 6 : -6) + '%)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 380, easing: 'ease-out' });
        tiras(k, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 600 });
      },
      salir(k) {
        ani(k.oscuro, [{ opacity: 1 }, { opacity: 0 }], { duration: 480, easing: 'ease-in' });
        ani(banda(k), [{ opacity: 1 }, { opacity: 0 }], { duration: 360 });
        tiras(k, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
      }
    },
    grushak: {
      retrato: true, dura: 3300, salida: 420,
      entrar(k) {
        const c = k.c, mella = [];
        for (let x = 0; x <= 100; x += 4) mella.push([x, 92 + (x / 4 % 2 ? 8 : 0)]);
        const est = capa(k, `left:6%;right:6%;top:0;height:100%;background:linear-gradient(180deg,${c.banda[1]},${c.banda[0]} 70%);
          box-shadow:inset 14px 0 0 rgba(0,0,0,.35),inset -14px 0 0 rgba(0,0,0,.35),inset 0 10px 0 ${c.acento};clip-path:${poly([[0, 0], [100, 0]].concat(mella.reverse()))};`, k.banda);
        const vara = capa(k, `left:3%;right:3%;top:0;height:14px;background:linear-gradient(180deg,#8a6a3a,#3a2412);box-shadow:0 3px 0 rgba(0,0,0,.5);`, k.banda);
        const em = Math.round(Math.min(k.R.h * 0.3, 190)), ey = k.top + k.H + (k.R.h * 0.92 - k.top - k.H) / 2 - em / 2;
        const marca = document.createElement('div');
        marca.style.cssText = `position:absolute;left:calc(50% - ${em / 2}px);top:${ey}px;width:${em}px;height:${em}px;border:${Math.round(em * 0.06)}px solid ${c.acento};opacity:.85;
          box-shadow:0 0 0 ${Math.round(em * 0.03)}px rgba(0,0,0,.45),inset 0 0 0 ${Math.round(em * 0.03)}px rgba(0,0,0,.45);
          background:linear-gradient(90deg,transparent 24%,${c.acento} 24% 32%,transparent 32% 46%,${c.acento} 46% 54%,transparent 54% 68%,${c.acento} 68% 76%,transparent 76%) 50% 50%/100% 64% no-repeat;transform:rotate(-10deg);`;
        marca.style.setProperty('border-radius', '50%', 'important');
        est.appendChild(marca);
        k.est = [est, vara];
        [est, vara].forEach(e => ani(e, [{ transform: 'translateY(-105%)' }, { transform: 'translateY(2%)', offset: 0.7 }, { transform: 'translateY(-1%)', offset: 0.85 }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.5,0,.75,0)' }));
        sacude(k, 12, 320, 390);
        ani(banda(k), [{ opacity: 0, transform: 'scale(1.3)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: 600, easing: 'cubic-bezier(.5,0,.75,0)' });
        ani(k.img, [{ opacity: 0, transform: tr(k, 'scale(1.5)') }, { opacity: 1, transform: tr(k, 'scale(.95)'), offset: 0.8 }, { opacity: 1, transform: tr(k) }], { duration: 300, delay: 700, easing: 'cubic-bezier(.5,0,.75,0)' });
        sacude(k, 8, 220, 980); respira(k, 1300);
      },
      salir(k) {
        k.est.forEach(e => ani(e, [{ transform: 'none' }, { transform: 'translateY(-105%)' }], { duration: 400, easing: 'cubic-bezier(.6,0,.9,.4)' }));
        ani(banda(k), [{ opacity: 1 }, { opacity: 0 }], { duration: 250 });
        ani(k.img, [{ opacity: 1, transform: tr(k) }, { opacity: 0, transform: tr(k, 'translateY(-30%)') }], { duration: 320, easing: 'ease-in' });
      }
    },
    nigro: {
      retrato: true, dura: 3800, salida: 560,
      entrar(k) {
        const niebla = capa(k, `left:-10%;right:-10%;top:0;height:130%;background:radial-gradient(ellipse at 30% 80%,rgba(125,255,106,.25),transparent 55%),radial-gradient(ellipse at 75% 70%,rgba(123,44,194,.35),transparent 60%),linear-gradient(180deg,rgba(10,6,18,.55),rgba(10,6,18,.93) 45%);filter:blur(2px);`, k.banda);
        k.niebla = niebla;
        ani(niebla, [{ opacity: 0, transform: 'translateY(60%)' }, { opacity: 1, transform: 'translateY(-12%)' }], { duration: 900, easing: 'cubic-bezier(.3,.7,.3,1)' });
        ani(niebla, [{ translate: '0 0' }, { translate: '-2% 1%' }, { translate: '0 0' }], { duration: 3000, delay: 900, iterations: Infinity, fill: 'none', easing: 'ease-in-out' });
        ani(banda(k), [{ opacity: 0, filter: 'blur(10px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 700, delay: 500, easing: 'ease-out' });
        tiras(k, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 800 });
        ani(k.img, [{ opacity: 0, transform: tr(k, 'scale(1.1)'), filter: 'blur(8px) brightness(.3)' }, { opacity: 1, transform: tr(k), filter: 'blur(0) brightness(1) drop-shadow(0 0 8px rgba(125,255,106,.5))' }], { duration: 1000, delay: 600, easing: 'ease-out' });
        respira(k, 1700);
      },
      salir(k) {
        ani(k.niebla, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-12%) scale(1.15)' }], { duration: 540, easing: 'ease-in' });
        ani(banda(k), [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(10px)' }], { duration: 420 });
        ani(k.img, [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(10px)' }], { duration: 420 });
        T(k, { opacity: 0, filter: 'blur(6px)' });
      }
    },
    garra: {
      dura: 3400, salida: 480,
      entrar(k) {
        const som = capa(k, `left:-25%;top:-25%;width:150%;height:150%;background:radial-gradient(ellipse at 50% 45%,transparent 18%,rgba(12,3,3,.88) 52%,rgba(6,1,1,.97) 75%);`, k.banda);
        k.sombra = som;
        ani(som, [{ opacity: 0, transform: 'scale(1.8)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.3,.8,.3,1)' });
        const zz = [];
        for (let i = 0; i < 4; i++) {
          const z = capa(k, `left:${8 + i * 24}%;top:-10%;width:2.4%;height:120%;background:linear-gradient(180deg,transparent,${acento(k)} 20%,#2a0606 50%,${acento(k)} 80%,transparent);transform-origin:50% 0;rotate:22deg;box-shadow:0 0 12px rgba(255,60,40,.6);`, k.banda);
          ani(z, [{ transform: 'scaleY(0)', opacity: 1 }, { transform: 'scaleY(1)', opacity: 1, offset: 0.35 }, { transform: 'scaleY(1)', opacity: 0 }], { duration: 760, delay: 200 + i * 70, easing: 'cubic-bezier(.4,0,.2,1)' });
          zz.push(z);
        }
        sacude(k, 9, 300, 240);
        ani(banda(k), [{ opacity: 0, transform: 'translateX(' + (k.der ? 30 : -30) + '%)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 420, easing: 'cubic-bezier(.2,.9,.25,1)' });
      },
      salir(k) {
        ani(k.sombra, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.8)' }], { duration: 460, easing: 'ease-in' });
        ani(banda(k), [{ opacity: 1 }, { opacity: 0, transform: 'translateX(' + (k.der ? -30 : 30) + '%)' }], { duration: 360, easing: 'ease-in' });
      }
    },
    rc_ojo: {
      dura: 3600, salida: 560,
      entrar(k) {
        const c = k.c, H = k.R.h, arriba = k.top - 8, abajo = H - (k.top + k.H) - 8;
        const lid = (lado) => capa(k, `left:-5%;width:110%;${lado}:0;height:52%;background:linear-gradient(${lado === 'top' ? 180 : 0}deg,#050304 40%,${c.banda[0]});
          border-${lado === 'top' ? 'bottom' : 'top'}:3px solid ${c.acento};border-radius:${lado === 'top' ? '0 0 50% 50% / 0 0 34px 34px' : '50% 50% 0 0 / 34px 34px 0 0'};box-shadow:0 0 18px ${c.acento};`, k.banda);
        const p1 = lid('top'), p2 = lid('bottom');
        k.parpados = [p1, p2];
        const sub = (H * 0.52 - arriba) / (H * 0.52) * 100, baja = (H * 0.52 - abajo) / (H * 0.52) * 100;
        // cerrado → se abre de a poco (con un parpadeo) dejando ver sólo la franja
        ani(p1, [{ transform: 'translateY(-100%)' }, { transform: 'none', offset: 0.3 }, { transform: 'none', offset: 0.45 }, { transform: `translateY(-${sub}%)`, offset: 0.75 }, { transform: `translateY(-${sub * 0.6}%)`, offset: 0.85 }, { transform: `translateY(-${sub}%)` }], { duration: 1300, easing: 'ease-in-out' });
        ani(p2, [{ transform: 'translateY(100%)' }, { transform: 'none', offset: 0.3 }, { transform: 'none', offset: 0.45 }, { transform: `translateY(${baja}%)`, offset: 0.75 }, { transform: `translateY(${baja * 0.6}%)`, offset: 0.85 }, { transform: `translateY(${baja}%)` }], { duration: 1300, easing: 'ease-in-out' });
        ani(banda(k), [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 600 });
      },
      salir(k) {
        k.parpados.forEach((p, i) => ani(p, [{}, { transform: 'none', offset: 0.6 }, { transform: 'none', opacity: 0 }], { duration: 540, easing: 'ease-in' }));
        ani(banda(k), [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
      }
    },
    rc_martillo: {
      retrato: true, dura: 3200, salida: 420,
      entrar(k) {
        const velo = capa(k, `inset:0;background:rgba(10,2,2,.62);`, k.banda);
        k.velo2 = velo;
        ani(velo, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, delay: 300 });
        ani(banda(k), [{ transform: 'translateY(-260%)' }, { transform: 'translateY(4%)', offset: 0.6 }, { transform: 'translateY(-6%)', offset: 0.75 }, { transform: 'translateY(2%)', offset: 0.88 }, { transform: 'none' }], { duration: 600, delay: 160, easing: 'cubic-bezier(.55,0,.8,.2)' });
        tiras(k, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 540 });
        destello(k, 520, 0.85); sacude(k, 16, 420, 520);
        // grietas desde el golpe
        const gx = k.R.w / 2, gy = k.top + k.H;
        for (let i = 0; i < 7; i++) {
          const g = capa(k, `left:${gx}px;top:${gy}px;width:${k.R.w * (0.25 + Math.random() * 0.3)}px;height:3px;background:linear-gradient(90deg,#fff0d0,${acento(k)},transparent);transform-origin:0 50%;rotate:${-170 + i * 26 + Math.random() * 10}deg;box-shadow:0 0 6px ${acento(k)};`);
          ani(g, [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.3 }, { transform: 'scaleX(1)', opacity: 0 }], { duration: 900, delay: 520, easing: 'ease-out' });
        }
        ani(k.img, [{ opacity: 0, transform: tr(k, 'translateY(-60%)') }, { opacity: 1, transform: tr(k, 'translateY(3%)'), offset: 0.7 }, { opacity: 1, transform: tr(k) }], { duration: 420, delay: 380, easing: 'cubic-bezier(.55,0,.8,.2)' });
        respira(k, 1200);
      },
      salir(k) {
        ani(banda(k), [{ transform: 'none' }, { transform: 'translateY(260%)' }], { duration: 400, easing: 'cubic-bezier(.6,0,.9,.4)' });
        ani(k.img, [{ opacity: 1, transform: tr(k) }, { opacity: 0, transform: tr(k, 'translateY(60%)') }], { duration: 380, easing: 'ease-in' });
        ani(k.velo2, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
      }
    },
    brujo: {
      retrato: true, dura: 3700, salida: 520,
      entrar(k) {
        const c = k.c, D = Math.hypot(k.R.w, k.R.h) * 2.1, cx = k.R.w / 2, cy = mitadY(k);
        const fondo = capa(k, `left:${cx - D / 2}px;top:${cy - D / 2}px;width:${D}px;height:${D}px;border-radius:50%;background:radial-gradient(circle,${c.banda[1]}ee,${c.banda[0]}f5 55%,#05020a 70%);`, k.banda);
        const anillo = capa(k, `left:${cx - 120}px;top:${cy - 120}px;width:240px;height:240px;border-radius:50%;border:3px dashed ${c.acento};box-shadow:0 0 16px ${c.acento},inset 0 0 16px ${c.acento};`, k.banda);
        const anillo2 = capa(k, `left:${cx - 90}px;top:${cy - 90}px;width:180px;height:180px;border-radius:50%;border:2px solid ${c.colores[1]};box-shadow:0 0 10px ${c.colores[1]};`, k.banda);
        k.circ = [fondo, anillo, anillo2];
        ani(fondo, [{ transform: 'scale(0)' }, { transform: 'scale(.12)', offset: 0.35 }, { transform: 'scale(1)' }], { duration: 900, easing: 'cubic-bezier(.6,0,.3,1)' });
        ani(anillo, [{ transform: 'scale(0) rotate(0)', opacity: 1 }, { transform: 'scale(1) rotate(120deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(7) rotate(300deg)', opacity: 0 }], { duration: 1100, easing: 'ease-in' });
        ani(anillo2, [{ transform: 'scale(0) rotate(0)', opacity: 1 }, { transform: 'scale(1) rotate(-120deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(7) rotate(-300deg)', opacity: 0 }], { duration: 1100, delay: 60, easing: 'ease-in' });
        ani(banda(k), [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 700, easing: 'ease-out' });
        tiras(k, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 900 });
        ani(k.img, [{ opacity: 0, transform: tr(k, 'scale(.6) rotate(-8deg)'), filter: 'brightness(3)' }, { opacity: 1, transform: tr(k), filter: 'brightness(1)' }], { duration: 520, delay: 760, easing: 'cubic-bezier(.2,1.3,.4,1)' });
        respira(k, 1400);
      },
      salir(k) {
        ani(k.circ[0], [{ transform: 'none' }, { transform: 'scale(0)' }], { duration: 500, easing: 'cubic-bezier(.7,0,.9,.4)' });
        ani(banda(k), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.6)' }], { duration: 380, easing: 'ease-in' });
        ani(k.img, [{ opacity: 1, transform: tr(k) }, { opacity: 0, transform: tr(k, 'scale(.3) rotate(20deg)') }], { duration: 380, easing: 'ease-in' });
        T(k, { opacity: 0, transform: 'scale(.6)' });
      }
    },
    demonio: {
      retrato: true, dura: 3600, salida: 520,
      entrar(k) {
        const c = k.c, alto = Math.round(k.R.h - k.top - k.H * 0.55);
        const lenguas = (n, hondo) => { const p = [[0, 100]]; for (let i = 0; i <= n; i++) { const x = i / n * 100; p.push([x, i % 2 ? hondo * (0.55 + Math.random() * 0.45) : Math.random() * hondo * 0.25]); } p.push([100, 100]); return poly(p); };
        const humo = capa(k, `inset:0;background:radial-gradient(ellipse at 50% 100%,rgba(120,20,4,.55),rgba(18,2,2,.7) 70%);`, k.banda);
        const fuego = capa(k, `left:-3%;right:-3%;bottom:0;height:${alto}px;background:linear-gradient(0deg,${c.acento} 0%,#c8260c 40%,${c.colores[2]} 75%,#3a0404 100%);`, k.banda);
        const dentro = capa(k, `left:-3%;right:-3%;bottom:0;height:${Math.round(alto * 0.62)}px;background:linear-gradient(0deg,${c.colores[0]} 0%,#ffb347 35%,${c.acento} 75%,rgba(255,90,31,.6) 100%);`, k.banda);
        k.fuego = [fuego, dentro, humo];
        ani(humo, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
        [[fuego, 26, 34, 0], [dentro, 34, 30, 90]].forEach(([f, n, h, d]) => {
          ani(f, [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 700, delay: d, easing: 'cubic-bezier(.3,.8,.3,1)' });
          f.style.clipPath = lenguas(n, h);
          ani(f, [{ clipPath: lenguas(n, h) }, { clipPath: lenguas(n, h) }, { clipPath: lenguas(n, h) }], { duration: 420 + d, iterations: Infinity, direction: 'alternate', easing: 'steps(3, end)', fill: 'none' });
        });
        for (let i = 0; i < 6; i++) setTimeout(() => { try { k.chispas(k.R.w * Math.random(), k.R.h - alto * (0.3 + Math.random() * 0.5), 6, ['#fff2b0', '#ffb347', c.acento]); } catch (e) {} }, 500 + i * 300);
        sacude(k, 7, 600, 200);
        ani(banda(k), [{ opacity: 0, transform: 'translateY(70%)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 520, easing: 'cubic-bezier(.2,.9,.3,1)' });
        tiras(k, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 800 });
        ani(k.img, [{ opacity: 0, transform: tr(k, 'translateY(50%)'), filter: 'brightness(2.5) sepia(1) saturate(4) hue-rotate(-20deg)' }, { opacity: 1, transform: tr(k), filter: 'none' }], { duration: 700, delay: 560, easing: 'ease-out' });
        respira(k, 1400);
      },
      salir(k) {
        k.fuego.slice(0, 2).forEach(f => ani(f, [{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 480, easing: 'ease-in' }));
        ani(k.fuego[2], [{ opacity: 1 }, { opacity: 0 }], { duration: 500 });
        ani(banda(k), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(70%)' }], { duration: 420, easing: 'ease-in' });
        ani(k.img, [{ opacity: 1, transform: tr(k) }, { opacity: 0, transform: tr(k, 'translateY(50%)') }], { duration: 420, easing: 'ease-in' });
      }
    },

    // ============================== TAPAN UNA PARTE (LA FRANJA)
    bruno: {
      retrato: true, salida: 340,
      entrar(k) {
        const linea = k.der ? [[0, 50], [100, 55], [100, 55], [0, 50]] : [[0, 55], [100, 45], [100, 45], [0, 55]];
        const tajo = capa(k, `left:-4%;width:108%;top:${mitadY(k) - 2}px;height:4px;background:linear-gradient(90deg,transparent,#fff 20%,#fff 80%,transparent);box-shadow:0 0 14px #fff,0 0 4px ${acento(k)};transform-origin:${k.der ? '100%' : '0'} 50%;rotate:${k.der ? 3 : -3}deg;`);
        ani(tajo, [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.4 }, { transform: 'scaleX(1) scaleY(.2)', opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1)' });
        ani(banda(k), [{ clipPath: poly(linea) }, { clipPath: poly(forma(k)) }], { duration: 300, delay: 160, easing: 'cubic-bezier(.2,.9,.3,1)' });
        tiras(k, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 360 });
        ani(k.img, [{ opacity: 0, transform: tr(k, 'translateX(-12%)'), filter: 'brightness(3)' }, { opacity: 1, transform: tr(k), filter: 'brightness(1)' }], { duration: 300, delay: 240, easing: 'ease-out' });
        destello(k, 140, 0.35); respira(k, 900);
      },
      salir(k) {
        // sale partida: la mitad de arriba sube y la de abajo baja
        const f = forma(k), med = [[0, (f[0][1] + f[3][1]) / 2], [100, (f[1][1] + f[2][1]) / 2]];
        const abajo = poly([med[0], med[1], f[2], f[3]]);
        const arriba = k.banda.cloneNode(false); arriba.style.clipPath = poly([f[0], f[1], med[1], med[0]]); k.el.insertBefore(arriba, k.banda);
        k.banda.getAnimations().forEach(x => x.cancel());
        ani(banda(k), [{ clipPath: abajo, transform: 'none', opacity: 1 }, { clipPath: abajo, transform: 'translateY(40%)', opacity: 0 }], { duration: 320, easing: 'ease-in' });
        ani(arriba, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-40%)', opacity: 0 }], { duration: 320, easing: 'ease-in' });
        ani(k.img, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 });
        tiras(k, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
      }
    },
    eloy: {
      retrato: true, salida: 460,
      entrar(k) {
        k.el.style.perspective = '1400px';
        ani(banda(k), [{ transform: 'rotateY(' + (k.der ? -88 : 88) + 'deg)', opacity: 0.2, transformOrigin: k.der ? '100% 50%' : '0 50%' }, { transform: 'rotateY(0)', opacity: 1, transformOrigin: k.der ? '100% 50%' : '0 50%' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.3,1)' });
        tiras(k, [{ opacity: 0, transform: 'scaleX(0)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 300 });
        ani(k.img, [{ opacity: 0, transform: tr(k, 'translateY(18%)'), filter: 'brightness(2) hue-rotate(60deg)' }, { opacity: 1, transform: tr(k), filter: 'none' }], { duration: 700, delay: 300, easing: 'ease-out' });
        respira(k, 1100);
      },
      salir(k) {
        ani(banda(k), [{ transform: 'rotateY(0)', opacity: 1, transformOrigin: k.der ? '0 50%' : '100% 50%' }, { transform: 'rotateY(' + (k.der ? 88 : -88) + 'deg)', opacity: 0.2, transformOrigin: k.der ? '0 50%' : '100% 50%' }], { duration: 440, easing: 'ease-in' });
        ani(k.img, [{ opacity: 1 }, { opacity: 0, filter: 'brightness(2) hue-rotate(60deg)' }], { duration: 360 });
        tiras(k, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 });
      }
    },
    elia: {
      retrato: true, salida: 480,
      entrar(k) {
        const cx = ((k.px / k.R.w + 0.04) / 1.08 * 100).toFixed(1) + '%', cy = ((k.py + k.PW / 2 - k.top) / k.H * 100).toFixed(1) + '%';
        k.iris = [cx, cy];
        k.banda.style.clipPath = 'none';
        ani(banda(k), [{ clipPath: `circle(0% at ${cx} ${cy})` }, { clipPath: `circle(120% at ${cx} ${cy})` }], { duration: 700, delay: 120, easing: 'cubic-bezier(.3,.7,.2,1)' });
        const halo = capa(k, `left:${k.px - 150}px;top:${k.py + k.PW * 0.5 - 150}px;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.9),rgba(255,192,220,.5) 30%,transparent 65%);mix-blend-mode:screen;`);
        ani(halo, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.6)' }], { duration: 900, easing: 'ease-out' });
        tiras(k, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 500 });
        ani(k.img, [{ opacity: 0, transform: tr(k, 'scale(.6)'), filter: 'brightness(3)' }, { opacity: 1, transform: tr(k, 'scale(1.04)'), offset: 0.7 }, { opacity: 1, transform: tr(k), filter: 'brightness(1)' }], { duration: 640, delay: 140, easing: 'ease-out' });
        respira(k, 1000);
      },
      salir(k) {
        const [cx, cy] = k.iris;
        ani(banda(k), [{ clipPath: `circle(120% at ${cx} ${cy})` }, { clipPath: `circle(0% at ${cx} ${cy})` }], { duration: 460, easing: 'cubic-bezier(.6,0,.8,.4)' });
        ani(k.img, [{ opacity: 1, transform: tr(k) }, { opacity: 0, transform: tr(k, 'scale(.6)'), filter: 'brightness(3)' }], { duration: 420, easing: 'ease-in' });
        tiras(k, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 });
      }
    },
    gorak: {
      retrato: true, salida: 340,
      entrar(k) {
        ani(banda(k), [{ transform: 'translateY(160%)' }, { transform: 'translateY(-10%)', offset: 0.7 }, { transform: 'none' }], { duration: 440, delay: 80, easing: 'cubic-bezier(.3,1.2,.4,1)' });
        sacude(k, 10, 320, 380);
        ani(k.img, [{ opacity: 0, transform: tr(k, 'translateY(70%)') }, { opacity: 1, transform: tr(k, 'translateY(-10%)'), offset: 0.65 }, { opacity: 1, transform: tr(k) }], { duration: 520, delay: 200, easing: 'cubic-bezier(.3,1.2,.4,1)' });
        for (let i = 0; i < 3; i++) setTimeout(() => { try { k.chispas(k.R.w * (0.2 + Math.random() * 0.6), k.top + k.H, 10, ['#8a6a4a', '#5a4030', '#b5e86a']); } catch (e) {} }, 380 + i * 60);
        respira(k, 1000);
      },
      salir(k) {
        ani(banda(k), [{ transform: 'none' }, { transform: 'translateY(160%)' }], { duration: 320, easing: 'cubic-bezier(.6,0,.9,.4)' });
        ani(k.img, [{ opacity: 1, transform: tr(k) }, { opacity: 0, transform: tr(k, 'translateY(60%)') }], { duration: 300, easing: 'ease-in' });
      }
    },
    gorvak: {
      salida: 460,
      entrar(k) {
        const reja = capa(k, `left:-4%;width:108%;top:${k.top - 10}px;height:${k.H + 20}px;background:repeating-linear-gradient(90deg,transparent 0 30px,#2a2420 30px 38px,#5a5048 38px 40px,#2a2420 40px 42px),linear-gradient(180deg,#3a322c 0 10px,transparent 10px calc(100% - 12px),#3a322c calc(100% - 12px));
          box-shadow:inset 0 -4px 0 #1a1410;`, k.img);
        k.reja = reja;
        ani(banda(k), [{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
        ani(reja, [{ transform: 'translateY(-130%)' }, { transform: 'none', offset: 0.25 }, { transform: 'translateY(2%)', offset: 0.3 }, { transform: 'none', offset: 0.6 }, { transform: 'translateY(-' + (k.top + k.H + 30) + 'px)' }], { duration: 1300, easing: 'ease-in-out' });
        sacude(k, 8, 260, 300);
      },
      salir(k) {
        ani(k.reja, [{ transform: 'translateY(-' + (k.top + k.H + 30) + 'px)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.6,0,.9,.4)' });
        ani(banda(k), [{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: 260 });
        ani(k.reja, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: 300, composite: 'replace', fill: 'forwards' });
      }
    },
    kragmor: {
      salida: 340,
      entrar(k) {
        const desgarro = (w) => {
          const pts = [], cs = [20, 50, 80], d = 8;   // tres tiras inclinadas unidas por abajo
          cs.forEach((c, i) => { pts.push([c - w + d, 0], [c + w + d, 0], [c + w - d, 100]); if (i < 2) pts.push([cs[i + 1] - w - d, 100]); });
          pts.push([cs[0] - w - d, 100]);
          return poly(pts);
        };
        ani(banda(k), [{ clipPath: desgarro(0.3) }, { clipPath: desgarro(4), offset: 0.3 }, { clipPath: desgarro(28) }], { duration: 420, delay: 100, easing: 'cubic-bezier(.4,0,.2,1)' });
        k.desgarro = desgarro;
        destello(k, 100, 0.3); sacude(k, 11, 300, 120);
      },
      salir(k) {
        ani(banda(k), [{ clipPath: k.desgarro(28), transform: 'none' }, { clipPath: k.desgarro(0.3), transform: 'translateY(20%)' }], { duration: 320, easing: 'ease-in' });
      }
    },
    ulrak: {
      salida: 380,
      entrar(k) {
        const fl = capa(k, `left:0;width:30%;top:${mitadY(k) - 2}px;height:4px;background:linear-gradient(90deg,transparent,${acento(k)} 70%,#fff);box-shadow:0 0 8px ${acento(k)};${k.der ? 'transform:scaleX(-1);' : ''}`);
        ani(fl, [{ translate: (k.der ? 110 : -110) + 'vw 0', opacity: 1 }, { translate: (k.der ? -10 : 10) + 'vw 0', opacity: 1, offset: 0.8 }, { translate: (k.der ? -120 : 120) + 'vw 0', opacity: 0 }], { duration: 420, easing: 'linear' });
        ani(banda(k), [{ transform: 'scaleY(0)' }, { transform: 'scaleY(.06)', offset: 0.3 }, { transform: 'none' }], { duration: 520, delay: 140, easing: 'cubic-bezier(.2,.9,.3,1)' });
        tiras(k, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 520 });
        k.flecha = () => {
          const f2 = capa(k, `left:0;width:30%;top:${mitadY(k) - 2}px;height:4px;background:linear-gradient(90deg,transparent,${acento(k)} 70%,#fff);${k.der ? 'transform:scaleX(-1);' : ''}`);
          ani(f2, [{ translate: (k.der ? 110 : -110) + 'vw 0' }, { translate: (k.der ? -120 : 120) + 'vw 0' }], { duration: 300, delay: 160, easing: 'linear' });
        };
      },
      salir(k) {
        ani(banda(k), [{ transform: 'none' }, { transform: 'scaleY(.04)', offset: 0.6 }, { transform: 'scaleY(0)' }], { duration: 340, easing: 'ease-in' });
        tiras(k, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
        k.flecha();
      }
    },
    esqueleto: {
      retrato: true, salida: 420,
      entrar(k) {
        ani(banda(k), [{ opacity: 0, transform: 'translateY(-30%) rotate(-2deg)' }, { opacity: 1, transform: 'translateY(-12%) rotate(2deg)' }, { opacity: 0.6, transform: 'translateY(-6%) rotate(-1.5deg)' }, { opacity: 1, transform: 'translateY(4%) rotate(1deg)' }, { opacity: 1, transform: 'none' }], { duration: 640, easing: 'steps(5, end)' });
        ani(k.img, [{ opacity: 0, transform: tr(k, 'translateY(-14%) rotate(-4deg)') }, { opacity: 1, transform: tr(k, 'translateY(6%) rotate(3deg)') }, { opacity: 1, transform: tr(k, 'translateY(-3%) rotate(-2deg)') }, { opacity: 1, transform: tr(k) }], { duration: 600, delay: 160, easing: 'steps(4, end)' });
        ani(k.img, [{ rotate: '0deg' }, { rotate: '1.5deg' }, { rotate: '-1.5deg' }, { rotate: '0deg' }], { duration: 260, delay: 1200, iterations: 6, fill: 'none', easing: 'steps(2, end)' });
      },
      salir(k) {
        ani(banda(k), [{ opacity: 1, transform: 'none' }, { opacity: 0.6, transform: 'translateY(15%) rotate(2deg)' }, { opacity: 0, transform: 'translateY(45%) rotate(-3deg)' }], { duration: 400, easing: 'steps(4, end)' });
        ani(k.img, [{ opacity: 1, transform: tr(k) }, { opacity: 0, transform: tr(k, 'translateY(40%) rotate(8deg)') }], { duration: 400, easing: 'steps(4, end)' });
      }
    },
    gaspar: {
      retrato: true, salida: 420,
      entrar(k) {
        ani(banda(k), [{ transform: 'scaleY(0)', transformOrigin: '50% 0' }, { transform: 'scaleY(.5)', transformOrigin: '50% 0', offset: 0.4 }, { transform: 'scaleY(.5)', transformOrigin: '50% 0', offset: 0.55 }, { transform: 'none', transformOrigin: '50% 0' }], { duration: 640, easing: 'cubic-bezier(.3,.8,.3,1)' });
        tiras(k, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 520 });
        const S = Math.round(k.H * 0.42), sx = k.der ? k.R.w - k.margen - k.PW * 0.95 : k.margen + k.PW * 0.95 - S / 2, sy = k.top + k.H - S * 0.8;
        const sello = capa(k, `left:${sx}px;top:${sy}px;width:${S}px;height:${S}px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#d0405a,${acento(k)} 45%,#5a0f1e 80%);box-shadow:0 0 0 3px rgba(90,15,30,.7),0 4px 0 rgba(0,0,0,.45),inset 0 0 0 ${Math.round(S * 0.12)}px rgba(0,0,0,.18);`);
        k.sello = sello;
        ani(sello, [{ opacity: 0, transform: 'scale(2.6) rotate(-30deg)' }, { opacity: 1, transform: 'scale(.92) rotate(6deg)', offset: 0.8 }, { opacity: 1, transform: 'rotate(4deg)' }], { duration: 320, delay: 700, easing: 'cubic-bezier(.6,0,.8,.3)' });
        sacude(k, 4, 160, 960);
        ani(k.img, [{ opacity: 0, transform: tr(k, 'translateY(-10%)') }, { opacity: 1, transform: tr(k) }], { duration: 420, delay: 420, easing: 'ease-out' });
        respira(k, 1200);
      },
      salir(k) {
        ani(banda(k), [{ transform: 'none', transformOrigin: '50% 0' }, { transform: 'scaleY(0)', transformOrigin: '50% 0' }], { duration: 400, easing: 'cubic-bezier(.6,0,.8,.4)' });
        ani(k.sello, [{ opacity: 1 }, { opacity: 0 }], { duration: 220 });
        ani(k.img, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
        tiras(k, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
      }
    },
    rc_sabueso: {
      retrato: true, salida: 300,
      entrar(k) {
        const s = k.der ? 1 : -1;
        ani(banda(k), [{ transform: `translateX(${s * 120}%) skewX(${s * 30}deg)` }, { transform: `translateX(${-s * 3}%) skewX(${-s * 6}deg)`, offset: 0.75 }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)' });
        const lineas = capa(k, `left:-4%;width:108%;top:${k.top}px;height:${k.H}px;background:repeating-linear-gradient(180deg,transparent 0 14px,rgba(255,255,255,.35) 14px 16px,transparent 16px 37px);`);
        ani(lineas, [{ transform: `translateX(${s * 100}%)`, opacity: 1 }, { transform: `translateX(${-s * 100}%)`, opacity: 0 }], { duration: 420, easing: 'ease-out' });
        ani(k.img, [{ opacity: 0, transform: tr(k, `translateX(${s * 80}%) skewX(${s * 25}deg)`) }, { opacity: 1, transform: tr(k) }], { duration: 300, delay: 60, easing: 'cubic-bezier(.2,.9,.3,1)' });
        respira(k, 800);
      },
      salir(k) {
        const s = k.der ? 1 : -1;
        ani(banda(k), [{ transform: 'none' }, { transform: `translateX(${-s * 120}%) skewX(${s * 30}deg)` }], { duration: 280, easing: 'cubic-bezier(.6,0,.9,.4)' });
        ani(k.img, [{ opacity: 1, transform: tr(k) }, { opacity: 0, transform: tr(k, `translateX(${-s * 80}%) skewX(${s * 25}deg)`) }], { duration: 260, easing: 'ease-in' });
      }
    },
    rc_segadora: {
      salida: 420,
      entrar(k) {
        const barrido = (p) => { // borde curvo que avanza de izquierda a derecha (p: 0 → 1)
          const x = q => (p * 120 - 10) + Math.sin(q * Math.PI) * 10;
          return poly([[-5, 0], [x(0), 0], [x(0.25), 25], [x(0.5), 50], [x(0.75), 75], [x(1), 100], [-5, 100]]);
        };
        ani(banda(k), [{ clipPath: barrido(0) }, { clipPath: barrido(1) }], { duration: 560, delay: 100, easing: 'cubic-bezier(.5,0,.3,1)' });
        const filo = capa(k, `left:-10%;top:${k.top - 6}px;width:12px;height:${k.H + 12}px;border-right:3px solid #f2f2f2;border-radius:0 50% 50% 0 / 0 50% 50% 0;box-shadow:6px 0 10px rgba(255,255,255,.5);`);
        ani(filo, [{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${k.R.w * 1.15}px)`, opacity: 1, offset: 0.9 }, { transform: `translateX(${k.R.w * 1.2}px)`, opacity: 0 }], { duration: 620, delay: 100, easing: 'cubic-bezier(.5,0,.3,1)' });
        k.barrido = barrido;
      },
      salir(k) {
        const b = p => { const x = q => (p * 120 - 10) + Math.sin(q * Math.PI) * 10; return poly([[x(0), 0], [105, 0], [105, 100], [x(1), 100], [x(0.75), 75], [x(0.5), 50], [x(0.25), 25]]); };
        ani(banda(k), [{ clipPath: b(0) }, { clipPath: b(1) }], { duration: 400, easing: 'cubic-bezier(.5,0,.3,1)' });
      }
    },
    rc_minotauro: {
      retrato: true, salida: 320,
      entrar(k) {
        const s = k.der ? 1 : -1;
        ani(banda(k), [{ transform: `translateX(${s * 140}%)` }, { transform: `translateX(${-s * 4}%)`, offset: 0.8 }, { transform: 'none' }], { duration: 380, delay: 60, easing: 'cubic-bezier(.7,0,.9,.6)' });
        ani(k.img, [{ opacity: 0, transform: tr(k, `translateX(${s * 120}%) rotate(${-s * 8}deg)`) }, { opacity: 1, transform: tr(k, `translateX(${-s * 6}%) rotate(${s * 4}deg)`), offset: 0.8 }, { opacity: 1, transform: tr(k) }], { duration: 400, delay: 120, easing: 'cubic-bezier(.7,0,.9,.6)' });
        sacude(k, 14, 360, 420); destello(k, 420, 0.4);
        for (let i = 0; i < 3; i++) setTimeout(() => { try { k.chispas(k.px + (Math.random() - 0.5) * k.PW, k.top + k.H, 12, ['#ffd27a', '#ff6a1f', '#8a2a10']); } catch (e) {} }, 420 + i * 50);
        respira(k, 1000);
      },
      salir(k) {
        const s = k.der ? 1 : -1;
        ani(banda(k), [{ transform: 'none' }, { transform: `translateX(${-s * 140}%)` }], { duration: 300, easing: 'cubic-bezier(.7,0,.9,.6)' });
        ani(k.img, [{ opacity: 1, transform: tr(k) }, { opacity: 0, transform: tr(k, `translateX(${-s * 120}%)`) }], { duration: 300, easing: 'cubic-bezier(.7,0,.9,.6)' });
      }
    },
    rc_caballero: {
      salida: 460,
      entrar(k) {
        const placa = (arriba) => capa(k, `left:-4%;width:108%;top:${arriba ? k.top - 4 : mitadY(k)}px;height:${k.H / 2 + 4}px;background:linear-gradient(${arriba ? 180 : 0}deg,#5a5a66,#2a2a34 60%,#15151c);
          box-shadow:inset 0 ${arriba ? -3 : 3}px 0 #8a8a99,0 0 0 2px #050508;background-image:linear-gradient(${arriba ? 180 : 0}deg,#5a5a66,#2a2a34 60%,#15151c),repeating-linear-gradient(90deg,transparent 0 60px,rgba(0,0,0,.4) 60px 62px);`, k.img);
        const p1 = placa(true), p2 = placa(false);
        k.placas = [p1, p2];
        ani(banda(k), [{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: 200 });
        ani(p1, [{ transform: 'translateY(-260%)' }, { transform: 'none', offset: 0.3 }, { transform: 'none', offset: 0.5 }, { transform: 'translateY(-120%)' }], { duration: 1100, easing: 'cubic-bezier(.6,0,.4,1)' });
        ani(p2, [{ transform: 'translateY(260%)' }, { transform: 'none', offset: 0.3 }, { transform: 'none', offset: 0.5 }, { transform: 'translateY(120%)' }], { duration: 1100, easing: 'cubic-bezier(.6,0,.4,1)' });
        ani(p1, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: 1000, composite: 'replace', fill: 'forwards' });
        ani(p2, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: 1000, composite: 'replace', fill: 'forwards' });
        sacude(k, 6, 200, 330); destello(k, 330, 0.3);
      },
      salir(k) {
        k.placas.forEach((p, i) => { p.getAnimations().forEach(a => a.cancel()); ani(p, [{ opacity: 1, transform: `translateY(${i ? 120 : -120}%)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.6,0,.9,.4)' }); });
        ani(banda(k), [{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: 300 });
        k.placas.forEach(p => ani(p, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: 300, composite: 'replace', fill: 'forwards' }));
      }
    }
  };
  // (los que no tienen movimiento propio quedan con la franja de costado de antes)
  Object.keys(MOV).forEach(id => { const m = MOV[id], e0 = m.entrar; m.entrar = k => { estilo(); e0(k); }; });
  if (document.head) estilo(); else document.addEventListener('DOMContentLoaded', estilo);
  window.CK_PRES_MOV = MOV;
})();
