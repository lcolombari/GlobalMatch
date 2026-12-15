import svgpath from "svgpath";
const round = (x) => Math.round(x * 100) / 100;
export function shape(d) {
  const v = [],
    i = [],
    o = [];
  const path = svgpath(d).abs().unshort().unarc();
  if (path.err) throw Error(path.err);
  let c = false;
  path.iterate(([cmd, ...p], _, x, y) => {
    if (cmd === "Z") {
      c = true;
      return;
    }
    if (cmd === "H") p.push(y);
    if (cmd === "V") p.unshift(x);
    if (cmd === "Q")
      p.splice(
        0,
        2,
        x + (2 * (p[0] - x)) / 3,
        y + (2 * (p[1] - y)) / 3,
        p[2] + (2 * (p[0] - p[2])) / 3,
        p[3] + (2 * (p[1] - p[3])) / 3,
      );
    const [a, b] = p.slice(-2);
    if (p.length === 6) o[o.length - 1] = [round(p[0] - x), round(p[1] - y)];
    i.push(p.length === 6 ? [round(p[2] - a), round(p[3] - b)] : [0, 0]);
    v.push([round(a), round(b)]);
    o.push([0, 0]);
  });
  return { i, o, v, c };
}
const val = (k) => ({ a: 0, k });
export function anim(data) {
  if (!Array.isArray(data) || !Array.isArray(data[0])) return val(data);
  const k = data.map(([t, s, style = "soft"], j) => {
    const key = { t, s: Array.isArray(s) ? s : [s] };
    if (j === data.length - 1) return key;
    const [a, b, c, d] = {
      soft: [0.4, 0, 0.5, 1],
      out: [0.18, 0.78, 0.4, 1],
      in: [0.55, 0, 0.85, 0.4],
      linear: [0.33, 0.33, 0.66, 0.66],
    }[style];
    return { ...key, o: { x: [a], y: [b] }, i: { x: [c], y: [d] } };
  });
  return { a: 1, k };
}
export function film(nm) {
  const layers = [];
  function layer(
    name,
    parent,
    anchor = [0, 0],
    r = 0,
    p = anchor,
    opacity = 100,
  ) {
    const ind = layers.length + 1,
      shapes = [];
    layers.unshift({
      ddd: 0,
      ind,
      ty: 4,
      nm: name,
      parent: parent?.ind,
      sr: 1,
      ao: 0,
      ip: 0,
      op: 181,
      st: 0,
      bm: 0,
      ks: {
        a: val(anchor),
        p: anim(p),
        r: anim(r),
        s: val([100, 100]),
        o: anim(opacity),
      },
      shapes,
    });
    function draw(color, d, width = 0) {
      const paths =
        typeof d === "string"
          ? d.split(/(?=M)/).map(shape)
          : [d.map(([t, path, ease]) => [t, shape(path), ease])];
      const rgb = color.match(/../g).map((s) => parseInt(s, 16) / 255);
      const it = paths.map((path) => ({ ty: "sh", ks: anim(path) }));
      it.push({
        ty: width ? "st" : "fl",
        c: val([...rgb, 1]),
        o: val(100),
        ...(width ? { w: val(width), lc: 2, lj: 2 } : { r: 1 }),
      });
      it.push({
        ty: "tr",
        p: val([0, 0]),
        a: val([0, 0]),
        s: val([100, 100]),
        r: val(0),
        o: val(100),
        sk: val(0),
        sa: val(0),
      });
      shapes.unshift({ ty: "gr", it });
    }
    return { ind, draw };
  }
  return {
    layer,
    movie: {
      v: "5.12.2",
      fr: 60,
      w: 360,
      h: 360,
      ip: 0,
      op: 181,
      nm,
      ddd: 0,
      assets: [],
      layers,
    },
  };
}
