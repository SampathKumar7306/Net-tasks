# Day 07 – TypeScript OOP: Inheritance & Polymorphism

Implementation of the class diagrams from the **TypeScript – Inheritance & Polymorphism Practical Assignment**.
Every example is written in TypeScript, compiled with `tsc`, and executed with Node.js. No external libraries are used.

## Project Structure

```text
Day-07-TypeScript-OOP/
│
├── inheritance/
│   ├── single.ts               # Single Inheritance (Person -> Student)
│   ├── multilevel.ts           # Multilevel Inheritance (Person -> Student -> GraduateStudent)
│   ├── hierarchical.ts         # Hierarchical Inheritance (BankAccount -> SavingsAccount / CurrentAccount)
│   ├── multiple.ts             # Multiple Inheritance with interfaces (SmartPhone, Payment)
│   └── hybrid.ts               # Hybrid Inheritance (University Management, E-Commerce)
│
├── polymorphism/
│   └── method-overriding.ts    # Runtime Polymorphism (Online Payment, Food Delivery)
│
├── dist/                       # Compiled JavaScript (created by `tsc`)
├── package.json                # npm scripts + typescript devDependency
├── tsconfig.json               # target ES2022, module CommonJS, strict true
└── README.md
```

> `inheritance/single.ts` is included for the **Single Inheritance** item listed in the task, even though the diagram image starts at Multilevel Inheritance.

## Diagram → File Mapping

| # | Topic / Diagram | File | Classes / Interfaces |
|---|-----------------|------|----------------------|
| 1 | Single Inheritance | `inheritance/single.ts` | `Person` → `Student` |
| 2 | Multilevel Inheritance | `inheritance/multilevel.ts` | `Person` (name, age, `displayPerson()`) → `Student` (rollNo, course, `attendClass()`) → `GraduateStudent` (researchTopic, `submitThesis()`, `publishPaper()`) |
| 3 | Hierarchical Inheritance | `inheritance/hierarchical.ts` | `BankAccount` (accountNumber, balance, `deposit()`, `withdraw()`) → `SavingsAccount` (interestRate, `calculateInterest()`) and `CurrentAccount` (overdraftLimit, `checkOverdraft()`) |
| 4 | Multiple Inheritance – Diagram 1: SmartPhone | `inheritance/multiple.ts` | interfaces `Camera` (`takePhoto()`, `recordVideo()`), `MusicPlayer` (`playMusic()`, `stopMusic()`); `SmartPhone implements Camera, MusicPlayer` (brand, `makeCall()`, all interface methods) |
| 5 | Multiple Inheritance – Diagram 2: Payment | `inheritance/multiple.ts` | interfaces `Printable` (`printReceipt()`), `Refundable` (`processRefund()`); `Payment implements Printable, Refundable` (amount, transactionId, `makePayment()`, `printReceipt()`, `processRefund()`) |
| 6 | Hybrid Inheritance – Diagram 1: University Management System | `inheritance/hybrid.ts` | `Person` (name, age, `displayDetails()`) → `Student` (rollNo, `attendClass()`) and `Teacher` (subject, `teach()`); interface `Researcher` (`conductResearch()`); `ResearchStudent extends Student implements Researcher` (researchTopic, `submitThesis()`, `conductResearch()`) |
| 7 | Hybrid Inheritance – Diagram 2: E-Commerce Application | `inheritance/hybrid.ts` | `User` (userId, name, `login()`, `logout()`) → `Customer` (`placeOrder()`, `viewOrders()`) and `Seller` (`addProduct()`, `manageProducts()`); `PremiumCustomer extends Customer` (discount, `applyDiscount()`); interface `Payable` (`makePayment()`); `PremiumBuyer extends PremiumCustomer implements Payable` (membership, `buyProduct()`, `makePayment()`) |
| 8 | Runtime Polymorphism – Diagram 1: Online Payment Application | `polymorphism/method-overriding.ts` (`OnlinePaymentApp` namespace) | `Payment` (amount, `pay()`) → `UPI` (upiId), `CreditCard` (cardNumber), `NetBanking` (bankName), each overriding `pay()`; `Customer` (customerId, name, `makePayment(payment: Payment)`) |
| 9 | Runtime Polymorphism – Diagram 2: Food Delivery Application | `polymorphism/method-overriding.ts` (`FoodDeliveryApp` namespace) | `Restaurant` (restaurantName, `prepareFood()`) → `PizzaRestaurant` (pizzaType), `BiryaniRestaurant` (biriyaniType), `BurgerRestaurant` (burgerType), each overriding `prepareFood()`; `Customer` (customerId, name, `placeOrder(restaurant: Restaurant)`) |

### Notes on the implementation

- **`super()`** is used in every derived-class constructor to initialise the base-class properties.
- **Multiple inheritance** is implemented with **interfaces**: TypeScript classes can `extends` only one class, but a class can `implements` several interfaces (`SmartPhone implements Camera, MusicPlayer`, `Payment implements Printable, Refundable`, `ResearchStudent extends Student implements Researcher`, `PremiumBuyer extends PremiumCustomer implements Payable`).
- **Hybrid inheritance** combines multilevel (`Person → Student → ResearchStudent`, `User → Customer → PremiumCustomer → PremiumBuyer`), hierarchical (`Person → Student / Teacher`, `User → Customer / Seller`) and interface-based multiple inheritance.
- **Runtime polymorphism**: `Payment.pay()` and `Restaurant.prepareFood()` are `abstract` in the base classes and `override`n in every subclass. Objects are upcast to base-class references (`const payments: Payment[]`, `const restaurants: Restaurant[]`, method parameters) and the actual `pay()` / `prepareFood()` is chosen from the object's real class at runtime.
- **`polymorphism/method-overriding.ts`** defines two `Customer` classes (one per diagram). Each diagram lives in its own TypeScript `namespace` (`OnlinePaymentApp`, `FoodDeliveryApp`) so both keep the exact diagram class names without colliding.
- Method parameters (for example `placeOrder(productName: string)`, `makePayment(payment: Payment)`, `withdraw(amount: number)`) carry the data needed for meaningful output; all class, property, interface and method names match the diagrams.
- Each file ends with `export {};` so it is treated as a module with its own scope (no duplicate global `Person` / `Student` names between files).
- `CurrentAccount` overrides `withdraw()` so the overdraft limit is actually usable; `checkOverdraft()` reports whether the account is in overdraft.

## How to Compile and Run

Prerequisites: Node.js and TypeScript (`tsc`). The project was verified with **TypeScript 7.1.2** and **Node 26.15.0**.

```bash
cd Day-07-TypeScript-OOP
tsc -p tsconfig.json                    # compile everything into dist/
node dist/inheritance/single.js
node dist/inheritance/multilevel.js
node dist/inheritance/hierarchical.js
node dist/inheritance/multiple.js
node dist/inheritance/hybrid.js
node dist/polymorphism/method-overriding.js
```

Or with npm scripts (`package.json`):

```bash
npm run build            # tsc -p tsconfig.json
npm run start:single
npm run start:multilevel
npm run start:hierarchical
npm run start:multiple
npm run start:hybrid
npm run start:polymorphism
npm start                # runs all six compiled files one after another
```

> **TypeScript 7 note:** TS 7 removed the old `node10` resolver, so `"moduleResolution": "node"` fails with `TS5108`. The `tsconfig.json` therefore uses `"module": "CommonJS"` without that option and the emitted `dist/**/*.js` files run directly with `node dist/...` (no `type: module` needed).

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "strict": true,
    "outDir": "dist",
    "rootDir": ".",
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true
  },
  "include": ["inheritance/**/*.ts", "polymorphism/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

## Sample Outputs

### 1. `node dist/inheritance/single.js`

```text
==== Single Inheritance: Person -> Student ====
Person   : Aarav Sharma, Age: 20
Student  : Roll No: 101, Course: B.Tech CSE
Student  : Aarav Sharma (Roll No: 101) is attending the B.Tech CSE class.
```

### 2. `node dist/inheritance/multilevel.js`

```text
==== Multilevel Inheritance: Person -> Student -> GraduateStudent ====
Name         : Ananya Verma
Age          : 24
Class        : Ananya Verma (Roll No: 201) is attending the M.Tech CSE class.
Research     : Federated Learning for Healthcare
Thesis       : Ananya Verma has submitted the thesis on "Federated Learning for Healthcare".
Publication  : Ananya Verma has published a research paper on "Federated Learning for Healthcare".
```

### 3. `node dist/inheritance/hierarchical.js`

```text
==== Hierarchical Inheritance: BankAccount -> SavingsAccount & CurrentAccount ====

--- SavingsAccount ---
[BankAccount] Deposited Rs.10000 to A/C 1001202501. New balance: Rs.60000.
[BankAccount] Withdrawn Rs.5000 from A/C 1001202501. New balance: Rs.55000.
[BankAccount] Withdrawal of Rs.200000 failed: insufficient balance (Rs.55000) in A/C 1001202501.
[SavingsAccount] A/C 1001202501: interest @ 6.5% on Rs.55000 = Rs.3575.
Interest earned: Rs.3575. Balance after interest credit would be Rs.58575.

--- CurrentAccount ---
[CurrentAccount] A/C 2001202501 has no overdraft in use. Full overdraft limit of Rs.25000 is available.
[BankAccount] Deposited Rs.5000 to A/C 2001202501. New balance: Rs.25000.
[CurrentAccount] Withdrawn Rs.15000 from A/C 2001202501. New balance: Rs.10000.
[CurrentAccount] Withdrawal of Rs.60000 failed: it exceeds balance Rs.10000 + overdraft limit Rs.25000.
[CurrentAccount] Withdrawn Rs.25000 from A/C 2001202501. New balance: Rs.-15000.
[CurrentAccount] A/C 2001202501 is using an overdraft of Rs.15000 out of the Rs.25000 limit.
```

### 4. `node dist/inheritance/multiple.js`

```text
==== Multiple Inheritance (Diagram 1): SmartPhone implements Camera & MusicPlayer ====
[SmartPhone] Samsung Galaxy S25 is calling +91 98765 43210...
[SmartPhone] Samsung Galaxy S25 is taking a photo at 108 MP.
[SmartPhone] Samsung Galaxy S25 is recording a 4K video.
[SmartPhone] Samsung Galaxy S25 is playing music.
[SmartPhone] Samsung Galaxy S25 stopped the music player.

SmartPhone used as Camera: SmartPhone; as MusicPlayer: SmartPhone.
[SmartPhone] Samsung Galaxy S25 is taking a photo at 108 MP.
[SmartPhone] Samsung Galaxy S25 is playing music.

==== Multiple Inheritance (Diagram 2): Payment implements Printable & Refundable ====
[Payment] Payment of Rs.2499 completed. Transaction ID: TXN20261229001.
[Payment] Receipt -> Transaction: TXN20261229001 | Amount: Rs.2499 | Status: PAID.
[Payment] Refund of Rs.2499 initiated for transaction TXN20261229001.

Payment used as Printable: Payment; as Refundable: Payment.
[Payment] Receipt -> Transaction: TXN20261229001 | Amount: Rs.2499 | Status: PAID.
[Payment] Refund of Rs.2499 initiated for transaction TXN20261229001.
```

### 5. `node dist/inheritance/hybrid.js`

```text
==== Hybrid Inheritance - Diagram 1: University Management System ====
Name   : Dr. Ramesh Iyer, Age: 45
Teacher Dr. Ramesh Iyer is teaching Data Structures.
Name   : Priya Nair, Age: 21
Student Priya Nair (Roll No: 301) is attending the class.
Name   : Karthik Reddy, Age: 26
Student Karthik Reddy (Roll No: 401) is attending the class.
Research topic: Quantum Machine Learning
ResearchStudent Karthik Reddy is conducting research on "Quantum Machine Learning".
ResearchStudent Karthik Reddy has submitted the thesis on "Quantum Machine Learning".
ResearchStudent Karthik Reddy is conducting research on "Quantum Machine Learning".

==== Hybrid Inheritance - Diagram 2: E-Commerce Application ====
User Neha Gupta (ID: 5001) logged in.
Neha Gupta has no orders yet.
Customer Neha Gupta placed an order for "Wireless Mouse".
Neha Gupta's orders (1): Wireless Mouse.
User Balaji Electronics (ID: 6001) logged in.
Seller Balaji Electronics listed a new product: "Noise Cancelling Headphones".
Seller Balaji Electronics listed a new product: "Smart Watch".
Seller Balaji Electronics manages 2 product(s): Noise Cancelling Headphones, Smart Watch.
User Balaji Electronics (ID: 6001) logged out.
User Vikram Singh (ID: 7001) logged in.
PremiumBuyer Vikram Singh (Gold member) is buying "Mechanical Keyboard".
Customer Vikram Singh placed an order for "Mechanical Keyboard".
PremiumCustomer Vikram Singh: 15% discount applied on Rs.4000 -> payable Rs.3400.
PremiumBuyer Vikram Singh (Gold member) completed the payment. Thank you for shopping with us!
Vikram Singh's orders (1): Mechanical Keyboard.
PremiumBuyer Vikram Singh (Gold member) completed the payment. Thank you for shopping with us!
User Vikram Singh (ID: 7001) logged out.
```

### 6. `node dist/polymorphism/method-overriding.js`

```text
==== Runtime Polymorphism - Diagram 1: Online Payment Application ====
Customer Rohan Mehta (ID: 1001) is making a payment of Rs.1500...
[UPI] Paid Rs.1500 using UPI ID rohan@okhdfcbank.
Customer Rohan Mehta (ID: 1001) is making a payment of Rs.4200...
[CreditCard] Paid Rs.4200 using card XXXX-XXXX-XXXX-2345.
Customer Rohan Mehta (ID: 1001) is making a payment of Rs.2750...
[NetBanking] Paid Rs.2750 through State Bank of India net banking.

--- Calling pay() through base-class references ---
Reference type: Payment | Runtime object: UPI
[UPI] Paid Rs.1500 using UPI ID rohan@okhdfcbank.
Reference type: Payment | Runtime object: CreditCard
[CreditCard] Paid Rs.4200 using card XXXX-XXXX-XXXX-2345.
Reference type: Payment | Runtime object: NetBanking
[NetBanking] Paid Rs.2750 through State Bank of India net banking.

--- One customer, different payment methods at runtime ---
Customer Rohan Mehta (ID: 1001) is making a payment of Rs.299...
[UPI] Paid Rs.299 using UPI ID rohan@ybl.
Customer Rohan Mehta (ID: 1001) is making a payment of Rs.1299...
[CreditCard] Paid Rs.1299 using card XXXX-XXXX-XXXX-4444.

==== Runtime Polymorphism - Diagram 2: Food Delivery Application ====
Customer Sneha Kapoor (ID: 2001) placed an order at Domino's.
[PizzaRestaurant] Domino's is preparing a Farmhouse pizza.
Customer Sneha Kapoor (ID: 2001) placed an order at Paradise.
[BiryaniRestaurant] Paradise is preparing Hyderabadi Chicken Dum biryani.
Customer Sneha Kapoor (ID: 2001) placed an order at McDonald's.
[BurgerRestaurant] McDonald's is preparing a Paneer Crispy burger.

--- Calling prepareFood() through base-class references ---
Reference type: Restaurant | Runtime object: PizzaRestaurant
[PizzaRestaurant] Domino's is preparing a Farmhouse pizza.
Reference type: Restaurant | Runtime object: BiryaniRestaurant
[BiryaniRestaurant] Paradise is preparing Hyderabadi Chicken Dum biryani.
Reference type: Restaurant | Runtime object: BurgerRestaurant
[BurgerRestaurant] McDonald's is preparing a Paneer Crispy burger.

--- Same customer orders different food at runtime ---
Customer Sneha Kapoor (ID: 2001) placed an order at Pizza Hut.
[PizzaRestaurant] Pizza Hut is preparing a Margherita pizza.
Customer Sneha Kapoor (ID: 2001) placed an order at Burger King.
[BurgerRestaurant] Burger King is preparing a Whopper burger.
```

## Verification

```text
tsc -p tsconfig.json   -> exit code 0 (no errors, strict mode)
node dist/inheritance/single.js                    -> OK
node dist/inheritance/multilevel.js                -> OK
node dist/inheritance/hierarchical.js              -> OK
node dist/inheritance/multiple.js                  -> OK
node dist/inheritance/hybrid.js                    -> OK
node dist/polymorphism/method-overriding.js        -> OK
```
