import { Camera, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { type ExtractedBillData, scanBill } from '@/services/ocrService';

interface BillOcrUploaderProps {
  onChange: (data: ExtractedBillData) => void;
}

export function BillOcrUploader({ onChange }: BillOcrUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);

  const handleFile = async (file: File) => {
    const url = URL.createObjectURL(file);
    setPreview(url);
    setProgress(0);

    try {
      const data = await scanBill(file, setProgress);

      if (data.confidence < 0.4 || data.monthlyUnits === undefined) {
        toast.warning('Could not read bill clearly — please enter manually');
      } else {
        toast.success('Bill scanned — please verify');
        onChange(data);
      }
    } catch {
      toast.error('Scan failed — please enter manually');
    } finally {
      setProgress(null);
    }
  };

  const removePreview = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setProgress(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="space-y-3">
      {!preview && (
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => {
              if (inputRef.current) {
                inputRef.current.setAttribute('capture', 'environment');
                inputRef.current.click();
              }
            }}
          >
            <Camera className="h-4 w-4" aria-hidden="true" /> Take Photo
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => {
              if (inputRef.current) {
                inputRef.current.removeAttribute('capture');
                inputRef.current.click();
              }
            }}
          >
            <Upload className="h-4 w-4" aria-hidden="true" /> Upload Bill
          </Button>
        </div>
      )}

      {preview && (
        <div className="relative">
          <img src={preview} alt="Scanned bill" className="h-24 w-auto rounded-xl border border-slate-200 object-contain" />
          <button
            type="button"
            onClick={removePreview}
            className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-white shadow"
            aria-label="Remove scanned bill"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {progress !== null && (
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-600">Scanning bill... {Math.round(progress)}%</p>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-forest-600 transition-[width] duration-300"
              style={{ width: `${progress}%` }}
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>
      )}
    </div>
  );
}
