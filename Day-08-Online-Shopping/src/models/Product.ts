/**
 * Product (Encapsulation)
 * -----------------------
 * All data fields are private. They can only be read or changed through public
 * getter/setter methods, and every price change is validated: a negative price
 * is rejected with an Error. The optional description and category show how
 * optional properties can be used.
 */
export class Product {
    private productId: number;
    private productName: string;
    private price: number;
    private description?: string;
    private category?: string;

    constructor(
        productId: number,
        productName: string,
        price: number,
        description?: string,
        category?: string
    ) {
        if (!Number.isInteger(productId) || productId <= 0) {
            throw new Error(`Invalid product ID: ${productId}. Product ID must be a positive integer.`);
        }
        this.productId = productId;
        this.productName = "";
        this.price = 0;

        this.setProductName(productName); // validated (non-empty)
        this.setPrice(price);             // validated (cannot be negative)

        if (description !== undefined) {
            this.setDescription(description);
        }
        if (category !== undefined) {
            this.setCategory(category);
        }
    }

    // ------------------------- Getters -------------------------
    public getProductId(): number {
        return this.productId;
    }

    public getProductName(): string {
        return this.productName;
    }

    public getPrice(): number {
        return this.price;
    }

    public getDescription(): string | undefined {
        return this.description;
    }

    public getCategory(): string | undefined {
        return this.category;
    }

    // ------------------------- Setters -------------------------
    public setProductName(productName: string): void {
        const cleanedName = productName.trim();
        if (cleanedName.length === 0) {
            throw new Error("Invalid product name: product name cannot be empty.");
        }
        this.productName = cleanedName;
    }

    public setPrice(price: number): void {
        if (!Number.isFinite(price)) {
            throw new Error(`Invalid price: ${price}. Price must be a finite number.`);
        }
        if (price < 0) {
            throw new Error(`Invalid price: Rs.${price}. Product price cannot be negative.`);
        }
        this.price = price;
    }

    public setDescription(description: string): void {
        this.description = description.trim();
    }

    public setCategory(category: string): void {
        this.category = category.trim();
    }

    /** Returns a readable one-line description used by catalog views and logs. */
    public getDetails(): string {
        const categoryText = this.category !== undefined && this.category.length > 0 ? this.category : "Uncategorised";
        const descriptionText = this.description !== undefined && this.description.length > 0 ? ` - ${this.description}` : "";
        return `#${this.productId} | ${this.productName} | Rs.${this.price} | Category: ${categoryText}${descriptionText}`;
    }
}
