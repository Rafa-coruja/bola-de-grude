import { type ChangeEvent, useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Upload } from 'lucide-react';
import { uploadSiteImage } from '../../lib/supabaseClient';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  folder: string;
  aspectHint?: string;
  onChange: (nextUrl: string) => void;
}

export function ImageUploadField({
  label,
  value,
  folder,
  aspectHint,
  onChange,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    if (file.size > 5 * 1024 * 1024) {
      setError('A imagem deve ter no máximo 5 MB.');
      return;
    }

    setUploading(true);
    try {
      const publicUrl = await uploadSiteImage(file, folder);
      onChange(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar imagem.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80">
          {label}
        </label>
        {aspectHint && <span className="text-[11px] text-[#65554a]">{aspectHint}</span>}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#2c1e16]/12 bg-[#faf8f5] p-3 sm:flex-row sm:items-center">
        <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-[#2c1e16]/10 bg-white">
          {value ? (
            <img src={value} alt={label} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#65554a]/50">
              <ImageIcon className="h-6 w-6" />
            </div>
          )}
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0a5f6c] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#074953] disabled:opacity-60"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Enviando foto...</span>
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" />
                  <span>Substituir foto</span>
                </>
              )}
            </button>
            <span className="text-[11px] text-[#65554a]">JPG, PNG ou WebP até 5 MB</span>
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Ou cole a URL da imagem..."
            className="w-full rounded-xl border border-[#2c1e16]/12 bg-white px-3 py-2 text-xs text-[#2c1e16] focus:border-[#0a5f6c] focus:outline-none"
          />

          {error && <p className="text-xs font-medium text-red-700">{error}</p>}
        </div>
      </div>
    </div>
  );
}
