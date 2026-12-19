// All prizes use the same 100-unit square, with the origin at its centre.
(function (root) {
  'use strict';

  const ink = '#223050', cream = '#fff5d1', white = '#ffffff';

  function draw(c, id) {
    c.save();
    c.lineJoin = c.lineCap = 'round';

    function tint(top, bottom, y0, y1) {
      const g = c.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      return g;
    }
    function finish(fill, width, edge) {
      if (fill) {
        c.closePath();
        c.fillStyle = fill;
        c.fill();
      }
      if (width) {
        c.strokeStyle = edge || ink;
        c.lineWidth = width;
        c.stroke();
      }
    }
    // A point is a line, two points a quadratic, three a cubic.
    function path(fill, width, edge, x, y, ...parts) {
      c.beginPath();
      c.moveTo(x, y);
      for (const a of parts) {
        if (a.length === 2) c.lineTo(a[0], a[1]);
        else if (a.length === 4) c.quadraticCurveTo(...a);
        else c.bezierCurveTo(...a);
      }
      finish(fill, width, edge);
    }
    function mark(edge, width, ...pts) {
      path(null, width, edge, ...pts);
    }
    function oval(x, y, w, h, fill, stroke = 0, edge = ink, angle = 0) {
      const a = w * 0.552285, b = h * 0.552285;
      c.save();
      c.translate(x, y);
      if (angle) c.rotate(angle);
      path(fill, stroke, edge, w, 0, [w,b,a,h,0,h], [-a,h,-w,b,-w,0],
          [-w,-b,-a,-h,0,-h], [a,-h,w,-b,w,0]);
      c.restore();
    }
    function dot(x, y, r, fill, stroke, edge) {
      oval(x, y, r, r, fill, stroke, edge);
    }
    function box(x, y, w, h, r, fill, stroke, edge) {
      const b = y + h, a = x + w;
      path(fill, stroke, edge, x+r, y, [a-r,y], [a,y,a,y+r], [a,b-r],
        [a,b,a-r,b], [x+r,b], [x,b,x,b-r], [x,y+r], [x,y,x+r,y]);
    }
    function pair(fn) {
      fn();
      c.save();
      c.scale(-1, 1);
      fn();
      c.restore();
    }
    function eye(x, y, r = 4.7) {
      oval(x, y, r, r*1.16, ink);
      dot(x-r*0.3, y-r*0.45, r*0.36, white);
    }
    function blush(x, y, r = 6) {
      oval(x, y, r, r*0.63, '#ff838b');
      mark('#ffc5b2', 1.9, x-2, y+1, [x,y-1.5]);
    }
    function muzzle(x, y) {
      path(ink, 0, null, x-4.5, y, [x-5,y-4,x+5,y-4,x+4.5,y],
        [x+4,y+2,x,y+4], [x-4,y+2,x-4.5,y]);
      mark(ink, 2.6, x-7, y+6, [x-4,y+10,x,y+4], [x+4,y+10,x+7,y+6]);
    }
    function shine(x, y) {
      mark('rgba(255,255,255,0.85)', 4.2, x, y, [x+3,y-3,x+9,y-4]);
      dot(x+15.5, y-4.8, 1.8, white);
    }
    function flash(x, y, r, fill = white) {
      c.save();
      c.translate(x, y);
      path(fill, 0, null, 0, -r, [r*.14,-r*.15,r*.87,0],
        [r*.14,r*.15,0,r], [-r*.14,r*.15,-r*.87,0], [-r*.14,-r*.15,0,-r]);
      c.restore();
    }
    function starShape(x, y, r, fill, outline, edge) {
      const s = r/46;
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      path(fill, outline/s, edge, -8, -39, [0,-55,8,-39],
        [17,-22], [37,-19], [54,-17,42,-4], [27,11], [30,31],
        [32,48,16,40], [0,32], [-16,40], [-32,48,-30,31],
        [-27,11], [-42,-4], [-54,-17,-37,-19], [-17,-22]);
      c.restore();
    }

    function bear() {
      const fur = tint('#ffcc7d', '#ed8b45', -38, 20);
      oval(0, 24, 24, 20, '#db793c', 4);
      oval(0, 30, 16, 12, cream);
      pair(() => {
        dot(26, -28, 15.8, '#fbaa58', 4);
        dot(26, -28, 8.5, '#b85933');
        oval(26, 20, 11, 13, '#efa24b', 3.6, ink, -0.54);
        oval(21, 34, 13.6, 11.8, '#ffb961', 3.8, ink, -0.52);
        oval(21, 34.5, 8.3, 7.2, '#ffe8bc', 0, ink, -0.52);
      });
      path(fur, 4, ink, 0,-38, [23,-38,36,-23,38,-4],
        [41,16,22,22,0,22], [-22,22,-41,16,-38,-4], [-36,-23,-23,-38,0,-38]);
      oval(0, 6, 14, 11.4, cream);
      for (const i of [-1, 1]) {
        eye(i*17, -8, 5.1);
        blush(i*25, 2, 6.9);
      }
      muzzle(0, 3);
      shine(-19, -26);
      pair(() => {
        path('#ff5963', 3.1, ink, 1,24, [14,14,16,22],
          [19,38,10,33], [1,29]);
      });
      dot(0, 27, 5.7, '#ffd236', 2.7);
    }

    function bunny() {
      const pink = tint('#ffe0ed', '#ff91bd', -21, 30);
      oval(0, 29, 23, 15, '#ff82ac', 4);
      pair(() => {
        oval(19, 36, 11, 9, '#ffb6d4', 3.7, ink, -.35);
        oval(19, 37, 6, 4, '#fff4ea', 0, ink, -.35);
      });
      path(pink, 4, ink, -31,-10, [-47,-23,-41,-48,-27,-45],
        [-15,-43,-13,-32,-9,-24], [2,-26,9,-24],
        [12,-34,14,-48,27,-46], [44,-43,37,-20,31,-12],
        [45,6,37,31,0,30], [-36,30,-46,8,-31,-10]);
      oval(-28, -29, 5.8, 11.5, '#ff799f', 0, ink, -.45);
      oval(25, -30, 5.8, 11.5, '#ff799f', 0, ink, .31);
      oval(0, 6, 31.5, 20.5, '#fff9ee');
      eye(-14, 2, 4.8);
      mark(ink, 4.1, 18,-2, [11,1], [18,4]);
      blush(-22, 10);
      blush(22, 10);
      path('#ff657e', 2.8, ink, -6,8, [0,10,6,8], [6,19,-6,19,-6,8]);
      dot(0, 4, 2.7, '#f77c91');
      pair(() => oval(8.5, 27, 7.6, 8.6, '#ffd3e9', 3, ink, .4));
      starShape(27, -17, 11.5, '#ffdf42', 2.8);
      dot(25,-19,1.8,white);
      shine(-23,-14);
    }

    function dino() {
      const green = tint('#c1fb69', '#56d879', -32, 25);
      // A row of soft orange plates from the crown down the tail.
      path('#ff9146', 3.8, ink, 0,-29, [2,-51,15,-45],
        [21,-43,20,-32], [40,-44,37,-22], [54,-20,39,-7],
        [53,5,36,10], [47,18,34,22]);
      path('#59d97a', 4, ink, -21,4, [-34,39,-19,45,2,44],
        [26,44,44,35,46,19], [46,13,40,15,35,17], [29,19,29,11,27,4]);
      oval(-7, 27, 18, 15.4, '#fff291');
      oval(-21, 35, 10.2, 10.4, '#8bee77', 3.6);
      oval(-20, 36, 5.6, 5.1, '#fff291');
      oval(15, 34, 12, 11.7, '#8bee77', 3.6);
      oval(14, 36, 7, 6, '#fff291');
      path(green, 4, ink, -33,-14, [-31,-31,-16,-39,2,-38],
        [27,-37,36,-22,35,-6], [34,16,15,20,-9,19],
        [-28,19,-46,16,-46,-1], [-46,-10,-40,-14,-33,-14]);
      eye(-22,-12);
      eye(12,-11,5.3);
      blush(22,-1,6.7);
      dot(-37,-3,2,ink);
      dot(-30,-3,2,ink);
      path(ink, 2, ink, -21,1, [-10,4,7,0], [4,18,-14,20,-21,1]);
      path('#ff8590', 0, null, -13,10, [-7,6,-2,10], [-7,14,-13,10]);
      path(white, 0, null, -17,3, [-10,4], [-13.5,9]);
      path(white, 0, null, -3,3, [3,2], [1,8]);
      shine(-17,-28);
      dot(23,-20,3.8,'#67cf62');
      dot(28,-14,2.2,'#67cf62');
      path('#94f681', 3.2, ink, 20,17, [20,30,6,28], [0,26,4,19]);
    }

    function cat() {
      const orange = tint('#ffd476','#ff9f4a',-29,18);
      path('#ffa148', 4, ink, 19,20, [41,20,32,-3,43,4],
        [51,9,46,36,21,37]);
      mark('#d46836', 4, 37,16,[44,19]);
      oval(0, 25, 27, 19, '#ffad50', 4);
      oval(0, 29, 18, 14, white);
      pair(() => oval(18, 37, 11, 8.2, cream, 3.6));
      box(-23,16,46,13,6,'#f24f5a',3.1);
      dot(1,29,8.6,'#ffdf47',3.1);
      mark('#b56621', 2.5, -3,28,[5,28]);
      dot(1,32,2.1,ink);
      path(cream, 4, ink, -37,-9, [-39,-22,-38,-44,-32,-45],
        [-27,-47,-18,-40,-12,-34], [0,-37,12,-34],
        [18,-40,27,-47,32,-45], [38,-44,39,-22,37,-9],
        [47,16,27,22,0,22], [-27,22,-47,16,-37,-9]);
      path(orange, 0, null, -35,-12, [-37,-28,-35,-42,-31,-43],
        [-27,-44,-19,-38,-13,-32], [0,-35,13,-32],
        [19,-38,27,-44,31,-43], [35,-42,37,-28,35,-12],
        [31,-2,20,1,14,-5], [1,-21,0,-19,-12,-5], [-21,2,-30,-2,-35,-12]);
      pair(() => {
        path('#ff9485', 0, null, 21,-28, [27,-34,30,-36], [32,-33,31,-21]);
        mark(ink, 4.2, 10,-4, [16,-13,22,-5]);
        oval(23, 3.8, 6, 4, '#ff9e90');
        mark(ink, 2.7, 30,2, [43,-1]);
        mark(ink, 2.7, 30,8, [42,11]);
        oval(10,-27,2.5,5.8,'#d26932',0,ink,.22);
      });
      oval(0,-27,3,6,'#d26932');
      muzzle(0,0);
      // Lucky-cat paw.
      path('#ffb155', 3.8, ink, -22,33, [-34,38,-42,25,-41,15],
        [-29,10], [-17,19], [-14,30,-22,33]);
      oval(-33,13,12.7,12.3,cream,3.4);
      oval(-33,16,6.4,4.8,'#ff848f');
      for (let i=-1; i<=1; i++) dot(-33+i*5.6,8+Math.abs(i)*2,2.2,'#ff848f');
    }

    function duck() {
      const yellow = tint('#ffef67','#ffbb29',-13,40);
      path(yellow, 4, ink, -15,5, [-3,-3,24,15,35,2],
        [43,-7,48,4,46,15], [43,35,25,44,0,44],
        [-29,44,-44,20,-15,5]);
      path('#ffda39', 3.2, '#d77126', 1,23, [1,13,13,15],
        [21,17,31,14], [30,29,19,32], [13,34,7,32]);
      path('#ff535b', 3.5, ink, 3,7, [25,-5,30,6], [28,13,17,14],
        [34,23,20,26], [12,25,4,12]);
      box(-26,4,39,13,6,'#ff555f',3);
      oval(-9,-10,29,24.5,tint('#ffef72','#ffcf25',-24,22),4);
      path('#ff8a3d', 3.5, ink, -29,-8, [-34,-6,-44,-11,-46,-6],
        [-49,3,-37,10,-26,5], [-21,3,-23,-7,-29,-8]);
      mark('#cf4a2a', 2.5, -43,-1, [-36,2,-28,0]);
      eye(-12,-9,5.8);
      blush(0,1,7.5);
      // Tilted sailor hat.
      c.save();
      c.translate(1,-29);
      c.rotate(.29);
      path(white, 3.5, ink, -17,1, [-29,-15,-14,-19,1,-18],
        [16,-18,27,-13,17,1]);
      box(-18,-6,36,10,4,'#4abff9',3.2);
      starShape(0,-3,8,'#ffe958',2.1);
      c.restore();
      mark('#fff9ba',3.9,-31,-17,[-29,-21,-26,-22]);
    }

    function star() {
      c.save();
      c.translate(0,2);
      starShape(0,0,46,'#ff982b',4.2);
      starShape(0,-3,39,tint('#fff493','#ffda26',-36,15),0);
      mark('#fffacd', 4.5, -33,-11, [-14,-15], [-6,-30]);
      eye(-14, -3, 4.6);
      eye(14, -3, 4.6);
      blush(-19, 6);
      blush(19, 6);
      path('#ff667f',3,ink,-7,3,[0,5,7,3],[6,17,-6,17,-7,3]);
      c.restore();
    }

    function bot() {
      mark(ink, 4, 0,-25, [0,-38]);
      dot(0,-40,7,'#ff567f',3.5);
      dot(-2,-42,2.3,white);
      pair(() => {
        box(32,-16,14,24,7,'#7a67ed',3.7);
        box(5,30,19,15,6,'#846bdf',3.5);
        oval(27,26,10,11,'#baaeff',3.5);
        oval(29,29,6,5,'#8e7eef');
      });
      box(-21,9,42,28,10,'#ac91fc',3.6);
      box(-11,22,22,9,4,ink,0);
      for (let i=-1;i<=1;i++) box(i*6-2,24,4,5,1,i===1?'#ff647d':'#8effe8',0);
      box(-37,-30,74,49,16,tint('#f3eaff','#ad90ff',-30,19),4);
      box(-30,-22,60,33,12,tint('#264475','#2e2063',-22,10),3.2);
      pair(() => {
        box(10,-14,8,13,4,'#6effff',0);
        mark('#ff8ac9', 3.6, 17,4, [21,4]);
      });
      mark('#81ffff', 3, -6,-1, [0,6,6,-1]);
      mark(white, 3.1, -28,-24, [-26,-26,-19,-26]);
    }

    function gift() {
      pair(() => {
        path('#ffcf2c', 3.9, ink, 0,-22, [10,-47,29,-54,33,-33],
          [35,-21,20,-19,0,-22]);
        path('#ef792b', 0, null, 8,-24, [22,-40,29,-36,26,-29], [24,-24,8,-24]);
        mark(cream,3.1,17,-38,[22,-42,25,-40]);
      });
      dot(0,-24,11,'#ffe250',3.6);
      box(-36,-11,72,54,7,tint('#fb795e','#eb3758',-9,43),4);
      box(-34,-8,68,14,2,'#d12a4b',0);
      box(-10,-6,20,49,2,tint('#ef8c17','#ffdc34',0,17),3.2);
      box(-42,-23,84,24,6,tint('#ff9587','#ff485c',-23,1),4);
      box(-12,-23,24,24,2,tint('#fff17c','#ffc821',-23,1),3.2);
      mark('#ffe5d5', 3.4,-35,-17,[-24,-17]);
      mark(cream,3.3,-6,-16,[-6,-10]);
      flash(-23,18,9,'#ffdbad');
      flash(24,28,8,'#ffdbad');
      dot(22,12,2.4,'#ffdbad');
      dot(-24,33,2.4,'#ffdbad');
    }

    function gem() {
      c.save();
      c.translate(0,-4);
      path('#5079ff',0,null, -45,-9, [-27,-32], [27,-32], [45,-9], [0,42]);
      path('#9ef9ff',0,null, -45,-9, [-27,-32], [27,-32], [45,-9]);
      path('#25c8ff',0,null, -45,-9, [-18,-9], [0,42]);
      path('#72eaff',0,null, -18,-9, [17,-9], [0,42]);
      path('#3fe6ff',0,null, -27,-32, [0,-32], [-18,-9]);
      path('#4aa2ff',0,null, 27,-32, [0,-32], [17,-9]);
      path('#dafaff',0,null, -18,-9,[0,-32],[17,-9]);
      path('#70cbff',0,null,27,-32,[45,-9],[17,-9]);
      mark('#2c65be',2.6,-45,-9,[45,-9]);
      mark('#2c65be',2.6,-27,-32,[-18,-9],[0,-32],[17,-9],[27,-32]);
      mark('#2c65be',2.6,-18,-9,[0,42],[17,-9]);
      mark(ink,4.1,-4,40,[-44,-5],[-47,-9,-44,-13],[-29,-31],
        [-27,-33,-23,-33],[23,-33],[27,-33,29,-31],[44,-13],
        [47,-9,44,-5],[4,40],[0,45,-4,40]);
      flash(-18,-10,13);
      flash(29,0,6.5);
      mark(white,3.7,-9,-1,[-3,18]);
      c.restore();
    }

    function capsule() {
      dot(0,0,44,tint('#ffffff','#73dcee',-44,28),4);
      c.save();
      c.rotate(.27);
      starShape(0,-6,27,'#ffdd3f',3.2,'#764699');
      eye(-8,-8,3.1);
      eye(8,-8,3.1);
      mark(ink,2.2,-3,-4,[0,0,3,-4]);
      c.restore();
      path(tint('#ff819d','#ee2d73',10,40),4,ink,-44,0,
        [-39,16,38,16,44,0],[44,58,-44,58,-44,0]);
      path('#fef7fb',3.5,ink,-44,-4,[-27,10,27,10,44,-4],
        [46,2,44,6],[22,20,-22,20,-44,6],[-46,2,-44,-4]);
      dot(0,12,11,ink);
      dot(0,12,7.6,white);
      dot(0,12,4,'#ff5c7a');
      mark(white,5.4,-33,-13,[-31,-22,-19,-28]);
      mark('#ffa7bf',4,-28,19,[-25,24,-19,27]);
      flash(22,-23,8);
    }

    function panda() {
      const black = '#424269';
      oval(0,28,23,17,white,3.8);
      pair(() => {
        dot(28,-24,14.8,black,4);
        mark('#797da6',3.6,22,-32,[26,-35,30,-34]);
        oval(21,35,12,10.5,black,3.5,ink,-.4);
        oval(21,36,5,4,'#ffadb9',0,ink,-.4);
      });
      path(tint('#ffffff','#eeeaff',-21,26),4,ink,0,-32,
        [23,-32,41,-16,41,4],[41,21,24,28,0,28],
        [-24,28,-41,21,-41,4],[-41,-16,-23,-32,0,-32]);
      pair(() => oval(18,-1,10.1,12.3,black,2.3,ink,-.62));
      for (const i of [-1,1]) {
        dot(i*16,-1,5.6,ink);
        dot(i*16-1.4,-3.2,2.45,white);
        blush(i*27,11);
      }
      muzzle(0,7);
      pair(() => oval(9,28,7.7,9,black,3,ink,.55));
      path('#70ec88',3,ink,0,-28,[-5,-46,-29,-46,-20,-35],
        [-16,-30,-8,-30,0,-28]);
      path('#a4f566',3,ink,0,-28,[0,-46,21,-51,18,-41],
        [16,-34,8,-29,0,-28]);
    }

    switch (id) {
      case 'bear': bear(); break;
      case 'bunny': bunny(); break;
      case 'dino': dino(); break;
      case 'cat': cat(); break;
      case 'duck': duck(); break;
      case 'star': star(); break;
      case 'bot': bot(); break;
      case 'gift': gift(); break;
      case 'gem': gem(); break;
      case 'capsule': capsule(); break;
      case 'panda': panda(); break;
      case 'coin':
        dot(0,0,44,tint('#ffef67','#ff8b22',-31,40),4);
        dot(0,-2,34,tint('#fa9325','#ffd640',-24,24),3.4,'#c76a29');
        starShape(0,-2,27,'#ffef59',3,'#c86927');
        mark(cream,4.7,-34,-18,[-30,-27,-19,-33]);
        flash(27,23,9);
        break;
    }
    c.restore();
  }

  const api = { draw };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ToyArt = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
