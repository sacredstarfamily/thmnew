-- Add the optional, account-owned Discover profile without altering existing data.
CREATE TABLE "discover_profiles" (
    "userId" TEXT NOT NULL,
    "sunSign" TEXT NOT NULL,
    "constitution" TEXT NOT NULL,
    "concerns" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "discover_profiles_pkey" PRIMARY KEY ("userId")
);

ALTER TABLE "discover_profiles" ADD CONSTRAINT "discover_profiles_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
