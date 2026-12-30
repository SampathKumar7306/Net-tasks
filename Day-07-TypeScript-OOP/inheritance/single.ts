/**
 * Single Inheritance
 * ------------------
 * Person (base class)  <──  Student (derived class)
 *
 * Only one level of inheritance is involved: Student reuses the properties and
 * methods of Person and adds its own rollNo, course and attendClass().
 */

class Person {
    constructor(public name: string, public age: number) {}

    public displayPerson(): void {
        console.log(`Person   : ${this.name}, Age: ${this.age}`);
    }
}

class Student extends Person {
    constructor(name: string, age: number, public rollNo: number, public course: string) {
        super(name, age); // calls the Person constructor
    }

    public attendClass(): void {
        console.log(`Student  : ${this.name} (Roll No: ${this.rollNo}) is attending the ${this.course} class.`);
    }

    public displayStudent(): void {
        this.displayPerson(); // inherited method from Person
        console.log(`Student  : Roll No: ${this.rollNo}, Course: ${this.course}`);
    }
}

// ------------------------------ Demo ------------------------------
console.log("==== Single Inheritance: Person -> Student ====");

const student = new Student("Aarav Sharma", 20, 101, "B.Tech CSE");

student.displayStudent();
student.attendClass();

// Makes this file a module so each example has its own scope.
export {};
