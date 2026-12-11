CREATE TABLE "paypal_checkout_orders" (
    "id" TEXT NOT NULL,
    "ownerTokenHash" TEXT NOT NULL,
    "total" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "capturedAt" TIMESTAMP(3),

    CONSTRAINT "paypal_checkout_orders_pkey" PRIMARY KEY ("id")
);
