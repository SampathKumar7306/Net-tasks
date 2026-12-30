/**
 * Abstract Class: User (Abstraction + Access Specifiers)
 * ------------------------------------------------------
 * - public    : name, email and all public methods -> accessible everywhere.
 * - protected : userId  -> accessible inside User and its subclasses (Customer, Admin).
 * - private   : sessionToken and createSessionToken() -> accessible only inside User.
 * - abstract  : displayRole() -> no implementation here; every subclass MUST
 *               provide its own version. User itself cannot be instantiated.
 */
export abstract class User {
    protected readonly userId: number;   // protected: visible to subclasses
    public name: string;                 // public: visible everywhere
    public email: string;                // public: visible everywhere
    private sessionToken: string | null = null; // private: visible only inside User

    constructor(userId: number, name: string, email: string) {
        this.userId = userId;
        this.name = name;
        this.email = email;
    }

    /** Concrete method shared by every user type. */
    public login(): void {
        if (this.sessionToken !== null) {
            console.log(`[LOGIN] ${this.name} is already logged in.`);
            return;
        }
        this.sessionToken = this.createSessionToken();
        console.log(`[LOGIN] ${this.name} (${this.email}) logged in. Session token: ${this.sessionToken}`);
    }

    public logout(): void {
        if (this.sessionToken === null) {
            console.log(`[LOGOUT] ${this.name} is not logged in.`);
            return;
        }
        this.sessionToken = null;
        console.log(`[LOGOUT] ${this.name} logged out. Session token cleared.`);
    }

    /** Public read-only view of the protected userId. */
    public getUserId(): number {
        return this.userId;
    }

    public isLoggedIn(): boolean {
        return this.sessionToken !== null;
    }

    /** Private helper: only code inside User can call this. */
    private createSessionToken(): string {
        const userPart = this.email.split("@")[0].toUpperCase();
        return `SESSION-${this.userId}-${userPart}`;
    }

    /** Abstract method: forces each subclass to define its own role. */
    public abstract displayRole(): void;
}
