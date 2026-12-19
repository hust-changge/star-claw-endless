// The scenery is static. Coordinates are scaled to a 1000-unit viewport height.
(function (root) {
  'use strict';

  function draw(c, w, h) {
    if (!(w > 0 && h > 0)) return;
    const half = 500 * w / h;
    const side = Math.max(370, half - 260);
    const tau = Math.PI * 2;
    const cream = '#fff8d7', pink = '#ff9caa', gold = '#ffd57e';
    const mint = '#92ebd3', edge = '#73afc2', line = '#79bacc';
    c.save();
    c.translate(w / 2, 0);
    c.scale(h / 1000, h / 1000);
    c.lineJoin = c.lineCap = 'round';

    function place(x, y, scale, angle, paint) {
      c.save();
      c.translate(x, y);
      if (angle) c.rotate(angle);
      c.scale(scale, scale);
      paint();
      c.restore();
    }
    function gradient(top, bottom, colors) {
      const g = c.createLinearGradient(0, top, 0, bottom);
      colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
      return g;
    }
    function finish(fill, stroke, width) {
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke();
      }
    }
    function disk(x, y, r, fill, stroke, width) {
      c.beginPath();
      c.arc(x, y, r, 0, tau);
      finish(fill, stroke, width);
    }
    // Two, four and six coordinates indicate straight, quadratic and cubic segments.
    function path(points, fill, stroke, width) {
      c.beginPath();
      c.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) {
        const p = points[i];
        if (p.length === 2) c.lineTo(p[0], p[1]);
        else if (p.length === 4) c.quadraticCurveTo(p[0], p[1], p[2], p[3]);
        else c.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]);
      }
      if (fill) c.closePath();
      finish(fill, stroke, width);
    }
    const wire = (a, b, color, width) => path([a, b], null, color, width);
    function star(x, y, radius, color) {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const angle = i * tau / 10;
        const r = radius * (i % 2 ? 0.52 : 1);
        pts.push([x + Math.sin(angle) * r, y - Math.cos(angle) * r]);
      }
      path(pts, color, color, radius * 0.19);
    }
    function twinkle(x, y, r) {
      place(x, y, r, 0, () => {
        path([[0,-1],[0,-0.18,0.76,0],[0,0.12,0,1],[-0.04,0.14,-0.76,0],[-0.02,-0.14,0,-1]], '#fffef3');
      });
    }
    function cloud(x, y, scale) {
      place(x, y, scale, 0, () => {
        const puff = [[-181,0],[-210,0,-206,-33,-173,-33],[-172,-67,-145,-84,-116,-70],
          [-87,-150,18,-142,32,-71],[69,-95,113,-67,116,-40],[141,-55,167,-39,166,-18],
          [206,-24,206,0,183,0]];
        path(puff, '#c6f3f6');
        c.translate(-3,-11);
        path(puff, gradient(-120, 0, ['#fffdec','#f4fffc','#ddfcfc']));
        wire([-150,20],[-44,20],'#e6fcfc',10);
        wire([-18,20],[10,20],'#e6fcfc',10);
        wire([196,-6],[227,-6],'#e3fffa',12);
      });
    }
    function balloon(x, y, scale, angle, color) {
      place(x, y, scale, angle, () => {
        for (const d of [-1,1]) wire([d*22,37],[d*12,79],edge,3);
        path([[-15,75],[15,75],[12,92],[8,97,-8,97],[-12,92]], gold, edge, 3);
        wire([-14,78],[14,78],cream,5);
        path([[-16,52],[-29,32,-62,11,-62,-25],[-62,-105,62,-105,62,-25],
          [62,11,29,32,16,52]], color, edge, 3);
        for (const d of [-1,1]) {
          path([[0,-83],[d*50,-75,d*49,-8,d*9,51],[d*3,51],[d*24,-9,d*18,-70,0,-83]], cream);
        }
        wire([-16,51],[16,51], edge, 10);
        wire([-16,50],[16,50], gold, 6);
        path([[-49,-38],[-47,-50,-36,-58]], null, 'rgba(255,255,255,.79)', 8);
        disk(-51,-24,4,'#fffefe');
      });
    }
    function skyline() {
      c.fillStyle = gradient(0, 835, ['#6cd4f5','#90e5fa','#bbf2f9','#e1fbef','#ffefc6']);
      c.fillRect(-half,0,2*half,1000);
      const rays = gradient(0, 720, ['rgba(255,255,250,0.11)','rgba(255,255,250,0)']);
      for (let i = -6; i <= 6; i++) {
        const a = i * 0.254;
        path([[0,720],[Math.sin(a)*3000,720-Math.cos(a)*3000],
          [Math.sin(a+0.113)*3000,720-Math.cos(a+0.113)*3000]], rays);
      }
      for (const d of [-1,1]) {
        const dx = d * side;
        const base = d * 260;
        const shift = d < 0 ? 0 : 68;
        for (let i = 0; i < 28; i++) {
          const x = base + dx * ((i * 0.618 + 0.26) % 1);
          const y = (i * 79 + 93 + shift) % 445;
          disk(x,y,1.2 + i%3,'rgba(255,255,255,.63)');
        }
        twinkle(base + dx*0.18,154+shift,16);
        twinkle(base + dx*0.36,81+shift,10);
        twinkle(base + dx*0.79,362-shift,21);
        twinkle(base + dx*0.84,383-shift,9);
        twinkle(base + dx*0.04,354+shift,14);
      }

      cloud(-half+15,259,1.22);
      cloud(-265,386,0.59);
      cloud(half-11,346,1.1);
      cloud(275,136,0.76);
      cloud(345,448,0.61);
      balloon(-260-side*0.34,247,0.55,-0.13,gold);
      balloon(260+side*0.46,206,0.83,0.12,pink);
      for (let i = -Math.ceil(half/237); i <= half/237+1; i++) {
        cloud(i*237,662+Math.sin(i*4)*53,1.57+Math.cos(i*3.43)*0.35);
      }
      // Soft silhouettes behind the attractions.
      for (let i = -Math.ceil(half/82); i <= half/82+1; i++) {
        const x = i*82, y = 687+Math.cos(i*7.23)*40;
        wire([x,y],[x,923],'#c0e9e6',105);
        if (i%3===0) wire([x-29,y-27],[x-29,912],'#c0e9e6',40);
      }
      for (let i = -Math.ceil(half/111); i <= half/111+1; i++) {
        const x = i*111, y = 759+Math.sin(i*2.37)*45;
        wire([x,y],[x,955],'#a8e0de',145);
      }
    }
    function wheel(x, y, scale) {
      place(x,y,scale,0,() => {
        for (let i=0; i<12; i++) {
          place(0,0,1,i*tau/12,() => {
            wire([0,0],[0,-200],line,5);
            wire([0,-166],[100,-173],line,3);
            wire([0,-166],[-100,-173],line,3);
          });
        }
        disk(0,0,164,null,line,9);
        disk(0,0,164,null,cream,4);
        disk(0,0,200,null,edge,17);
        disk(0,0,200,null,pink,11);
        disk(0,0,201,null,'#ffdee0',3);
        for (let i=0; i<36; i++) {
          const a=i*tau/36;
          if (i%3) {
            disk(200*Math.sin(a),-200*Math.cos(a),4,cream);
            continue;
          }
          place(200*Math.sin(a),-200*Math.cos(a),1,0,() => {
            const paint = [pink,gold,mint][(i/3)%3];
            disk(0,0,9,gold,edge,3);
            wire([0,0],[0,12],edge,4);
            path([[-23,24],[-20,7,20,7,23,24],[20,46],[18,58,-18,58,-20,46]],cream,edge,4);
            path([[-25,23],[-23,4,23,4,25,23]],paint,edge,3);
            path([[-22,39],[22,39],[20,51],[17,59,-17,59,-20,51]],paint,edge,3);
            wire([0,24],[0,38],edge,3);
            disk(0,47,4,cream);
          });
        }
        for(const d of [-1,1]) {
          wire([0,0],[d*110,270],edge,25);
          wire([0,0],[d*110,270],cream,15);
        }
        disk(0,0,52,gold,edge,5);
        disk(0,0,41,pink,cream,5);
        star(0,0,28,cream);
      });
    }
    function coaster() {
      place(260,0,1,0,() => {
        const crest = side*0.56, length = Math.min(194,side*0.36);
        const height = x => 741 - 241*Math.exp(-Math.pow((x-crest)/length,2)) -
          145*Math.exp(-Math.pow((x-side-94)/145,2));
        const tracks = [], lower = [];
        for (let x=-67; x<=side+50; x+=10) {
          const y = height(x);
          tracks.push([x,y]);
          lower.push([x,y+23]);
          if ((x+67)%70===0) {
            wire([x,y+15],[x,921],line,10);
            wire([x,y+15],[x,921],'#b1e5e9',5);
            wire([x,y+23],[x+70,height(x+70)+129],line,5);
            wire([x+70,height(x+70)+23],[x,y+129],line,5);
          }
          wire([x,y],[x,y+23],'#e59fab',4);
        }
        path(lower,null,edge,10);
        path(lower,null,gold,5);
        path(tracks,null,edge,15);
        path(tracks,null,pink,10);
        path(tracks,null,'#ffe9d6',4);
        // Space the small cars by distance along the track.
        let at = crest + 11;
        for (let i=0; i<4; i++) {
          const slope = (height(at+1)-height(at-1))/2;
          place(at,height(at),1,Math.atan(slope),() => {
            const passenger = [mint,cream,gold,cream][i];
            if (i === 1 || i === 2) {
              for (const d of [-1,1])
                wire([d*10,-50],[d*11,i===1 ? -65 : -53],edge,12);
              for (const d of [-1,1])
                wire([d*10,-50],[d*11,i===1 ? -65 : -53],passenger,7);
            }
            disk(0,-39,16,passenger,edge,3);
            for (const d of [-1,1]) disk(d*6-2,-42,1.9,'#608da9');
            path([[-5,-38],[-2,-34,1,-38]],null,'#608da9',1.8);
            for (const d of [-1,1]) disk(d*12,-10,6,edge);
            path([[-22,-31],[18,-31],[25,-30,23,-23],[20,-14,11,-13],
              [-16,-13],[-21,-14,-22,-19]],i%2 ? gold : pink,edge,3);
            wire([-21,-31],[19,-31],cream,4);
            disk(0,-22,4,cream);
          });
          at-=48/Math.sqrt(1+slope*slope);
        }
      });
    }
    function tent(x,y,scale,color,reverse) {
      place(x,y,scale,0,() => {
        if (reverse) c.scale(-1,1);
        wire([0,-71],[0,8],edge,5);
        path([[2,-68],[21,-78,39,-55,58,-64],[51,-42,21,-53,2,-43]],color,edge,3);
        disk(0,-72,6,gold,edge,2);
        path([[-145,138],[145,138],[145,315],[-145,315]],cream,edge,4);
        for (let i=-2; i<=2; i++)
          wire([i*62,154],[i*62,315],color,28);
        path([[-38,315],[0,158],[38,315]],edge);
        const roof = [[0,0],[36,82,104,124,162,142],[-162,142],[-104,124,-36,82,0,0]];
        path(roof,cream);
        for (let i=-3; i<=3; i++) {
          const a = (i-0.5)/3.5, b = (i+0.5)/3.5;
          const fill = i%2 ? color : cream;
          if (i%2) path([[0,0],[36*a,82,104*a,124,162*a,142],
            [162*b,142],[104*b,124,36*b,82,0,0]],fill);
          path([[162*a,142],[162*a,176,162*b,176,162*b,142]],fill,edge,3);
        }
        path(roof,null,edge,4);
        wire([-161,140],[161,140],gold,6);
        disk(0,0,10,gold,edge,3);
      });
    }
    function gardens() {
      for (let layer=0; layer<3; layer++) {
        const color = ['#93dece','#75d5c7','#63c6be'][layer];
        const light = ['#b3edd3','#9aebd2','#89dfc9'][layer];
        const step = 83 + layer*10;
        for (let i=-Math.ceil(half/step); i<=half/step; i++) {
          const x=i*step + 13*layer;
          const y=890 + layer*68 + 26*Math.cos(i*1.34+layer) - 65*Math.pow(x/half,4);
          const r=67 + Math.sin(i*2)*10;
          wire([x,y],[x,1090],color,2*r);
          disk(x+30,y-19,r*0.68,color);
          path([[x-37,y-26],[x-32,y-44,x-14,y-48]],null,light,8);
          disk(x-3,y-48,4,light);
          if (layer===1 && i%3===0) {
            for (let k=0; k<5; k++) {
              const a=k*tau/5;
              disk(x+16+Math.cos(a)*9,y-25+Math.sin(a)*9,7,cream);
            }
            disk(x+16,y-25,6,gold);
          }
        }
      }
    }
    skyline();
    wheel(-260-side*0.52,616,Math.min(1.04,side/563));
    coaster();
    tent(-260-side*0.12,718,0.78,gold);
    tent(-260-side*0.93,675,1.09,pink,true);
    tent(260+side*0.20,713,0.84,pink);
    tent(260+side*0.84,634,1.05,'#ffafb4');
    gardens();
    c.restore();
  }

  const api = {draw};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ParkArt = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
