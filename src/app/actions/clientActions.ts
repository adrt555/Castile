"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { isPlaceholderEmail, generatePlaceholderEmail } from "@/lib/types";

export async function getClients() {
    try {
        return await prisma.client.findMany({
            orderBy: { createdAt: 'desc' }
        });
    } catch (e) {
        console.error("DB Error in getClients:", e);
        return [];
    }
}

export async function getClientById(id: string) {
    try {
        return await prisma.client.findUnique({
            where: { id }
        });
    } catch (e) {
        console.error("DB Error in getClientById:", e);
        return null;
    }
}

export async function createClient(data: {
    name: string;
    company?: string;
    email?: string;
    phone?: string;
    type?: string;
    address?: string;
    billingAddress?: string;
}) {
    try {
        const rawEmail = (data.email || "").trim().toLowerCase();
        let finalEmail = rawEmail;

        if (!finalEmail || isPlaceholderEmail(finalEmail)) {
            finalEmail = generatePlaceholderEmail();
        } else {
            // Check if client with this real email already exists
            const existing = await prisma.client.findUnique({
                where: { email: finalEmail }
            });
            if (existing) {
                throw new Error(`A client with the email "${finalEmail}" already exists.`);
            }
        }

        const client = await prisma.client.create({
            data: {
                name: data.name?.trim() || "New Client",
                company: (data.company || "").trim(),
                email: finalEmail,
                phone: (data.phone || "").trim(),
                type: data.type || "Homeowner",
                address: data.address?.trim() || null,
                billingAddress: data.billingAddress?.trim() || null,
                totalSpent: 0
            }
        });
        
        revalidatePath("/admin/clients");
        revalidatePath("/admin/orders");
        revalidatePath("/admin/orders/new");
        return client;
    } catch (e: any) {
        console.error("DB Error in createClient:", e);
        throw new Error(e.message || "Failed to create client.");
    }
}

export async function updateClient(id: string, data: any) {
    try {
        const updatePayload: any = { ...data };
        
        if (updatePayload.name !== undefined) {
            updatePayload.name = updatePayload.name.trim();
        }
        if (updatePayload.company !== undefined) {
            updatePayload.company = updatePayload.company.trim();
        }
        if (updatePayload.phone !== undefined) {
            updatePayload.phone = updatePayload.phone.trim();
        }

        if (updatePayload.email !== undefined) {
            const rawEmail = (updatePayload.email || "").trim().toLowerCase();
            if (!rawEmail || isPlaceholderEmail(rawEmail)) {
                // If it was already a placeholder or now blank, keep or generate placeholder
                const current = await prisma.client.findUnique({ where: { id } });
                if (current && isPlaceholderEmail(current.email)) {
                    updatePayload.email = current.email;
                } else {
                    updatePayload.email = generatePlaceholderEmail();
                }
            } else {
                updatePayload.email = rawEmail;
                const existing = await prisma.client.findFirst({
                    where: {
                        email: updatePayload.email,
                        NOT: { id }
                    }
                });
                if (existing) {
                    throw new Error(`Another client already has the email "${updatePayload.email}".`);
                }
            }
        }

        const client = await prisma.client.update({
            where: { id },
            data: updatePayload
        });
        
        revalidatePath("/admin/clients");
        revalidatePath("/admin/orders");
        revalidatePath("/admin/orders/new");
        return client;
    } catch (e: any) {
        console.error("DB Error in updateClient:", e);
        throw new Error(e.message || "Failed to update client.");
    }
}
