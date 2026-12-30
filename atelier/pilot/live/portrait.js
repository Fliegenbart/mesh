// Transmit a palette and 72x72 pixel indices. Nothing from the original file
// (including metadata) is read by the server.
export async function thumbnail(file) {
  if (
    !file ||
    !/^image\/(?:jpeg|png|webp|heic|heif|avif)$/i.test(file.type) ||
    file.size > 16 * 1024 * 1024
  )
    throw Error("Bitte wähle ein Foto bis 16 MB, etwa als JPEG oder PNG.");
  const img = new Image();
  const src = URL.createObjectURL(file);
  try {
    img.src = src;
    await img.decode();
  } catch {
    throw Error(
      "Dein Browser kann das Foto nicht öffnen. Versuch es als JPEG oder PNG.",
    );
  } finally {
    URL.revokeObjectURL(src);
  }
  const d = Math.min(img.naturalWidth, img.naturalHeight);
  const size = 72,
    canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.fillStyle = "#edeae2";
  c.fillRect(0, 0, size, size);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.drawImage(
    img,
    (img.naturalWidth - d) / 2,
    (img.naturalHeight - d) / 2,
    d,
    d,
    0,
    0,
    size,
    size,
  );
  const data = c.getImageData(0, 0, size, size);
  const px = data.data;
  let bins = [Array.from({ length: size * size }, (_, i) => i)];
  for (let t = 0; t < 8; t++) {
    const next = [];
    for (const bin of bins) {
      const lo = [255, 255, 255],
        hi = [0, 0, 0];
      for (const i of bin)
        for (let k = 0; k < 3; k++) {
          const v = px[4 * i + k];
          if (v < lo[k]) lo[k] = v;
          if (v > hi[k]) hi[k] = v;
        }
      const span = hi.map((v, k) => (v - lo[k]) * [1, 1.12, 0.88][k]);
      const channel = span.indexOf(Math.max(...span));
      bin.sort((i, j) => px[4 * i + channel] - px[4 * j + channel]);
      const m = Math.floor(bin.length / 2);
      next.push(bin.slice(0, m), bin.slice(m));
    }
    bins = next;
  }
  const compressed = new Uint8Array(768 + size * size);
  bins.forEach((bin, idx) => {
    for (let k = 0; k < 3; k++)
      compressed[3 * idx + k] = Math.round(
        bin.reduce((sum, i) => sum + px[4 * i + k], 0) / bin.length,
      );
    for (const i of bin) {
      compressed[768 + i] = idx;
      for (let k = 0; k < 3; k++) px[i * 4 + k] = compressed[idx * 3 + k];
    }
  });
  c.putImageData(data, 0, 0);
  return {
    image: btoa(String.fromCharCode(...compressed)),
    preview: canvas.toDataURL("image/png"),
  };
}
