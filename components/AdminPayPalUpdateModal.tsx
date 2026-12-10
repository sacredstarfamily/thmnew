"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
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
  onSave: (update: { id: string; name: string; price: number; quantity?: number; imageUrl?: string }) => Promise<boolean> | boolean;
};

export function AdminPayPalUpdateModal({ open, product, onClose, onSave }: Props) {
  const nameRef = useRef<HTMLInputElement>(null);
  const priceRef = useRef<HTMLInputElement>(null);
  const quantityRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!product) {
      setPreviewUrl(null);
      return;
    }
    

    setPreviewUrl(product.imageUrl ?? (typeof product.image_url === "string" ? product.image_url : null));
  }, [product]);

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!open || !product) return null;

  const uploadImage = async (file: File) => {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch("/api/admin/products/upload-image", {
      method: "POST",
      body: formData,
    });

    const payload = (await response.json().catch(() => null)) as { imageUrl?: string; error?: string } | null;

    if (!response.ok || !payload?.imageUrl) {
      throw new Error(payload?.error || "Failed to upload image.");
    }

    return payload.imageUrl;
  };

  const handleImageChange = () => {
    const nextFile = imageRef.current?.files?.[0];
    setLocalError(null);

    setPreviewUrl((currentPreview) => {
      if (currentPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(currentPreview);
      }

      if (!nextFile) {
        return product.imageUrl ?? (typeof product.image_url === "string" ? product.image_url : null);
      }

      return URL.createObjectURL(nextFile);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setIsSubmitting(true);

    const name = nameRef.current?.value?.trim() ?? "";
    const price = Number(priceRef.current?.value ?? 0);
    const quantity = Number(quantityRef.current?.value ?? 0);

    try {
      const selectedFile = imageRef.current?.files?.[0];
      const imageUrl = selectedFile
        ? await uploadImage(selectedFile)
        : product.imageUrl ?? (typeof product.image_url === "string" ? product.image_url : undefined);

      const didSave = await onSave({ id: product.id, name, price, quantity, imageUrl });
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
      <div className="w-full max-w-lg rounded-lg border border-gray-300 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl text-black font-bold">Update product</h2>
          <button onClick={onClose} aria-label="Close" className="text-2xl hover:text-gray-700">✕</button>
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
              defaultValue={0}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-base focus:border-blue-500 focus:outline-none"
            />
          </label>
          <div className="block text-black text-sm font-medium">
            Product image
            {previewUrl && (
              <div className="mt-2 overflow-hidden rounded border border-gray-200 bg-gray-50">
                <Image
                  src={previewUrl}
                  alt={product.name ?? "Product image"}
                  width={640}
                  height={360}
                  className="h-48 w-full object-cover"
                  unoptimized={previewUrl.startsWith("blob:")}
                />
              </div>
            )}
            <input
              ref={imageRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="mt-2 w-full rounded border border-gray-300 px-3 py-2 text-sm text-black file:mr-3 file:rounded file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-blue-700"
            />
            <p className="mt-1 text-xs text-gray-500">Upload a JPG, PNG, WebP, or GIF up to 5MB.</p>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded border border-gray-300 px-4 py-2 hover:bg-gray-100">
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
