"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Mail, Shield, User, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Price } from "@/components/store/price";
import { setCustomerStatus } from "@/actions/admin";
import { cn } from "@/lib/utils";

type Row = { id: string; name: string; email: string; phone: string | null; role: string; isActive: boolean; createdAt: Date; orderCount: number; spent: number };

export function CustomersTable({ customers }: { customers: Row[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function toggle(id: string, isActive: boolean) {
    startTransition(async () => {
      await setCustomerStatus(id, !isActive);
      toast.success("Customer status updated");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="flex items-center gap-3 p-5"><Users className="h-5 w-5 text-primary" /><div><p className="font-heading text-2xl font-bold">{customers.length}</p><p className="text-xs text-muted-foreground">Total customers</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-5"><Mail className="h-5 w-5 text-primary" /><div><p className="font-heading text-2xl font-bold">{customers.filter((c) => c.role === "MANAGER").length}</p><p className="text-xs text-muted-foreground">Staff / managers</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-5"><Shield className="h-5 w-5 text-primary" /><div><p className="font-heading text-2xl font-bold">{customers.filter((c) => !c.isActive).length}</p><p className="text-xs text-muted-foreground">Inactive accounts</p></div></CardContent></Card>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {customers.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={undefined} />
                  <AvatarFallback className="bg-primary/10 text-primary"><User className="h-5 w-5" /></AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{c.name}</p>
                    {c.role === "MANAGER" && <Badge variant="accent">Staff</Badge>}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{c.email}{c.phone ? ` · ${c.phone}` : ""}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold"><Price value={c.spent} /></p>
                  <p className="text-xs text-muted-foreground">{c.orderCount} orders</p>
                </div>
                <Badge variant={c.isActive ? "success" : "secondary"} className={cn(!c.isActive && "opacity-50")}>{c.isActive ? "active" : "banned"}</Badge>
                <Button variant={c.isActive ? "outline" : "default"} size="sm" onClick={() => toggle(c.id, c.isActive)} disabled={pending}>
                  {c.isActive ? "Suspend" : "Restore"}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
