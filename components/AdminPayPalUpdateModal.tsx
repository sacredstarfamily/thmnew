"use client";

import { useRef, useState } from "react";
import { displayProductImageUrl } from "@/lib/product-image-url";
import { ProductImageInput, uploadProductImage } from "./ProductImageInput";
import type { PayPalProduct } from "@/app/actions/paypalActions";

type EditableProduct = PayPalProduct & {
  price?: number;
  quantity?: number;
  imageUrl?: string;
};

type Props = {
  open: boolean;
  product: EditableProduct | null;
  onClose: () => void;
  onSave: (update: { id: string; name: string; description: string; price: number; quantity?: number; imageUrl?: string }) => Promise<boolean> | boolean;
};

export function AdminPayPalUpdateModal({ open, product, onClose, onSave }: Props) {
  const nameRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const priceRef = useRef<HTMLInputElement>(null);
  const quantityRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  if (!open || !product) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLocalError(null);
    setIsSubmitting(true);

    const name = nameRef.current?.value?.trim() ?? "";
    const description = descriptionRef.current?.value.trim() ?? "";
    const price = Number(priceRef.current?.value ?? 0);
    const quantity = Number(quantityRef.current?.value ?? 0);

    try {
      const imageUrl = await uploadProductImage(e.currentTarget)
        ?? (product.imageUrl ? undefined : product.image_url);

      const didSave = await onSave({ id: product.id, name, description, price, quantity, imageUrl });
      if (didSave) {
        onClose();
      }
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : "Failed to update product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-lg border border-gray-300 bg-white p-6 text-black shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl text-black font-bold">Update product</h2>
          <button onClick={onClose} disabled={isSubmitting} aria-label="Close" className="text-2xl hover:text-gray-700">✕</button>
        </div>
        <form key={product.id} className="mt-4 space-y-4" onSubmit={handleSubmit}>
          {localError && (
            <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {localError}
            </div>
          )}
          <label className="block text-black text-sm font-medium">
            Name
            <input
              ref={nameRef}
              defaultValue={product.name ?? ""}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-base focus:border-blue-500 focus:outline-none"
              required
            />
          </label>
          <label className="block text-black text-sm font-medium">
            Product description
            <textarea
              ref={descriptionRef}
              name="description"
              rows={3}
              maxLength={256}
              defaultValue={product.description ?? ""}
              placeholder="Describe the product..."
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-base focus:border-blue-500 focus:outline-none"
              required
            />
          </label>
          <label className="block text-black text-sm font-medium">
            Price (USD)
            <input
              ref={priceRef}
              type="number"
              step="0.01"
              defaultValue={Number(product.price ?? 0)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-base focus:border-blue-500 focus:outline-none"
              required
            />
          </label>
          <label className="block text-black text-sm font-medium">
            Inventory Quantity
            <input
              ref={quantityRef}
              type="number"
              step="1"
              min="0"
              defaultValue={product.quantity ?? 0}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-base focus:border-blue-500 focus:outline-none"
            />
          </label>
          <ProductImageInput
            currentImage={displayProductImageUrl(product.imageUrl ?? product.image_url)}
            disabled={isSubmitting}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="rounded border border-gray-300 px-4 py-2 hover:bg-gray-100">
              Cancel
            </button>
            <button disabled={isSubmitting} className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
              {isSubmitting ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
