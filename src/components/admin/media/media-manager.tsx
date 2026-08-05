"use client";

import { useRouter } from "next/navigation";
import { useRef, useTransition, useState } from "react";
import { toast } from "sonner";
import { Copy, Image as ImageIcon, Link2, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addMediaAsset, deleteMediaAsset } from "@/actions/admin";

type Row = { id: string; name: string; url: string; type: string; alt: string | null; createdAt: Date };

export function MediaManager({ assets }: { assets: Row[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function add() {
    if (!url.trim()) return toast.error("Image URL is required");
    startTransition(async () => {
      const res = await addMediaAsset(url.trim(), name || undefined);
      if (res.ok) {
        toast.success("Asset added");
        setUrl("");
        setName("");
        router.refresh();
      } else toast.error("Failed to add asset");
    });
  }

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Upload failed");
      toast.success("Image uploaded");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function del(id: string) {
    if (!confirm("Delete this asset?")) return;
    startTransition(async () => {
      await deleteMediaAsset(id);
      router.refresh();
    });
  }

  function copyUrl(u: string) {
    navigator.clipboard.writeText(u);
    toast.success("URL copied");
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="flex items-center gap-2 font-heading text-base font-bold">
            <ImageIcon className="h-4 w-4 text-primary" /> Add Media
          </h2>
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto_auto]">
            <div className="space-y-2">
              <Label>Image URL</Label>
              <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…/image.jpg" />
            </div>
            <div className="space-y-2">
              <Label>Name (optional)</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="product-hero" />
            </div>
            <div className="flex items-end">
              <Button onClick={add} disabled={pending}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add
              </Button>
            </div>
            <div className="flex items-end">
              <Button variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Upload
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif,image/avif"
                className="hidden"
                onChange={upload}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {assets.map((a) => (
          <Card key={a.id} className="overflow-hidden">
            <div className="relative aspect-square bg-muted">
              {a.type === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={a.url} alt={a.alt ?? a.name} className="h-full w-full object-cover" loading="lazy" />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <Link2 className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
              <div className="absolute right-2 top-2 flex gap-1">
                <Button variant="secondary" size="icon" className="h-7 w-7 opacity-90" onClick={() => copyUrl(a.url)} title="Copy URL"><Copy className="h-3.5 w-3.5" /></Button>
                <Button variant="destructive" size="icon" className="h-7 w-7 opacity-90" onClick={() => del(a.id)} title="Delete"><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            </div>
            <CardContent className="space-y-1 p-3">
              <p className="truncate text-xs font-medium">{a.name}</p>
              <p className="truncate text-[11px] text-muted-foreground">{new Date(a.createdAt).toLocaleDateString()}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      {assets.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">No media yet.</p>}
    </div>
  );
}
