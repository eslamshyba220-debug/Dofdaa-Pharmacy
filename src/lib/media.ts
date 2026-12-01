import { requireSupabase } from './supabase';

export type MediaFolder = 'brands' | 'categories' | 'products' | 'banners';

function compressImage(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxWidth = 1920;
      const scale = Math.min(1, maxWidth / image.naturalWidth);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) {
        reject(new Error('تعذر تجهيز الصورة للرفع.'));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('تعذر ضغط الصورة.'));
      }, 'image/jpeg', 0.82);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('تعذر قراءة ملف الصورة.'));
    };
    image.src = objectUrl;
  });
}

export async function uploadMedia(file: File, folder: MediaFolder): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('اختر ملف صورة صالحًا.');
  }
  const blob = await compressImage(file);
  const path = `${folder}/${crypto.randomUUID()}.jpg`;
  const storage = requireSupabase().storage.from('dofdaa-media');
  const { error } = await storage.upload(path, blob, {
    contentType: 'image/jpeg',
    upsert: false,
  });
  if (error) throw error;
  return storage.getPublicUrl(path).data.publicUrl;
}
