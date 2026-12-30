/**
 * Multilevel Inheritance
 * ----------------------
 * Diagram: Person -> Student -> GraduateStudent
 *
 * Person has name, age and displayPerson().
 * Student extends Person and adds rollNo, course and attendClass().
 * GraduateStudent extends Student and adds researchTopic, submitThesis() and publishPaper().
 */

class Person {
    constructor(public name: string, public age: number) {}

    public displayPerson(): void {
        console.log(`Name         : ${this.name}`);
        console.log(`Age          : ${this.age}`);
    }
}

class Student extends Person {
    constructor(name: string, age: number, public rollNo: number, public course: string) {
        super(name, age);
    }

    public attendClass(): void {
        console.log(`Class        : ${this.name} (Roll No: ${this.rollNo}) is attending the ${this.course} class.`);
    }
}

class GraduateStudent extends Student {
    constructor(
        name: string,
        age: number,
        rollNo: number,
        course: string,
        public researchTopic: string
    ) {
        super(name, age, rollNo, course);
    }

    public submitThesis(): void {
        console.log(`Thesis       : ${this.name} has submitted the thesis on "${this.researchTopic}".`);
    }

    public publishPaper(): void {
        console.log(`Publication  : ${this.name} has published a research paper on "${this.researchTopic}".`);
    }
}

// ------------------------------ Demo ------------------------------
console.log("==== Multilevel Inheritance: Person -> Student -> GraduateStudent ====");

const graduateStudent = new GraduateStudent(
    "Ananya Verma",
    24,
    201,
    "M.Tech CSE",
    "Federated Learning for Healthcare"
);

// Method inherited from Person (grandparent)
graduateStudent.displayPerson();
// Method inherited from Student (parent)
graduateStudent.attendClass();
// Own property and methods of GraduateStudent
console.log(`Research     : ${graduateStudent.researchTopic}`);
graduateStudent.submitThesis();
graduateStudent.publishPaper();

// Makes this file a module so each example has its own scope.
export {};
