/**
 * Interface: ProductOperations
 * ----------------------------
 * Contract implemented by Admin. Any class that implements this interface must
 * provide addProduct(), updateProduct() and deleteProduct().
 */
import type { Product } from "../models/Product";

export interface ProductOperations {
    addProduct(product: Product): boolean;
    updateProduct(productId: number, newPrice: number, newName?: string): boolean;
    deleteProduct(productId: number): boolean;
}
