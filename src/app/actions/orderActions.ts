"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getOrders() {
    try {
        return await prisma.order.findMany({
            include: {
                client: true,
                items: true
            },
            orderBy: { updatedAt: 'desc' }
        });
    } catch (e) {
        console.error("DB Error in getOrders:", e);
        return [];
    }
}

export async function getOrderById(id: string) {
    try {
        if (!id) return null;
        const cleanId = id.trim().replace(/^#/, '');

        // 1. Try finding by direct UUID
        let order = await prisma.order.findUnique({
            where: { id: cleanId },
            include: {
                client: true,
                items: true
            }
        });
        if (order) return order;

        // 2. Try finding by numeric orderNumber (e.g. "0005" -> 5)
        const parsedNum = parseInt(cleanId, 10);
        if (!isNaN(parsedNum)) {
            order = await prisma.order.findUnique({
                where: { orderNumber: parsedNum },
                include: {
                    client: true,
                    items: true
                }
            });
            if (order) return order;
        }

        // 3. Try finding by partial ID prefix (e.g. first 8 chars of UUID)
        if (cleanId.length >= 4) {
            order = await prisma.order.findFirst({
                where: {
                    id: { startsWith: cleanId }
                },
                include: {
                    client: true,
                    items: true
                }
            });
            if (order) return order;
        }

        return null;
    } catch (e) {
        console.error("DB Error in getOrderById:", e);
        return null;
    }
}

export async function createOrder(data: any) {
    const { items, ...orderData } = data;
    
    const order = await prisma.order.create({
        data: {
            ...orderData,
            items: {
                create: items.map((i: any) => ({
                    productId: i.productId,
                    productName: i.productName,
                    colorName: i.colorName,
                    size: i.size,
                    quantitySqft: i.quantitySqft,
                    unitPrice: i.unitPrice,
                    totalPrice: i.totalPrice,
                    room: i.room,
                    unit: i.unit || 'sqft'
                }))
            }
        },
        include: {
            client: true,
            items: true
        }
    });

    // Update client total spent
    if (order.status === 'Paid' || order.status === 'Delivered') {
        await prisma.client.update({
            where: { id: order.clientId },
            data: {
                totalSpent: { increment: order.total }
            }
        });
    }
    
    revalidatePath("/admin/orders");
    revalidatePath("/admin/finance");
    return order;
}

export async function updateOrderStatus(id: string, status: string) {
    const order = await prisma.order.update({
        where: { id },
        data: { status }
    });
    
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${id}`);
    revalidatePath("/admin/finance");
    return order;
}

export async function updateOrder(id: string, data: any) {
    const { items, ...orderData } = data;

    // We must delete old items and recreate them to safely handle line item changes
    const order = await prisma.order.update({
        where: { id },
        data: {
            ...orderData,
            items: {
                deleteMany: {},
                create: items.map((i: any) => ({
                    productId: i.productId,
                    productName: i.productName,
                    colorName: i.colorName,
                    size: i.size,
                    quantitySqft: i.quantitySqft,
                    unitPrice: i.unitPrice,
                    totalPrice: i.totalPrice,
                    room: i.room,
                    unit: i.unit || 'sqft'
                }))
            }
        },
        include: {
            client: true,
            items: true
        }
    });
    
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${id}`);
    revalidatePath("/admin/finance");
    return order;
}

export async function deleteOrder(id: string) {
    try {
        await prisma.order.delete({
            where: { id }
        });
        revalidatePath("/admin/orders");
        revalidatePath("/admin/finance");
        return { success: true };
    } catch (e) {
        console.error("DB Error in deleteOrder:", e);
        return { success: false, error: "Could not delete order" };
    }
}

