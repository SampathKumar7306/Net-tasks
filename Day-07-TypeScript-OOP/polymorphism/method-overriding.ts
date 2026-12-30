/**
 * Runtime Polymorphism - Method Overriding
 * ----------------------------------------
 * Diagram 1: Online Payment Application
 *   Payment (base) -> UPI (upiId), CreditCard (cardNumber), NetBanking (bankName)
 *   Every subclass overrides pay().
 *   Customer (customerId, name, makePayment()) uses a Payment reference, so the
 *   actual pay() that runs is decided at runtime by the object's real class.
 *
 * Diagram 2: Food Delivery Application
 *   Restaurant (base) -> PizzaRestaurant (pizzaType), BiryaniRestaurant (biriyaniType),
 *                        BurgerRestaurant (burgerType)
 *   Every subclass overrides prepareFood().
 *   Customer (customerId, name, placeOrder()) uses a Restaurant reference.
 *
 * Both diagrams define a class named "Customer" and "Payment"/"Restaurant" style
 * names, so each application lives in its own namespace. This keeps the exact
 * diagram class names without any naming conflict in the same file.
 */

// =====================================================================
// Diagram 1: Online Payment Application
// =====================================================================
namespace OnlinePaymentApp {
    export abstract class Payment {
        constructor(public amount: number) {}

        public abstract pay(): void;
    }

    export class UPI extends Payment {
        constructor(amount: number, public upiId: string) {
            super(amount);
        }

        public override pay(): void {
            console.log(`[UPI] Paid Rs.${this.amount} using UPI ID ${this.upiId}.`);
        }
    }

    export class CreditCard extends Payment {
        constructor(amount: number, public cardNumber: number) {
            super(amount);
        }

        public override pay(): void {
            const lastFour = String(this.cardNumber).slice(-4);
            console.log(`[CreditCard] Paid Rs.${this.amount} using card XXXX-XXXX-XXXX-${lastFour}.`);
        }
    }

    export class NetBanking extends Payment {
        constructor(amount: number, public bankName: string) {
            super(amount);
        }

        public override pay(): void {
            console.log(`[NetBanking] Paid Rs.${this.amount} through ${this.bankName} net banking.`);
        }
    }

    export class Customer {
        constructor(public customerId: number, public name: string) {}

        // Polymorphic method: accepts ANY Payment subclass.
        public makePayment(payment: Payment): void {
            console.log(`Customer ${this.name} (ID: ${this.customerId}) is making a payment of Rs.${payment.amount}...`);
            payment.pay(); // which pay() runs is decided by the runtime object
        }
    }
}

// =====================================================================
// Diagram 2: Food Delivery Application (Swiggy / Zomato style)
// =====================================================================
namespace FoodDeliveryApp {
    export abstract class Restaurant {
        constructor(public restaurantName: string) {}

        public abstract prepareFood(): void;
    }

    export class PizzaRestaurant extends Restaurant {
        constructor(restaurantName: string, public pizzaType: string) {
            super(restaurantName);
        }

        public override prepareFood(): void {
            console.log(`[PizzaRestaurant] ${this.restaurantName} is preparing a ${this.pizzaType} pizza.`);
        }
    }

    export class BiryaniRestaurant extends Restaurant {
        constructor(restaurantName: string, public biriyaniType: string) {
            super(restaurantName);
        }

        public override prepareFood(): void {
            console.log(`[BiryaniRestaurant] ${this.restaurantName} is preparing ${this.biriyaniType} biryani.`);
        }
    }

    export class BurgerRestaurant extends Restaurant {
        constructor(restaurantName: string, public burgerType: string) {
            super(restaurantName);
        }

        public override prepareFood(): void {
            console.log(`[BurgerRestaurant] ${this.restaurantName} is preparing a ${this.burgerType} burger.`);
        }
    }

    export class Customer {
        constructor(public customerId: number, public name: string) {}

        // Polymorphic method: accepts ANY Restaurant subclass.
        public placeOrder(restaurant: Restaurant): void {
            console.log(`Customer ${this.name} (ID: ${this.customerId}) placed an order at ${restaurant.restaurantName}.`);
            restaurant.prepareFood(); // which prepareFood() runs is decided at runtime
        }
    }
}

// =====================================================================
// Demo - Diagram 1: Online Payment Application
// =====================================================================
console.log("==== Runtime Polymorphism - Diagram 1: Online Payment Application ====");

const paymentCustomer = new OnlinePaymentApp.Customer(1001, "Rohan Mehta");

// Upcasting: each subclass object is stored in a base-class (Payment) reference.
const payments: OnlinePaymentApp.Payment[] = [
    new OnlinePaymentApp.UPI(1500, "rohan@okhdfcbank"),
    new OnlinePaymentApp.CreditCard(4200, 4111111111112345),
    new OnlinePaymentApp.NetBanking(2750, "State Bank of India"),
];

for (const payment of payments) {
    paymentCustomer.makePayment(payment);
}

console.log("\n--- Calling pay() through base-class references ---");
for (const payment of payments) {
    console.log(`Reference type: Payment | Runtime object: ${payment.constructor.name}`);
    payment.pay();
}

console.log("\n--- One customer, different payment methods at runtime ---");
paymentCustomer.makePayment(new OnlinePaymentApp.UPI(299, "rohan@ybl"));
paymentCustomer.makePayment(new OnlinePaymentApp.CreditCard(1299, 5111222233334444));

// =====================================================================
// Demo - Diagram 2: Food Delivery Application
// =====================================================================
console.log("\n==== Runtime Polymorphism - Diagram 2: Food Delivery Application ====");

const foodCustomer = new FoodDeliveryApp.Customer(2001, "Sneha Kapoor");

// Upcasting: each subclass object is stored in a base-class (Restaurant) reference.
const restaurants: FoodDeliveryApp.Restaurant[] = [
    new FoodDeliveryApp.PizzaRestaurant("Domino's", "Farmhouse"),
    new FoodDeliveryApp.BiryaniRestaurant("Paradise", "Hyderabadi Chicken Dum"),
    new FoodDeliveryApp.BurgerRestaurant("McDonald's", "Paneer Crispy"),
];

for (const restaurant of restaurants) {
    foodCustomer.placeOrder(restaurant);
}

console.log("\n--- Calling prepareFood() through base-class references ---");
for (const restaurant of restaurants) {
    console.log(`Reference type: Restaurant | Runtime object: ${restaurant.constructor.name}`);
    restaurant.prepareFood();
}

console.log("\n--- Same customer orders different food at runtime ---");
foodCustomer.placeOrder(new FoodDeliveryApp.PizzaRestaurant("Pizza Hut", "Margherita"));
foodCustomer.placeOrder(new FoodDeliveryApp.BurgerRestaurant("Burger King", "Whopper"));

// Makes this file a module so each example has its own scope.
export {};
