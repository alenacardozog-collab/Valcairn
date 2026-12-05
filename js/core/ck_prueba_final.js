'use strict';
/* Arreglos de la prueba final antes de empaquetar (03/12).
   - El dash (Espacio) toma la dirección hacia donde se lanza ANTES de elegir la animación. Antes elegía con hacia dónde
     miraba el héroe hasta ese momento: si mirabas a la derecha y te lanzabas hacia arriba o abajo, salía de costado.
     Lancent usa su dash de frente / de espaldas; los demás, su caminar de frente / de espaldas.
   - Horos (pedido del dueño: "cuando hace el dash con espacio, a veces la imagen de la animación sale siempre en dirección
     a la derecha"): su teletransporte es una hoja de costado (se deshace, viaja como un rayo azul y se rearma). Ahora el
     rayo apunta hacia donde viaja (arriba, abajo y en diagonal) y, de frente o de espaldas, se deshace y se rearma con su
     propio dibujo de frente / de espaldas. La estela sigue el mismo giro.
   - Sonidos con nombre sin archivo (ice_hit, arrow_hit, door_open...): suenan con el parecido que sí está (ALIAS).
   (La Onda de acero de Lancent apuntando hacia donde viaja está en ck_vfx.js v4; los íconos de estado que quedaban flotando
   sobre bestias ya vencidas, en ck_estados.js v4.)
   Va al final de index.html. Borrar su línea deja todo como antes. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;

  // ------------------------------------------------------------------ hacia dónde se lanza (las mismas teclas que el dash)
  const abajo = (S, a, b) => !!((S[a] && S[a].isDown) || (S.cursors && S.cursors[b] && S.cursors[b].isDown));
  const teclas = S => {
    let vx = 0, vy = 0;
    if (abajo(S, 'keyMoveLeft', 'left')) vx -= 1;
    if (abajo(S, 'keyMoveRight', 'right')) vx += 1;
    if (abajo(S, 'keyMoveUp', 'up')) vy -= 1;
    if (abajo(S, 'keyMoveDown', 'down')) vy += 1;
    return [vx, vy];
  };

  // ------------------------------------------------------------------ Horos: el teletransporte de frente y de espaldas
  const animsHoros = S => {
    ['front', 'back'].forEach(v => {
      const k = 'wizard_dash_' + v, q = 'wizard_idle_' + v;
      if (S.anims.exists(k) || !S.textures.exists('wizard_dash') || !S.textures.exists(q)) return;
      const d = f => ({ key: 'wizard_dash', frame: f }), y = { key: q, frame: 0 };
      S.anims.create({ key: k, frames: [y, d(1), d(2), d(3), d(4), y], frameRate: 14, repeat: 0 });
    });
  };
  const h0 = P.heroAnim;
  P.heroAnim = function (key) {
    if (key === 'wizard_dash' && this.facingV) {
      try { animsHoros(this); } catch (e) {}
      const k = 'wizard_dash_' + this.facingV;
      if (this.anims.exists(k)) return k;
    }
    return h0.apply(this, arguments);
  };

  // el rayo (cuadros 1 a 3 de la hoja) gira hacia donde viaja; el mago (cuadros 0, 4 y 5) queda derecho
  const RAYO = { 1: 1, 2: 1, 3: 1 };
  const seguirHoros = (S, ang) => {
    const p = S.player, tok = S.lastDashTime;
    const giro = () => {
      if (!p.texture || p.texture.key !== 'wizard_dash' || !RAYO[p.frame && p.frame.name]) return 0;
      return p.flipX ? ang - Math.PI : ang;
    };
    const upd = () => {
      if (!p.active || !S.isDashing || S.lastDashTime !== tok) { S.events.off('postupdate', upd); if (p.active) p.setRotation(0); return; }
      p.setRotation(giro());
      // la estela (combat.js la hace con la hoja de costado): mismo dibujo, giro y espejo que el héroe en ese momento
      S.children.list.forEach(g => {
        if (g._ckEstela || g === p || g.type !== 'Sprite' || !g.texture || g.alpha > 0.61 || g.tintTopLeft !== 0xc084fc) return;
        if (!/^wizard_(dash|idle_front|idle_back)$/.test(g.texture.key)) return;
        g._ckEstela = true;
        try { g.setTexture(p.texture.key, p.frame.name); } catch (e) {}
        g.setFlipX(p.flipX).setRotation(p.rotation);
      });
    };
    S.events.on('postupdate', upd);
  };

  const da0 = P.performDash;
  P.performDash = function () {
    const antes = this.lastDashTime, v0 = this.facingV;
    let vx = 0, vy = 0;
    try {
      [vx, vy] = teclas(this);
      if (vy && Math.abs(vy) > Math.abs(vx)) this.facingV = vy > 0 ? 'front' : 'back';
      else if (vx) this.facingV = null;
    } catch (e) {}
    const r = da0.apply(this, arguments);
    try {
      if (!this.isDashing || this.lastDashTime === antes) { this.facingV = v0; return r; }   // no se lanzó (sin aguante, en espera)
      if (this.playerHero === 'wizard' && this.player) {
        const b = this.player.body, ang = b && (b.velocity.x || b.velocity.y) ? Math.atan2(b.velocity.y, b.velocity.x) : (this.player.flipX ? Math.PI : 0);
        seguirHoros(this, ang);
      }
    } catch (e) { if (!P._ckPfAv) { P._ckPfAv = 1; console.warn('[prueba final] dash', e); } }
    return r;
  };

  // ------------------------------------------------------------------ sonidos pedidos con un nombre que no tiene archivo
  // (la prueba final encontró llamadas a sonidos que no están en assets/audio/sfx: la primera vez no sonaba nada o sonaba
  // el de reemplazo genérico, y el navegador pedía el archivo que no existe). Se tocan con el parecido que sí está.
  const ALIAS = {
    ice_hit: 'ice_cast', ck_vidrio: 'ice_cast', arrow_hit: 'sword_hit', arrow_rain: 'bow_shot', lluvia_flechas: 'bow_shot',
    fireball: 'fire_cast', ck_fuego_carga: 'fire_cast', magic: 'ck_habilidad', magic_cast: 'ck_habilidad', ck_carga: 'ck_habilidad',
    door_open: 'door_gate', door_close: 'door_gate', ck_puerta: 'door_gate', footstep_stone: 'step_stone1',
    ck_rayo: 'thunder_strike', trueno_ulti: 'thunder_epic', ui_error: 'door_locked', ui_bloqueo: 'door_locked',
    grito_guerra: 'ck_hurra_soldados', ck_grito_soldados: 'ck_hurra_soldados', orc_alert: 'ck_f_orco_grito',
    salto_golpe: 'ck_aterriza', ck_escudo_bloquea: 'shield_block', ck_lava: 'sp_lava_1', ck_caballo: 'sp_huargo_galope',
    ck_pres_gaspar: 'ck_pres_rc_caballero', ck_viento: 'amb_viento_muralla', wind: 'amb_viento_muralla', breath: 'ck_ropa'
  };
  try {
    if (typeof sfx !== 'undefined' && sfx && sfx.fx && !sfx._ckAlias) {
      sfx._ckAlias = true;
      const f0 = sfx.fx;
      sfx.fx = function (name) { if (ALIAS[name]) arguments[0] = ALIAS[name]; return f0.apply(this, arguments); };
    }
  } catch (e) {}

  window.CK_PRUEBA_FINAL = { teclas, animsHoros, ALIAS };
})();
