// Each WebP contains one second of the portrait master, in reading order.
// Decode the current second and its neighbours, never the entire film.
const COLUMNS = 4;
const FRAMES_PER_SHEET = 16;
const SHEETS = 10;

export function createPortraitFilm(
  canvas: HTMLCanvasElement,
  ready: () => void,
  fallback: () => void,
) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return null;
  const { width, height } = canvas;
  const sheets = new Map<number, HTMLImageElement>();
  const decoded = new WeakSet<HTMLImageElement>();
  let current = -1;
  let position = 0;
  let presented = false;

  const draw = (frame: number, alpha: number) => {
    const image = sheets.get(Math.floor(frame / FRAMES_PER_SHEET));
    if (!image || !decoded.has(image)) return false;
    const cell = frame % FRAMES_PER_SHEET;
    ctx.globalAlpha = alpha;
    ctx.drawImage(image, cell % COLUMNS * width, Math.floor(cell / COLUMNS) * height,
      width, height, 0, 0, width, height);
    return true;
  };
  const paint = () => {
    const frame = Math.floor(position);
    // Leave the last good frame in place during a fast jump or slow download.
    if (!draw(frame, 1)) return;
    if (position > frame) draw(frame + 1, position - frame);
    if (!presented) {
      presented = true;
      ready();
    }
  };
  const load = (index: number) => {
    if (index < 0 || index >= SHEETS || sheets.has(index)) return;
    const image = new Image();
    sheets.set(index, image);
    image.decoding = "async";
    image.src = `/experience/falling-studio/portrait-${String(index).padStart(2, "0")}.webp`;
    image.decode().then(() => {
      if (sheets.get(index) !== image) return;
      decoded.add(image);
      if (index === current) paint();
    }, () => {
      if (sheets.get(index) === image) fallback();
    });
  };
  const clear = () => {
    current = -1;
    sheets.clear();
  };
  return {
    clear,
    seek(progress: number) {
      position = progress * (SHEETS * FRAMES_PER_SHEET - 1);
      const index = Math.floor(position / FRAMES_PER_SHEET);
      if (index !== current) {
        current = index;
        for (const key of sheets.keys()) {
          if (Math.abs(key - current) > 1) sheets.delete(key);
        }
        load(current);
        load(current + 1);
        load(current - 1);
      }
      paint();
    },
  };
}
