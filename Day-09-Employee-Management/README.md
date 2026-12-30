# Day 09 – Employee Management Application (TypeScript Modules, Types & Decorators)

An Employee Management Application written in **TypeScript only** (no JavaScript source, no external runtime libraries).
It demonstrates a strict TypeScript project configuration, ES module `import` / `export` styles, all the required TypeScript types, and all three kinds of TypeScript decorators (**class**, **method** and **property**).

## Project Structure

```text
Day-09-Employee-Management/
│
├── src/
│   ├── models/
│   │   ├── Employee.ts           # @LogClass + @Required + @LogMethod; named export
│   │   ├── Department.ts         # default export; holds employees, average salary, displayDepartment()
│   │   └── Manager.ts            # extends Employee; named export; teamSize, department, conductReview()
│   │
│   ├── services/
│   │   └── EmployeeService.ts    # named + default export; addEmployee(), updateSalary() decorated with @LogMethod
│   │
│   ├── decorators/
│   │   ├── LogClass.ts           # class decorator: logs a message + class name when the class is defined
│   │   ├── LogMethod.ts          # method decorator: logs entry, completion + return value (or failure)
│   │   └── Required.ts           # property decorator: registers required fields; getRequiredFields() reads metadata
│   │
│   ├── types/
│   │   └── EmployeeTypes.ts      # type aliases, unions, function types, interfaces, optional properties
│   │
│   └── main.ts                   # entry point: demonstrates every language feature and decorator
│
├── dist/                         # compiled JavaScript (created by `tsc`)
├── package.json                  # npm scripts + typescript devDependency
├── tsconfig.json                 # strict, experimentalDecorators, rootDir src, outDir dist, target ES2022
└── README.md
```

## Modules – Exports and Imports

| Module | Export style | Imported in `main.ts` (and elsewhere) as |
|--------|--------------|------------------------------------------|
| `src/models/Employee.ts` | **named** `export class Employee` | `import { Employee } from "./models/Employee";` (named import) |
| `src/models/Department.ts` | **default** `export default class Department` | `import Department from "./models/Department";` (default import) |
| `src/models/Manager.ts` | **named** `export class Manager` | `import { Manager } from "./models/Manager";` (named import) |
| `src/services/EmployeeService.ts` | **named** `export class EmployeeService` **and default** `export default EmployeeService` | `import EmployeeService from "./services/EmployeeService";` (default import) |
| `src/decorators/LogClass.ts` | named `export function LogClass` | imported by `Employee.ts` |
| `src/decorators/LogMethod.ts` | named `export function LogMethod` | imported by `Employee.ts` and `EmployeeService.ts` |
| `src/decorators/Required.ts` | named `export function Required`, named `export function getRequiredFields` | `import { Required, getRequiredFields } ...` (multiple named imports from one module) |
| `src/types/EmployeeTypes.ts` | named type exports (`export type`, `export interface`) | `import type { Address, EmployeeFilter, ... } from "./types/EmployeeTypes";` |

`main.ts` pulls classes together from several different modules (model, model, model, service, decorators, types) and uses:
named exports, default exports, named imports, default imports, importing multiple classes from different modules, and type-only imports.

## TypeScript Types Demonstrated (section 1 of the output)

| Type | Example in code |
|------|-----------------|
| Primitive types (`string`, `number`, `boolean`) | `companyName: string`, `financialYear: number`, `isPayrollOpen: boolean` |
| Arrays | `officeLocations: string[]`, `allowedLeaveDays: Array<number>` |
| Objects | `headOffice: Address = { city, state, postalCode }`, `branchOffice = { city, state }` |
| Interfaces | `Address` (with optional `postalCode?`), `EmployeeSummary` (with optional `address?`), `UpdateSalaryResult` (with optional `effectiveFrom?`) |
| Type aliases | `EmploymentStatus`, `SalaryBand`, `SalaryCalculator`, `EmployeeFilter` |
| Union types | `EmploymentStatus = "Active" \| "On Leave" \| "Resigned"`; `SalaryBand = "Junior" \| "Mid" \| "Senior"`; used in `describeStatus()` with an exhaustive `switch` |
| Optional properties | `Address.postalCode?`, `EmployeeSummary.address?`, `UpdateSalaryResult.effectiveFrom?`, `updateSalary(..., effectiveFrom?: string)` |
| Function parameter & return types | `SalaryCalculator = (baseSalary: number, bonusPercent: number) => number`; `calculateBonus`, `salaryBand`, `describeStatus`, `EmployeeFilter` predicate; every method in every class declares parameter and return types |

## Decorators

### 1. Class decorator – `LogClass` (`src/decorators/LogClass.ts`)

```ts
export function LogClass<T extends abstract new (...args: any[]) => any>(target: T): T {
    console.log(`[LogClass] Class decorator executed -> class "${target.name}" has been decorated.`);
    return target;
}
```

Applied to `Employee` in `src/models/Employee.ts`:

```ts
@LogClass
export class Employee { ... }
```

The decorator runs once, when the `Employee` class is defined (at module load time), and logs the class name. Because `Employee` is imported by `main.ts`, the `[LogClass]` message appears before the application banner in the output.

### 2. Method decorator – `LogMethod` (`src/decorators/LogMethod.ts`)

`LogMethod` receives `(target, propertyKey, descriptor)`, keeps a reference to the original method, replaces `descriptor.value` with a wrapper and returns the descriptor.

- The wrapper is a normal `function` (not an arrow function) and calls `originalMethod.apply(this, args)`, so **`this` stays bound to the instance** (for example, `this.employees` inside `EmployeeService.addEmployee()` still works).
- It returns the original method's return value, so **return values are preserved** (`addEmployee()` still returns the `Employee`, `updateSalary()` still returns `UpdateSalaryResult`).
- If the original method throws, the wrapper logs the failure and **re-throws** the same error so `main.ts` can catch it.

Applied to:

- `EmployeeService.addEmployee()` – decorated in `src/services/EmployeeService.ts`
- `EmployeeService.updateSalary()` – decorated in `src/services/EmployeeService.ts`
- `Employee.updateEmail()` – decorated in `src/models/Employee.ts` (extra demonstration)

Example log lines:

```text
[LogMethod] -> Entering updateSalary() with arguments: "EMP-1002", 84500, "2026-10-01"
[LogMethod] <- updateSalary() executed successfully. Return value: {"employeeId":"EMP-1002","name":"Rahul Sharma","previousSalary":78000,"newSalary":84500,"effectiveFrom":"2026-10-01"}
[LogMethod] !! addEmployee() failed: Employee ID EMP-1002 already exists in the company records.
```

### 3. Property decorator – `Required` (`src/decorators/Required.ts`)

```ts
const requiredFields = new WeakMap<Function, string[]>();

export function Required(target: object, propertyKey: string): void {
    const constructor = target.constructor;
    const fields = requiredFields.get(constructor) ?? [];
    if (!fields.includes(propertyKey)) fields.push(propertyKey);
    requiredFields.set(constructor, fields);
    console.log(`[Required] Property decorator registered "${constructor.name}.${propertyKey}" as a required field.`);
}
```

Applied to `Employee.employeeId`, `Employee.name` and `Employee.email`.

**How validation works with modern class fields:** a property decorator runs at class-definition time, before any instance exists, and with ES2022 class fields the fields are created with `[[Define]]` semantics (which would bypass accessor-based validation). Therefore `@Required` does **not** try to validate values directly. Instead it records metadata (in a `WeakMap` keyed by the constructor), and validation happens later against the real instance:

1. `getRequiredFields(instance)` walks the prototype chain and returns the registered names (`Manager` inherits `employeeId, name, email` from `Employee`).
2. `employee.validateRequiredFields()` reads each registered property from the instance, treats `undefined`, `null`, `""` and whitespace-only strings as invalid, logs a `[Validation] FAILED -> ...` message for each problem and returns the list of errors. It also checks that a non-empty email contains a valid `local@domain.tld` format.
3. `EmployeeService.addEmployee()` calls `validateRequiredFields()` and throws an `Error` if there are errors, so invalid employees are never stored. `@LogMethod` logs the failure and `main.ts` catches and prints the error.

Both valid and invalid inputs are demonstrated in the output (section 5: empty `employeeId`, whitespace-only `name`, empty `email`, malformed email, `undefined` employeeId).

> The `undefined` employeeId case uses `undefined as unknown as string` in `main.ts`. TypeScript types are erased at runtime, so a JavaScript caller can still pass `undefined`; this shows why runtime validation with `@Required` is useful even in a strictly typed codebase.

## TypeScript Configuration (`tsconfig.json`)

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "experimentalDecorators": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

- `rootDir: "src"` and `outDir: "dist"` keep sources and compiled output separate (`dist/main.js` is the entry point).
- `strict: true` enables all strict checks; every function, property and method in the project is explicitly typed and the project compiles without errors.
- `experimentalDecorators: true` enables TypeScript's legacy decorator syntax (`@LogClass`, `@LogMethod`, `@Required`), which is emitted as `__decorate` helpers.
- `target: "ES2022"` and `module: "CommonJS"` produce modern JavaScript that runs directly with `node dist/main.js` (no `"type": "module"` needed in `package.json`).
- **TypeScript 7 note:** TS 7 removed the old `node10` resolver, so `"moduleResolution": "node"` fails with `TS5108`. With `"module": "CommonJS"`, relative imports such as `./models/Employee` resolve without specifying `moduleResolution`.

## How to Compile and Run

Prerequisites: Node.js and TypeScript (`tsc`). Verified with **TypeScript 7.1.2** and **Node 26.15.0**.

```bash
cd Day-09-Employee-Management
npx tsc                        # or: tsc -p tsconfig.json   -> compiles src/ into dist/
node dist/main.js              # run the application
```

Or with npm scripts:

```bash
npm run build                  # tsc -p tsconfig.json
npm start                      # node dist/main.js
npm run clean                  # removes dist/
```

The project was created as a standard Node/TypeScript project (`package.json` + `tsconfig.json`); TypeScript is listed in `devDependencies`, and the global `tsc` 7.1.2 was used for the verified build. No `npm install` is required to run it if TypeScript is already installed globally.

## Sample Output

Command: `node dist/main.js`

```text
[Required] Property decorator registered "Employee.employeeId" as a required field.
[Required] Property decorator registered "Employee.name" as a required field.
[Required] Property decorator registered "Employee.email" as a required field.
[LogClass] Class decorator executed -> class "Employee" has been decorated.

################ EMPLOYEE MANAGEMENT APPLICATION ################

========== 1. TypeScript Types ==========
Primitives    -> companyName: "TechNova Solutions" (string), financialYear: 2026 (number), isPayrollOpen: true (boolean)
Arrays        -> officeLocations: [Hyderabad, Bengaluru, Pune], allowedLeaveDays: [12, 18, 24]
Objects       -> headOffice: {"city":"Hyderabad","state":"Telangana","postalCode":"500081"}, branchOffice: {"city":"Pune","state":"Maharashtra"}
Interfaces    -> Sample Employee address city: Hyderabad; Another Sample address: not provided (optional property omitted)
Type aliases  -> status union: "Active" | "On Leave" | "Resigned"; new joiner status: "Active"; salary band of Rs.82000: "Mid"
Function type -> calculateBonus(80000, 12) = Rs.9600
Union usage   -> Active: "currently working", On Leave: "temporarily away", Resigned: "no longer with the company"

========== 2. Departments (default export / default import) ==========
Created departments -> Engineering (DEPT-01, Hyderabad) and Finance (DEPT-02, Pune).

========== 3. Create Employees and Inspect @Required Metadata ==========
[Metadata] @Required fields for Employee        : employeeId, name, email
[Metadata] @Required fields inherited by Manager: employeeId, name, email
[Metadata] Employee's own getRequiredFields()   : employeeId, name, email

========== 4. Add Employees via EmployeeService (@LogMethod on addEmployee) ==========
-- Valid employees --
[LogMethod] -> Entering addEmployee() with arguments: Manager {...}
[Validation] PASSED -> Manager "EMP-1001" has all required fields (employeeId, name, email).
[EmployeeService] Added Ananya Rao (EMP-1001) as Manager with salary Rs.125000.
[LogMethod] <- addEmployee() executed successfully. Return value: Manager {...}
[LogMethod] -> Entering addEmployee() with arguments: Employee {...}
[Validation] PASSED -> Employee "EMP-1002" has all required fields (employeeId, name, email).
[EmployeeService] Added Rahul Sharma (EMP-1002) as Software Engineer with salary Rs.78000.
[LogMethod] <- addEmployee() executed successfully. Return value: Employee {...}
[LogMethod] -> Entering addEmployee() with arguments: Employee {...}
[Validation] PASSED -> Employee "EMP-1003" has all required fields (employeeId, name, email).
[EmployeeService] Added Sneha Iyer (EMP-1003) as QA Engineer with salary Rs.65000.
[LogMethod] <- addEmployee() executed successfully. Return value: Employee {...}
[LogMethod] -> Entering addEmployee() with arguments: Employee {...}
[Validation] PASSED -> Employee "EMP-1004" has all required fields (employeeId, name, email).
[EmployeeService] Added Vikram Singh (EMP-1004) as Financial Analyst with salary Rs.58000.
[LogMethod] <- addEmployee() executed successfully. Return value: Employee {...}
[Department] Ananya Rao (EMP-1001) assigned to Engineering department, Hyderabad.
[Department] Rahul Sharma (EMP-1002) assigned to Engineering department, Hyderabad.
[Department] Sneha Iyer (EMP-1003) assigned to Engineering department, Hyderabad.
[Department] Vikram Singh (EMP-1004) assigned to Finance department, Pune.

-- Duplicate employee ID --
[LogMethod] -> Entering addEmployee() with arguments: Employee {...}
[Validation] PASSED -> Employee "EMP-1002" has all required fields (employeeId, name, email).
[LogMethod] !! addEmployee() failed: Employee ID EMP-1002 already exists in the company records.
[Main] Caught error -> Employee ID EMP-1002 already exists in the company records.

========== 5. @Required Property Validation (invalid inputs) ==========

[Main] Trying to add invalid employee -> id: "", name: "Deepak Verma", email: "deepak.verma@technova.com"
[LogMethod] -> Entering addEmployee() with arguments: Employee {...}
[Validation] FAILED -> Employee.employeeId is empty or whitespace-only. This field is required.
[LogMethod] !! addEmployee() failed: Employee validation failed: employeeId is required.
[Main] Rejected by EmployeeService -> Employee validation failed: employeeId is required.

[Main] Trying to add invalid employee -> id: "EMP-2002", name: "   ", email: "unknown@technova.com"
[LogMethod] -> Entering addEmployee() with arguments: Employee {...}
[Validation] FAILED -> Employee.name is empty or whitespace-only. This field is required.
[LogMethod] !! addEmployee() failed: Employee validation failed: name is required.
[Main] Rejected by EmployeeService -> Employee validation failed: name is required.

[Main] Trying to add invalid employee -> id: "EMP-2003", name: "Meera Nair", email: ""
[LogMethod] -> Entering addEmployee() with arguments: Employee {...}
[Validation] FAILED -> Employee.email is empty or whitespace-only. This field is required.
[LogMethod] !! addEmployee() failed: Employee validation failed: email is required.
[Main] Rejected by EmployeeService -> Employee validation failed: email is required.

[Main] Trying to add invalid employee -> id: "EMP-2004", name: "Arjun Reddy", email: "arjun.reddy(at)technova.com"
[LogMethod] -> Entering addEmployee() with arguments: Employee {...}
[Validation] FAILED -> Employee.email "arjun.reddy(at)technova.com" is not a valid email address.
[LogMethod] !! addEmployee() failed: Employee validation failed: email must be a valid email address.
[Main] Rejected by EmployeeService -> Employee validation failed: email must be a valid email address.

[Main] Trying to add invalid employee -> id: "undefined", name: "Kiran Das", email: "kiran.das@technova.com"
[LogMethod] -> Entering addEmployee() with arguments: Employee {...}
[Validation] FAILED -> Employee.employeeId is missing (undefined/null). This field is required.
[LogMethod] !! addEmployee() failed: Employee validation failed: employeeId is required.
[Main] Rejected by EmployeeService -> Employee validation failed: employeeId is required.

[Main] Employees on record after the invalid attempts: 4

========== 6. Update Salary via EmployeeService (@LogMethod on updateSalary) ==========
[LogMethod] -> Entering updateSalary() with arguments: "EMP-1002", 84500, "2026-10-01"
[EmployeeService] Salary revised for Rahul Sharma (EMP-1002): Rs.78000 -> Rs.84500 effective from 2026-10-01.
[LogMethod] <- updateSalary() executed successfully. Return value: {"employeeId":"EMP-1002","name":"Rahul Sharma","previousSalary":78000,"newSalary":84500,"effectiveFrom":"2026-10-01"}
[Main] Salary revision recorded -> Rahul Sharma (EMP-1002): Rs.78000 -> Rs.84500, effective from 2026-10-01.

-- Valid revision with lowercase ID and no effectiveFrom (optional property omitted) --
[LogMethod] -> Entering updateSalary() with arguments: "emp-1003", 69000
[EmployeeService] Salary revised for Sneha Iyer (EMP-1003): Rs.65000 -> Rs.69000 with immediate effect.
[LogMethod] <- updateSalary() executed successfully. Return value: {"employeeId":"EMP-1003","name":"Sneha Iyer","previousSalary":65000,"newSalary":69000}
[Main] Salary revision recorded -> Sneha Iyer: Rs.65000 -> Rs.69000, effectiveFrom: not specified.

-- Invalid: negative salary --
[LogMethod] -> Entering updateSalary() with arguments: "EMP-1004", -25000
[LogMethod] !! updateSalary() failed: Invalid salary Rs.-25000: salary must be a non-negative number.
[Main] Caught error -> Invalid salary Rs.-25000: salary must be a non-negative number.

-- Invalid: unknown employee ID --
[LogMethod] -> Entering updateSalary() with arguments: "EMP-9999", 90000
[LogMethod] !! updateSalary() failed: Employee with ID EMP-9999 was not found.
[Main] Caught error -> Employee with ID EMP-9999 was not found.

========== 7. Employee.updateEmail() (@LogMethod on Employee) ==========
[LogMethod] -> Entering updateEmail() with arguments: "sneha.iyer@technova.io"
[Employee] Email updated for Sneha Iyer -> sneha.iyer@technova.io
[LogMethod] <- updateEmail() executed successfully. Return value: void
[LogMethod] -> Entering updateEmail() with arguments: "not-an-email"
[LogMethod] !! updateEmail() failed: "not-an-email" is not a valid email address.
[Main] Caught error -> "not-an-email" is not a valid email address.

========== 8. Find, List, Filter and Payroll ==========
[Main] findEmployeeById("EMP-1001") -> EMP-1001 | Ananya Rao | ananya.rao@technova.com | Manager | Active | Salary: Rs.125000 | Team size: 6 | Department: Engineering
[Main] findEmployeeById("EMP-9999") -> not found

-- All employees --
[EmployeeService] 4 employee(s) on record:
  1. EMP-1001 | Ananya Rao | ananya.rao@technova.com | Manager | Active | Salary: Rs.125000 | Team size: 6 | Department: Engineering
  2. EMP-1002 | Rahul Sharma | rahul.sharma@technova.com | Software Engineer | Active | Salary: Rs.84500
  3. EMP-1003 | Sneha Iyer | sneha.iyer@technova.io | QA Engineer | Active | Salary: Rs.69000
  4. EMP-1004 | Vikram Singh | vikram.singh@technova.com | Financial Analyst | On Leave | Salary: Rs.58000

-- Managers only (instanceof Manager) --
  Ananya Rao manages 6 team member(s) in the Engineering department (Hyderabad).

-- High earners (salary >= Rs.70000) using an EmployeeFilter function-type predicate --
  Ananya Rao (Manager) - Rs.125000 - band: Senior
  Rahul Sharma (Software Engineer) - Rs.84500 - band: Mid

-- Employees on leave (union type status === "On Leave") --
  Vikram Singh (EMP-1004) is temporarily away.

========== 9. Department and Manager Usage ==========

[Department] Engineering (DEPT-01) - Hyderabad | 3 employee(s) | Average salary: Rs.92833.33
  1. EMP-1001 | Ananya Rao | ananya.rao@technova.com | Manager | Active | Salary: Rs.125000 | Team size: 6 | Department: Engineering
  2. EMP-1002 | Rahul Sharma | rahul.sharma@technova.com | Software Engineer | Active | Salary: Rs.84500
  3. EMP-1003 | Sneha Iyer | sneha.iyer@technova.io | QA Engineer | Active | Salary: Rs.69000

[Department] Finance (DEPT-02) - Pune | 1 employee(s) | Average salary: Rs.58000
  1. EMP-1004 | Vikram Singh | vikram.singh@technova.com | Financial Analyst | On Leave | Salary: Rs.58000
[Manager] Ananya Rao (Manager of Engineering) is conducting a performance review with Sneha Iyer (EMP-1003).
[Main] Manager summary       -> EMP-1001 | Ananya Rao | ananya.rao@technova.com | Manager | Active | Salary: Rs.125000 | Team size: 6 | Department: Engineering
[Main] Manager.getTeamSummary() -> Ananya Rao manages 6 team member(s) in the Engineering department (Hyderabad).
[Main] getEmployeeCount()    -> Engineering: 3, Finance: 1
[Main] getAverageSalary()    -> Engineering: Rs.92833.33, Finance: Rs.58000
[Main] getEmployees()        -> Engineering: Ananya Rao, Rahul Sharma, Sneha Iyer

========== 10. Payroll Summary ==========
Total monthly payroll of 4 employees: Rs.336500
Estimated annual payroll: Rs.4038000
Bonus for the manager at 12%: Rs.15000
Company: TechNova Solutions | Financial year: 2026 | Payroll open: true
Office locations: Hyderabad | Bengaluru | Pune | Allowed leave days: 12, 18, 24

################ END OF EMPLOYEE MANAGEMENT APPLICATION ################
```

## What the Output Demonstrates

| Output section | Features shown |
|----------------|----------------|
| Lines before the banner | `@Required` property decorators and `@LogClass` class decorator executing when `Employee` is defined |
| 1. TypeScript Types | Primitives, arrays, objects, interfaces, type aliases, unions, optional properties, function parameter/return types |
| 2. Departments | Default export / default import of `Department` |
| 3. Create Employees & Metadata | Named imports of `Employee` and `Manager`; `Manager extends Employee`; inherited `@Required` metadata |
| 4. Add Employees | `@LogMethod` on `addEmployee()` (entry + return value), `@Required` validation success, duplicate ID rejection |
| 5. Invalid Inputs | All `@Required` validation messages (empty, whitespace, missing/`undefined`, malformed email) and service-level rejection via thrown error |
| 6. Update Salary | `@LogMethod` on `updateSalary()`, successful revision with `effectiveFrom`, optional property omitted, negative salary rejected by the `salary` setter, unknown ID rejected |
| 7. Update Email | `@LogMethod` applied to a method inside `Employee` itself; failure path re-throws the error |
| 8. Find / List / Filter / Payroll | `findEmployeeById()`, `listEmployees()`, `instanceof Manager` narrowing, function-type predicate `EmployeeFilter`, union-typed `status` |
| 9. Department & Manager | `addEmployee()` linking, `displayDepartment()`, `getAverageSalary()`, `Manager.conductReview()`, overridden `getSummary()` |
| 10. Payroll Summary | Final totals and values typed in section 1 |

## Verification

```text
tsc -p tsconfig.json   -> exit code 0 (strict: true, experimentalDecorators: true, no errors)
node dist/main.js      -> exit code 0, output shown above
```
