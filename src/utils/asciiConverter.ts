export const rgbToGrayscale = (r: number, g: number, b: number): number => {
  return 0.299 * r + 0.587 * g + 0.114 * b;
};

const clamp = (value: number, min: number, max: number): number => {
  return Math.max(min, Math.min(max, value));
};

export const adjustBrightnessContrast = (
  imageData: ImageData,
  brightness: number,
  contrast: number
): ImageData => {
  const data = imageData.data;
  const brightnessAdjustment = (brightness / 100) * 255;
  const contrastFactor = (259 * (contrast + 255)) / (255 * (259 - contrast));

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    r = clamp(contrastFactor * (r - 128) + 128 + brightnessAdjustment, 0, 255);
    g = clamp(contrastFactor * (g - 128) + 128 + brightnessAdjustment, 0, 255);
    b = clamp(contrastFactor * (b - 128) + 128 + brightnessAdjustment, 0, 255);

    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }

  return imageData;
};

export const grayscaleToAscii = (
  gray: number,
  charSet: string,
  invert: boolean
): string => {
  const normalized = invert ? (255 - gray) / 255 : gray / 255;
  const index = Math.floor(normalized * (charSet.length - 1));
  return charSet[Math.max(0, Math.min(index, charSet.length - 1))];
};

export const imageDataToAscii = (
  imageData: ImageData,
  width: number,
  height: number,
  charSet: string,
  invert: boolean
): string => {
  const data = imageData.data;
  const lines: string[] = [];

  for (let y = 0; y < height; y++) {
    let line = '';
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const gray = rgbToGrayscale(data[i], data[i + 1], data[i + 2]);
      line += grayscaleToAscii(gray, charSet, invert);
    }
    lines.push(line);
  }

  return lines.join('\n');
};

export const calculateScaledDimensions = (
  originalWidth: number,
  originalHeight: number,
  targetWidth: number,
  charAspectRatio: number = 2
): { width: number; height: number } => {
  const ratio = originalHeight / originalWidth;
  const scaledHeight = Math.round(targetWidth * ratio / charAspectRatio);
  return {
    width: targetWidth,
    height: Math.max(1, scaledHeight),
  };
};

export const resizeImageData = (
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  targetWidth: number,
  targetHeight: number
): ImageData => {
  const canvas = ctx.canvas;
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, targetWidth, targetHeight);

  return ctx.getImageData(0, 0, targetWidth, targetHeight);
};
