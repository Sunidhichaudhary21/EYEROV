const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_SOURCE_BYTES = 5 * 1024 * 1024; // 5 MB before resizing
const MAX_DIMENSION = 400; // Crisp square/landscape thumbnail size
const MAX_DATA_URL_LENGTH = 700000;

export const isValidImageUrl = (value = '') => {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= MAX_DATA_URL_LENGTH;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Reads an image File, validates type/size, resizes it to fit within 400×400px,
 * and returns a compact base64 Data URL suitable for MongoDB + Socket.IO sync.
 */
export const resizeImageToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No image file selected.'));
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      reject(new Error('Please select a PNG, JPG, WebP, or GIF image.'));
      return;
    }

    if (file.size > MAX_SOURCE_BYTES) {
      reject(new Error('Source image must be smaller than 5 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));

    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));

      img.onload = () => {
        let { width, height } = img;
        if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
          const scale = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
          width = Math.max(1, Math.round(width * scale));
          height = Math.max(1, Math.round(height * scale));
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Preserve PNG transparency when reasonable, otherwise compress to JPEG
        let dataUrl =
          file.type === 'image/png'
            ? canvas.toDataURL('image/png')
            : canvas.toDataURL('image/jpeg', 0.84);

        if (dataUrl.length > MAX_DATA_URL_LENGTH) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.72);
        }

        if (dataUrl.length > MAX_DATA_URL_LENGTH) {
          reject(
            new Error('Compressed image is still too large. Please try a simpler image.')
          );
          return;
        }

        resolve(dataUrl);
      };

      img.src = String(reader.result);
    };

    reader.readAsDataURL(file);
  });
