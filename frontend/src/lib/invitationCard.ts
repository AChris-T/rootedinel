import QRCode from "qrcode";
import { wedding } from "./wedding";

const WIDTH = 1080;
const HEIGHT = 1620;

/** Draws a guest's invitation (IV). The same canvas is the preview and the download. */
export async function drawInvitation(canvas: HTMLCanvasElement, guest: { fullName: string; code: string }) {
  const styles = getComputedStyle(document.documentElement);
  const family = (name: string) => styles.getPropertyValue(name).trim();
  const display = family("--font-marcellus");
  const body = family("--font-hanken");
  const script = family("--font-pinyon");
  // Canvas text doesn't trigger font loading by itself.
  await Promise.all([
    document.fonts.load(`100px ${display}`),
    document.fonts.load(`500 40px ${body}`),
    document.fonts.load(`100px ${script}`),
  ]);

  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const background = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  background.addColorStop(0, "#22130c");
  background.addColorStop(0.5, "#4a2e1f");
  background.addColorStop(1, "#22130c");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Arched double border
  ctx.strokeStyle = "#e3bf82";
  for (const [inset, line] of [[44, 4], [62, 1.5]]) {
    const radius = WIDTH / 2 - inset;
    ctx.lineWidth = line;
    ctx.beginPath();
    ctx.moveTo(inset, HEIGHT - inset);
    ctx.lineTo(inset, inset + radius);
    ctx.arc(WIDTH / 2, inset + radius, radius, Math.PI, 0);
    ctx.lineTo(WIDTH - inset, HEIGHT - inset);
    ctx.closePath();
    ctx.stroke();
  }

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
  const gold = "#e3bf82";
  const ivory = "#fbf3e4";

  write("Together with their families", 265, 34, body, ivory, 600);
  write(wedding.partnerOne, 385, 104, display, gold, 800);
  write("and", 470, 84, script, ivory);
  write(wedding.partnerTwo, 580, 104, display, gold);
  write("invite", 665, 34, body, ivory);
  write(guest.fullName, 750, 64, display, ivory);
  write("to celebrate their wedding", 815, 34, body, ivory);
  write(wedding.dateLabel, 910, 50, display, gold);
  write(wedding.venue, 972, 38, body, ivory);
  write(wedding.address, 1020, 30, body, ivory);

  const { modules } = QRCode.create(guest.code, { errorCorrectionLevel: "M" });
  const quiet = 4; // blank margin scanners need, in modules
  const cell = Math.floor(330 / (modules.size + quiet * 2));
  const side = cell * (modules.size + quiet * 2);
  const left = Math.round((WIDTH - side) / 2);
  const top = 1085;
  ctx.fillStyle = ivory;
  ctx.beginPath();
  ctx.roundRect(left - 8, top - 8, side + 16, side + 16, 18);
  ctx.fill();
  ctx.fillStyle = "#22130c";
  for (let row = 0; row < modules.size; row++) {
    for (let col = 0; col < modules.size; col++) {
      if (modules.get(row, col)) ctx.fillRect(left + (col + quiet) * cell, top + (row + quiet) * cell, cell, cell);
    }
  }
  write(guest.code, 1470, 40, body, gold);
  write(`Show this code at the entrance. ${wedding.hashtag}`, 1522, 27, body, ivory);
}
