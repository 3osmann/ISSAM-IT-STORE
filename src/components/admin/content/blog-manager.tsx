"use client";

import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import { toast } from "sonner";
import { CalendarDays, Eye, Loader2, Newspaper, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { saveBlogPost, deleteBlogPost } from "@/actions/admin";

type Post = { id: string; title: string; slug: string; excerpt: string | null; content: string; coverImage: string | null; author: string | null; tags: string[]; published: boolean; publishedAt: Date; categoryId: string | null; categoryName: string | null; seoTitle: string | null; seoDescription: string | null };
type Cat = { id: string; name: string; slug: string };

const emptyForm = { title: "", slug: "", excerpt: "", content: "", coverImage: "", author: "", tags: "", published: true, categoryId: "none", seoTitle: "", seoDescription: "" };

export function BlogManager({ posts, categories }: { posts: Post[]; categories: Cat[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<Post | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showEditor, setShowEditor] = useState(false);

  function openNew() {
    setEditing(null);
    setForm(emptyForm);
    setShowEditor(true);
  }

  function openEdit(p: Post) {
    setEditing(p);
    setForm({ title: p.title, slug: p.slug, excerpt: p.excerpt ?? "", content: p.content, coverImage: p.coverImage ?? "", author: p.author ?? "", tags: p.tags.join(", "), published: p.published, categoryId: p.categoryId ?? "none", seoTitle: p.seoTitle ?? "", seoDescription: p.seoDescription ?? "" });
    setShowEditor(true);
  }

  function submit() {
    if (form.title.length < 2 || form.content.length < 10) return toast.error("Title and content are required (min 10 chars)");
    startTransition(async () => {
      const payload = {
        title: form.title,
        slug: form.slug || form.title.toLowerCase().replace(/\s+/g, "-"),
        excerpt: form.excerpt || null,
        content: form.content,
        coverImage: form.coverImage || null,
        author: form.author || null,
        tags: form.tags ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
        published: form.published,
        categoryId: form.categoryId === "none" ? null : form.categoryId,
        seoTitle: form.seoTitle || null,
        seoDescription: form.seoDescription || null,
      };
      const res = await saveBlogPost(payload, editing?.id);
      if (res.ok) {
        toast.success(editing ? "Post updated" : "Post created");
        setShowEditor(false);
        router.refresh();
      } else toast.error(res.message || "Failed");
    });
  }

  function del(id: string) {
    if (!confirm("Delete this post?")) return;
    startTransition(async () => {
      await deleteBlogPost(id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Newspaper className="h-5 w-5 text-primary" />
          <p className="text-lg font-semibold">{posts.length} posts</p>
        </div>
        <Button onClick={openNew}><Plus className="h-4 w-4" /> New Post</Button>
      </div>

      {showEditor && (
        <Card>
          <CardContent className="space-y-4 p-6">
            <h2 className="font-heading text-base font-bold">{editing ? "Edit Post" : "New Post"}</h2>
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
                <Label>Cover image URL</Label>
                <Input value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Author</Label>
                <Input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tags (comma separated)</Label>
                <Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Excerpt</Label>
                <Textarea rows={2} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Content (Markdown)</Label>
                <Textarea rows={10} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="font-mono text-sm" />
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
                <Switch checked={form.published} onCheckedChange={(v) => setForm({ ...form, published: v })} />
                <Label className="cursor-pointer">Published</Label>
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
            {posts.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {p.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.coverImage} alt={p.title} className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center"><Newspaper className="h-5 w-5 text-muted-foreground" /></div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium">{p.title}</p>
                    <Badge variant={p.published ? "success" : "secondary"}>{p.published ? "live" : "draft"}</Badge>
                    {p.categoryName && <Badge variant="soft">{p.categoryName}</Badge>}
                  </div>
                  <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <CalendarDays className="h-3 w-3" /> {new Date(p.publishedAt).toLocaleDateString()} · /blog/{p.slug}
                  </p>
                </div>
                <Button asChild variant="ghost" size="icon" className="h-8 w-8" title="View"><a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer"><Eye className="h-4 w-4" /></a></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(p)}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => del(p.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
            {posts.length === 0 && <p className="px-5 py-10 text-center text-sm text-muted-foreground">No posts yet.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
