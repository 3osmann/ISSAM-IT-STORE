"use client";

import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import { toast } from "sonner";
import { Loader2, Mail, MailOpen, Phone, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toggleMessageRead, deleteMessage } from "@/actions/admin";
import { cn } from "@/lib/utils";

type Row = { id: string; name: string; email: string; phone: string | null; subject: string | null; message: string; isRead: boolean; createdAt: Date };

export function MessagesManager({ messages }: { messages: Row[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState<string | null>(null);
  const unread = messages.filter((m) => !m.isRead).length;

  function toggle(id: string) {
    startTransition(async () => {
      await toggleMessageRead(id);
      router.refresh();
    });
  }

  function del(id: string) {
    if (!confirm("Delete this message?")) return;
    startTransition(async () => {
      await deleteMessage(id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex items-center gap-3 p-5">
          <Mail className="h-5 w-5 text-primary" />
          <div>
            <p className="font-heading text-2xl font-bold">{unread}</p>
            <p className="text-xs text-muted-foreground">Unread messages</p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {messages.map((m) => (
          <Card key={m.id} className={cn(!m.isRead && "border-primary/40 bg-primary/5")}>
            <CardContent className="p-5">
              <div className="flex flex-wrap items-center gap-3">
                <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", m.isRead ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary")}>
                  {m.isRead ? <MailOpen className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{m.name}</p>
                    {!m.isRead && <Badge variant="accent">new</Badge>}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {m.email}{m.phone ? ` · ${m.phone}` : ""} · {new Date(m.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => toggle(m.id)} title={m.isRead ? "Mark unread" : "Mark read"}>
                    {m.isRead ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => del(m.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
              {m.subject && <p className="mt-3 text-sm font-semibold">{m.subject}</p>}
              <button onClick={() => setOpen(open === m.id ? null : m.id)} className="mt-1 text-left text-sm text-muted-foreground">
                {open === m.id ? m.message : `${m.message.slice(0, 140)}${m.message.length > 140 ? "…" : ""}`}
              </button>
            </CardContent>
          </Card>
        ))}
        {messages.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">No messages yet.</p>}
      </div>
    </div>
  );
}
