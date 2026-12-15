// Run with Node and sharp. Keep Android's foreground within the central safe zone.
const sharp = require("sharp");
const blue = "#1944ce";
async function make(name, size, scale, fill, bg, mono = false) {
  const mark = `<g transform="translate(50 50) scale(${scale}) rotate(-10) translate(-50 -50)">
 <path fill="${fill}" fill-rule="evenodd" d="M28 21H72Q89 21 89 38V60Q89 76 72 76H47L28 87Q23 90 24 84L26 75Q11 74 11 59V38Q11 21 28 21Z M21 37C18 32 23 29 27 32L50 49L73 32C78 29 82 34 78 38L55 57Q50 61 45 57Z"/>
 ${mono ? "" : `<path fill="${bg || (fill === blue ? "white" : blue)}" d="M50 40C36 29 25 50 50 66C75 50 64 29 50 40Z"/><path fill="#ffbf32" d="M50 45C41 35 31 49 50 61C69 49 59 35 50 45Z"/>`}
 </g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">${bg ? `<rect width="100" height="100" fill="${bg}"/>` : ""}${mark}</svg>`;
  const png = sharp(Buffer.from(svg));
  await (bg ? png.removeAlpha() : png).png().toFile("assets/" + name + ".png");
}
Promise.all([
  make("icon", 1024, 0.89, "white", blue),
  make("android-icon-foreground", 1024, 0.65, "white"),
  make("android-icon-monochrome", 1024, 0.65, "white", null, true),
  make("splash-icon", 1024, 0.46, "white"),
  make("favicon", 96, 1, "white", blue),
  make("mark", 256, 1.18, blue, null),
]);
