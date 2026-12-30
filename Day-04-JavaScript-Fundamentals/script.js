/* ==========================================================================
   STUDENT INFORMATION MANAGEMENT APPLICATION
   Day 04 - JavaScript Fundamentals (Vanilla JavaScript)
   --------------------------------------------------------------------------
   This external file is loaded by index.html.
   Every concept is demonstrated with console.log() using student-related
   examples. Section 3 (hoisting) wraps the let/const Temporal Dead Zone (TDZ)
   examples in try/catch so the rest of the script always runs to completion.

   How to see the output:
     Browser : open index.html -> press F12 -> Console tab -> refresh (F5)
     Node.js : run `node script.js` inside this folder
   ========================================================================== */

"use strict";

/* ##########################################################################
   SECTION 1 : JAVASCRIPT TOKENS
   Tokens are the smallest meaningful building blocks of a JavaScript program:
   identifiers, keywords, literals, operators, separators, comments.
   ########################################################################## */

console.log("============================================================");
console.log("SECTION 1 : JAVASCRIPT TOKENS");
console.log("============================================================");

/* ---------- 1.1 Identifiers -------------------------------------------------
   Names given to variables, functions, objects or classes.
   Rules: start with a letter, _ or $; may contain digits afterwards;
   cannot be a reserved keyword; are case-sensitive (studentName != studentname).
   -------------------------------------------------------------------------- */
const studentName = "Aarav Sharma";                       // letters only
const studentAge = 20;                                    // letters + digits
const _studentRollNo = 101;                               // starts with underscore
const $collegeName = "Sunrise Institute of Technology";   // starts with dollar sign
const totalMarks2026 = 486;                               // digits allowed after first char

console.log("\n[1.1] Identifiers (valid variable names):");
console.log("  studentName      ->", studentName);
console.log("  studentAge       ->", studentAge);
console.log("  _studentRollNo   ->", _studentRollNo);
console.log("  $collegeName     ->", $collegeName);
console.log("  totalMarks2026   ->", totalMarks2026);
console.log("  Identifiers are case-sensitive: 'studentName' and 'studentname' are two different names.");

/* ---------- 1.2 Keywords ---------------------------------------------------
   Reserved words with a fixed meaning in the language. They cannot be used
   as variable names. Many of them are used throughout this script:
   let, const, function, return, if, else, for, typeof, new, try, catch, this.
   Other examples: var, while, do, switch, case, break, continue, class,
   extends, import, export, throw, finally, void, delete, in, of, instanceof.
   -------------------------------------------------------------------------- */
console.log("\n[1.2] Keywords:");
console.log("  Reserved words used in this script: let, const, function, return, if, else, for, typeof, new, try, catch.");
console.log("  Keywords are reserved by the language and cannot be used as identifiers.");

/* ---------- 1.3 Literals ---------------------------------------------------
   Fixed values written directly in the source code.
   -------------------------------------------------------------------------- */
const numericLiteral = 101;                                         // number literal
const stringLiteral = "Computer Science";                           // string literal
const templateLiteral = `Roll No: ${_studentRollNo} - ${studentName}`; // template literal
const booleanLiteral = true;                                        // boolean literal
const nullLiteral = null;                                           // null literal
const arrayLiteral = ["Mathematics", "Physics", "Computer Science"]; // array literal
const objectLiteral = { name: "Aarav Sharma", semester: 5 };        // object literal
const bigintLiteral = 9007199254740993n;                            // BigInt literal

console.log("\n[1.3] Literals (fixed values written directly in code):");
console.log("  Number literal   :", numericLiteral);
console.log("  String literal   :", stringLiteral);
console.log("  Template literal :", templateLiteral);
console.log("  Boolean literal  :", booleanLiteral);
console.log("  Null literal     :", nullLiteral);
console.log("  Array literal    :", arrayLiteral);
console.log("  Object literal   :", objectLiteral);
console.log("  BigInt literal   :", bigintLiteral);

/* ---------- 1.4 Operators --------------------------------------------------
   Symbols that perform operations on values (operands).
   -------------------------------------------------------------------------- */
const mathsMarks = 92;
const physicsMarks = 88;
const chemistryMarks = 95;

// Arithmetic operators: +  -  *  /  %  **
const totalMarks = mathsMarks + physicsMarks + chemistryMarks;
const percentage = (totalMarks / 300) * 100;

console.log("\n[1.4] Operators:");
console.log("  Arithmetic (+ - * / % **):");
console.log(`    Marks -> Maths: ${mathsMarks}, Physics: ${physicsMarks}, Chemistry: ${chemistryMarks}`);
console.log(`    Total = ${mathsMarks} + ${physicsMarks} + ${chemistryMarks} = ${totalMarks}`);
console.log(`    Percentage = (${totalMarks} / 300) * 100 = ${percentage.toFixed(2)}%`);
console.log("    Other arithmetic results -> 95 - 12 =", 95 - 12, "| 20 * 3 =", 20 * 3, "| 300 / 3 =", 300 / 3, "| 17 % 5 =", 17 % 5, "| 2 ** 5 =", 2 ** 5);

// Assignment operators: =  +=  -=  *=  /=  %=
let scholarshipPoints = 10;
scholarshipPoints += 5;   // same as scholarshipPoints = scholarshipPoints + 5
scholarshipPoints -= 2;
scholarshipPoints *= 3;
console.log("  Assignment (= += -= *=): scholarshipPoints after += 5, -= 2, *= 3 is", scholarshipPoints);

// Comparison operators: ==  ===  !=  !==  >  <  >=  <=
console.log("  Comparison (== vs ===):");
console.log("    '20' == 20  ->", "20" == 20, "(loose equality: type conversion happens)");
console.log("    '20' === 20 ->", "20" === 20, "(strict equality: value AND type must match)");
console.log("    20 === 20   ->", 20 === 20, "| 15 != 20 ->", 15 != 20, "| 15 !== '15' ->", 15 !== "15");
console.log("    20 > 18 ->", 20 > 18, "| 20 < 18 ->", 20 < 18, "| 20 >= 20 ->", 20 >= 20, "| 20 <= 19 ->", 20 <= 19);

// Logical operators: && (AND)  || (OR)  ! (NOT)
const isAdult = studentAge >= 18;
const hasPassed = percentage >= 60;
console.log("  Logical (&& || !):");
console.log("    isAdult && hasPassed ->", isAdult && hasPassed, "(both must be true)");
console.log("    studentAge < 18 || hasPassed ->", studentAge < 18 || hasPassed, "(at least one is true)");
console.log("    !isAdult ->", !isAdult, "(negates the boolean value)");

// Unary operators: ++  --  typeof  !
let labAttempts = 5;
console.log("  Unary (++ -- typeof): ++labAttempts ->", ++labAttempts, "| labAttempts-- returns ->", labAttempts--, "| value now ->", labAttempts, "| typeof studentName ->", typeof studentName);

// Ternary operator: condition ? valueIfTrue : valueIfFalse
const resultStatus = hasPassed ? "PASS" : "FAIL";
console.log("  Ternary (condition ? true : false):", resultStatus, "->", `${percentage.toFixed(2)}% is ${hasPassed ? "60% or above" : "below 60%"}`);

// String concatenation operator (+)
console.log("  String operator (+): 'Student: ' + studentName ->", "Student: " + studentName);

/* ---------- 1.5 Separators -------------------------------------------------
   ;  ,  ()  {}  []  :  .  are used to separate, group and structure code.
   -------------------------------------------------------------------------- */
let sepMark1 = 80, sepMark2 = 90, sepMark3 = 70;      // commas separate declarations

function calculateAverage(mark1, mark2, mark3) {       // () parameter list, {} function body
  return (mark1 + mark2 + mark3) / 3;                  // ; ends the statement
}

const markList = [sepMark1, sepMark2, sepMark3];       // [] array, commas separate elements
const averageMark = calculateAverage(markList[0], markList[1], markList[2]); // [] index access

console.log("\n[1.5] Separators (; , () {} []):");
console.log("  markList (comma-separated array literal) ->", markList);
console.log("  calculateAverage(markList[0], markList[1], markList[2]) ->", averageMark.toFixed(2));
console.log("  Each statement above ends with a semicolon (;).");

/* ---------- 1.6 Comments ---------------------------------------------------
   Single-line comments start with //  (this line is one).
   Multi-line comments are wrapped in slash-star ... star-slash.
   Comments are ignored by the JavaScript engine and are only for humans.
   -------------------------------------------------------------------------- */
/*
   Multi-line comment:
   The block below prints a summary line for the student.
   Everything between the opening and closing markers is ignored by JavaScript.
*/
console.log("\n[1.6] Comments:");
console.log("  Single-line (//) and multi-line (/* ... */) comments are ignored by the engine.");

/* ##########################################################################
   SECTION 2 : VARIABLES - var, let and const
   ########################################################################## */

console.log("\n============================================================");
console.log("SECTION 2 : VARIABLES - var, let and const");
console.log("============================================================");

/* ---------- 2.1 var : function-scoped, redeclaration & reassignment allowed ---------- */
var studentCourse = "B.Tech CSE";
console.log("\n[2.1] var:");
console.log("  declared   :", studentCourse);
studentCourse = "B.Tech AI & ML";                 // reassignment is allowed
console.log("  reassigned :", studentCourse);
var studentCourse = "B.Tech Data Science";        // redeclaration in the same scope is allowed
console.log("  redeclared :", studentCourse, "(the old value is overwritten)");

function showVarScope() {
  if (true) {
    var varBatch = "2026 Morning Batch";          // var ignores block scope
  }
  console.log("  var declared inside an if-block is still visible outside it (function-scoped):", varBatch);
}
showVarScope();

/* ---------- 2.2 let : block-scoped, reassignment allowed, redeclaration NOT allowed ---------- */
let studentSemester = 4;
console.log("\n[2.2] let:");
console.log("  declared   :", studentSemester);
studentSemester = 5;                              // reassignment is allowed
console.log("  reassigned :", studentSemester);

let attendanceStatus = "Present";
{
  let attendanceStatus = "Absent (inner block copy)";   // a NEW variable, only inside this block
  console.log("  let inside block  :", attendanceStatus);
}
console.log("  let outside block :", attendanceStatus, "(inner block value did not leak out)");

// Redeclaring a let variable in the same scope is a SyntaxError raised while parsing.
// new Function() compiles its body separately, so we can catch and display the error safely.
try {
  new Function("let clubName = 'Coding Club'; let clubName = 'Robotics Club';");
} catch (error) {
  console.log(`  redeclaration -> ${error.name}: ${error.message}`);
}

/* ---------- 2.3 const : block-scoped, NO reassignment, NO redeclaration ---------- */
const studentCollege = "Sunrise Institute of Technology";
const admissionFee = 45000;
console.log("\n[2.3] const:");
console.log("  declared   :", studentCollege, "| Admission fee: Rs." + admissionFee);

try {
  admissionFee = 50000;                           // reassignment is NOT allowed
} catch (error) {
  console.log(`  reassignment  -> ${error.name}: ${error.message}`);
}

try {
  new Function("const collegeCode = 'SIT'; const collegeCode = 'SIT2';");
} catch (error) {
  console.log(`  redeclaration -> ${error.name}: ${error.message}`);
}

// const locks the binding, not the contents: object properties and array items can still change.
const studentProfile = { name: "Aarav Sharma", semester: 5 };
studentProfile.semester = 6;
console.log("  const object property updated (mutation is allowed):", studentProfile);

// A const declaration must be initialised immediately.
try {
  new Function("const hostelBlock;");
} catch (error) {
  console.log(`  no initialiser -> ${error.name}: ${error.message}`);
}

console.log("\n[2.4] Quick comparison:");
console.log("  Keyword | Scope            | Reassign | Redeclare | Must initialise | Hoisted (TDZ)");
console.log("  --------|------------------|----------|-----------|-----------------|--------------");
console.log("  var     | function         | Yes      | Yes       | No              | Yes (undefined)");
console.log("  let     | block            | Yes      | No        | No              | Yes (TDZ)");
console.log("  const   | block            | No       | No        | Yes             | Yes (TDZ)");

/* ##########################################################################
   SECTION 3 : HOISTING
   Hoisting is JavaScript's behaviour of moving declarations to the top of
   their scope before the code executes. Each type gets its own example.
   ########################################################################## */

console.log("\n============================================================");
console.log("SECTION 3 : HOISTING");
console.log("============================================================");

/* ---------- 3.1 Hoisting with var ------------------------------------------
   The declaration `var hoistedStudentName` is hoisted to the top of the
   function and initialised with undefined. The assignment stays in place.
   -------------------------------------------------------------------------- */
function demonstrateVarHoisting() {
  console.log("\n[3.1] var hoisting:");
  console.log("  Value BEFORE the declaration line:", hoistedStudentName, "(no error, because var is hoisted as undefined)");
  var hoistedStudentName = "Aarav Sharma";
  console.log("  Value AFTER the declaration line :", hoistedStudentName);
}
demonstrateVarHoisting();

/* ---------- 3.2 Hoisting with let (Temporal Dead Zone) ----------------------
   The declaration IS hoisted, but it stays uninitialised in the Temporal
   Dead Zone. Accessing it before the declaration throws a ReferenceError,
   which we catch so the script keeps running.
   -------------------------------------------------------------------------- */
function demonstrateLetHoisting() {
  console.log("\n[3.2] let hoisting (Temporal Dead Zone):");
  try {
    console.log("  Value BEFORE the declaration line:", hoistedStudentBranch);
  } catch (error) {
    console.log(`  Value BEFORE the declaration line -> ${error.name}: ${error.message}`);
  }
  let hoistedStudentBranch = "CSE";
  console.log("  Value AFTER the declaration line :", hoistedStudentBranch);
}
demonstrateLetHoisting();

/* ---------- 3.3 Hoisting with const (Temporal Dead Zone) --------------------
   Same as let: hoisted but not initialised until the declaration is reached,
   so earlier access throws a ReferenceError.
   -------------------------------------------------------------------------- */
function demonstrateConstHoisting() {
  console.log("\n[3.3] const hoisting (Temporal Dead Zone):");
  try {
    console.log("  Value BEFORE the declaration line:", hoistedStudentId);
  } catch (error) {
    console.log(`  Value BEFORE the declaration line -> ${error.name}: ${error.message}`);
  }
  const hoistedStudentId = "STU-2026-101";
  console.log("  Value AFTER the declaration line :", hoistedStudentId);
}
demonstrateConstHoisting();

/* ---------- 3.4 Bonus: function declarations are fully hoisted -------------- */
function demonstrateFunctionHoisting() {
  console.log("\n[3.4] Function declaration hoisting (bonus):");
  console.log("  Calling greetStudent() BEFORE its declaration:", greetStudent("Diya Patel"));
  function greetStudent(name) {
    return `Welcome, ${name}!`;
  }
}
demonstrateFunctionHoisting();

/* ##########################################################################
   SECTION 4 : DATA TYPES
   Number, String, Boolean, Undefined, Null, BigInt, Symbol and Object.
   typeof tells us the type of a value.
   ########################################################################## */

console.log("\n============================================================");
console.log("SECTION 4 : DATA TYPES (with typeof)");
console.log("============================================================");

// 4.1 Number - integers and floating point numbers (both are type "number")
const studentRollNumber = 101;
const studentCgpa = 8.75;
console.log("\n[Number]");
console.log("  studentRollNumber =", studentRollNumber, "| typeof ->", typeof studentRollNumber);
console.log("  studentCgpa       =", studentCgpa, "| typeof ->", typeof studentCgpa);

// 4.2 String - text inside single, double or backtick quotes
const studentFullName = "Aarav Sharma";
const studentEmail = 'aarav.sharma@example.com';
console.log("\n[String]");
console.log("  studentFullName =", studentFullName, "| typeof ->", typeof studentFullName);
console.log("  studentEmail    =", studentEmail, "| typeof ->", typeof studentEmail);
console.log("  Characters in studentFullName:", studentFullName.length);

// 4.3 Boolean - true or false
const isEnrolled = true;
const hasBacklog = false;
console.log("\n[Boolean]");
console.log("  isEnrolled =", isEnrolled, "| typeof ->", typeof isEnrolled);
console.log("  hasBacklog =", hasBacklog, "| typeof ->", typeof hasBacklog);

// 4.4 Undefined - declared but no value assigned yet
let scholarshipAmount;
console.log("\n[Undefined]");
console.log("  let scholarshipAmount; ->", scholarshipAmount, "| typeof ->", typeof scholarshipAmount);

// 4.5 Null - intentional absence of any value
const hostelRoomNumber = null;
console.log("\n[Null]");
console.log("  hostelRoomNumber =", hostelRoomNumber, "| typeof ->", typeof hostelRoomNumber, "(known JavaScript quirk: typeof null is 'object')");
console.log("  hostelRoomNumber === null ->", hostelRoomNumber === null, "(use strict equality to check for null)");

// 4.6 BigInt - whole numbers larger than Number.MAX_SAFE_INTEGER (2^53 - 1)
const nationalScholarshipFund = 123456789012345678901234567890n;
console.log("\n[BigInt]");
console.log("  nationalScholarshipFund =", nationalScholarshipFund, "| typeof ->", typeof nationalScholarshipFund);
console.log("  Number.MAX_SAFE_INTEGER =", Number.MAX_SAFE_INTEGER, "| typeof ->", typeof Number.MAX_SAFE_INTEGER);

// 4.7 Symbol - a unique and immutable value, often used as object keys
const studentIdSymbol = Symbol("studentId");
const anotherStudentIdSymbol = Symbol("studentId");
console.log("\n[Symbol]");
console.log("  studentIdSymbol =", studentIdSymbol, "| typeof ->", typeof studentIdSymbol);
console.log("  Every Symbol is unique: Symbol('studentId') === Symbol('studentId') ->", studentIdSymbol === anotherStudentIdSymbol);

// 4.8 Object - collection of key-value pairs (arrays and null also report "object")
const studentRecord = {
  rollNo: studentRollNumber,
  name: studentFullName,
  age: studentAge,
  isEnrolled: isEnrolled,
  subjects: ["Mathematics", "Physics", "Computer Science"],
  mentor: null
};
console.log("\n[Object]");
console.log("  studentRecord =", studentRecord);
console.log("  typeof studentRecord ->", typeof studentRecord);
console.log("  studentRecord.name ->", studentRecord.name, "| studentRecord['age'] ->", studentRecord["age"]);
console.log("  Array.isArray(studentRecord.subjects) ->", Array.isArray(studentRecord.subjects), "(arrays are special objects)");

// Bonus: functions are objects too, but typeof returns "function"
console.log("\n[Bonus] typeof function ->", typeof calculateAverage);
console.log("\n[Summary of typeof for all 8 required data types]");
console.log("  Number:", typeof studentRollNumber, "| String:", typeof studentFullName, "| Boolean:", typeof isEnrolled, "| Undefined:", typeof scholarshipAmount);
console.log("  Null:", typeof hostelRoomNumber, "| BigInt:", typeof nationalScholarshipFund, "| Symbol:", typeof studentIdSymbol, "| Object:", typeof studentRecord);

/* ##########################################################################
   SECTION 5 : ARRAYS AND ARRAY BUILT-IN FUNCTIONS
   The original roster is frozen so that it can never be changed by accident.
   Every mutating method (push, pop, shift, unshift, splice, reverse, sort)
   is demonstrated on a COPY of the array, and before/after values are printed
   for each method.
   ########################################################################## */

console.log("\n============================================================");
console.log("SECTION 5 : ARRAYS AND ARRAY BUILT-IN FUNCTIONS");
console.log("============================================================");

// Original array with 10 student names. Object.freeze() keeps it read-only.
const originalStudents = Object.freeze([
  "Aarav Sharma",
  "Diya Patel",
  "Vivaan Reddy",
  "Ananya Iyer",
  "Arjun Nair",
  "Ishita Verma",
  "Kabir Singh",
  "Meera Joshi",
  "Rohan Gupta",
  "Saanvi Rao"
]);

console.log("\nOriginal student array (10 names, frozen / read-only):");
console.log("  originalStudents =", [...originalStudents]);
console.log("  Length           =", originalStudents.length);

/* ---------- 5.1 push() : adds one or more elements to the END, returns new length ---------- */
console.log("\n--- push() : adds an element to the END of the array ---");
const pushStudents = [...originalStudents];
console.log("  Before :", pushStudents);
const newLengthAfterPush = pushStudents.push("Advik Mehta");
console.log("  push('Advik Mehta') returned (new length):", newLengthAfterPush);
console.log("  After  :", pushStudents);

/* ---------- 5.2 pop() : removes the LAST element, returns the removed element ---------- */
console.log("\n--- pop() : removes the LAST element of the array ---");
const popStudents = [...originalStudents];
console.log("  Before :", popStudents);
const removedByPop = popStudents.pop();
console.log("  pop() returned (removed element):", removedByPop);
console.log("  After  :", popStudents);

/* ---------- 5.3 shift() : removes the FIRST element, returns the removed element ---------- */
console.log("\n--- shift() : removes the FIRST element of the array ---");
const shiftStudents = [...originalStudents];
console.log("  Before :", shiftStudents);
const removedByShift = shiftStudents.shift();
console.log("  shift() returned (removed element):", removedByShift);
console.log("  After  :", shiftStudents);

/* ---------- 5.4 unshift() : adds element(s) to the START, returns new length ---------- */
console.log("\n--- unshift() : adds an element to the START of the array ---");
const unshiftStudents = [...originalStudents];
console.log("  Before :", unshiftStudents);
const newLengthAfterUnshift = unshiftStudents.unshift("Zoya Khan");
console.log("  unshift('Zoya Khan') returned (new length):", newLengthAfterUnshift);
console.log("  After  :", unshiftStudents);

/* ---------- 5.5 slice() : copies a part of the array (end index excluded); does NOT mutate ---------- */
console.log("\n--- slice() : returns a shallow copy of a portion [start, end) without changing the original ---");
const sliceStudents = [...originalStudents];
console.log("  Before                :", sliceStudents);
const slicedStudents = sliceStudents.slice(2, 5);
console.log("  slice(2, 5) returned  :", slicedStudents, "(indices 2, 3 and 4)");
console.log("  After (unchanged)     :", sliceStudents);

/* ---------- 5.6 splice() : removes / replaces / inserts elements IN PLACE; returns removed items ---------- */
console.log("\n--- splice() : changes the array in place (remove 2 students at index 3 and insert 2 new ones) ---");
const spliceStudents = [...originalStudents];
console.log("  Before :", spliceStudents);
const removedBySplice = spliceStudents.splice(3, 2, "Reyansh Kapoor", "Tara Menon");
console.log("  splice(3, 2, 'Reyansh Kapoor', 'Tara Menon') returned (removed items):", removedBySplice);
console.log("  After  :", spliceStudents);

/* ---------- 5.7 indexOf() : returns the first index of a value, or -1 when not found ---------- */
console.log("\n--- indexOf() : finds the position of a student in the array ---");
console.log("  Array                          :", [...originalStudents]);
console.log("  indexOf('Meera Joshi')         :", originalStudents.indexOf("Meera Joshi"));
console.log("  indexOf('Kabir Singh')         :", originalStudents.indexOf("Kabir Singh"));
console.log("  indexOf('Rohan Gupta', 8)      :", originalStudents.indexOf("Rohan Gupta", 8), "(search starts from index 8)");
console.log("  indexOf('Unknown Student')     :", originalStudents.indexOf("Unknown Student"), "(-1 means not found)");

/* ---------- 5.8 includes() : returns true if the array contains a value, otherwise false ---------- */
console.log("\n--- includes() : checks whether a student exists in the array (true / false) ---");
console.log("  includes('Kabir Singh')        :", originalStudents.includes("Kabir Singh"));
console.log("  includes('Kabir')              :", originalStudents.includes("Kabir"), "(partial match returns false)");
console.log("  includes('Unknown Student')    :", originalStudents.includes("Unknown Student"));
console.log("  includes('Diya Patel', 1)      :", originalStudents.includes("Diya Patel", 1), "(search starts from index 1, Diya is at index 1)");

/* ---------- 5.9 join() : joins all elements into a string using a separator (default is a comma) ---------- */
console.log("\n--- join() : converts the array into a single string ---");
console.log("  join(' | ') :", originalStudents.join(" | "));
console.log("  join(', ')  :", originalStudents.join(", "));
console.log("  join('')    :", originalStudents.join(""), "(nothing between names, just for demonstration)");

/* ---------- 5.10 concat() : returns a NEW array combining arrays; does NOT mutate ---------- */
console.log("\n--- concat() : merges two arrays into a new array ---");
const newAdmissions = ["Advik Mehta", "Zoya Khan", "Neel Chatterjee"];
console.log("  originalStudents        :", [...originalStudents]);
console.log("  newAdmissions           :", newAdmissions);
const mergedStudents = originalStudents.concat(newAdmissions);
console.log("  concat() returned       :", mergedStudents);
console.log("  Length after concat     :", mergedStudents.length);
console.log("  originalStudents length :", originalStudents.length, "(still 10, concat did not change it)");

/* ---------- 5.11 reverse() : reverses the order IN PLACE; demonstrated on a copy ---------- */
console.log("\n--- reverse() : reverses the order of elements (mutates the array) ---");
const reverseStudents = [...originalStudents];
console.log("  Before :", reverseStudents);
reverseStudents.reverse();
console.log("  After  :", reverseStudents);
console.log("  originalStudents (untouched):", [...originalStudents]);

/* ---------- 5.12 sort() : sorts IN PLACE (default = ascending, compares as strings); demonstrated on a copy ---------- */
console.log("\n--- sort() : arranges elements in order (mutates the array) ---");
const sortStudents = [...originalStudents];
console.log("  Before                       :", sortStudents);
sortStudents.sort();
console.log("  After sort() [A to Z]        :", sortStudents);
sortStudents.sort((first, second) => second.localeCompare(first));
console.log("  After sort() [Z to A]        :", sortStudents, "(custom comparator)");

// sort() on numbers should always use a comparator, otherwise values are compared as text.
const examScores = [78, 95, 62, 88, 71];
const sortedScores = [...examScores].sort((a, b) => a - b);
console.log("  Numeric sort [ascending]     : [78, 95, 62, 88, 71] ->", sortedScores);

/* ---------- 5.13 forEach() : runs a callback for every element; returns undefined ---------- */
console.log("\n--- forEach() : executes a function once for each student ---");
console.log("  Roll list:");
originalStudents.forEach((name, index) => {
  console.log(`    ${index + 1}. ${name}`);
});

/* ---------- 5.14 map() : creates a NEW array by transforming every element ---------- */
console.log("\n--- map() : transforms every student into an ID-card object (new array, same length) ---");
const studentIdCards = originalStudents.map((name, index) => {
  return {
    studentId: `STU-2026-${String(index + 101)}`,
    name: name,
    email: `${name.toLowerCase().replace(/\s+/g, ".")}@student.sunrise.edu`
  };
});
studentIdCards.forEach((card) => {
  console.log(`    ${card.studentId} | ${card.name} | ${card.email}`);
});
console.log("  Mapped array length:", studentIdCards.length, "| originalStudents length:", originalStudents.length);

/* ---------- 5.15 filter() : creates a NEW array with only the elements that pass a test ---------- */
console.log("\n--- filter() : keeps only the students who satisfy a condition (new array) ---");
const namesStartingWithA = originalStudents.filter((name) => name.startsWith("A"));
console.log("  Students whose name starts with 'A':", namesStartingWithA, "| count:", namesStartingWithA.length);

const longNames = originalStudents.filter((name) => name.replace(" ", "").length >= 11);
console.log("  Students with at least 11 letters (excluding the space):", longNames, "| count:", longNames.length);

/* ---------- 5.16 find() : returns the FIRST element that passes a test, or undefined ---------- */
console.log("\n--- find() : returns the first matching student, or undefined when nobody matches ---");
const firstStudentStartingWithM = originalStudents.find((name) => name.startsWith("M"));
console.log("  First student whose name starts with 'M':", firstStudentStartingWithM);
const firstStudentWithShortName = originalStudents.find((name) => name.split(" ")[0].length <= 4);
console.log("  First student whose first name has 4 or fewer letters:", firstStudentWithShortName);
const missingStudent = originalStudents.find((name) => name.startsWith("Z"));
console.log("  find() for a name starting with 'Z' (not present):", missingStudent, "-> typeof:", typeof missingStudent);

/* ---------- 5.17 Final check: the original array is still unchanged ---------- */
console.log("\n--- Final check: originalStudents must still contain the same 10 names in the same order ---");
console.log("  originalStudents =", [...originalStudents]);
console.log("  Length           =", originalStudents.length);
console.log(
  "  Unchanged after every operation ->",
  originalStudents.length === 10 && originalStudents.join("|") === "Aarav Sharma|Diya Patel|Vivaan Reddy|Ananya Iyer|Arjun Nair|Ishita Verma|Kabir Singh|Meera Joshi|Rohan Gupta|Saanvi Rao"
);

console.log("\n============================================================");
console.log("ALL SECTIONS EXECUTED SUCCESSFULLY");
console.log("Tokens | Variables | Hoisting | Data Types | Array Methods");
console.log("============================================================");
