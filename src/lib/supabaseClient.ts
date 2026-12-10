import { createClient } from '@supabase/supabase-js';
import { storeConfig } from '../config/storeConfig';

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL?.trim() || 'https://ufkoewlbrmchisnsvovd.supabase.co';

export const SUPABASE_PUBLISHABLE_KEY = storeConfig.supabasePublishableKey;
export const SITE_IMAGES_BUCKET = 'site-imagens';
export const SITE_CONTENT_ROW_ID = 'principal';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

/**
 * Faz upload de uma imagem otimizada para o bucket público `site-imagens` do Supabase
 */
export async function uploadSiteImage(file: File, folder = 'geral'): Promise<string> {
  const safeExt = (file.name.split('.').pop() || 'jpg')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const ext = ['jpg', 'jpeg', 'png', 'webp', 'avif'].includes(safeExt) ? safeExt : 'jpg';
  const cleanFolder = folder.replace(/[^a-z0-9-_]/gi, '').toLowerCase() || 'geral';
  const filePath = `${cleanFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(SITE_IMAGES_BUCKET)
    .upload(filePath, file, {
      cacheControl: '31536000',
      upsert: true,
      contentType: file.type || 'image/jpeg',
    });

  if (uploadError) {
    throw new Error(uploadError.message || 'Não foi possível enviar a imagem.');
  }

  const { data } = supabase.storage.from(SITE_IMAGES_BUCKET).getPublicUrl(filePath);
  if (!data?.publicUrl) {
    throw new Error('Não foi possível obter a URL pública da imagem.');
  }

  return data.publicUrl;
}
