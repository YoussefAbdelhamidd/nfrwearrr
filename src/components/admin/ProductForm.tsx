"use client";

import { useActionState } from "react";
import { createAdminProduct, updateAdminProduct } from "@/app/actions/admin";
import type { Product } from "@/lib/catalog";
import { Button } from "@/components/ui/Button";

const empty = { message: "" };

export function ProductForm({ product }: { product?: Product }) {
  const action = product ? updateAdminProduct.bind(null, product.id) : createAdminProduct;
  const [state, formAction, pending] = useActionState(action, empty);

  return (
    <form action={formAction} className="space-y-4 border border-border p-4">
      <Field label="Name" name="name" defaultValue={product?.name} required />
      <Field label="Slug" name="slug" defaultValue={product?.slug} required />
      <Field label="Eyebrow" name="eyebrow" defaultValue={product?.eyebrow} />
      <label className="block text-xs uppercase tracking-wider text-muted">
        Description
        <textarea
          name="description"
          defaultValue={product?.description}
          rows={4}
          className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-gold"
        />
      </label>
      <label className="block text-xs uppercase tracking-wider text-muted">
        Care instructions
        <textarea
          name="care_instructions"
          defaultValue={product?.details.join("\n")}
          rows={3}
          className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-gold"
        />
      </label>
      <label className="block text-xs uppercase tracking-wider text-muted">
        Status
        <select
          name="status"
          defaultValue="published"
          className="mt-1 min-h-11 w-full border border-border bg-background px-3 text-sm text-foreground"
        >
          <option value="published">published</option>
          <option value="draft">draft</option>
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" name="is_featured" defaultChecked={product?.featured} className="accent-[#c5a369]" />
        Featured
      </label>
      <label className="flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" name="is_new" defaultChecked={product?.badge === "NEW"} className="accent-[#c5a369]" />
        New
      </label>
      {state.message ? <p className="text-sm text-gold">{state.message}</p> : null}
      <Button type="submit" variant="filled" disabled={pending}>
        {pending ? "Saving…" : product ? "Save product" : "Create product"}
      </Button>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-xs uppercase tracking-wider text-muted">
      {label}
      <input
        name={name}
        defaultValue={defaultValue}
        required={required}
        className="mt-1 min-h-11 w-full border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-gold"
      />
    </label>
  );
}
