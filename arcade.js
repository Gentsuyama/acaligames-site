// Base dos minijogos do fliperama da AcaliGames Studio: tela, laço, entrada (teclado, toque e painel da máquina),
// pontos e recorde. Cada jogo chama Arcade({ id, nome, cor, inicia, passo, desenha }).
(function () {
'use strict';
var W = 320, H = 240;
var T = {
 pt: ['APERTE O BOTÃO', 'FIM DE JOGO', 'PONTOS', 'RECORDE'], en: ['PRESS THE BUTTON', 'GAME OVER', 'SCORE', 'HI-SCORE'],
 zh: ['按下按钮', '游戏结束', '得分', '最高分'], es: ['PULSA EL BOTÓN', 'FIN DEL JUEGO', 'PUNTOS', 'RÉCORD'],
 de: ['DRÜCK DEN KNOPF', 'SPIEL VORBEI', 'PUNKTE', 'REKORD'], th: ['กดปุ่ม', 'จบเกม', 'คะแนน', 'สถิติ'],
 fr: ['APPUYEZ SUR LE BOUTON', 'FIN DE PARTIE', 'SCORE', 'RECORD'], ru: ['НАЖМИТЕ КНОПКУ', 'ИГРА ОКОНЧЕНА', 'ОЧКИ', 'РЕКОРД'],
 it: ['PREMI IL PULSANTE', 'FINE PARTITA', 'PUNTI', 'RECORD'], ja: ['ボタンを押そう', 'ゲームオーバー', 'スコア', 'ハイスコア'] };
var lg = 'pt';
try { var g = localStorage.getItem('acali_idioma'); if (g && T[g]) lg = g; else { var p = String(navigator.language || 'pt').slice(0, 2).toLowerCase(); if (T[p]) lg = p; } } catch (e) {}
var t = T[lg], FONTE = '"Pixelify Sans", "Noto Sans SC", "Noto Sans JP", "Noto Sans Thai", "Courier New", monospace';

var tec = {}, fila = [];
function ap(k, b) { if (b) { if (!tec[k]) { tec[k] = true; fila.push(k); } } else tec[k] = false; }
var MAPA = { ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', ArrowUp: 'cima', KeyW: 'cima', ArrowDown: 'baixo', KeyS: 'baixo',
  Space: 'A', Enter: 'A', KeyZ: 'A', KeyJ: 'A', KeyX: 'B', KeyK: 'B', ShiftLeft: 'B', ShiftRight: 'B' };
addEventListener('keydown', function (ev) { var k = MAPA[ev.code]; if (k) { ap(k, true); ev.preventDefault(); } });
addEventListener('keyup', function (ev) { var k = MAPA[ev.code]; if (k) ap(k, false); });
addEventListener('blur', function () { for (var k in tec) tec[k] = false; });
// o painel da máquina (a página de fora) manda os apertos por mensagem
addEventListener('message', function (ev) { var d = ev.data; if (ev.source !== parent || !d || d.acali !== 'tecla') return; if (d.k === 'esq' || d.k === 'dir' || d.k === 'cima' || d.k === 'baixo' || d.k === 'A' || d.k === 'B') ap(d.k, !!d.baixo); });

window.Arcade = function (cfg) {
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.appendChild(cv);
  var c = cv.getContext('2d'), chave = 'acali_rec_' + cfg.id, rec = 0;
  try { rec = +localStorage.getItem(chave) || 0; } catch (e) {}
  function ajusta() { var e = Math.min(innerWidth / W, innerHeight / H); cv.style.width = Math.floor(W * e) + 'px'; cv.style.height = Math.floor(H * e) + 'px'; }
  addEventListener('resize', ajusta); ajusta();

  // toque: arrastar segura uma direção; toque curto é o botão A
  var toque = null;
  function soltaDir() { ['esq', 'dir', 'cima', 'baixo'].forEach(function (k) { ap(k, false); }); }
  cv.addEventListener('pointerdown', function (ev) { toque = { x: ev.clientX, y: ev.clientY, t: Date.now(), andou: false }; try { cv.setPointerCapture(ev.pointerId); } catch (e) {} ev.preventDefault(); });
  cv.addEventListener('pointermove', function (ev) {
    if (!toque) return; var dx = ev.clientX - toque.x, dy = ev.clientY - toque.y; if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
    toque.andou = true; soltaDir(); ap(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'dir' : 'esq') : (dy > 0 ? 'baixo' : 'cima'), true); toque.x = ev.clientX; toque.y = ev.clientY;
  });
  function fimToque() { if (!toque) return; soltaDir(); if (!toque.andou && Date.now() - toque.t < 350) { ap('A', true); setTimeout(function () { ap('A', false); }, 90); } toque = null; }
  cv.addEventListener('pointerup', fimToque); cv.addEventListener('pointercancel', fimToque);

  var novas = [], estado = 'ini', relogio = 0, tFim = 0;
  var A = { W: W, H: H, c: c, tec: tec, pontos: 0, vidas: 0, t: t,
    apertou: function (k) { return novas.indexOf(k) >= 0; },
    txt: function (s, x, y, cor, tam, al) { c.font = '700 ' + (tam || 10) + 'px ' + FONTE; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = cor || '#fff'; c.fillText(s, x, y); },
    fim: function () { if (estado !== 'jogo') return; estado = 'fim'; tFim = 0; if (A.pontos > rec) { rec = A.pontos; try { localStorage.setItem(chave, rec); } catch (e) {} } try { parent.postMessage({ acali: 'rec', id: cfg.id, v: rec }, '*'); } catch (e) {} } };
  function zeros(n) { return ('000000' + Math.floor(n)).slice(-6); }
  function titulo() {
    c.fillStyle = '#07061a'; c.fillRect(0, 0, W, H);
    for (var i = 0; i < 40; i++) { c.fillStyle = i % 3 ? '#3a3170' : '#8f88c2'; c.fillRect((i * 97 + relogio * (8 + i % 5)) % W, (i * 53) % H, 1, 1); }
    A.txt(cfg.nome.toUpperCase(), W / 2 + 2, 82, '#15122b', 30, 'center'); A.txt(cfg.nome.toUpperCase(), W / 2, 80, cfg.cor, 30, 'center');
    if (cfg.capa) cfg.capa(A, relogio);
    if (relogio % 1 < .6) A.txt(t[0], W / 2, 150, '#ffd23f', 12, 'center');
    A.txt('◄ ▲ ▼ ►   A   B', W / 2, 178, '#8f88c2', 10, 'center');
    A.txt(t[3] + ' ' + zeros(rec), W / 2, 210, '#4be3d0', 10, 'center');
  }
  var antes = 0;
  function quadro(agora) {
    requestAnimationFrame(quadro); var dt = Math.min(.05, (agora - antes) / 1000 || 0); antes = agora; relogio += dt; novas = fila; fila = [];
    if (estado === 'ini') { titulo(); if (A.apertou('A') || A.apertou('B')) { A.pontos = 0; cfg.inicia(A); estado = 'jogo'; } return; }
    if (estado === 'jogo') cfg.passo(A, dt);
    cfg.desenha(A, relogio);
    c.fillStyle = '#07061a'; c.fillRect(0, 0, W, 13);
    A.txt(t[2] + ' ' + zeros(A.pontos), 5, 7, '#ffd23f', 9); A.txt(t[3] + ' ' + zeros(Math.max(rec, A.pontos)), W - 5, 7, '#4be3d0', 9, 'right');
    for (var i = 0; i < A.vidas; i++) { c.fillStyle = '#ff4f9a'; c.fillRect(W / 2 - 14 + i * 10, 4, 6, 6); }
    if (estado === 'fim') {
      tFim += dt; c.fillStyle = 'rgba(7,6,26,.78)'; c.fillRect(0, 70, W, 100);
      A.txt(t[1], W / 2, 100, '#ff4f9a', 22, 'center'); A.txt(t[2] + ' ' + zeros(A.pontos), W / 2, 126, '#fff', 11, 'center');
      if (tFim > .8 && relogio % 1 < .6) A.txt(t[0], W / 2, 150, '#ffd23f', 11, 'center');
      if (tFim > .8 && (A.apertou('A') || A.apertou('B'))) { A.pontos = 0; cfg.inicia(A); estado = 'jogo'; }
    }
  }
  requestAnimationFrame(quadro);
  return A;
};
})();
