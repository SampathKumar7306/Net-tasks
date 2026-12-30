/**
 * Generic class Storage<T>
 * ------------------------
 * Works with ANY item type: Storage<Product>, Storage<Customer>, Storage<Order>.
 * The type parameter T keeps the API type-safe: getItem() returns T, not any.
 */
export class Storage<T> {
    private items: T[] = [];

    public addItem(item: T): void {
        this.items.push(item);
    }

    public getItem(index: number): T {
        if (!Number.isInteger(index) || index < 0 || index >= this.items.length) {
            throw new RangeError(`Storage index ${index} is out of range. Available items: ${this.items.length}.`);
        }
        return this.items[index];
    }

    public getAllItems(): T[] {
        return [...this.items];
    }

    /** Read-only size of the storage (extra convenience getter). */
    public get count(): number {
        return this.items.length;
    }
}
