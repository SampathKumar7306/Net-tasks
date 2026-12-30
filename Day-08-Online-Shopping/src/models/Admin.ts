/**
 * Admin (extends User, implements ProductOperations)
 * --------------------------------------------------
 * An Admin is a User who can add, update, delete and list products.
 * The product list is private and only exposed as a copy through getProducts().
 */
import { User } from "./User";
import { Product } from "./Product";
import type { ProductOperations } from "../interfaces/ProductOperations";

export class Admin extends User implements ProductOperations {
    private products: Product[] = [];

    constructor(userId: number, name: string, email: string) {
        super(userId, name, email);
    }

    public override displayRole(): void {
        console.log(`[ROLE] ${this.name} (ID: ${this.userId}) is an Admin - can add, update, delete and manage products.`);
    }

    // ------------------- ProductOperations -------------------
    public addProduct(product: Product): boolean {
        const existing = this.products.find((item) => item.getProductId() === product.getProductId());
        if (existing !== undefined) {
            console.log(`[ADMIN] Add failed: product ID ${product.getProductId()} already exists ("${existing.getProductName()}").`);
            return false;
        }
        this.products.push(product);
        console.log(`[ADMIN] Product added: ${product.getDetails()}`);
        return true;
    }

    public updateProduct(productId: number, newPrice: number, newName?: string): boolean {
        const product = this.products.find((item) => item.getProductId() === productId);
        if (product === undefined) {
            console.log(`[ADMIN] Update failed: product ID ${productId} was not found.`);
            return false;
        }

        const oldName = product.getProductName();
        const oldPrice = product.getPrice();

        try {
            // Validate first, then update; setters throw before changing any state.
            product.setPrice(newPrice);
            if (newName !== undefined) {
                product.setProductName(newName);
            }
        } catch (error) {
            console.log(`[ADMIN] Update failed for product ID ${productId}: ${(error as Error).message}`);
            return false;
        }

        const nameChange = newName !== undefined ? `name "${oldName}" -> "${product.getProductName()}", ` : "";
        console.log(`[ADMIN] Product updated: ID ${productId} | ${nameChange}price Rs.${oldPrice} -> Rs.${product.getPrice()}.`);
        return true;
    }

    public deleteProduct(productId: number): boolean {
        const index = this.products.findIndex((item) => item.getProductId() === productId);
        if (index === -1) {
            console.log(`[ADMIN] Delete failed: product ID ${productId} was not found.`);
            return false;
        }
        const [removed] = this.products.splice(index, 1);
        console.log(`[ADMIN] Product deleted: #${productId} | ${removed?.getProductName() ?? "Unknown"}.`);
        return true;
    }

    // ------------------- Catalog helpers -------------------
    /** Returns a shallow copy so callers cannot mutate the internal catalog directly. */
    public getProducts(): Product[] {
        return [...this.products];
    }

    public viewProducts(): void {
        if (this.products.length === 0) {
            console.log("[ADMIN] The product catalog is empty.");
            return;
        }
        console.log(`[ADMIN] ${this.name} is managing ${this.products.length} product(s):`);
        this.products.forEach((product, index) => {
            console.log(`  ${index + 1}. ${product.getDetails()}`);
        });
    }
}
