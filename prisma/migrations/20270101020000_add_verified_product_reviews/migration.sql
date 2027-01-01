-- Existing checkout rows remain valid and are not treated as verified purchases.
ALTER TABLE "paypal_checkout_orders" ADD COLUMN "userId" TEXT;
CREATE INDEX "paypal_checkout_orders_userId_capturedAt_idx" ON "paypal_checkout_orders"("userId", "capturedAt");
ALTER TABLE "paypal_checkout_orders" ADD CONSTRAINT "paypal_checkout_orders_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "paypal_checkout_items" (
  "orderId" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL CHECK ("quantity" > 0),
  CONSTRAINT "paypal_checkout_items_pkey" PRIMARY KEY ("orderId", "productId"),
  CONSTRAINT "paypal_checkout_items_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "paypal_checkout_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "paypal_checkout_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "paypal_checkout_items_productId_idx" ON "paypal_checkout_items"("productId");

CREATE TYPE "ReviewStatus" AS ENUM ('PENDING', 'PUBLISHED', 'HIDDEN');
CREATE TABLE "product_reviews" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "authorName" TEXT NOT NULL,
  "rating" INTEGER NOT NULL CHECK ("rating" BETWEEN 1 AND 5),
  "body" TEXT NOT NULL,
  "status" "ReviewStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "product_reviews_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "product_reviews_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "product_reviews_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "product_reviews_userId_productId_key" ON "product_reviews"("userId", "productId");
CREATE INDEX "product_reviews_productId_status_createdAt_idx" ON "product_reviews"("productId", "status", "createdAt");
