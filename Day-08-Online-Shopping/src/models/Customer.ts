/**
 * Customer (extends User)
 * -----------------------
 * - Displays its own role implementation (abstraction).
 * - Overloads placeOrder() in three formats (method overloading).
 * - Can view the catalog of products.
 */
import { User } from "./User";
import type { Product } from "./Product";

export class Customer extends User {
    // private: order history is only reachable through getOrderHistory()
    private orderHistory: string[] = [];

    constructor(userId: number, name: string, email: string) {
        super(userId, name, email);
    }

    public override displayRole(): void {
        console.log(`[ROLE] ${this.name} (ID: ${this.userId}) is a Customer - can view products and place orders.`);
    }

    // ------------------- Method Overloading -------------------
    // Three overload signatures:
    public placeOrder(productName: string): void;
    public placeOrder(productName: string, quantity: number): void;
    public placeOrder(productName: string, quantity: number, couponCode: string): void;
    // Single implementation that handles every overload:
    public placeOrder(productName: string, quantity?: number, couponCode?: string): void {
        const cleanProductName = productName.trim();
        if (cleanProductName.length === 0) {
            console.log("[ORDER] Order failed: product name cannot be empty.");
            return;
        }

        const orderedQuantity = quantity ?? 1;
        if (!Number.isInteger(orderedQuantity) || orderedQuantity <= 0) {
            console.log(`[ORDER] Order failed: quantity must be a positive whole number (received ${orderedQuantity}).`);
            return;
        }

        const cleanCoupon = couponCode?.trim().toUpperCase();
        let summary = `[ORDER] ${this.name} placed an order -> Product: ${cleanProductName}, Quantity: ${orderedQuantity}`;
        let historyEntry = `${orderedQuantity} x ${cleanProductName}`;

        if (cleanCoupon !== undefined && cleanCoupon.length > 0) {
            summary += `, Coupon: ${cleanCoupon} (applied)`;
            historyEntry += ` [coupon: ${cleanCoupon}]`;
        } else {
            summary += ", Coupon: none";
        }
        summary += ".";

        this.orderHistory.push(historyEntry);
        console.log(summary);
    }

    /** Customer can browse the products that Admin maintains. */
    public viewProducts(products: Product[]): void {
        if (products.length === 0) {
            console.log("[CATALOG] No products are available right now.");
            return;
        }
        console.log(`[CATALOG] ${this.name} is viewing ${products.length} product(s):`);
        products.forEach((product, index) => {
            console.log(`  ${index + 1}. ${product.getDetails()}`);
        });
    }

    public getOrderHistory(): string[] {
        return [...this.orderHistory];
    }
}
