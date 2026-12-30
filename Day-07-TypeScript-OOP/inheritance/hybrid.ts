/**
 * Hybrid Inheritance
 * ------------------
 * Hybrid inheritance mixes multilevel + hierarchical inheritance and interfaces.
 *
 * Diagram 1: University Management System
 *   Person (base) -> Student (rollNo, attendClass())
 *                 -> Teacher (subject, teach())
 *   Researcher (interface): conductResearch()
 *   ResearchStudent extends Student implements Researcher
 *       (researchTopic, submitThesis(), conductResearch())
 *
 * Diagram 2: E-Commerce Application
 *   User -> Customer -> PremiumCustomer -> PremiumBuyer implements Payable
 *        -> Seller
 *   Payable (interface): makePayment()
 */

// =====================================================================
// Diagram 1: University Management System
// =====================================================================

class Person {
    constructor(public name: string, public age: number) {}

    public displayDetails(): void {
        console.log(`Name   : ${this.name}, Age: ${this.age}`);
    }
}

class Student extends Person {
    constructor(name: string, age: number, public rollNo: number) {
        super(name, age);
    }

    public attendClass(): void {
        console.log(`Student ${this.name} (Roll No: ${this.rollNo}) is attending the class.`);
    }
}

class Teacher extends Person {
    constructor(name: string, age: number, public subject: string) {
        super(name, age);
    }

    public teach(): void {
        console.log(`Teacher ${this.name} is teaching ${this.subject}.`);
    }
}

interface Researcher {
    conductResearch(): void;
}

class ResearchStudent extends Student implements Researcher {
    constructor(name: string, age: number, rollNo: number, public researchTopic: string) {
        super(name, age, rollNo);
    }

    public conductResearch(): void {
        console.log(`ResearchStudent ${this.name} is conducting research on "${this.researchTopic}".`);
    }

    public submitThesis(): void {
        console.log(`ResearchStudent ${this.name} has submitted the thesis on "${this.researchTopic}".`);
    }
}

// =====================================================================
// Diagram 2: E-Commerce Application
// =====================================================================

class User {
    constructor(public userId: number, public name: string) {}

    public login(): void {
        console.log(`User ${this.name} (ID: ${this.userId}) logged in.`);
    }

    public logout(): void {
        console.log(`User ${this.name} (ID: ${this.userId}) logged out.`);
    }
}

class Customer extends User {
    private orders: string[] = [];

    public placeOrder(productName: string): void {
        this.orders.push(productName);
        console.log(`Customer ${this.name} placed an order for "${productName}".`);
    }

    public viewOrders(): void {
        if (this.orders.length === 0) {
            console.log(`${this.name} has no orders yet.`);
            return;
        }
        console.log(`${this.name}'s orders (${this.orders.length}): ${this.orders.join(", ")}.`);
    }
}

class Seller extends User {
    private products: string[] = [];

    public addProduct(productName: string): void {
        this.products.push(productName);
        console.log(`Seller ${this.name} listed a new product: "${productName}".`);
    }

    public manageProducts(): void {
        console.log(`Seller ${this.name} manages ${this.products.length} product(s): ${this.products.join(", ") || "(none)"}.`);
    }
}

class PremiumCustomer extends Customer {
    constructor(userId: number, name: string, public discount: number) {
        super(userId, name);
    }

    public applyDiscount(amount: number): number {
        const discountedAmount = amount - (amount * this.discount) / 100;
        console.log(`PremiumCustomer ${this.name}: ${this.discount}% discount applied on Rs.${amount} -> payable Rs.${discountedAmount}.`);
        return discountedAmount;
    }
}

interface Payable {
    makePayment(): void;
}

class PremiumBuyer extends PremiumCustomer implements Payable {
    constructor(userId: number, name: string, discount: number, public membership: string) {
        super(userId, name, discount);
    }

    public buyProduct(productName: string): void {
        console.log(`PremiumBuyer ${this.name} (${this.membership} member) is buying "${productName}".`);
        this.placeOrder(productName); // inherited from Customer
    }

    public makePayment(): void {
        console.log(`PremiumBuyer ${this.name} (${this.membership} member) completed the payment. Thank you for shopping with us!`);
    }
}

// =====================================================================
// Demo
// =====================================================================
console.log("==== Hybrid Inheritance - Diagram 1: University Management System ====");

const professor = new Teacher("Dr. Ramesh Iyer", 45, "Data Structures");
professor.displayDetails(); // inherited from Person
professor.teach();

const student = new Student("Priya Nair", 21, 301);
student.displayDetails();
student.attendClass();

const researchStudent = new ResearchStudent("Karthik Reddy", 26, 401, "Quantum Machine Learning");
researchStudent.displayDetails(); // Person
researchStudent.attendClass();    // Student
console.log(`Research topic: ${researchStudent.researchTopic}`);
researchStudent.conductResearch(); // Researcher interface
researchStudent.submitThesis();    // ResearchStudent
const researcher: Researcher = researchStudent;
researcher.conductResearch();

console.log("\n==== Hybrid Inheritance - Diagram 2: E-Commerce Application ====");

const customer = new Customer(5001, "Neha Gupta");
customer.login();
customer.viewOrders();
customer.placeOrder("Wireless Mouse");
customer.viewOrders();

const seller = new Seller(6001, "Balaji Electronics");
seller.login();
seller.addProduct("Noise Cancelling Headphones");
seller.addProduct("Smart Watch");
seller.manageProducts();
seller.logout();

const premiumBuyer = new PremiumBuyer(7001, "Vikram Singh", 15, "Gold");
premiumBuyer.login(); // User
premiumBuyer.buyProduct("Mechanical Keyboard"); // PremiumBuyer -> Customer.placeOrder()
premiumBuyer.applyDiscount(4000); // inherited from PremiumCustomer
premiumBuyer.makePayment();       // Payable interface
premiumBuyer.viewOrders();        // inherited from Customer
const payable: Payable = premiumBuyer;
payable.makePayment();
premiumBuyer.logout(); // User

// Makes this file a module so each example has its own scope.
export {};
