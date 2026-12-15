import { anim, shape } from "./lottie.mjs";

// The hands are drawn over the wet cheeks, so each wipe can clear a tear.
export function reactToTouch({
  movie,
  layer,
  act,
  head,
  face,
  body,
  poses,
  mirror,
}) {
  const angry = act === "angry";
  const find = (name) => movie.layers.find((l) => l.nm === name);
  const set = (name, prop, value) => {
    find(name).ks[prop] = anim(value);
  };
  const path = (name, keys) => {
    find(name).shapes[name === "Beak" ? 1 : 0].it[0].ks = anim(
      keys.map(([t, d, e]) => [t, shape(d), e]),
    );
  };
  const Y = angry
    ? [
        [0, 0],
        [17, 4],
        [25, -13],
        [32, 6],
        [37, 0],
        [48, -10],
        [55, 6],
        [62, 0],
        [80, 3],
        [85, 0],
        [91, 3],
        [97, 0],
        [116, 2],
        [143, -2],
        [166, 1],
        [180, 0],
      ]
    : [
        [0, 0],
        [19, 3],
        [36, -3],
        [46, 5],
        [54, 1],
        [61, 5],
        [79, 3],
        [98, 4],
        [111, -2],
        [121, 5],
        [129, 2],
        [134, 4],
        [158, 2],
        [180, 3],
      ];
  set(
    "Flight path",
    "p",
    Y.map(([t, y]) => [t, [180, 180 + y]]),
  );
  set(
    "Flight path",
    "r",
    angry
      ? [
          [0, 0],
          [25, -6],
          [32, 4],
          [48, 6],
          [55, -5],
          [64, 0],
          [76, -2],
          [82, 2],
          [89, -2],
          [96, 2],
          [104, 0],
          [180, 0],
        ]
      : [
          [0, 0],
          [32, -1],
          [47, 1],
          [73, -1],
          [96, 1],
          [120, 0],
          [180, -1],
        ],
  );
  set(
    "Head turn",
    "r",
    angry
      ? [
          [0, 0],
          [14, -7],
          [31, 5],
          [49, -5],
          [60, 0],
          [74, 1],
          [83, -4],
          [92, 4],
          [102, 0],
          [127, -9],
          [164, -3],
        ]
      : [
          [0, 0],
          [20, 5],
          [36, 2],
          [46, -3],
          [59, -1],
          [78, -5],
          [95, 5],
          [112, 1],
          [123, -3],
          [144, -1],
          [171, 6],
          [180, 5],
        ],
  );
  set(
    "Face turn",
    "p",
    Y.map(([t, y]) => [t, [0, t === 0 ? 0 : 2 + y * 0.35]]),
  );
  set(
    "Cowlick",
    "r",
    Y.map(([t, y]) => [t, y * 1.6]),
  );
  set(
    "Forked tail",
    "r",
    Y.map(([t, y]) => [t, y * 1.1]),
  );
  path(
    "Ribbon",
    Y.map(([t, y]) => [
      t,
      `M98 117C70 143 48 ${146 + y} 20 ${136 + y}L29 ${150 + y}L18 ${157 + y}Q44 ${171 + y} 97 131Z`,
    ]),
  );
  path(
    "Beak",
    Y.map(([t, y]) => [
      t,
      `M109 95C109 ${t === 0 ? 103 : angry ? 100 : 112 - y * 0.8} 131 ${t === 0 ? 103 : angry ? 100 : 112 - y * 0.8} 131 95Z`,
    ]),
  );
  if (!angry) {
    find("Beak").ks.o = anim(0);
    // Hold the lower bill still between breaths, then let it quiver.
    const voice = [
      [0, 0],
      [18, 0],
      [23, 0.15],
      [27, 0],
      [31, 0.2],
      [35, 0],
      [45, 1],
      [52, 0.32],
      [59, 0.87],
      [69, 0.16],
      [83, 0],
      [91, 0.13],
      [100, 0],
      [112, 0.18],
      [120, 0.76],
      [126, 0.25],
      [131, 0.5],
      [142, 0],
      [152, 0.12],
      [157, 0],
      [180, 0],
    ];
    const bill = layer("Trembling bill", face);
    bill.draw(
      "f48319",
      voice.map(([t, v]) => [
        t,
        `M108 99Q120 83 132 99C135 ${101 + 14 * v} 105 ${101 + 14 * v} 108 99Z`,
      ]),
    );
    bill.draw(
      "732c36",
      voice.map(([t, v]) => [
        t,
        `M110 98Q120 86 130 98C132 ${94 + 17 * v} 108 ${94 + 17 * v} 110 98Z`,
      ]),
    );
    bill.draw(
      "ffb427",
      voice.map(([t, v]) => [
        t,
        `M106 99Q108 ${88 - 2 * v} 120 ${88 - 2 * v}Q132 ${88 - 2 * v} 134 99Q120 ${89 - 3 * v} 106 99Z`,
      ]),
    );
  }
  for (const l of movie.layers) {
    if (l.nm === "Blink" || l.nm === "Closed eyelid") l.ks.o = anim(0);
    if (l.nm === "Eye contact")
      l.ks.p = anim(
        angry
          ? [
              [0, [0, 0]],
              [13, [0, 3]],
              [63, [0, 3]],
              [67, [-4, 3]],
              [83, [-4, 3]],
              [88, [4, 3]],
              [117, [4, 3]],
              [124, [0, 3]],
            ]
          : [
              [0, [0, 0]],
              [19, [0, 4]],
              [31, [0, -2]],
              [63, [0, -2]],
              [74, [-3, 1]],
              [106, [3, 0]],
              [127, [0, -3]],
              [159, [0, 2]],
            ],
      );
  }
  for (const s of [-1, 1]) {
    const x = 120 + s * 22;
    const shoe = movie.layers.find(
      (l) => l.nm === "Toes" && l.ks.a.k[0] === 120 + s * 17,
    );
    const stamp = s < 0 ? 32 : 55;
    shoe.ks.p = anim(
      angry
        ? [
            [0, [120 + s * 17, 215]],
            [stamp - 16, [120 + s * 17, 215]],
            [stamp - 6, [120 + s * 26, 204], "in"],
            [stamp, [120 + s * 23, 215]],
            [stamp + 15, [120 + s * 17, 215]],
          ]
        : [120 + s * 17, 215],
    );
    shoe.ks.r = anim(
      angry
        ? [
            [0, 0],
            [stamp - 12, 0],
            [stamp - 6, -s * 35],
            [stamp, s * 8],
            [stamp + 12, 0],
          ]
        : s * 10,
    );
    if (angry) {
      const brow = layer(
        "Expression",
        face,
        [x, 68],
        0,
        [x, 68],
        [
          [0, 0],
          [8, 100],
        ],
      );
      const slant = -1;
      const line = (f) =>
        `M${x - 19} ${51 + f * (14 - 10 * s * slant)}Q${x} ${49 + f * 18} ${x + 19} ${51 + f * (14 + 10 * s * slant)}`;
      const beats = [
        [0, 0],
        [18, 1.15],
        [26, 1],
        [58, 0.93],
        [86, 1.12],
        [116, 0.91],
        [154, 1.04],
        [180, 1],
      ];
      brow.draw(
        "157afb",
        beats.map(([t, f]) => [t, line(f) + `L${x + 19} 54H${x - 19}Z`]),
      );
      brow.draw(
        "102460",
        beats.map(([t, f]) => [t, line(f)]),
        5,
      );
    }
    const arm = "Wing " + s;
    const hand = find(arm);
    const gestures = angry
      ? [
          [0, "rest"],
          [15, "down"],
          [24, "out"],
          [33, "hips"],
          [48, "down"],
          [56, "hips"],
          [85, "hips"],
          [100, "hips"],
          [146, "hips"],
        ]
      : [
          [0, "rest"],
          [23, "hold"],
          [36, "hug"],
          [46, "squeeze"],
          [60, "hug"],
          [s < 0 ? 73 : 82, s < 0 ? "wipe" : "hold"],
          [s < 0 ? 84 : 93, s < 0 ? "rub" : "wipe"],
          [s < 0 ? 98 : 104, s < 0 ? "hold" : "rub"],
          [114, "hug"],
          [122, "squeeze"],
          [142, "hug"],
          [166, "hold"],
        ];
    path(
      arm,
      gestures.map(([t, key]) => [
        t,
        s === 1 ? mirror(poses[key]) : poses[key],
      ]),
    );
    if (angry) {
      const flush = layer(
        "Flush",
        face,
        [0, 0],
        0,
        [0, 0],
        [
          [0, 0],
          [30, 85],
          [92, 100],
          [155, 60],
        ],
      );
      flush.draw("ff4640", `M${x + s * 3} 101h${s * 10}`, 7);
      for (let j = 0; j < 3; j++) {
        const start = stamp + 5 * j;
        const puff = layer(
          "Stomp",
          null,
          [0, 0],
          0,
          [
            [start, [180 + s * 25, 279]],
            [start + 17, [180 + s * (47 + j * 9), 267 - j * 7]],
          ],
          [
            [0, 0],
            [start, 0],
            [start + 3, 100],
            [start + 17, 0],
          ],
        );
        puff.draw("ffffff", "M-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z");
      }
      const burst = layer(
        "Huff",
        head,
        [0, 0],
        0,
        [
          [67, [120 + s * 52, 80]],
          [83, [120 + s * 76, 56]],
          [107, [120 + s * 82, 35]],
        ],
        [
          [0, 0],
          [67, 0],
          [74, 100],
          [93, 100],
          [107, 0],
        ],
      );
      burst.draw(
        "ffffff",
        "M-13 6Q-22 -6 -9 -8C-9 -24 14 -21 13 -8Q31 8 7 11L-2 20L-1 10Z",
      );
    } else {
      // Close on the exhale. The outer corners droop before the first sob.
      const close = [
        [0, 0],
        [19, 0.08],
        [34, 0],
        [44, 1],
        [64, 1],
        [76, 0],
        [106, 0],
        [115, 1],
        [130, 1],
        [143, 0],
        [180, 0],
      ];
      const lids = layer("Drooping lids", face);
      lids.draw(
        "157afb",
        close.map(([t, f]) => {
          const tilt = (1 - f) * (t === 0 ? 0 : 9) * s;
          const y = (t === 0 ? 53 : 65) + 32 * f;
          return [
            t,
            `M${x - 19} 52H${x + 19}V${y + tilt}Q${x} ${y + 6} ${x - 19} ${y - tilt}Z`,
          ];
        }),
      );
      const shut = layer(
        "Squeezed eyes",
        face,
        [0, 0],
        0,
        [0, 0],
        [
          [0, 0],
          [37, 0],
          [40, 100],
          [69, 100],
          [72, 0],
          [108, 0],
          [111, 100],
          [136, 100],
          [139, 0],
        ],
      );
      shut.draw(
        "102460",
        Y.map(([t, y]) => [
          t,
          `M${x + s * 12} 80C${x + s * 4} ${84 + y * 0.4} ${x - s * 7} 82 ${x - s * 11} ${74 - y * 0.35}`,
        ]),
        5,
      );
      const wipe = s < 0 ? 73 : 93;
      const water = [
        [0, 0],
        [11, 0],
        [31, 0.91],
        [41, 1],
        [47, 0.42],
        [60, 0.68],
        [wipe - 5, 0.87],
        [wipe + 3, 0],
        [wipe + 13, 0],
        [115, 0.68],
        [125, 0.49],
        [144, 0.86],
        [162, 0.65],
        [180, 0.78],
      ];
      const pool = layer(
        "Tear line",
        face,
        [0, 0],
        0,
        [0, 0],
        water.map(([t, v]) => [t, Math.min(100, v * 220)]),
      );
      pool.draw(
        "45ccff",
        water.map(([t, v]) => {
          const y = 94 - 10 * v;
          return [
            t,
            `M${x - 16} ${y}Q${x - 8} ${y - 4} ${x} ${y}Q${x + 10} ${y + 3} ${x + 16} ${y - 1}C${x + 18} 98 ${x - 18} 98 ${x - 16} ${y}Z`,
          ];
        }),
      );
      pool.draw(
        "e1fbff",
        water.map(([t, v]) => [t, `M${x - 11} ${95 - 10 * v}h6`]),
        2.8,
      );
      // A rivulet grows from the waterline and recedes under the wiping wing.
      const flow = [
        [0, 0],
        [s < 0 ? 34 : 39, 0],
        [48, 0.55],
        [61, 1],
        [wipe, 1],
        [wipe + 9, 0],
        [109, 0],
        [120, 0.55],
        [132, 0.83],
        [145, 0.34],
        [156, 0],
        [180, 0],
      ];
      const stream = layer(
        "Wet cheek",
        face,
        [0, 0],
        0,
        [0, 0],
        flow.map(([t, v]) => [t, Math.min(100, v * 300)]),
      );
      const a = x + s * 10;
      stream.draw(
        "45ccff",
        flow.map(([t, v]) => {
          const b = a + s * 5 * v,
            y = 91 + 20 * v;
          return [
            t,
            `M${a - 5} 89C${a - 5} 95 ${b - 6} ${y - 6} ${b - 6} ${y}C${b - 6} ${y + 8} ${b + 6} ${y + 8} ${b + 6} ${y}C${b + 6} ${y - 6} ${a + 5} 94 ${a + 5} 89Z`,
          ];
        }),
      );
      stream.draw(
        "c4f6ff",
        flow.map(([t, v]) => [t, `M${a + s * 5 * v - 2} ${91 + 20 * v}v1`]),
        3,
      );
      movie.layers.splice(movie.layers.indexOf(hand), 1);
      movie.layers.unshift(hand);
    }
  }
}
