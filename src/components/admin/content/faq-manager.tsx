"use client";

import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import { toast } from "sonner";
import { HelpCircle, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { saveFaq, deleteFaq } from "@/actions/admin";

type Row = { id: string; question: string; answer: string; category: string | null; isActive: boolean; sortOrder: number };

const emptyForm = { question: "", answer: "", category: "", isActive: true, sortOrder: 0 };

export function FaqManager({ faqs }: { faqs: Row[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState(emptyForm);

  function submit() {
    if (form.question.length < 3 || form.answer.length < 3) return toast.error("Question and answer are required");
    startTransition(async () => {
      const res = await saveFaq(
        { question: form.question, answer: form.answer, category: form.category || null, isActive: form.isActive, sortOrder: form.sortOrder },
        editing?.id
      );
      if (res.ok) {
        toast.success(editing ? "FAQ updated" : "FAQ created");
        setEditing(null);
        setForm(emptyForm);
        router.refresh();
      } else toast.error(res.message || "Failed");
    });
  }

  function del(id: string) {
    if (!confirm("Delete this FAQ?")) return;
    startTransition(async () => {
      await deleteFaq(id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="flex items-center gap-2 font-heading text-base font-bold">
            <HelpCircle className="h-4 w-4 text-primary" /> {editing ? "Edit FAQ" : "New FAQ"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Question</Label>
              <Input value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Shipping, Payment…" />
            </div>
            <div className="space-y-2">
              <Label>Sort order</Label>
              <Input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
            </div>
            <div className="flex items-end gap-4">
              <div className="flex items-center gap-2 pb-1">
                <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
                <Label className="cursor-pointer">Active</Label>
              </div>
              <Button onClick={submit} disabled={pending}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                {editing ? "Update" : "Add"}
              </Button>
              {editing && <Button variant="ghost" onClick={() => { setEditing(null); setForm(emptyForm); }}>Cancel</Button>}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Answer</Label>
              <Textarea rows={3} value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {faqs.map((f) => (
              <div key={f.id} className="flex items-start gap-4 px-5 py-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <HelpCircle className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{f.question}</p>
                    <Badge variant={f.isActive ? "success" : "secondary"}>{f.isActive ? "active" : "hidden"}</Badge>
                  </div>
                  {f.category && <Badge variant="soft" className="mt-1">{f.category}</Badge>}
                  <p className="mt-1 text-sm text-muted-foreground">{f.answer}</p>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditing(f); setForm({ question: f.question, answer: f.answer, category: f.category ?? "", isActive: f.isActive, sortOrder: f.sortOrder }); }}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => del(f.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
            {faqs.length === 0 && <p className="px-5 py-10 text-center text-sm text-muted-foreground">No FAQs yet.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
