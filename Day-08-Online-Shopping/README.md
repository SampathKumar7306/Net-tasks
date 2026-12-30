# Day 08 – Online Shopping Management System (TypeScript)

A complete Online Shopping Management System built with **TypeScript only** (no JavaScript source, no external libraries).
It demonstrates OOP, abstraction, encapsulation, inheritance, interfaces, method overloading, access specifiers, generics, namespaces and ES module `import` / `export`.

## Project Structure

```text
Day-08-Online-Shopping/
│
├── src/
│   ├── models/
│   │   ├── User.ts               # abstract class User (userId, name, email, login(), abstract displayRole())
│   │   ├── Customer.ts           # extends User; overloaded placeOrder() (3 formats), viewProducts(), displayRole()
│   │   ├── Admin.ts              # extends User implements ProductOperations; add/update/delete/view products
│   │   └── Product.ts            # encapsulated product: private fields, getters/setters, price validation
│   │
│   ├── interfaces/
│   │   └── ProductOperations.ts  # interface: addProduct(), updateProduct(), deleteProduct()
│   │
│   ├── generics/
│   │   └── Storage.ts            # generic class Storage<T>: addItem(), getItem(), getAllItems()
│   │
│   ├── utils/
│   │   └── ShoppingUtils.ts      # namespace ShoppingUtils: calculateDiscount(), calculateTotal(), generateOrderId()
│   │
│   ├── types/
│   │   └── Order.ts              # Order interface (couponCode is optional)
│   │
│   └── main.ts                   # entry point: wires all modules together and demonstrates every feature
│
├── dist/                         # compiled JavaScript (created by `tsc`)
├── tsconfig.json                 # target ES2022, module CommonJS, strict true, rootDir src, outDir dist
├── package.json                  # npm scripts + typescript devDependency
└── README.md
```

> The task suggested an `OnlineShopping/` wrapper. The project sits directly in `Day-08-Online-Shopping/` with `src/`, `tsconfig.json` and `package.json` at its root, which is the same clean layout without an extra nested folder.

## Requirements → Implementation

| # | Requirement | Where it is implemented |
|---|-------------|-------------------------|
| 1 | **Abstract class User**: `userId`, `name`, `email`; abstract `displayRole()`; concrete `login()` | `src/models/User.ts` – `export abstract class User`; `login()` creates a session token; `logout()`, `isLoggedIn()`, `getUserId()` helpers included |
| 2 | **Inheritance**: `Customer extends User`, `Admin extends User`, different `displayRole()` | `src/models/Customer.ts`, `src/models/Admin.ts` – both `override displayRole()` with their own message |
| 3 | **Interface** `ProductOperations` implemented in `Admin` | `src/interfaces/ProductOperations.ts`; `Admin implements ProductOperations` with `addProduct()`, `updateProduct()`, `deleteProduct()` and internal `products` list |
| 4 | **Encapsulation** `Product`: private `productId`, `productName`, `price`; getters/setters; price cannot be negative | `src/models/Product.ts` – private fields, `getProductId/getProductName/getPrice` + `setProductName/setPrice`; `setPrice()` throws `Error` for negative or non-finite values; constructor also validates |
| 5 | **Method overloading** `placeOrder()` in three formats | `src/models/Customer.ts` – three overload signatures + one implementation: `placeOrder(productName)`, `placeOrder(productName, quantity)`, `placeOrder(productName, quantity, couponCode)` |
| 6 | **Access specifiers** public / private / protected | `User.ts`: `public name/email`, `protected userId`, `private sessionToken` + `private createSessionToken()`; `Customer.orderHistory` and `Admin.products` are private; `main.ts` section 1 demonstrates them |
| 7 | **Abstraction** | `abstract class User` cannot be instantiated; `displayRole()` has no body in `User` and must be implemented by `Customer` and `Admin` |
| 8 | **Generics** `Storage<T>` with `addItem`, `getItem`, `getAllItems` | `src/generics/Storage.ts`; used as `Storage<Product>`, `Storage<Customer>`, `Storage<Order>` in `main.ts` sections 8–9 |
| 9 | **Namespace** `ShoppingUtils` | `src/utils/ShoppingUtils.ts` – `export namespace ShoppingUtils` with `calculateDiscount()`, `calculateTotal()`, `generateOrderId()` |
| 10 | **Modules** – `export` / `import` across files | Every class/interface/namespace is exported from its own file and imported where needed (`main.ts`, `Admin.ts`, `Customer.ts`, `ProductOperations.ts`) |

### Extra details

- `Product` also has optional `description?` and `category?` properties with getters/setters, and `getDetails()` for display.
- `Order` (`src/types/Order.ts`) is an interface; `Order.couponCode?` and `Product.description?` / `category?` demonstrate optional properties.
- `Customer.viewProducts(products)` prints the catalog maintained by `Admin.getProducts()` (returns a shallow copy, so the internal list cannot be mutated from outside).
- `placeOrder()` validates the product name and quantity and records each order in a private `orderHistory` (read with `getOrderHistory()`). It prints the details for each of the three overload formats.
- `createOrder()` in `main.ts` builds `Order` records using all three `ShoppingUtils` functions: subtotal = `unitPrice × quantity`, `calculateDiscount(gross, percent)` → discount amount, `calculateTotal(unitPrice, quantity, discount)` → payable amount, `generateOrderId()` → `ORD-YYYYMMDD-0001`.
- Coupon codes used in the demo: `SAVE10` → 10%, `WELCOME200` → 5%, `FESTIVE15` → 15% (`COUPON_RATES` in `main.ts`).
- `Storage.getItem()` throws a `RangeError` for an out-of-range index (demonstrated in section 9).

## How to Compile and Run

Prerequisites: Node.js and TypeScript (`tsc`). Verified with **TypeScript 7.1.2** and **Node 26.15.0**.

```bash
cd Day-08-Online-Shopping
tsc -p tsconfig.json          # strict compile: src/ -> dist/
node dist/main.js             # run the application
```

Or with npm scripts:

```bash
npm run build                 # tsc -p tsconfig.json
npm start                     # node dist/main.js
npm run clean                 # removes dist/
```

> **TypeScript 7 note:** TS 7 removed the old `node10` resolver, so `"moduleResolution": "node"` is rejected with `TS5108`. The config below uses `"module": "CommonJS"` (relative imports such as `./models/User` resolve automatically) and the emitted `dist/**/*.js` files run with plain `node` (no `"type": "module"` needed).

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "strict": true,
    "outDir": "dist",
    "rootDir": "src",
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

## Sample Output

Command: `node dist/main.js`

```text
################ ONLINE SHOPPING MANAGEMENT SYSTEM ################

========== 1. Users, Roles and Access Specifiers ==========
[LOGIN] Ananya Rao (ananya.admin@shopsphere.com) logged in. Session token: SESSION-1-ANANYA.ADMIN
[ROLE] Ananya Rao (ID: 1) is an Admin - can add, update, delete and manage products.
[LOGIN] Rahul Sharma (rahul.sharma@example.com) logged in. Session token: SESSION-101-RAHUL.SHARMA
[ROLE] Rahul Sharma (ID: 101) is a Customer - can view products and place orders.
[LOGIN] Sneha Iyer (sneha.iyer@example.com) logged in. Session token: SESSION-102-SNEHA.IYER
[ROLE] Sneha Iyer (ID: 102) is a Customer - can view products and place orders.
[ACCESS] public    -> customer.name = "Rahul Sharma", customer.email = "rahul.sharma@example.com"
[ACCESS] protected -> userId is accessible inside User and its subclasses (used as this.userId in displayRole()); public getUserId() returns 101
[ACCESS] private   -> sessionToken / createSessionToken() are only usable inside User; public isLoggedIn() reports true

========== 2. Admin - Add Products ==========
[ADMIN] Product added: #1001 | Dell Inspiron 15 Laptop | Rs.65000 | Category: Electronics - 15.6-inch FHD, 16 GB RAM, 512 GB SSD
[ADMIN] Product added: #1002 | Samsung Galaxy S24 Smartphone | Rs.32000 | Category: Electronics - 8 GB RAM, 256 GB storage, 50 MP camera
[ADMIN] Product added: #1003 | Wireless Bluetooth Headphones | Rs.2500 | Category: Audio - Active noise cancellation, 30-hour battery
[ADMIN] Product added: #1004 | Lenovo Tab M11 | Rs.18000 | Category: Electronics - 11-inch FHD display, 8 GB RAM
[ADMIN] Product added: #1005 | Portable Bluetooth Speaker | Rs.3999 | Category: Uncategorised
[ADMIN] Duplicate ID check -> trying to add product #1001 again:
[ADMIN] Add failed: product ID 1001 already exists ("Dell Inspiron 15 Laptop").

========== 3. Customer - View Products ==========
[CATALOG] Rahul Sharma is viewing 5 product(s):
  1. #1001 | Dell Inspiron 15 Laptop | Rs.65000 | Category: Electronics - 15.6-inch FHD, 16 GB RAM, 512 GB SSD
  2. #1002 | Samsung Galaxy S24 Smartphone | Rs.32000 | Category: Electronics - 8 GB RAM, 256 GB storage, 50 MP camera
  3. #1003 | Wireless Bluetooth Headphones | Rs.2500 | Category: Audio - Active noise cancellation, 30-hour battery
  4. #1004 | Lenovo Tab M11 | Rs.18000 | Category: Electronics - 11-inch FHD display, 8 GB RAM
  5. #1005 | Portable Bluetooth Speaker | Rs.3999 | Category: Uncategorised

========== 4. Admin - Update Products ==========
[ADMIN] Product updated: ID 1001 | name "Dell Inspiron 15 Laptop" -> "Dell Inspiron 15 (2026 Edition)", price Rs.65000 -> Rs.62000.
[ADMIN] Product updated: ID 1003 | price Rs.2500 -> Rs.2200.
[ADMIN] Update failed for product ID 1002: Invalid price: Rs.-500. Product price cannot be negative.
[ADMIN] Update failed: product ID 9999 was not found.

========== 5. Admin - Delete Product ==========
[ADMIN] Product deleted: #1004 | Lenovo Tab M11.
[ADMIN] Delete failed: product ID 1004 was not found.
[ADMIN] Ananya Rao is managing 4 product(s):
  1. #1001 | Dell Inspiron 15 (2026 Edition) | Rs.62000 | Category: Electronics - 15.6-inch FHD, 16 GB RAM, 512 GB SSD
  2. #1002 | Samsung Galaxy S24 Smartphone | Rs.32000 | Category: Electronics - 8 GB RAM, 256 GB storage, 50 MP camera
  3. #1003 | Wireless Bluetooth Headphones | Rs.2200 | Category: Audio - Active noise cancellation, 30-hour battery
  4. #1005 | Portable Bluetooth Speaker | Rs.3999 | Category: Uncategorised

========== 6. Product Price Validation (Encapsulation) ==========
[VALIDATION] Invalid price: Rs.-750. Product price cannot be negative.
[VALIDATION] Invalid price: Rs.-999. Product price cannot be negative.
[VALIDATION] Invalid product name: product name cannot be empty.
[VALIDATION] Values are unchanged -> Headphones price: Rs.2200, Speaker name: "Portable Bluetooth Speaker".

========== 7. Customer - placeOrder() Method Overloading (3 formats) ==========
Format 1 -> placeOrder(productName)
[ORDER] Rahul Sharma placed an order -> Product: Wireless Bluetooth Headphones, Quantity: 1, Coupon: none.
Format 2 -> placeOrder(productName, quantity)
[ORDER] Rahul Sharma placed an order -> Product: Wireless Bluetooth Headphones, Quantity: 3, Coupon: none.
Format 3 -> placeOrder(productName, quantity, couponCode)
[ORDER] Rahul Sharma placed an order -> Product: Dell Inspiron 15 (2026 Edition), Quantity: 2, Coupon: SAVE10 (applied).
[ORDER] Sneha Iyer placed an order -> Product: Samsung Galaxy S24 Smartphone, Quantity: 1, Coupon: WELCOME200 (applied).
Invalid quantity guard:
[ORDER] Order failed: quantity must be a positive whole number (received 0).
[ORDER HISTORY] Rahul Sharma: 1 x Wireless Bluetooth Headphones | 3 x Wireless Bluetooth Headphones | 2 x Dell Inspiron 15 (2026 Edition) [coupon: SAVE10]
[ORDER HISTORY] Sneha Iyer: 1 x Samsung Galaxy S24 Smartphone [coupon: WELCOME200]

========== 8. Generics - Storage<Product> ==========
[Storage<Product>] 4 product(s) stored.
[Storage<Product>] getItem(0): #1001 | Dell Inspiron 15 (2026 Edition) | Rs.62000 | Category: Electronics - 15.6-inch FHD, 16 GB RAM, 512 GB SSD
  [0] Dell Inspiron 15 (2026 Edition) - Rs.62000
  [1] Samsung Galaxy S24 Smartphone - Rs.32000
  [2] Wireless Bluetooth Headphones - Rs.2200
  [3] Portable Bluetooth Speaker - Rs.3999

========== 9. Generics & Namespace - Storage<Customer>, Storage<Order>, ShoppingUtils ==========
[Storage<Customer>] 2 customer(s) stored.
  [0] #101 Rahul Sharma <rahul.sharma@example.com>
  [1] #102 Sneha Iyer <sneha.iyer@example.com>

Creating orders with ShoppingUtils (calculateDiscount, calculateTotal, generateOrderId):
[ORDER CREATED] ORD-20261229-0001 | Rahul Sharma | 2 x Dell Inspiron 15 (2026 Edition) @ Rs.62000 = Rs.124000 | Coupon: SAVE10 (10%) | Discount: Rs.12400 | Total: Rs.111600
[ORDER CREATED] ORD-20261229-0002 | Rahul Sharma | 3 x Wireless Bluetooth Headphones @ Rs.2200 = Rs.6600 | Coupon: none | Discount: Rs.0 | Total: Rs.6600
[ORDER CREATED] ORD-20261229-0003 | Sneha Iyer | 1 x Samsung Galaxy S24 Smartphone @ Rs.32000 = Rs.32000 | Coupon: WELCOME200 (5%) | Discount: Rs.1600 | Total: Rs.30400
[ORDER CREATED] ORD-20261229-0004 | Sneha Iyer | 2 x Portable Bluetooth Speaker @ Rs.3999 = Rs.7998 | Coupon: FESTIVE15 (15%) | Discount: Rs.1199.7 | Total: Rs.6798.3

[Storage<Order>] 4 order(s) stored.
  [0] ORD-20261229-0001 | Rahul Sharma | 2 x Dell Inspiron 15 (2026 Edition) | Discount Rs.12400 | Total Rs.111600 | Coupon: SAVE10
  [1] ORD-20261229-0002 | Rahul Sharma | 3 x Wireless Bluetooth Headphones | Discount Rs.0 | Total Rs.6600 | Coupon: none
  [2] ORD-20261229-0003 | Sneha Iyer | 1 x Samsung Galaxy S24 Smartphone | Discount Rs.1600 | Total Rs.30400 | Coupon: WELCOME200
  [3] ORD-20261229-0004 | Sneha Iyer | 2 x Portable Bluetooth Speaker | Discount Rs.1199.7 | Total Rs.6798.3 | Coupon: FESTIVE15
[Storage<Order>] getItem(0): ORD-20261229-0001 for Rahul Sharma (total Rs.111600)
[Storage<Order>] Out-of-range check: Storage index 99 is out of range. Available items: 4.

========== 10. ShoppingUtils - Direct Utility Calls ==========
calculateDiscount(5000, 12)   = Rs.600  (12% of Rs.5000)
calculateTotal(1250, 4, 500)  = Rs.4500  (4 x Rs.1250 minus Rs.500 discount)
calculateTotal(1500, 3)       = Rs.4500  (no discount)
generateOrderId("INV")        = INV-20261229-0005  (next sequence number)

========== 11. Session Summary ==========
Admin           : Ananya Rao | logged in: true
Customers       : Rahul Sharma, Sneha Iyer
Products listed : 4
Orders stored   : 4
[LOGOUT] Ananya Rao logged out. Session token cleared.
[LOGOUT] Rahul Sharma logged out. Session token cleared.
[LOGOUT] Sneha Iyer logged out. Session token cleared.
################ END OF ONLINE SHOPPING SESSION ################
```

> Order IDs contain the date on which the program is run (`ORD-20261229-0001` in the run above). The sequence always starts at `0001`, so the suffix is stable across runs.

## Verification

```text
tsc -p tsconfig.json   -> exit code 0 (strict: true, no errors)
node dist/main.js      -> exit code 0, output shown above
```
