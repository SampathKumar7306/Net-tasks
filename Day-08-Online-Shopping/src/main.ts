/**
 * main.ts - Online Shopping Management System (entry point)
 * ---------------------------------------------------------
 * Demonstrates:
 *   1. Abstract class User + abstract displayRole() implemented by Customer / Admin
 *   2. public / protected / private access specifiers
 *   3. Admin implements ProductOperations -> add, update, delete, view products
 *   4. Customer placeOrder() method overloading in three formats + viewProducts()
 *   5. Encapsulated Product with private fields, getters/setters and price validation
 *   6. Generic Storage<T> for Product, Customer and Order
 *   7. Namespace ShoppingUtils (calculateDiscount, calculateTotal, generateOrderId)
 *   8. Modules wired together through import / export
 */
import { Admin } from "./models/Admin";
import { Customer } from "./models/Customer";
import { Product } from "./models/Product";
import { Storage } from "./generics/Storage";
import { ShoppingUtils } from "./utils/ShoppingUtils";
import type { Order } from "./types/Order";

// Coupon code -> discount percentage (used while creating order records).
const COUPON_RATES: Record<string, number> = {
    SAVE10: 10,
    WELCOME200: 5,
    FESTIVE15: 15,
};

function printSection(title: string): void {
    console.log(`\n========== ${title} ==========`);
}

/** Builds an Order record using the ShoppingUtils namespace and logs it. */
function createOrder(customer: Customer, product: Product, quantity: number, couponCode?: string): Order {
    const unitPrice = product.getPrice();
    const grossAmount = unitPrice * quantity;
    const discountPercent = couponCode !== undefined ? (COUPON_RATES[couponCode] ?? 0) : 0;
    const discount = ShoppingUtils.calculateDiscount(grossAmount, discountPercent);
    const totalAmount = ShoppingUtils.calculateTotal(unitPrice, quantity, discount);

    const order: Order = {
        orderId: ShoppingUtils.generateOrderId(),
        customerId: customer.getUserId(),
        customerName: customer.name,
        productId: product.getProductId(),
        productName: product.getProductName(),
        quantity,
        unitPrice,
        discount,
        totalAmount,
    };
    if (couponCode !== undefined) {
        order.couponCode = couponCode; // optional property
    }

    const couponText = couponCode !== undefined ? `${couponCode} (${discountPercent}%)` : "none";
    console.log(
        `[ORDER CREATED] ${order.orderId} | ${customer.name} | ${quantity} x ${product.getProductName()} @ Rs.${unitPrice} = Rs.${grossAmount} | Coupon: ${couponText} | Discount: Rs.${discount} | Total: Rs.${totalAmount}`
    );
    return order;
}

console.log("################ ONLINE SHOPPING MANAGEMENT SYSTEM ################");

// ---------------------------------------------------------------------
// 1. Users, roles and access specifiers
// ---------------------------------------------------------------------
printSection("1. Users, Roles and Access Specifiers");
const admin = new Admin(1, "Ananya Rao", "ananya.admin@shopsphere.com");
const customer = new Customer(101, "Rahul Sharma", "rahul.sharma@example.com");
const secondCustomer = new Customer(102, "Sneha Iyer", "sneha.iyer@example.com");

admin.login();
admin.displayRole();
customer.login();
customer.displayRole();
secondCustomer.login();
secondCustomer.displayRole();

console.log(`[ACCESS] public    -> customer.name = "${customer.name}", customer.email = "${customer.email}"`);
console.log(
    `[ACCESS] protected -> userId is accessible inside User and its subclasses (used as this.userId in displayRole()); public getUserId() returns ${customer.getUserId()}`
);
console.log(
    `[ACCESS] private   -> sessionToken / createSessionToken() are only usable inside User; public isLoggedIn() reports ${customer.isLoggedIn()}`
);

// ---------------------------------------------------------------------
// 2. Admin adds products
// ---------------------------------------------------------------------
printSection("2. Admin - Add Products");
const laptop = new Product(
    1001,
    "Dell Inspiron 15 Laptop",
    65000,
    "15.6-inch FHD, 16 GB RAM, 512 GB SSD",
    "Electronics"
);
const smartphone = new Product(
    1002,
    "Samsung Galaxy S24 Smartphone",
    32000,
    "8 GB RAM, 256 GB storage, 50 MP camera",
    "Electronics"
);
const headphones = new Product(
    1003,
    "Wireless Bluetooth Headphones",
    2500,
    "Active noise cancellation, 30-hour battery",
    "Audio"
);
const tablet = new Product(1004, "Lenovo Tab M11", 18000, "11-inch FHD display, 8 GB RAM", "Electronics");
// description and category are optional -> omitted here
const speaker = new Product(1005, "Portable Bluetooth Speaker", 3999);

admin.addProduct(laptop);
admin.addProduct(smartphone);
admin.addProduct(headphones);
admin.addProduct(tablet);
admin.addProduct(speaker);

console.log("[ADMIN] Duplicate ID check -> trying to add product #1001 again:");
admin.addProduct(new Product(1001, "Duplicate Laptop", 50000));

// ---------------------------------------------------------------------
// 3. Customer views products
// ---------------------------------------------------------------------
printSection("3. Customer - View Products");
customer.viewProducts(admin.getProducts());

// ---------------------------------------------------------------------
// 4. Admin updates products
// ---------------------------------------------------------------------
printSection("4. Admin - Update Products");
admin.updateProduct(1001, 62000, "Dell Inspiron 15 (2026 Edition)");
admin.updateProduct(1003, 2200);
admin.updateProduct(1002, -500, "Broken Price"); // rejected: negative price
admin.updateProduct(9999, 1000);                 // rejected: unknown product

// ---------------------------------------------------------------------
// 5. Admin deletes a product
// ---------------------------------------------------------------------
printSection("5. Admin - Delete Product");
admin.deleteProduct(1004);
admin.deleteProduct(1004); // already removed -> rejected
admin.viewProducts();

// ---------------------------------------------------------------------
// 6. Encapsulation & price validation
// ---------------------------------------------------------------------
printSection("6. Product Price Validation (Encapsulation)");
try {
    headphones.setPrice(-750);
} catch (error) {
    console.log(`[VALIDATION] ${(error as Error).message}`);
}
try {
    const faultyProduct = new Product(1006, "Faulty Power Bank", -999);
    console.log(`[VALIDATION] Unexpected success: ${faultyProduct.getDetails()}`);
} catch (error) {
    console.log(`[VALIDATION] ${(error as Error).message}`);
}
try {
    speaker.setProductName("   ");
} catch (error) {
    console.log(`[VALIDATION] ${(error as Error).message}`);
}
console.log(
    `[VALIDATION] Values are unchanged -> Headphones price: Rs.${headphones.getPrice()}, Speaker name: "${speaker.getProductName()}".`
);

// ---------------------------------------------------------------------
// 7. Customer placeOrder() overloading - all three formats
// ---------------------------------------------------------------------
printSection("7. Customer - placeOrder() Method Overloading (3 formats)");
console.log("Format 1 -> placeOrder(productName)");
customer.placeOrder("Wireless Bluetooth Headphones");
console.log("Format 2 -> placeOrder(productName, quantity)");
customer.placeOrder("Wireless Bluetooth Headphones", 3);
console.log("Format 3 -> placeOrder(productName, quantity, couponCode)");
customer.placeOrder("Dell Inspiron 15 (2026 Edition)", 2, "SAVE10");
secondCustomer.placeOrder("Samsung Galaxy S24 Smartphone", 1, "WELCOME200");
console.log("Invalid quantity guard:");
customer.placeOrder("Portable Bluetooth Speaker", 0);
console.log(`[ORDER HISTORY] ${customer.name}: ${customer.getOrderHistory().join(" | ")}`);
console.log(`[ORDER HISTORY] ${secondCustomer.name}: ${secondCustomer.getOrderHistory().join(" | ")}`);

// ---------------------------------------------------------------------
// 8. Generic Storage<Product>
// ---------------------------------------------------------------------
printSection("8. Generics - Storage<Product>");
const productStorage = new Storage<Product>();
admin.getProducts().forEach((product) => productStorage.addItem(product));

console.log(`[Storage<Product>] ${productStorage.count} product(s) stored.`);
console.log(`[Storage<Product>] getItem(0): ${productStorage.getItem(0).getDetails()}`);
productStorage.getAllItems().forEach((product, index) => {
    console.log(`  [${index}] ${product.getProductName()} - Rs.${product.getPrice()}`);
});

// ---------------------------------------------------------------------
// 9. Storage<Customer>, Storage<Order> and the ShoppingUtils namespace
// ---------------------------------------------------------------------
printSection("9. Generics & Namespace - Storage<Customer>, Storage<Order>, ShoppingUtils");
const customerStorage = new Storage<Customer>();
customerStorage.addItem(customer);
customerStorage.addItem(secondCustomer);

console.log(`[Storage<Customer>] ${customerStorage.count} customer(s) stored.`);
customerStorage.getAllItems().forEach((item, index) => {
    console.log(`  [${index}] #${item.getUserId()} ${item.name} <${item.email}>`);
});

const orderStorage = new Storage<Order>();
console.log("\nCreating orders with ShoppingUtils (calculateDiscount, calculateTotal, generateOrderId):");
orderStorage.addItem(createOrder(customer, laptop, 2, "SAVE10"));
orderStorage.addItem(createOrder(customer, headphones, 3));
orderStorage.addItem(createOrder(secondCustomer, smartphone, 1, "WELCOME200"));
orderStorage.addItem(createOrder(secondCustomer, speaker, 2, "FESTIVE15"));

console.log(`\n[Storage<Order>] ${orderStorage.count} order(s) stored.`);
orderStorage.getAllItems().forEach((order, index) => {
    console.log(
        `  [${index}] ${order.orderId} | ${order.customerName} | ${order.quantity} x ${order.productName} | Discount Rs.${order.discount} | Total Rs.${order.totalAmount} | Coupon: ${order.couponCode ?? "none"}`
    );
});
const firstOrder = orderStorage.getItem(0);
console.log(`[Storage<Order>] getItem(0): ${firstOrder.orderId} for ${firstOrder.customerName} (total Rs.${firstOrder.totalAmount})`);

try {
    orderStorage.getItem(99);
} catch (error) {
    console.log(`[Storage<Order>] Out-of-range check: ${(error as Error).message}`);
}

// ---------------------------------------------------------------------
// 10. Direct utility calls
// ---------------------------------------------------------------------
printSection("10. ShoppingUtils - Direct Utility Calls");
console.log(`calculateDiscount(5000, 12)   = Rs.${ShoppingUtils.calculateDiscount(5000, 12)}  (12% of Rs.5000)`);
console.log(`calculateTotal(1250, 4, 500)  = Rs.${ShoppingUtils.calculateTotal(1250, 4, 500)}  (4 x Rs.1250 minus Rs.500 discount)`);
console.log(`calculateTotal(1500, 3)       = Rs.${ShoppingUtils.calculateTotal(1500, 3)}  (no discount)`);
console.log(`generateOrderId("INV")        = ${ShoppingUtils.generateOrderId("INV")}  (next sequence number)`);

// ---------------------------------------------------------------------
// 11. Session summary
// ---------------------------------------------------------------------
printSection("11. Session Summary");
console.log(`Admin           : ${admin.name} | logged in: ${admin.isLoggedIn()}`);
console.log(`Customers       : ${customer.name}, ${secondCustomer.name}`);
console.log(`Products listed : ${productStorage.count}`);
console.log(`Orders stored   : ${orderStorage.count}`);
admin.logout();
customer.logout();
secondCustomer.logout();
console.log("################ END OF ONLINE SHOPPING SESSION ################");
