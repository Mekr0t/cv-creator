/* Photos are persisted inside the localStorage draft, which is a ~5MB budget
   shared with the entire CV. A straight FileReader data URL of a phone photo
   is several MB on its own and blows that budget, so downscale and re-encode
   before it ever reaches state. */

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

const MAX_EDGE = 512;   // ~29mm wide when printed on A4, so still sharp at 300dpi
const QUALITY = 0.82;

export function resizePhoto(file, maxEdge = MAX_EDGE) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      try {
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        // JPEG carries no alpha; without a white ground, transparent PNGs go black.
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", QUALITY));
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Image could not be decoded")); };
    img.src = url;
  });
}

// Firefox and Safari report quota exhaustion under their own names/codes.
export const isQuotaError = (e) =>
  !!e && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
          e.code === 22 || e.code === 1014);
