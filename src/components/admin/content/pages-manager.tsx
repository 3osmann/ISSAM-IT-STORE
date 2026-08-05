"use client";

import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import { toast } from "sonner";
import { Eye, FileText, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { savePage, deletePage } from "@/actions/admin";

type Row = { id: string; title: string; slug: string; content: string | null; contentHtml: string | null; isActive: boolean; seoTitle: string | null; seoDescription: string | null; updatedAt: Date };

const emptyForm = { title: "", slug: "", content: "", contentHtml: "", isActive: true, seoTitle: "", seoDescription: "" };

export function PagesManager({ pages }: { pages: Row[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showEditor, setShowEditor] = useState(false);

  function openNew() {
    setEditing(null);
    setForm(emptyForm);
    setShowEditor(true);
  }

  function openEdit(p: Row) {
    setEditing(p);
    setForm({ title: p.title, slug: p.slug, content: p.content ?? "", contentHtml: p.contentHtml ?? "", isActive: p.isActive, seoTitle: p.seoTitle ?? "", seoDescription: p.seoDescription ?? "" });
    setShowEditor(true);
  }

  function submit() {
    if (form.title.length < 2) return toast.error("Title is required");
    startTransition(async () => {
      const res = await savePage(
        {
          title: form.title,
          slug: form.slug || form.title.toLowerCase().replace(/\s+/g, "-"),
          content: form.content || null,
          contentHtml: form.contentHtml || null,
          isActive: form.isActive,
          seoTitle: form.seoTitle || null,
          seoDescription: form.seoDescription || null,
        },
        editing?.id
      );
      if (res.ok) {
        toast.success(editing ? "Page updated" : "Page created");
        setShowEditor(false);
        router.refresh();
      } else toast.error(res.message || "Failed");
    });
  }

  function del(id: string) {
    if (!confirm("Delete this page?")) return;
    startTransition(async () => {
      await deletePage(id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-5 w-5 text-primary" />
          <p className="text-lg font-semibold">{pages.length} pages</p>
        </div>
        <Button onClick={openNew}><Plus className="h-4 w-4" /> New Page</Button>
      </div>

      {showEditor && (
        <Card>
          <CardContent className="space-y-4 p-6">
            <h2 className="font-heading text-base font-bold">{editing ? "Edit Page" : "New Page"}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: form.slug || e.target.value.toLowerCase().replace(/\s+/g, "-") })} />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Content (plain text fallback)</Label>
                <Textarea rows={6} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Content (HTML — optional, takes priority)</Label>
                <Textarea rows={6} value={form.contentHtml} onChange={(e) => setForm({ ...form, contentHtml: e.target.value })} className="font-mono text-sm" />
              </div>
              <div className="space-y-2">
                <Label>SEO title</Label>
                <Input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>SEO description</Label>
                <Input value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
                <Label className="cursor-pointer">Active</Label>
              </div>
              <Button onClick={submit} disabled={pending}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Pencil className="h-4 w-4" />}
                {editing ? "Update" : "Create"}
              </Button>
              <Button variant="ghost" onClick={() => setShowEditor(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {pages.map((p) => (
              <div key={p.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{p.title}</p>
                    <Badge variant={p.isActive ? "success" : "secondary"}>{p.isActive ? "active" : "hidden"}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">/{p.slug} · updated {new Date(p.updatedAt).toLocaleDateString()}</p>
                </div>
                <Button asChild variant="ghost" size="icon" className="h-8 w-8" title="View"><a href={`/pages/${p.slug}`} target="_blank" rel="noreferrer"><Eye className="h-4 w-4" /></a></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(p)}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => del(p.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
            {pages.length === 0 && <p className="px-5 py-10 text-center text-sm text-muted-foreground">No pages yet.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
