/**
 * Réduit une photo dans le navigateur avant l'envoi (max 1600 px, JPEG 85 %).
 * Une photo de téléphone de 5 Mo devient ~300 Ko : envoi rapide même en 3G/4G.
 */
export async function compressImage(file: File, maxSide = 1600): Promise<File> {
  if (!file.type.startsWith('image/')) throw new Error('Ce fichier n’est pas une image.');
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob: Blob = await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Compression impossible'))), 'image/jpeg', 0.85));
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
}
