import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteAdminProduct, getAdminProduct } from "@/app/actions/admin";
import { ProductForm } from "@/components/admin/ProductForm";
import { formatPrice } from "@/lib/catalog";

export default function AdminProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading product…</p>}>
      <AdminProduct params={params} />
    </Suspense>
  );
}

async function AdminProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getAdminProduct(id);
  if (!product) notFound();
  const remove = deleteAdminProduct.bind(null, id);

  return (
    <div className="max-w-xl space-y-6">
      <Link href="/admin" className="text-sm text-gold">
        Back to products
      </Link>
      <p className="text-sm text-muted">
        {formatPrice(product.price, product.currency)} · {product.variants.length} variants
      </p>
      <ProductForm product={product} />
      <form action={remove}>
        <button type="submit" className="text-sm text-error">
          Delete product
        </button>
      </form>
    </div>
  );
}
