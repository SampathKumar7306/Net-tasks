/**
 * Multiple Inheritance using Interfaces
 * -------------------------------------
 * TypeScript classes can extend only ONE class, but a class can implement
 * MULTIPLE interfaces. That is how "multiple inheritance" is achieved.
 *
 * Diagram 1: SmartPhone implements Camera and MusicPlayer
 *   Camera      (interface): takePhoto(), recordVideo()
 *   MusicPlayer (interface): playMusic(), stopMusic()
 *   SmartPhone  (class)    : brand, makeCall(), takePhoto(), recordVideo(), playMusic(), stopMusic()
 *
 * Diagram 2: Payment implements Printable and Refundable
 *   Printable  (interface): printReceipt()
 *   Refundable (interface): processRefund()
 *   Payment    (class)    : amount, transactionId, makePayment(), printReceipt(), processRefund()
 */

// ------------------------- Diagram 1: SmartPhone -------------------------
interface Camera {
    takePhoto(): void;
    recordVideo(): void;
}

interface MusicPlayer {
    playMusic(): void;
    stopMusic(): void;
}

class SmartPhone implements Camera, MusicPlayer {
    constructor(public brand: string) {}

    public makeCall(number: string): void {
        console.log(`[SmartPhone] ${this.brand} is calling ${number}...`);
    }

    public takePhoto(): void {
        console.log(`[SmartPhone] ${this.brand} is taking a photo at 108 MP.`);
    }

    public recordVideo(): void {
        console.log(`[SmartPhone] ${this.brand} is recording a 4K video.`);
    }

    public playMusic(): void {
        console.log(`[SmartPhone] ${this.brand} is playing music.`);
    }

    public stopMusic(): void {
        console.log(`[SmartPhone] ${this.brand} stopped the music player.`);
    }
}

// ------------------------- Diagram 2: Payment -------------------------
interface Printable {
    printReceipt(): void;
}

interface Refundable {
    processRefund(): void;
}

class Payment implements Printable, Refundable {
    constructor(public amount: number, public transactionId: string) {}

    public makePayment(): void {
        console.log(`[Payment] Payment of Rs.${this.amount} completed. Transaction ID: ${this.transactionId}.`);
    }

    public printReceipt(): void {
        console.log(`[Payment] Receipt -> Transaction: ${this.transactionId} | Amount: Rs.${this.amount} | Status: PAID.`);
    }

    public processRefund(): void {
        console.log(`[Payment] Refund of Rs.${this.amount} initiated for transaction ${this.transactionId}.`);
    }
}

// ------------------------------ Demo ------------------------------
console.log("==== Multiple Inheritance (Diagram 1): SmartPhone implements Camera & MusicPlayer ====");

const phone = new SmartPhone("Samsung Galaxy S25");
phone.makeCall("+91 98765 43210");
phone.takePhoto();
phone.recordVideo();
phone.playMusic();
phone.stopMusic();

// Store the same object through each interface type to show both "is-a" roles.
const camera: Camera = phone;
const musicPlayer: MusicPlayer = phone;
console.log(`\nSmartPhone used as Camera: ${camera.constructor.name}; as MusicPlayer: ${musicPlayer.constructor.name}.`);
camera.takePhoto();
musicPlayer.playMusic();

console.log("\n==== Multiple Inheritance (Diagram 2): Payment implements Printable & Refundable ====");

const payment = new Payment(2499, "TXN20261229001");
payment.makePayment();
payment.printReceipt();
payment.processRefund();

const printable: Printable = payment;
const refundable: Refundable = payment;
console.log(`\nPayment used as Printable: ${printable.constructor.name}; as Refundable: ${refundable.constructor.name}.`);
printable.printReceipt();
refundable.processRefund();

// Makes this file a module so each example has its own scope.
export {};
