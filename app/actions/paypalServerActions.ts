"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { AuthService } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PayPalInterface } from "./paypalActions";

async function isCatalogAdmin() {
    const token = (await cookies()).get("auth-token")?.value;
    const session = token ? AuthService.verifyToken(token) : null;
    return !!session?.id && AuthService.isAdmin(await AuthService.getUserById(session.id));
}

export async function deletePayPalProduct(productId: string) {
    if (!await isCatalogAdmin()) return { success: false, error: "Forbidden", status: 403 };
    if (!/^[a-zA-Z0-9-]{1,64}$/.test(productId)) {
        return { success: false, error: "Invalid product ID", status: 400 };
    }
    try {
        const paypal = new PayPalInterface();
        await paypal.deleteProduct(productId);
        return { success: true, message: "Product deleted from PayPal catalog" };
    } catch (error) {
        console.error("Server: Failed to delete PayPal product:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Unknown error occurred"
        };
    }
}

export async function updatePayPalProduct(update: {
    id: string;
    name: string;
    description?: string;
    price: number;
    quantity?: number;
    imageUrl?: string;
}) {
    if (!await isCatalogAdmin()) return { success: false, error: "Forbidden", status: 403 };
    if (!update || typeof update.id !== "string" || !/^[a-zA-Z0-9-]{1,64}$/.test(update.id)
        || typeof update.name !== "string" || !update.name.trim() || update.name.length > 127
        || (update.description !== undefined && (typeof update.description !== "string"
            || !update.description.trim() || update.description.length > 256))
        || !Number.isFinite(update.price) || update.price < 0 || update.price > 99999999.99
        || Number(update.price.toFixed(2)) !== update.price
        || (update.quantity !== undefined && (!Number.isInteger(update.quantity)
            || update.quantity < 0 || update.quantity > 2147483647))
        || (update.imageUrl !== undefined && (typeof update.imageUrl !== "string"
            || update.imageUrl.length > 2048
            || !/^(https:\/\/[^/]|\/(?![\/\\]))/.test(update.imageUrl)))) {
        return { success: false, error: "Invalid product details", status: 400 };
    }
    try {
        console.log(`🔄 Updating PayPal product: ${update.name}`);
        const paypal = new PayPalInterface();
        
        const description = update.description?.trim();
        await paypal.updateProduct(update.id, {
            name: update.name,
            description,
        });

        // Update or create item in database with price and inventory
        const dbItem = await prisma.product.upsert({
            where: { paypalProductId: update.id },
            update: {
                name: update.name,
                description,
                price: update.price,
                quantity: update.quantity ?? 0,
                imageUrl: update.imageUrl,
            },
            create: {
                name: update.name,
                description,
                price: update.price,
                quantity: update.quantity ?? 0,
                paypalProductId: update.id,
                imageUrl: update.imageUrl ?? '/themiracle.png',
            }
        });

        console.log(`✅ PayPal product updated: ${update.id}, price: ${update.price}, quantity: ${update.quantity ?? 0}, database item synced`);
        revalidatePath("/shop");
        const serializedDbItem = { ...dbItem, price: dbItem.price.toNumber() };
        return { success: true, id: update.id, name: update.name, price: update.price, dbItem: serializedDbItem };
    } catch (error) {
        console.error("❌ PayPal product update failed:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Unknown error",
        };
    }
}

export async function createPayPalProduct(productData: {
    name: string;
    description: string;
    imageUrl: string;
    type: string;
    category: string;
    homeUrl: string;
    price: number;
    quantity: number;
}) {
    if (!await isCatalogAdmin()) throw new Error("Forbidden");
    if (!productData || Object.values({
        name: productData.name,
        description: productData.description,
        imageUrl: productData.imageUrl,
        type: productData.type,
        category: productData.category,
        homeUrl: productData.homeUrl,
    }).some(value => typeof value !== "string" || value.length > 2048)
        || !Number.isFinite(productData.price) || productData.price < 0 || productData.price > 99999999.99
        || Number(productData.price.toFixed(2)) !== productData.price
        || !Number.isInteger(productData.quantity) || productData.quantity < 0 || productData.quantity > 2147483647) {
        throw new Error("Invalid product details");
    }
    try {
        const paypal = new PayPalInterface();
        const imageUrl = productData.imageUrl.trim() || '/themiracle.png';
        const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://themiracle.love';
        const paypalImageUrl = imageUrl.startsWith('/') && !/^\/[\/\\]/.test(imageUrl)
            ? new URL(imageUrl, siteUrl).href
            : imageUrl;
        const result = await paypal.createItem(
            productData.name,
            productData.description,
            0, // price is not used by PayPal catalog API
            paypalImageUrl,
            productData.type,
            productData.category,
            productData.homeUrl
        );
        if (!result?.id) throw new Error("PayPal did not return a product ID.");
        await prisma.product.create({
            data: {
                paypalProductId: result.id,
                name: productData.name.trim(),
                description: productData.description.trim(),
                imageUrl,
                price: productData.price,
                quantity: productData.quantity,
            },
        });
        revalidatePath("/shop");
        return result;
    } catch (error) {
        throw error instanceof Error ? error : new Error("Failed to create PayPal product");
    }
}

export async function getProducts() {
    try {
        const products = await prisma.product.findMany();
        return { success: true, data: products.map(p => ({ ...p, price: p.price.toNumber() })) };
    } catch (error) {
        console.error("Failed to get products:", error);
        return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
    }
}