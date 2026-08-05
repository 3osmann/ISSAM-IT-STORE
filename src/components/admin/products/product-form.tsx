"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { toast } from "sonner";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { productSchema } from "@/lib/validations";
import { saveProduct } from "@/actions/admin";
import { slugify } from "@/lib/utils";

type Option = { id: string; name: string };

type ProductFormData = {
  id?: string;
  name?: string;
  slug?: string;
  sku?: string;
  price?: number;
  compareAtPrice?: number | null;
  cost?: number | null;
  stock?: number;
  lowStockThreshold?: number;
  shortDescription?: string | null;
  description?: string | null;
  warranty?: string | null;
  status?: string;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isFlashDeal?: boolean;
  flashDealPrice?: number | null;
  categoryId?: string | null;
  brandId?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  images?: { url: string }[];
  attributes?: { name: string; value: string }[];
};

export function ProductForm({ categories, brands, initial }: { categories: Option[]; brands: Option[]; initial?: ProductFormData }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors },
  } = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: initial?.name ?? "",
      slug: initial?.slug ?? "",
      sku: initial?.sku ?? "",
      price: initial?.price ?? 0,
      compareAtPrice: initial?.compareAtPrice ?? undefined,
      cost: initial?.cost ?? undefined,
      stock: initial?.stock ?? 0,
      lowStockThreshold: initial?.lowStockThreshold ?? 5,
      shortDescription: initial?.shortDescription ?? "",
      description: initial?.description ?? "",
      warranty: initial?.warranty ?? "",
      status: (initial?.status as never) ?? "DRAFT",
      isFeatured: initial?.isFeatured ?? false,
      isBestSeller: initial?.isBestSeller ?? false,
      isNewArrival: initial?.isNewArrival ?? false,
      isFlashDeal: initial?.isFlashDeal ?? false,
      flashDealPrice: initial?.flashDealPrice ?? undefined,
      categoryId: initial?.categoryId ?? undefined,
      brandId: initial?.brandId ?? undefined,
      seoTitle: initial?.seoTitle ?? "",
      seoDescription: initial?.seoDescription ?? "",
      images: initial?.images?.length ? initial.images : [{ url: "" }],
    },
  });

  const images = useFieldArray({ control, name: "images" });
  const [attrs, setAttrs] = useState<{ name: string; value: string }[]>(
    initial?.attributes?.length ? initial.attributes : [{ name: "", value: "" }]
  );

  const name = watch("name");

  async function onSubmit(values: z.infer<typeof productSchema>) {
    setIsSubmitting(true);
    const res = await saveProduct(
      { ...values, attributes: attrs.filter((a) => a.name && a.value) },
      initial?.id
    );
    if (res.ok) {
      toast.success(initial?.id ? "Product updated" : "Product created");
      router.push("/admin/products");
      router.refresh();
    } else {
      toast.error(res.message || "Failed to save product");
    }
    setIsSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">{initial?.id ? "Edit Product" : "New Product"}</h1>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {initial?.id ? "Save Changes" : "Create Product"}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader><CardTitle className="text-base">Basic Info</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Product Name *</Label>
                <Input {...register("name")} />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Slug</Label>
                  <Input {...register("slug")} placeholder="auto-generated" />
                </div>
                <div className="space-y-2">
                  <Label>SKU *</Label>
                  <Input {...register("sku")} />
                  {errors.sku && <p className="text-xs text-destructive">{errors.sku.message}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Short Description</Label>
                <Textarea rows={2} {...register("shortDescription")} />
              </div>
              <div className="space-y-2">
                <Label>Full Description</Label>
                <Textarea rows={6} {...register("description")} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Pricing & Stock</CardTitle></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Price *</Label>
                <Input type="number" step="0.01" {...register("price", { valueAsNumber: true })} />
                {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Compare-at Price</Label>
                <Input type="number" step="0.01" {...register("compareAtPrice", { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label>Cost</Label>
                <Input type="number" step="0.01" {...register("cost", { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label>Stock *</Label>
                <Input type="number" {...register("stock", { valueAsNumber: true })} />
                {errors.stock && <p className="text-xs text-destructive">{errors.stock.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Low Stock Threshold</Label>
                <Input type="number" {...register("lowStockThreshold", { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label>Flash Deal Price</Label>
                <Input type="number" step="0.01" {...register("flashDealPrice", { valueAsNumber: true })} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Images</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {images.fields.map((field, i) => (
                <div key={field.id} className="flex gap-2">
                  <Input placeholder={`Image URL ${i + 1}`} {...register(`images.${i}.url`)} />
                  <Button type="button" variant="ghost" size="icon" onClick={() => images.remove(i)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => images.append({ url: "" })}>
                <Plus className="me-1 h-4 w-4" /> Add Image
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Attributes (specs)</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {attrs.map((attr, i) => (
                <div key={i} className="flex gap-2">
                  <Input placeholder="Name (e.g. RAM)" value={attr.name} onChange={(e) => setAttrs((prev) => prev.map((a, j) => (j === i ? { ...a, name: e.target.value } : a)))} />
                  <Input placeholder="Value (e.g. 16GB)" value={attr.value} onChange={(e) => setAttrs((prev) => prev.map((a, j) => (j === i ? { ...a, value: e.target.value } : a)))} />
                  <Button type="button" variant="ghost" size="icon" onClick={() => setAttrs((prev) => prev.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => setAttrs((prev) => [...prev, { name: "", value: "" }])}>
                <Plus className="me-1 h-4 w-4" /> Add Attribute
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Organization</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={watch("categoryId") ?? undefined} onValueChange={(v) => setValue("categoryId", v)}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Brand</Label>
                <Select value={watch("brandId") ?? undefined} onValueChange={(v) => setValue("brandId", v)}>
                  <SelectTrigger><SelectValue placeholder="Select brand" /></SelectTrigger>
                  <SelectContent>
                    {brands.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={watch("status")} onValueChange={(v) => setValue("status", v as never)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DRAFT">Draft</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="INACTIVE">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Warranty</Label>
                <Input {...register("warranty")} placeholder="1 year official warranty" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Badges</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {([
                ["isFeatured", "Featured"],
                ["isBestSeller", "Best Seller"],
                ["isNewArrival", "New Arrival"],
                ["isFlashDeal", "Flash Deal"],
              ] as const).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between">
                  <Label className="cursor-pointer">{label}</Label>
                  <Switch checked={watch(key)} onCheckedChange={(v) => setValue(key, v)} />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">SEO</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>SEO Title</Label>
                <Input {...register("seoTitle")} />
              </div>
              <div className="space-y-2">
                <Label>SEO Description</Label>
                <Textarea rows={3} {...register("seoDescription")} />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
