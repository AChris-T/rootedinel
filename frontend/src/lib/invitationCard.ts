import QRCode from "qrcode";
import { PETAL, PETAL_ANGLES, PETAL_SHADE, PETAL_VEINS, STAMENS } from "./flowerShapes";
import { dateParts, wedding } from "./wedding";

const WIDTH = 1080;
const HEIGHT = 1620;

type Ctx = CanvasRenderingContext2D;

/** The same card as a JPEG, small enough to email. */
export async function invitationImage(guest: { fullName: string; code: string }) {
  const canvas = document.createElement("canvas");
  await drawInvitation(canvas, guest);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The card couldn't be drawn."))), "image/jpeg", 0.9),
  );
}

function flower(ctx: Ctx, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  const fill = ctx.createLinearGradient(0, -100, 0, 0);
  fill.addColorStop(0, "#ffffff");
  fill.addColorStop(0.5, "#dde4ed");
  fill.addColorStop(1, "#a3afc0");
  for (const angle of PETAL_ANGLES) {
    ctx.save();
    ctx.rotate((angle * Math.PI) / 180);
    ctx.shadowColor = "rgb(12 26 82 / 0.3)";
    ctx.shadowBlur = 12;
    ctx.fillStyle = fill;
    ctx.fill(new Path2D(PETAL));
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "rgb(137 149 167 / 0.3)";
    ctx.fill(new Path2D(PETAL_SHADE));
    ctx.strokeStyle = "#7d8a9d";
    ctx.lineWidth = 1.8;
    ctx.stroke(new Path2D(PETAL_VEINS));
    ctx.restore();
  }
  ctx.fillStyle = "#3561d8";
  for (const [cx, cy] of STAMENS) {
    ctx.beginPath();
    ctx.arc(cx, cy, 4.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A leaf from its base to its tip, darker on one half. */
function leaf(ctx: Ctx, x: number, y: number, tipX: number, tipY: number) {
  const length = Math.hypot(tipX - x, tipY - y);
  const w = length * 0.34;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(tipX - x, y - tipY));
  const half = (side: number, from: string, to: string) => {
    const fill = ctx.createLinearGradient(0, -length, 0, 0);
    fill.addColorStop(0, from);
    fill.addColorStop(1, to);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(side * w, -length * 0.22, side * w, -length * 0.68, 0, -length);
    ctx.closePath();
    ctx.fill();
  };
  half(-1, "#6a97f0", "#1d3c9e");
  half(1, "#4470e0", "#1a3694");
  ctx.strokeStyle = "#0d1d5a";
  ctx.lineWidth = length / 75;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -length * 0.9);
  for (const t of [0.22, 0.4, 0.58]) {
    for (const side of [-1, 1]) {
      ctx.moveTo(0, -length * t);
      ctx.quadraticCurveTo(side * w * 0.3, -length * (t + 0.06), side * w * 0.46, -length * (t + 0.17));
    }
  }
  ctx.stroke();
  ctx.restore();
}

/** An arch with a flat foot, `inset` from the edges of the card. */
function arch(ctx: Ctx, inset: number) {
  const radius = WIDTH / 2 - inset;
  ctx.beginPath();
  ctx.moveTo(inset, HEIGHT - inset);
  ctx.lineTo(inset, inset + radius);
  ctx.arc(WIDTH / 2, inset + radius, radius, Math.PI, 0);
  ctx.lineTo(WIDTH - inset, HEIGHT - inset);
  ctx.closePath();
}

/** Draws a guest's invitation (IV). The same canvas is the preview and the download. */
export async function drawInvitation(canvas: HTMLCanvasElement, guest: { fullName: string; code: string }) {
  const styles = getComputedStyle(document.documentElement);
  const family = (name: string) => styles.getPropertyValue(name).trim();
  const display = family("--font-marcellus");
  const body = family("--font-hanken");
  const script = family("--font-pinyon");
  // Canvas text doesn't trigger font loading by itself.
  const satin = new Image();
  satin.src = "/satin-royal.webp";
  await Promise.all([
    document.fonts.load(`100px ${display}`),
    document.fonts.load(`500 40px ${body}`),
    document.fonts.load(`100px ${script}`),
    satin.decode().catch(() => {}), // without it, the plain blue below still shows
  ]);

  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const background = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  background.addColorStop(0, "#0f2266");
  background.addColorStop(0.5, "#2447b8");
  background.addColorStop(1, "#0f2266");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  if (satin.naturalWidth) {
    const scale = Math.max(WIDTH / satin.naturalWidth, HEIGHT / satin.naturalHeight);
    const [w, h] = [satin.naturalWidth * scale, satin.naturalHeight * scale];
    ctx.drawImage(satin, (WIDTH - w) / 2, (HEIGHT - h) / 2, w, h);
  }

  // A white arched card lying on the satin
  ctx.save();
  ctx.shadowColor = "rgb(4 10 40 / 0.55)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = "#ffffff";
  arch(ctx, 58);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#aab4c3";
  for (const [inset, line] of [[80, 3], [92, 1.2]]) {
    ctx.lineWidth = line;
    arch(ctx, inset);
    ctx.stroke();
  }

  leaf(ctx, 120, 210, 52, 390);
  leaf(ctx, 130, 190, 30, 60);
  leaf(ctx, 150, 180, 310, 78);
  flower(ctx, 130, 190, 102);
  leaf(ctx, 120, 1470, 92, 1250);
  leaf(ctx, 130, 1470, 200, 1310);
  leaf(ctx, 140, 1520, 300, 1570);
  flower(ctx, 112, 1500, 104);
  leaf(ctx, 950, 1480, 1000, 1240);
  leaf(ctx, 940, 1480, 872, 1330);
  leaf(ctx, 930, 1530, 780, 1572);
  flower(ctx, 964, 1496, 112);
  flower(ctx, 1010, 1330, 58);

  ctx.textAlign = "center";
  /** Shrinks long text, such as a guest's full name, to stay inside the border. */
  const write = (text: string, y: number, size: number, font: string, color: string, max = 860) => {
    let fitted = size;
    do {
      ctx.font = `${fitted}px ${font}`;
      fitted -= 2;
    } while (ctx.measureText(text).width > max && fitted > 20);
    ctx.fillStyle = color;
    ctx.fillText(text, WIDTH / 2, y);
  };
  const royal = "#1e3fae";
  const ink = "#0f2266";

  write("Together with their families", 262, 32, body, ink, 560);
  write(wedding.partnerOne, 375, 100, display, royal, 780);
  write("and", 455, 80, script, ink);
  write(wedding.partnerTwo, 560, 100, display, royal, 800);
  write("invite", 632, 32, body, ink);
  write(guest.fullName, 712, 62, display, ink, 780);
  write("to celebrate their wedding", 776, 32, body, ink);

  // The date, set as on the website: weekday | day | month
  write(dateParts.day, 905, 104, display, royal);
  ctx.font = `500 36px ${body}`;
  ctx.fillStyle = ink;
  ctx.textAlign = "right";
  ctx.fillText(dateParts.weekday, WIDTH / 2 - 118, 882);
  ctx.textAlign = "left";
  ctx.fillText(`${dateParts.month} ${dateParts.year}`, WIDTH / 2 + 118, 882);
  ctx.textAlign = "center";
  ctx.fillStyle = "#aab4c3";
  for (const x of [-90, 90]) ctx.fillRect(WIDTH / 2 + x - 1, 824, 2, 88);

  write(wedding.venue, 974, 44, display, ink);
  write(wedding.address, 1018, 28, body, ink, 800);

  const { modules } = QRCode.create(guest.code, { errorCorrectionLevel: "M" });
  const quiet = 4; // blank margin scanners need, in modules
  const cell = Math.floor(330 / (modules.size + quiet * 2));
  const side = cell * (modules.size + quiet * 2);
  const left = Math.round((WIDTH - side) / 2);
  const top = 1050;
  ctx.strokeStyle = "#aab4c3";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(left, top, side, side, 18);
  ctx.stroke();
  ctx.fillStyle = ink;
  for (let row = 0; row < modules.size; row++) {
    for (let col = 0; col < modules.size; col++) {
      if (modules.get(row, col)) ctx.fillRect(left + (col + quiet) * cell, top + (row + quiet) * cell, cell, cell);
    }
  }
  write(guest.code, 1422, 42, body, royal);
  write("Show this code at the entrance", 1462, 26, body, ink);
  write(wedding.hashtag, 1498, 26, body, royal);
}
