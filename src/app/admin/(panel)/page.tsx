import { Suspense } from "react";
import Link from "next/link";
import { listAdminProducts } from "@/app/actions/admin";
import { ProductForm } from "@/components/admin/ProductForm";
import { formatPrice } from "@/lib/catalog";
import { ApiError } from "@/lib/api";

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading products…</p>}>
      <AdminProducts />
    </Suspense>
  );
}

async function AdminProducts() {
  let loadError: string | null = null;
  let products: Awaited<ReturnType<typeof listAdminProducts>> = [];
  try {
    products = await listAdminProducts();
  } catch (error) {
    loadError = error instanceof ApiError ? error.message : error instanceof Error ? error.message : "Could not load products.";
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
      <div>
        {loadError ? <p className="mb-4 text-sm text-error">{loadError}</p> : null}
        {products.length === 0 ? (
          <p className="text-sm text-muted">No products returned by the admin API.</p>
        ) : (
          <ul className="divide-y divide-border border border-border">
            {products.map((product) => (
              <li key={product.id} className="flex items-center justify-between gap-4 px-4 py-3">
                <div>
                  <p className="text-foreground">{product.name}</p>
                  <p className="text-xs text-muted">
                    {product.slug} · {formatPrice(product.price, product.currency)}
                  </p>
                </div>
                <Link href={`/admin/products/${product.id}`} className="text-sm text-fg-1">
                  Edit
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <h2 className="mb-3 font-display text-2xl text-fg-1">New product</h2>
        <ProductForm />
      </div>
    </div>
  );
}
