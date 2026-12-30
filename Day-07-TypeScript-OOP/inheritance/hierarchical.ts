/**
 * Hierarchical Inheritance
 * ------------------------
 * Diagram: BankAccount -> SavingsAccount
 *                        -> CurrentAccount
 *
 * One base class (BankAccount) is extended by more than one derived class.
 * BankAccount    : accountNumber, balance, deposit(amount), withdraw(amount)
 * SavingsAccount : interestRate, calculateInterest()
 * CurrentAccount : overdraftLimit, checkOverdraft()
 */

class BankAccount {
    constructor(public accountNumber: number, public balance: number) {}

    public deposit(amount: number): void {
        if (amount <= 0) {
            console.log(`[BankAccount] Deposit failed: amount must be positive (received Rs.${amount}).`);
            return;
        }
        this.balance += amount;
        console.log(`[BankAccount] Deposited Rs.${amount} to A/C ${this.accountNumber}. New balance: Rs.${this.balance}.`);
    }

    public withdraw(amount: number): void {
        if (amount <= 0) {
            console.log(`[BankAccount] Withdrawal failed: amount must be positive (received Rs.${amount}).`);
            return;
        }
        if (amount > this.balance) {
            console.log(`[BankAccount] Withdrawal of Rs.${amount} failed: insufficient balance (Rs.${this.balance}) in A/C ${this.accountNumber}.`);
            return;
        }
        this.balance -= amount;
        console.log(`[BankAccount] Withdrawn Rs.${amount} from A/C ${this.accountNumber}. New balance: Rs.${this.balance}.`);
    }
}

class SavingsAccount extends BankAccount {
    constructor(accountNumber: number, balance: number, public interestRate: number) {
        super(accountNumber, balance);
    }

    public calculateInterest(): number {
        const interest = (this.balance * this.interestRate) / 100;
        console.log(`[SavingsAccount] A/C ${this.accountNumber}: interest @ ${this.interestRate}% on Rs.${this.balance} = Rs.${interest}.`);
        return interest;
    }
}

class CurrentAccount extends BankAccount {
    constructor(accountNumber: number, balance: number, public overdraftLimit: number) {
        super(accountNumber, balance);
    }

    // Current accounts may use an overdraft, so withdraw() is tailored for them.
    public override withdraw(amount: number): void {
        if (amount <= 0) {
            console.log(`[CurrentAccount] Withdrawal failed: amount must be positive (received Rs.${amount}).`);
            return;
        }
        if (amount > this.balance + this.overdraftLimit) {
            console.log(
                `[CurrentAccount] Withdrawal of Rs.${amount} failed: it exceeds balance Rs.${this.balance} + overdraft limit Rs.${this.overdraftLimit}.`
            );
            return;
        }
        this.balance -= amount;
        console.log(`[CurrentAccount] Withdrawn Rs.${amount} from A/C ${this.accountNumber}. New balance: Rs.${this.balance}.`);
    }

    public checkOverdraft(): boolean {
        if (this.balance < 0) {
            console.log(`[CurrentAccount] A/C ${this.accountNumber} is using an overdraft of Rs.${-this.balance} out of the Rs.${this.overdraftLimit} limit.`);
            return true;
        }
        console.log(`[CurrentAccount] A/C ${this.accountNumber} has no overdraft in use. Full overdraft limit of Rs.${this.overdraftLimit} is available.`);
        return false;
    }
}

// ------------------------------ Demo ------------------------------
console.log("==== Hierarchical Inheritance: BankAccount -> SavingsAccount & CurrentAccount ====");

console.log("\n--- SavingsAccount ---");
const savings = new SavingsAccount(1001202501, 50000, 6.5);
savings.deposit(10000);
savings.withdraw(5000);
savings.withdraw(200000); // more than the balance -> rejected by BankAccount.withdraw()
const interest = savings.calculateInterest();
console.log(`Interest earned: Rs.${interest}. Balance after interest credit would be Rs.${savings.balance + interest}.`);

console.log("\n--- CurrentAccount ---");
const current = new CurrentAccount(2001202501, 20000, 25000);
current.checkOverdraft();
current.deposit(5000);
current.withdraw(15000);
current.withdraw(60000); // exceeds balance + overdraft -> rejected
current.withdraw(25000); // uses the overdraft -> balance becomes -Rs.15000
current.checkOverdraft();

// Makes this file a module so each example has its own scope.
export {};
