// Original sticker art for the arcade, transport, city, landscape and space stages.
(function (root) {
  'use strict';

  const ink = '#223050', paper = '#fff9eb', white = '#ffffff';
  const coral = '#ff645e', cherry = '#e73959', blush = '#ff8b91';
  const gold = '#ffce38', orange = '#ff9429', lemon = '#fff38d';
  const aqua = '#54dff4', blue = '#368de6', cobalt = '#3964bd';
  const mint = '#53e7bf', green = '#85e268', violet = '#b99afc';

  // Absolute M/L/Q/C/Z contours work on both the mini-game and browser canvases.
  // The game calls draw once per cached sprite. All coordinates are in a 100-unit tile.
  const operations = {
    M: ['moveTo', 2], L: ['lineTo', 2], Q: ['quadraticCurveTo', 4],
    C: ['bezierCurveTo', 6], Z: ['closePath', 0]
  };
  function draw(c, id) {
    c.save();
    c.lineCap = c.lineJoin = 'round';
    function paint(fill, stroke = ink, w = 3.8) {
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (stroke) { c.lineWidth = w; c.strokeStyle = stroke; c.stroke(); }
    }
    function shape(d, fill, stroke, w) {
      const tok = d.match(/[MLQCZ]|-?\d+(?:\.\d+)?/g);
      c.beginPath();
      for (let i = 0; i < tok.length;) {
        const [op, n] = operations[tok[i++]];
        c[op](...tok.slice(i, i + n).map(Number));
        i += n;
      }
      paint(fill, stroke, w);
    }
    function line(d, stroke = ink, w = 2.8) { shape(d, null, stroke, w); }
    function arc(x, y, rx, ry = rx, a = 0, b = Math.PI * 2) {
      c.save();
      c.translate(x, y);
      c.scale(rx, ry);
      c.beginPath();
      c.arc(0, 0, 1, a, b);
      c.restore();
    }
    function oval(x, y, rx, ry, fill, stroke, w) {
      arc(x, y, rx, ry); paint(fill, stroke, w);
    }
    function dot(x, y, r, fill, stroke = null, w) {
      oval(x, y, r, r, fill, stroke, w);
    }
    function box(x, y, w, h, r, fill, stroke, sw) {
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
      paint(fill, stroke, sw);
    }
    function shade(y1, y2, top, bottom) {
      const gradient = c.createLinearGradient(0, y1, 0, y2);
      gradient.addColorStop(0, top);
      gradient.addColorStop(1, bottom);
      return gradient;
    }
    function place(x, y, scale, rot, paintSprite) {
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(scale, scale);
      paintSprite(); c.restore();
    }
    function star(x, y, r, fill, stroke = ink, w = 2.4) {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5, l = i % 2 ? r * .58 : r;
        c[i ? 'lineTo' : 'moveTo'](x + l * Math.sin(a), y - l * Math.cos(a));
      }
      c.closePath(); paint(fill, stroke, w);
    }
    function sparkle(x, y, r, fill = lemon) {
      place(x, y, r / 10, 0, () => {
        shape('M0 -11 Q1 -2 9 0 Q1 2 0 11 Q-1 2 -9 0 Q-1 -2 0 -11Z', fill, null);
      });
    }
    function face(x, y, k, happy) {
      place(x, y, k, 0, () => {
        for (const s of [-1, 1]) {
          oval(17 * s, 5, 4.6, 2.7, blush, null);
          if (happy) {
            place(12 * s, 0, 1, 0, () => line('M-3 0 Q0 -6 3 0', ink, 3.2));
          } else {
            oval(12 * s, 0, 3.5, 4.6, ink, null);
            dot(12 * s - 1, -1.5, 1.25, white);
          }
        }
        line('M-3.8 3 Q0 8 3.8 3', ink, 2.8);
      });
    }
    function tire(x, y, r, fill = paper) {
      dot(x, y, r, '#434a6a', ink, 3.6);
      dot(x, y, r * .57, fill, ink, 2);
      dot(x, y, r * .21, ink);
    }
    function waves() {
      shape('M-43 30 Q-34 36 -26 29 Q-17 36 -9 29 Q0 36 9 29 Q17 36 26 29 Q34 36 43 30 Q36 46 23 39 Q11 46 0 40 Q-11 46 -23 39 Q-36 46 -43 30Z', aqua, ink, 3.2);
      line('M-33 36 L-29 36 M-13 37 L-9 37 M17 37 L21 37', white, 2.3);
    }
    function tree(x, y, k) {
      place(x, y, k, 0, () => {
        box(-3, -4, 6, 6, 2, orange, ink, 2.5);
        shape('M0 -32 L10 -16 L6 -16 L14 -3 L-14 -3 L-6 -16 L-10 -16Z', '#29be91', ink, 3);
        shape('M0 -27 L-5 -16 L0 -16 L-7 -7 L0 -7Z', green, null);
      });
    }
    function dome(x, y, r) {
      dot(x, y, r, shade(y - r, y + r, '#bdfbf9', blue), ink, 3.6);
      arc(x, y, r * .7, r * .7, 3.6, 4.37); paint(null, white, 3.5);
    }
    switch (id) {
      case 'machine': {
        for (const x of [-30, 17]) box(x, 35, 13, 10, 3, blue, ink, 3);
        box(-36, -44, 72, 84, 9, shade(-40, 40, '#ff8980', cherry));
        line('M-32 -31 L-32 -35 Q-32 -40 -27 -40 L-14 -40', '#ffd2a4', 3);
        box(-29, -26, 58, 45, 5, shade(-25, 19, '#43d3f3', '#cbfcfe'), ink, 3.2);
        for (const x of [-26, -17, 17, 26]) dot(x, -35, 2.8, lemon);
        star(0, -35, 10, gold);
        line('M0 -24 L0 -17 M-5 -7 Q-12 -12 0 -17 Q12 -12 5 -7', ink, 2.6);
        box(-5, -20, 10, 6, 2, gold, ink, 2.1);
        line('M-16 -21 L-24 -10 M-13 -16 L-18 -9 M25 -9 L21 -3', white, 2.6);
        c.save();
        box(-27.3, -24, 54.6, 41.4, 3, null, null); c.clip();
        for (const x of [-21, -11]) oval(x, 2, 3.8, 8, '#ff97c4', ink, 2.3);
        oval(-16, 12, 11, 10, '#ff97c4', ink, 2.4);
        face(-16, 11, .38);
        for (const x of [8, 23]) dot(x, 6, 4, '#eaa566', ink, 2.5);
        oval(15, 13, 11, 10, '#ffca84', ink, 2.4);
        face(15, 12, .4);
        star(0, 15, 11, gold, ink, 2.2);
        c.restore();
        box(-37, 20, 74, 12, 5, '#ffac5c', ink, 3);
        line('M-19 26 L-19 19', ink, 3.5);
        dot(-19, 18, 4.8, cherry, ink, 2.3);
        dot(-20, 17, 1.5, paper);
        box(7, 23, 15, 5, 2.5, mint, ink, 2.2);
        break;
      }
      case 'vending': {
        for (const x of [-30, 18]) box(x, 35, 12, 10, 3, cobalt, ink, 3);
        box(-36, -44, 72, 85, 8, shade(-44, 38, mint, '#17bfcf'));
        line('M-31 -35 Q-31 -39 -26 -39 L12 -39', '#cefff6', 3);
        box(-30, -35, 60, 47, 4, '#32547d', ink, 3.2);
        for (let i = 0; i < 2; i++) {
          const y = -29 + i * 22;
          for (let j = 0; j < 4; j++) {
            const x = -21 + j * 14;
            const col = [coral, gold, aqua, violet, green, coral, gold, '#ff93c9'][4 * i + j];
            box(x - 3.2, y - 2, 6.4, 6, 1, paper, ink, 1.6);
            box(x - 5.3, y + 1, 10.6, 13, 3, col, ink, 1.8);
            box(x - 4.4, y + 5, 8.8, 4, 1, paper, null);
          }
          box(-28, y + 14, 56, 4, 1, '#d9faff', null);
        }
        box(-28, 20, 34, 13, 4, '#354265', ink, 3);
        box(-25, 22, 28, 4, 2, cobalt, null);
        box(13, 16, 16, 19, 3, gold, ink, 2.7);
        line('M18 22 L24 22', ink, 2.8);
        dot(21, 29, 3, coral, ink, 1.8);
        break;
      }
      case 'gamepad': {
        for (const x of [-34, 13]) box(x, -33, 21, 15, 6, '#8960dc');
        const body = 'M-6 -25 C-21 -33 -34 -27 -39 -9 C-44 6 -49 29 -39 33 Q-28 40 -15 15 L15 15 Q28 40 39 33 C49 29 44 6 39 -9 C34 -27 21 -33 6 -25Z';
        shape(body, shade(-30, 35, '#fffaff', violet));
        shape('M-42 12 Q-40 32 -20 12 Q-16 8 -12 9 L12 9 Q17 8 20 12 Q40 33 42 12 Q45 35 34 34 Q27 35 15 14 L-15 14 Q-27 35 -34 34 Q-45 35 -42 12Z', '#9570e2', null);
        shape(body, null);
        line('M-35 -10 Q-30 -25 -17 -23 M16 -23 Q28 -25 33 -15', white, 3.6);
        shape('M-27 -16 L-18 -16 L-18 -9 L-11 -9 L-11 0 L-18 0 L-18 7 L-27 7 L-27 0 L-34 0 L-34 -9 L-27 -9Z', '#536b9a', ink, 3.3);
        for (const [x, y, fill] of [[22, -14, gold], [31, -5, coral], [13, -5, aqua], [22, 4, mint]]) {
          dot(x, y, 4.7, fill, ink, 2.5);
          dot(x - 1, y - 1, 1.45, white);
        }
        star(0, -13, 6.3, gold, ink, 2.2);
        box(-6, 1, 12, 5, 2.5, ink, null);
        break;
      }
      case 'soda': {
        line('M7 -18 L17 -41 L35 -41', ink, 12);
        line('M7 -18 L17 -41 L35 -41', coral, 5.5);
        line('M12 -30 L14 -34 M24 -41 L28 -41', white, 5.2);
        shape('M-31 -16 L31 -16 L24 37 Q23 44 16 44 L-16 44 Q-23 44 -24 37Z', shade(-16, 43, '#ff9bc4', cherry));
        line('M-23 -7 L-19 27', '#ffd6d4', 4);
        line('M18 7 L15 34 L9 34', '#ce2b65', 4);
        for (const [x, y] of [[-9, -5], [12, -9], [14, 26], [-13, 31]]) dot(x, y, 2.7, '#fff0cd');
        box(-30, -32, 60, 15, 7, paper, ink, 3.6);
        box(-36, -26, 72, 12, 5, '#d2f5ff');
        line('M-28 -21 L-2 -21', white, 3.2);
        dot(0, 13, 17, gold, ink, 3);
        shape('M0 24 C-23 9 -6 0 0 9 C6 0 23 9 0 24Z', coral, ink, 2.6);
        dot(-5, 10, 2.2, white);
        break;
      }
      case 'guitar': {
        place(3, -2, .91, .71, () => {
          shape('M-17 17 C-31 -5 -13 -10 0 -6 C13 -10 31 -5 17 17 C46 32 25 55 0 55 C-25 55 -46 32 -17 17Z', shade(-6, 55, gold, '#ff7846'));
          line('M-22 37 Q-17 48 -4 48 M-16 3 Q-18 6 -14 10', lemon, 4);
          dot(0, 18, 13, paper, ink, 3);
          dot(0, 18, 9, ink);
          box(-7, -40, 14, 50, 2, '#b96458', ink, 3.4);
          for (let y = -30; y < 8; y += 8) box(-5.2, y, 10.4, 2, 1, ink, null);
          for (const y of [-51, -41]) box(-15, y, 30, 6, 3, aqua, ink, 2.8);
          box(-10, -56, 20, 22, 6, coral, ink, 3.4);
          for (const x of [-3, 3]) box(x - 1, -38, 2, 77, 1, paper, null);
          box(-12, 35, 24, 6, 3, ink, null);
          star(0, -46, 7.2, gold, ink, 2);
        });
        break;
      }
      case 'tv': {
        line('M-6 -19 L-24 -41 M-6 -19 L11 -38', ink, 4);
        dot(-24, -41, 4, coral, ink, 2.8);
        dot(11, -38, 4, mint, ink, 2.8);
        for (const x of [-32, 17]) box(x, 29, 15, 14, 5, '#745266', ink, 3.3);
        box(-43, -25, 86, 61, 11, shade(-24, 34, '#ffe96c', orange));
        line('M-37 -12 Q-37 -19 -29 -19 L-6 -19', lemon, 4);
        box(-36, -16, 53, 43, 10, shade(-14, 27, '#a4f8ff', '#3cc6ee'), ink, 3.6);
        face(-9, 6, 1.03, true);
        line('M-23 -11 L-31 -3 M-16 -11 L-20 -7', white, 3);
        dot(29, -9, 7, coral, ink, 3);
        line('M27 -7 L31 -11', ink, 2.6);
        for (const y of [8, 15, 22]) box(23, y, 12, 3, 1.5, ink, null);
        break;
      }
      case 'car': {
        shape('M-39 -5 L-31 -20 Q-26 -29 -16 -29 L-4 -29 Q6 -29 21 -8 L30 -6 Q44 -5 44 12 L44 18 Q44 23 38 23 L-37 23 Q-44 23 -44 15 L-44 5 Q-44 -1 -39 -5Z', shade(-26, 22, '#ff9480', '#fc4953'));
        shape('M-31 -5 L-25 -18 Q-23 -22 -17 -22 L-5 -22 Q1 -22 13 -5Z', '#a1f0fc', ink, 2.8);
        line('M-15 -12 L-11 -17 M-24 -10 L-19 -16', white, 3.2);
        line('M-7 -21 L-7 -5', ink, 3);
        line('M-2 2 L5 2 M-40 4 L-35 4', ink, 2.8);
        line('M-12 -1 L-12 15 L9 15', '#ce335a', 3);
        line('M18 -3 L31 -1', paper, 2.6);
        box(33, 2, 12, 11, 5, lemon, ink, 2.8);
        tire(-25, 21, 11.5); tire(24, 21, 11.5);
        break;
      }
      case 'bus': {
        box(-44, -29, 88, 54, 10, shade(-29, 25, '#ffde48', orange));
        line('M-36 -23 L14 -23', lemon, 3);
        for (const x of [-37, -18, 1]) {
          box(x, -18, 15, 18, 3, '#81e0fa', ink, 2.7);
          line('M' + (x + 4) + ' -9 L' + (x + 9) + ' -14', white, 2.6);
        }
        box(21, -18, 22, 19, 4, '#81e0fa', ink, 3);
        line('M26 -7 L33 -14 M32 -5 L36 -9', white, 2.5);
        line('M-42 7 L35 7', ink, 3.4);
        line('M-9 15 L7 15', paper, 3.2);
        box(36, 9, 9, 10, 3, lemon, ink, 2.4);
        box(-45, 11, 8, 8, 3, cherry, ink, 2.4);
        tire(-25, 23, 10); tire(23, 23, 10);
        break;
      }
      case 'truck': {
        box(-42, -30, 49, 45, 6, shade(-30, 14, '#9fffd1', '#1acaba'));
        line('M-35 -24 L-13 -24', paper, 3);
        star(-17, -7, 14, gold, ink, 3);
        shape('M8 -18 Q8 -22 14 -22 L28 -22 Q34 -22 41 -2 Q44 -1 44 6 L44 17 L8 17Z', orange);
        shape('M16 -15 L28 -15 L34 -2 L16 -2Z', aqua, ink, 2.8);
        line('M21 -7 L25 -11', white, 2.8);
        line('M17 6 L22 6', ink, 2.8);
        box(-44, 13, 89, 9, 3, '#8195bf', ink, 3.2);
        box(36, 4, 9, 8, 3, lemon, ink, 2.4);
        tire(-25, 21, 10.6); tire(25, 21, 10.6);
        break;
      }
      case 'train': {
        dot(2, -39, 6, white, ink, 2.8);
        oval(16, -34, 7, 5, '#daf8ff', ink, 2.7);
        box(14, -21, 13, 21, 2, '#4862ac', ink, 3);
        box(10, -26, 21, 10, 4, coral, ink, 3.2);
        box(-37, -20, 32, 38, 3, coral);
        box(-42, -27, 43, 11, 4, gold, ink, 3.2);
        box(-30, -10, 18, 17, 4, aqua, ink, 3);
        line('M-25 1 L-19 -5', white, 3);
        box(-6, -8, 43, 29, 8, blue, ink, 3.4);
        box(27, -8, 10, 27, 5, gold, ink, 3);
        star(11, 5, 10, gold, ink, 2.7);
        shape('M22 16 L35 16 L45 32 L18 32Z', coral, ink, 3.4);
        box(-42, 14, 75, 10, 3, '#647cb2', ink, 3);
        tire(-23, 24, 15, coral); tire(11, 27, 11, coral);
        line('M-23 24 L11 27', ink, 7);
        line('M-23 24 L11 27', gold, 3.1);
        break;
      }
      case 'plane': {
        place(2, -5, .96, -.37, () => {
          shape('M-12 -8 L-26 -31 Q-27 -35 -18 -33 L11 -10Z', blue, ink, 3.4);
          shape('M-41 2 L-43 -24 Q-43 -29 -36 -28 L-22 -10 L-10 0Z', coral, ink, 3.4);
          const body = 'M-40 -7 L25 -9 Q39 -9 45 1 Q51 12 30 14 L-24 14 Q-38 13 -45 5 Q-49 -2 -40 -7Z';
          shape(body, paper);
          shape('M-43 3 Q5 7 45 4 Q46 14 29 14 L-24 14 Q-38 13 -43 3Z', aqua, null);
          shape(body, null);
          shape('M24 -7 L32 -7 Q36 -7 41 -1 L26 0 Q22 -1 24 -7Z', blue, ink, 2.5);
          for (const x of [-20, -9, 2, 13]) dot(x, -1, 2.9, ink);
          shape('M-6 8 L13 8 L-10 33 Q-13 36 -21 34 Q-24 33 -22 29Z', coral, ink, 3.5);
          line('M-12 24 L-5 14', '#ffcdb6', 3.2);
          line('M-38 -19 L-36 -16', paper, 2.8);
        });
        break;
      }
      case 'ship': {
        box(-15, -36, 16, 24, 3, coral, ink, 3);
        box(-17, -38, 20, 8, 3, '#5b6d9f', ink, 3);
        box(7, -33, 14, 22, 3, coral, ink, 3);
        box(5, -35, 18, 7, 3, '#5b6d9f', ink, 3);
        box(-24, -21, 50, 21, 5, paper, ink, 3.2);
        line('M-17 -14 L-9 -14 M-4 -14 L4 -14 M9 -14 L17 -14', cobalt, 4.4);
        box(-33, -7, 68, 20, 5, paper, ink, 3.2);
        line('M-26 0 L-17 0 M-12 0 L-3 0 M2 0 L11 0 M16 0 L25 0', blue, 4.2);
        const hull = 'M-44 7 Q7 9 44 3 L31 28 Q28 35 22 35 L-23 35 Q-32 35 -35 28Z';
        shape(hull, cobalt);
        shape('M-37 23 Q3 25 35 20 L28 34 L-31 35Z', coral, null);
        shape(hull, null);
        for (const x of [-25, -12, 1, 14, 27]) dot(x, 15 - x * .04, 3.5, lemon, ink, 1.8);
        waves();
        break;
      }
      case 'house': {
        box(14, -39, 14, 26, 3, '#dd785a', ink, 3.2);
        box(12, -42, 18, 8, 3, '#ff9b65', ink, 3);
        shape('M-33 -7 L0 -33 L33 -7 L33 36 L-33 36Z', shade(-8, 36, '#fff4b4', '#ffc162'));
        box(-37, 32, 74, 8, 3, '#bf7456', ink, 3);
        shape('M-43 -8 L-5 -38 Q0 -43 5 -38 L43 -8 Q47 -5 41 -1 Q38 4 33 0 L0 -26 L-33 0 Q-38 4 -41 -1 Q-47 -5 -43 -8Z', coral);
        line('M-35 -9 L-8 -30', '#ffcdab', 3.4);
        dot(0, -9, 7.8, '#73dbff', ink, 3.3);
        line('M-3 -9 L0 -12', white, 2.4);
        box(-25, 7, 18, 17, 3, aqua, ink, 3);
        line('M-16 8 L-16 23 M-24 15 L-8 15', ink, 2);
        box(3, 4, 20, 31, 5, '#ca7355', ink, 3);
        dot(9, 20, 2.6, gold, ink, 1.5);
        shape('M-39 39 C-48 37 -46 22 -37 24 C-33 13 -19 20 -22 28 C-10 25 -9 39 -18 39Z', green, ink, 3);
        shape('M32 39 C23 39 26 27 32 27 C33 18 48 23 44 33 Q44 39 39 39Z', '#31cd93', ink, 3);
        break;
      }
      case 'tower': {
        line('M0 -43 L0 -26', ink, 4);
        dot(0, -43, 3.2, coral, ink, 2.4);
        box(-10, -33, 20, 19, 3, gold, ink, 3.4);
        box(-19, -24, 38, 62, 3, shade(-20, 38, '#65f3fc', blue));
        box(9, -22, 8, 58, 1, '#337cc6', null);
        for (const x of [-13, -3]) {
          for (let y = -17; y < 26; y += 11) box(x, y, 6.5, 7, 1, (y + 17) % 22 ? paper : lemon, null);
        }
        box(-39, 2, 27, 38, 3, '#b090fd', ink, 3.5);
        box(-41, -2, 31, 7, 2, '#fff4cf', ink, 2.9);
        for (const y of [10, 19, 28]) box(-34, y, 17, 4, 1, '#fff7e5', null);
        box(13, -7, 26, 47, 4, '#ff9061', ink, 3.5);
        box(11, -10, 30, 8, 3, coral, ink, 3);
        for (const x of [18, 28]) {
          for (const y of [3, 13, 23]) box(x, y, 6, 6, 1, lemon, null);
        }
        box(-43, 35, 86, 8, 3, '#7485b7', ink, 3.2);
        break;
      }
      case 'wheel': {
        dot(0, -5, 34, null, ink, 8);
        dot(0, -5, 34, null, paper, 3);
        const cols = [coral, gold, mint, '#ff83be', gold, blue, '#ff9441', violet];
        for (let i = 0; i < cols.length; i++) {
          const a = i * Math.PI / 4, x = 35 * Math.sin(a), y = -5 - 35 * Math.cos(a);
          c.beginPath(); c.moveTo(0, -5); c.lineTo(x, y); paint(null, ink, 3);
          box(x - 8.8, y - 6, 17.6, 16.8, 6, cols[i], ink, 2.9);
          box(x - 5, y - 2.6, 10, 6, 2.5, '#effaff', ink, 1.7);
        }
        for (const dir of [-1, 1]) {
          place(0, -5, 1, dir * .39, () => {
            line('M0 0 L0 49', ink, 9);
            line('M0 0 L0 49', coral, 3.6);
          });
        }
        box(-28, 37, 56, 8, 3, gold, ink, 3);
        dot(0, -5, 12, gold, ink, 3.4);
        star(0, -5, 7, '#fffce6', ink, 2);
        break;
      }
      case 'castle': {
        line('M0 -43 L0 -31', ink, 3.6);
        shape('M0 -45 L21 -40 L0 -34Z', coral, ink, 2.8);
        box(-17, -13, 34, 49, 3, paper, ink, 3.2);
        shape('M0 -33 L21 -6 L-21 -6Z', '#ff78b4', ink, 3.3);
        line('M-10 -12 L0 -26', '#ffd8db', 2.8);
        dot(0, 5, 6, gold, ink, 2.8);
        for (const x of [-28, 28]) {
          place(x, 0, 1, 0, () => {
            box(-12, 2, 24, 38, 3, '#ffe7b4', ink, 3.1);
            shape('M-16 4 L0 -21 L16 4Z', '#ad89ff', ink, 3.4);
            dot(0, -21, 3, gold, ink, 2.3);
            box(-4, 11, 8, 14, 4, '#8bdeff', ink, 2.7);
            line('M-10 32 L10 32', '#fca45b', 3.3);
          });
        }
        shape('M-22 40 L-22 15 L-14 15 L-14 20 L-5 20 L-5 15 L5 15 L5 20 L14 20 L14 15 L22 15 L22 40Z', '#ff9db2', ink, 3.2);
        shape('M-9 40 L-9 32 C-9 21 9 21 9 32 L9 40Z', '#97616d', ink, 3);
        box(-42, 39, 84, 6, 3, violet, ink, 3);
        break;
      }
      case 'island': {
        oval(0, 28, 45, 15, aqua, ink, 3.5);
        shape('M-39 28 C-33 18 -15 14 0 14 C15 14 33 18 39 28 Q0 43 -39 28Z', '#ffd66b', ink, 3);
        shape('M-19 23 Q-15 -4 8 -17 L13 -13 Q-5 3 -4 25 Q-10 29 -19 23Z', '#ce8451', ink, 3.5);
        line('M-16 16 L-6 18 M-12 6 L-4 9 M-6 -3 L1 1', '#83404d', 2.6);
        shape('M6 -18 C-2 -46 -32 -36 -39 -18 Q-25 -22 -18 -19 L-13 -23 L-13 -19Z', '#2da987', ink, 3.3);
        shape('M5 -20 C-1 -39 18 -48 33 -39 Q24 -35 21 -29 L15 -31 L19 -26 L11 -15Z', green, ink, 3.3);
        shape('M8 -19 C14 -32 42 -22 44 -2 Q35 -9 30 -8 L28 -15 L24 -10 L9 -14Z', '#33bd7a', ink, 3.2);
        shape('M8 -19 Q38 -16 29 11 L20 2 L21 -4 L17 -2 L7 -12Z', green, ink, 3);
        shape('M8 -17 Q-23 -30 -32 2 L-23 -3 L-20 -10 L-18 -6 L4 -13Z', green, ink, 3);
        for (const [x, y] of [[1, -15], [12, -16], [6, -9]]) dot(x, y, 5, '#c2784d', ink, 2.2);
        oval(17, 25, 4, 1.9, orange, null);
        dot(25, 23, 1.6, orange);
        line('M-26 35 L-19 36 M5 38 L15 37', white, 2.8);
        break;
      }
      case 'mountain': {
        dot(24, -19, 14, gold, ink, 3);
        shape('M-43 32 L-12 -34 Q-6 -47 1 -34 L35 32Z', shade(-11, 32, '#96baff', '#4173bc'));
        shape('M-7 -14 L-7 29 L31 29 L2 -21Z', '#4a67a5', null);
        shape('M-28 -1 L-12 -34 Q-6 -47 1 -34 L17 -3 L4 -9 L-2 -1 L-10 -11 L-18 -4 L-20 -9Z', white, ink, 3.3);
        shape('M-8 32 L16 -8 Q20 -15 24 -7 L44 32Z', blue, ink, 3.2);
        shape('M6 9 L16 -8 Q20 -15 24 -7 L33 10 L24 6 L20 12 L15 5Z', paper, ink, 2.8);
        shape('M-43 36 Q-28 19 -7 22 Q14 15 39 36 Q-5 46 -43 36Z', green, ink, 3.2);
        tree(-30, 33, .99); tree(-13, 38, .82); tree(32, 35, .88);
        break;
      }
      case 'volcano': {
        shape('M-6 -9 C-8 -18 -26 -21 -24 -31 Q-23 -39 -14 -36 C-10 -49 7 -48 12 -37 C27 -41 31 -22 19 -20 Q9 -19 7 -9Z', '#e7e9ff', ink, 3.2);
        line('M-14 -30 Q-5 -37 -1 -29 M7 -33 Q12 -34 13 -30', '#abb7d9', 3.3);
        shape('M-15 -11 L15 -11 Q27 18 43 34 Q2 48 -43 34 Q-28 22 -15 -11Z', shade(2, 41, '#9d6c88', '#603f68'));
        shape('M-15 -11 L15 -11 L25 11 Q25 18 18 15 L8 5 L7 24 Q3 34 -3 24 L-7 4 L-19 18 Q-27 20 -25 11Z', coral, ink, 3.3);
        line('M-17 7 L-9 -7 L0 -6 L3 13 M9 -6 L17 6', orange, 4);
        oval(0, -12, 17, 6, gold, ink, 3);
        for (const [x, y] of [[-32, -15], [-38, -3], [33, -25], [30, -6]]) {
          dot(x, y, 4.2, orange, ink, 2.4);
        }
        line('M-25 29 L-19 25 M16 28 L22 31', '#c39098', 3.6);
        break;
      }
      case 'ufo': {
        for (const dir of [-1, 1]) {
          place(dir * 19, 22, 1, -dir * .45, () => {
            box(-5, 0, 10, 16, 5, '#8ea4d4', ink, 3.1);
            box(-8, 9, 16, 8, 4, '#9c7be0', ink, 3.1);
          });
        }
        oval(0, 15, 32, 15, '#8b72ce', ink, 3.5);
        oval(0, 8, 44, 16, shade(-4, 23, '#ecdfff', '#a381f6'));
        dome(0, -9, 29);
        line('M0 -21 L0 -28', ink, 3);
        dot(0, -28, 4, gold, ink, 2.4);
        oval(0, -5, 19, 17, mint, ink, 3.3);
        face(0, -6, .86);
        shape('M-42 7 Q0 21 42 7 Q48 7 42 15 C32 30 -32 30 -42 15 Q-48 7 -42 7Z', '#a286fc', ink, 3.3);
        for (const x of [-31, -17, 0, 17, 31]) {
          dot(x, 19 - x * x * .0047, 4.2, gold, ink, 2.2);
          dot(x - 1.1, 17.9 - x * x * .0047, 1.3, lemon);
        }
        break;
      }
      case 'rocket': {
        place(3, -2, 1, .72, () => {
          shape('M-13 30 Q-19 46 0 58 Q19 46 13 30Z', coral);
          shape('M-7 30 Q-10 41 0 50 Q10 41 7 30Z', gold, null);
          shape('M-2 -4 C-29 9 -33 23 -29 36 L-8 22 L8 22 L29 36 C33 23 29 9 2 -4Z', coral);
          box(-13, 22, 26, 12, 4, '#7491c0', ink, 3.5);
          const hull = 'M0 -56 C-26 -37 -24 4 -14 25 L14 25 C24 4 26 -37 0 -56Z';
          shape(hull, paper);
          shape('M1 -52 Q18 -18 3 25 L14 25 Q31 -28 1 -52Z', '#bdd5e7', null);
          shape(hull, null);
          shape('M0 -56 Q-10 -49 -15 -32 Q0 -28 15 -32 Q10 -49 0 -56Z', coral, ink, 3.3);
          dome(0, -10, 12);
          box(-4.7, 10, 9.4, 24, 4.7, coral, ink, 3.3);
        });
        break;
      }
      case 'moon': {
        dot(-3, 2, 37, shade(-35, 37, '#fff8c4', '#ffdb68'), ink, 4);
        shape('M14 -29 C42 0 6 49 -30 25 C3 55 61 17 14 -29Z', '#f6b457', null);
        dot(-3, 2, 37, null, ink, 4);
        for (const [x, y, r] of [[-18, -16, 6], [9, -19, 4], [-27, 5, 3.6], [14, 19, 7], [0, 23, 3.2]]) {
          dot(x, y, r, '#dba64f');
          dot(x + .6, y + 1.5, r - .4, '#f0c269');
        }
        arc(-3, 2, 32, 32, 3.65, 4.58); paint(null, paper, 4);
        face(-4, 0, 1.05, true);
        star(29, -26, 14, gold, ink, 3);
        star(-31, 27, 11, gold, ink, 2.8);
        sparkle(33, 12, 6, white);
        break;
      }
      case 'planet': {
        place(0, 0, 1, -.45, () => {
          oval(0, 2, 49, 13, '#b286f5', ink, 3.5);
          oval(0, 0, 43, 7, '#554595', ink, 2.6);
        });
        dot(0, 0, 34, shade(-33, 33, '#ffe667', '#ff9556'), ink, 4);
        c.save(); c.clip();
        line('M-33 -9 Q6 -8 17 -34 M1 34 Q28 32 42 -1', '#fc8666', 8);
        line('M-38 -14 Q-5 -15 9 -32', lemon, 3.4);
        c.restore();
        dot(0, 0, 34, null, ink, 4);
        face(-4, -7, .89);
        place(0, 0, 1, -.45, () => {
          shape('M-49 2 Q-41 16 0 15 Q41 16 49 2 Q46 25 0 25 Q-47 24 -49 2Z', '#bc92ff', ink, 3.3);
          line('M-28 19 Q-20 21 -12 21', '#f3d9ff', 2.5);
        });
        break;
      }
      case 'earth': {
        dot(0, 0, 41, shade(-41, 40, '#7af8ff', blue), ink, 4);
        c.save(); c.clip();
        shape('M-47 -1 L-25 0 L-24 -9 Q-27 -15 -15 -15 L-6 -17 Q-4 -24 -16 -27 L-16 -32 L-4 -38 L-11 -47 L-45 -43Z', green, '#1d7380', 2.6);
        shape('M12 -43 L11 -33 L21 -29 L13 -24 Q9 -20 17 -16 L24 -17 L22 -10 L32 -4 L32 1 L42 4 L48 -42Z', green, '#1d7380', 2.6);
        shape('M-42 8 L-31 11 Q-28 20 -18 18 L-6 23 Q-1 29 -12 33 L-15 44 L-44 44Z', green, '#1d7380', 2.6);
        shape('M8 36 Q10 25 18 24 L25 18 L23 12 L34 10 L44 18 L31 40Z', green, '#1d7380', 2.6);
        line('M-36 21 Q3 51 37 10 L43 33 Q6 65 -36 34', 'rgba(35,75,152,.26)', 9);
        c.restore();
        dot(0, 0, 41, null, ink, 4);
        arc(0, 0, 35, 35, 3.64, 4.33); paint(null, '#dcfff1', 4);
        dot(-8, -34, 2.2, '#dcfff1');
        face(0, 0, 1.2);
        break;
      }
      case 'sun': {
        c.beginPath();
        for (let i = 0; i < 24; i++) {
          const a = i * Math.PI / 12, r = i % 2 ? 33 : 46;
          c[i ? 'lineTo' : 'moveTo'](r * Math.sin(a), r * Math.cos(a));
        }
        c.closePath(); paint('#ff843d', ink, 3.6);
        dot(0, 0, 31, shade(-30, 30, lemon, '#ffbb1f'), ink, 3.4);
        arc(0, 0, 25, 25, 3.6, 4.4); paint(null, paper, 4);
        dot(1, -25, 2.1, paper);
        face(0, -1, 1.08, true);
        sparkle(19, -12, 5, white);
        break;
      }
    }
    c.restore();
  }
  const api = { draw };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.WorldArt = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
