"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Clapperboard, ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function looksLikeVideo(url: string): boolean {
  return /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(url) || /\/api\/media\//.test(url);
}

/**
 * Media field for the settings panel — accepts a URL or uploads a local
 * image/video. Previews the media inline so admins know what they saved.
 */
export function MediaUpload({
  label,
  value,
  onChange,
  hint,
  accept = "both",
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  accept?: "image" | "video" | "both";
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const isVideo = looksLikeVideo(value);

  const acceptAttr =
    accept === "video"
      ? "video/mp4,video/webm,video/ogg,video/quicktime"
      : accept === "image"
        ? "image/png,image/jpeg,image/webp,image/svg+xml,image/gif,image/avif"
        : "image/png,image/jpeg,image/webp,image/svg+xml,image/gif,image/avif,video/mp4,video/webm,video/ogg,video/quicktime";

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Upload failed");
      onChange(data.url);
      toast.success("Media uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className={className ? `space-y-2 ${className}` : "space-y-2"}>
      <Label>{label}</Label>
      <div className="flex items-start gap-3">
        <div className="flex h-20 w-32 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
          {value ? (
            isVideo ? (
              // eslint-disable-next-line jsx-a11y/media-has-caption
              <video src={value} className="h-full w-full object-cover" muted playsInline preload="metadata" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value} alt={label} className="h-full w-full object-cover" />
            )
          ) : (
            <ImagePlus className="h-6 w-6 text-muted-foreground" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex gap-2">
            <Input
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="https://…  or  /api/media/…"
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              title="Upload from your device"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            </Button>
            {value && (
              <Button type="button" variant="ghost" size="icon" onClick={() => onChange("")} title="Clear">
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept={acceptAttr}
            className="hidden"
            onChange={onFile}
          />
          {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
          {value && (
            <p className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
              {isVideo ? <Clapperboard className="h-3 w-3" /> : <ImagePlus className="h-3 w-3" />}
              {isVideo ? "Video" : "Image"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
