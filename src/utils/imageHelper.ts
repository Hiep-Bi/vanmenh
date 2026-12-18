export async function compressImageToBase64(
  source: File | Blob | string,
  maxDimension = 1280,
  quality = 0.85
): Promise<{ dataUrl: string; mimeType: string }> {
  const imageUrl =
    typeof source === "string" ? source : URL.createObjectURL(source);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = "anonymous";
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Không thể đọc dữ liệu hình ảnh."));
      el.src = imageUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Trình duyệt không hỗ trợ xử lý ảnh Canvas.");
    }
    ctx.drawImage(img, 0, 0, width, height);
    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    return { dataUrl, mimeType: "image/jpeg" };
  } finally {
    if (typeof source !== "string") {
      URL.revokeObjectURL(imageUrl);
    }
  }
}

export function captureVideoFrame(
  video: HTMLVideoElement,
  mirror = false,
  maxDimension = 1280
): { dataUrl: string; mimeType: string } {
  const vw = video.videoWidth || 1280;
  const vh = video.videoHeight || 720;
  const scale = Math.min(1, maxDimension / Math.max(vw, vh));
  const width = Math.max(1, Math.round(vw * scale));
  const height = Math.max(1, Math.round(vh * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Không thể chụp khung hình từ camera.");
  }

  if (mirror) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, width, height);
  return {
    dataUrl: canvas.toDataURL("image/jpeg", 0.88),
    mimeType: "image/jpeg",
  };
}
