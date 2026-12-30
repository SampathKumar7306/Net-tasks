/**
 * Namespace: ShoppingUtils
 * ------------------------
 * Groups shopping helper functions under one namespace so they do not pollute
 * the global scope: calculateDiscount(), calculateTotal(), generateOrderId().
 */
export namespace ShoppingUtils {
    // Not exported: only visible inside this namespace.
    let orderSequence = 0;

    function roundToTwo(value: number): number {
        return Math.round((value + Number.EPSILON) * 100) / 100;
    }

    /** Returns the discount amount (not the final price) for an amount and discount percentage. */
    export function calculateDiscount(amount: number, discountPercent: number): number {
        if (amount < 0) {
            throw new Error("Amount cannot be negative.");
        }
        if (discountPercent < 0 || discountPercent > 100) {
            throw new Error("Discount percentage must be between 0 and 100.");
        }
        return roundToTwo((amount * discountPercent) / 100);
    }

    /** Total = price x quantity - discountAmount (never below zero). */
    export function calculateTotal(price: number, quantity: number = 1, discountAmount: number = 0): number {
        if (price < 0 || quantity < 0 || discountAmount < 0) {
            throw new Error("Price, quantity and discount amount cannot be negative.");
        }
        const total = price * quantity - discountAmount;
        return roundToTwo(Math.max(total, 0));
    }

    /** Generates a unique, readable order ID such as ORD-20261229-0001. */
    export function generateOrderId(prefix: string = "ORD"): string {
        orderSequence += 1;
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        const sequence = String(orderSequence).padStart(4, "0");
        return `${prefix.toUpperCase()}-${year}${month}${day}-${sequence}`;
    }
}
