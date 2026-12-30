/**
 * main.ts - Employee Management Application (entry point)
 * -------------------------------------------------------
 * Import styles used in this file:
 *   import EmployeeService from "./services/EmployeeService"; // default import
 *   import Department from "./models/Department";             // default import
 *   import { Employee } from "./models/Employee";             // named import
 *   import { Manager } from "./models/Manager";               // named import
 *   import { getRequiredFields } from "./decorators/Required";// named import
 *   import type { ... } from "./types/EmployeeTypes";         // named type imports
 *
 * Note: decorators execute when the modules are first loaded, so the first
 * lines printed by the program come from @Required and @LogClass on Employee.
 */
import EmployeeService from "./services/EmployeeService";
import { Employee } from "./models/Employee";
import Department from "./models/Department";
import { Manager } from "./models/Manager";
import { getRequiredFields } from "./decorators/Required";
import type {
    Address,
    EmployeeFilter,
    EmployeeSummary,
    EmploymentStatus,
    SalaryBand,
    SalaryCalculator,
    UpdateSalaryResult,
} from "./types/EmployeeTypes";

console.log("\n################ EMPLOYEE MANAGEMENT APPLICATION ################");

// =====================================================================
// 1. TypeScript types
// =====================================================================
console.log("\n========== 1. TypeScript Types ==========");

// Primitive types: string, number, boolean
const companyName: string = "TechNova Solutions";
const financialYear: number = 2026;
const isPayrollOpen: boolean = true;
console.log(
    `Primitives    -> companyName: "${companyName}" (string), financialYear: ${financialYear} (number), isPayrollOpen: ${isPayrollOpen} (boolean)`
);

// Arrays
const officeLocations: string[] = ["Hyderabad", "Bengaluru", "Pune"];
const allowedLeaveDays: Array<number> = [12, 18, 24];
console.log(`Arrays        -> officeLocations: [${officeLocations.join(", ")}], allowedLeaveDays: [${allowedLeaveDays.join(", ")}]`);

// Objects typed with the Address interface (postalCode is optional)
const headOffice: Address = { city: "Hyderabad", state: "Telangana", postalCode: "500081" };
const branchOffice: Address = { city: "Pune", state: "Maharashtra" }; // postalCode omitted
console.log(`Objects       -> headOffice: ${JSON.stringify(headOffice)}, branchOffice: ${JSON.stringify(branchOffice)}`);

// Interfaces with optional properties
const sampleSummaryWithAddress: EmployeeSummary = {
    employeeId: "EMP-0000",
    name: "Sample Employee",
    department: "Engineering",
    role: "Software Engineer",
    status: "Active",
    address: headOffice,
};
const sampleSummaryWithoutAddress: EmployeeSummary = {
    employeeId: "EMP-0001",
    name: "Another Sample",
    department: "Finance",
    role: "Financial Analyst",
    status: "On Leave",
};
console.log(
    `Interfaces    -> ${sampleSummaryWithAddress.name} address city: ${sampleSummaryWithAddress.address?.city}; ${sampleSummaryWithoutAddress.name} address: ${
        sampleSummaryWithoutAddress.address?.city ?? "not provided (optional property omitted)"
    }`
);

// Type aliases + union types
const statusOnJoining: EmploymentStatus = "Active";
const salaryBand = (salary: number): SalaryBand => {
    if (salary < 50000) {
        return "Junior";
    }
    if (salary < 90000) {
        return "Mid";
    }
    return "Senior";
};
const bandForDemo: SalaryBand = salaryBand(82000);
console.log(`Type aliases  -> status union: "Active" | "On Leave" | "Resigned"; new joiner status: "${statusOnJoining}"; salary band of Rs.82000: "${bandForDemo}"`);

// Function with typed parameters and a typed return value
const calculateBonus: SalaryCalculator = (baseSalary: number, bonusPercent: number): number => {
    return Math.round(((baseSalary * bonusPercent) / 100 + Number.EPSILON) * 100) / 100;
};
console.log(`Function type -> calculateBonus(80000, 12) = Rs.${calculateBonus(80000, 12)}`);

// Union type used in an exhaustive function
const describeStatus = (status: EmploymentStatus): string => {
    switch (status) {
        case "Active":
            return "currently working";
        case "On Leave":
            return "temporarily away";
        case "Resigned":
            return "no longer with the company";
        default: {
            const unreachable: never = status;
            return `unknown status: ${String(unreachable)}`;
        }
    }
};
console.log(
    `Union usage   -> Active: "${describeStatus("Active")}", On Leave: "${describeStatus("On Leave")}", Resigned: "${describeStatus("Resigned")}"`
);

// =====================================================================
// 2. Departments (default export / default import)
// =====================================================================
console.log("\n========== 2. Departments (default export / default import) ==========");
const engineering = new Department("DEPT-01", "Engineering", "Hyderabad");
const finance = new Department("DEPT-02", "Finance", "Pune");
console.log(
    `Created departments -> ${engineering.name} (${engineering.departmentId}, ${engineering.location}) and ${finance.name} (${finance.departmentId}, ${finance.location}).`
);

// =====================================================================
// 3. Employees, Manager and @Required metadata
// =====================================================================
console.log("\n========== 3. Create Employees and Inspect @Required Metadata ==========");
const manager = new Manager("EMP-1001", "Ananya Rao", "ananya.rao@technova.com", 125000, engineering, 6);
const developer = new Employee("EMP-1002", "Rahul Sharma", "rahul.sharma@technova.com", 78000, "Software Engineer");
const tester = new Employee("EMP-1003", "Sneha Iyer", "sneha.iyer@technova.com", 65000, "QA Engineer");
const analyst = new Employee("EMP-1004", "Vikram Singh", "vikram.singh@technova.com", 58000, "Financial Analyst");
analyst.status = "On Leave";

console.log(`[Metadata] @Required fields for Employee        : ${getRequiredFields(developer).join(", ")}`);
console.log(`[Metadata] @Required fields inherited by Manager: ${getRequiredFields(manager).join(", ")}`);
console.log(`[Metadata] Employee's own getRequiredFields()   : ${developer.getRequiredFields().join(", ")}`);

// =====================================================================
// 4. EmployeeService.addEmployee() - decorated with @LogMethod
// =====================================================================
console.log("\n========== 4. Add Employees via EmployeeService (@LogMethod on addEmployee) ==========");
const service = new EmployeeService();

console.log("-- Valid employees --");
const addedManager = service.addEmployee(manager);
const addedDeveloper = service.addEmployee(developer);
const addedTester = service.addEmployee(tester);
const addedAnalyst = service.addEmployee(analyst);

engineering.addEmployee(addedManager);
engineering.addEmployee(addedDeveloper);
engineering.addEmployee(addedTester);
finance.addEmployee(addedAnalyst);

console.log("\n-- Duplicate employee ID --");
try {
    service.addEmployee(new Employee("EMP-1002", "Duplicate Rahul", "duplicate.rahul@technova.com", 50000, "Software Engineer"));
} catch (error) {
    console.log(`[Main] Caught error -> ${(error as Error).message}`);
}

// =====================================================================
// 5. @Required property validation with invalid employee inputs
// =====================================================================
console.log("\n========== 5. @Required Property Validation (invalid inputs) ==========");
const invalidEmployees: Employee[] = [
    new Employee("", "Deepak Verma", "deepak.verma@technova.com", 55000, "Support Engineer"), // empty employeeId
    new Employee("EMP-2002", "   ", "unknown@technova.com", 60000, "Business Analyst"), // whitespace-only name
    new Employee("EMP-2003", "Meera Nair", "", 72000, "Product Designer"), // empty email
    new Employee("EMP-2004", "Arjun Reddy", "arjun.reddy(at)technova.com", 68000, "DevOps Engineer"), // invalid email format
    new Employee(undefined as unknown as string, "Kiran Das", "kiran.das@technova.com", 50000, "Software Engineer"), // undefined employeeId at runtime
];

for (const invalidEmployee of invalidEmployees) {
    console.log(
        `\n[Main] Trying to add invalid employee -> id: "${String(invalidEmployee.employeeId)}", name: "${invalidEmployee.name}", email: "${invalidEmployee.email}"`
    );
    try {
        service.addEmployee(invalidEmployee);
        console.log("[Main] Unexpected success: the invalid employee was added.");
    } catch (error) {
        console.log(`[Main] Rejected by EmployeeService -> ${(error as Error).message}`);
    }
}
console.log(`\n[Main] Employees on record after the invalid attempts: ${service.listEmployees().length}`);

// =====================================================================
// 6. EmployeeService.updateSalary() - decorated with @LogMethod
// =====================================================================
console.log("\n========== 6. Update Salary via EmployeeService (@LogMethod on updateSalary) ==========");
try {
    const revision: UpdateSalaryResult = service.updateSalary("EMP-1002", 84500, "2026-10-01");
    console.log(
        `[Main] Salary revision recorded -> ${revision.name} (${revision.employeeId}): Rs.${revision.previousSalary} -> Rs.${revision.newSalary}, effective from ${
            revision.effectiveFrom ?? "immediately"
        }.`
    );
} catch (error) {
    console.log(`[Main] Caught error -> ${(error as Error).message}`);
}

console.log("\n-- Valid revision with lowercase ID and no effectiveFrom (optional property omitted) --");
try {
    const revision: UpdateSalaryResult = service.updateSalary("emp-1003", 69000);
    console.log(`[Main] Salary revision recorded -> ${revision.name}: Rs.${revision.previousSalary} -> Rs.${revision.newSalary}, effectiveFrom: ${revision.effectiveFrom ?? "not specified"}.`);
} catch (error) {
    console.log(`[Main] Caught error -> ${(error as Error).message}`);
}

console.log("\n-- Invalid: negative salary --");
try {
    service.updateSalary("EMP-1004", -25000);
} catch (error) {
    console.log(`[Main] Caught error -> ${(error as Error).message}`);
}

console.log("\n-- Invalid: unknown employee ID --");
try {
    service.updateSalary("EMP-9999", 90000);
} catch (error) {
    console.log(`[Main] Caught error -> ${(error as Error).message}`);
}

// =====================================================================
// 7. Employee.updateEmail() - decorated with @LogMethod
// =====================================================================
console.log("\n========== 7. Employee.updateEmail() (@LogMethod on Employee) ==========");
try {
    tester.updateEmail("sneha.iyer@technova.io");
    tester.updateEmail("not-an-email");
} catch (error) {
    console.log(`[Main] Caught error -> ${(error as Error).message}`);
}

// =====================================================================
// 8. Find, list, filter, status and payroll
// =====================================================================
console.log("\n========== 8. Find, List, Filter and Payroll ==========");
const foundEmployee: Employee | undefined = service.findEmployeeById("EMP-1001");
console.log(`[Main] findEmployeeById("EMP-1001") -> ${foundEmployee !== undefined ? foundEmployee.getSummary() : "not found"}`);
console.log(`[Main] findEmployeeById("EMP-9999") -> ${service.findEmployeeById("EMP-9999") === undefined ? "not found" : "found"}`);

console.log("\n-- All employees --");
service.displayEmployees();

console.log("\n-- Managers only (instanceof Manager) --");
service
    .listEmployees()
    .filter((employee): employee is Manager => employee instanceof Manager)
    .forEach((teamManager) => console.log(`  ${teamManager.getTeamSummary()}`));

console.log("\n-- High earners (salary >= Rs.70000) using an EmployeeFilter function-type predicate --");
const highEarnerFilter: EmployeeFilter = (employee: Employee): boolean => employee.salary >= 70000;
service.filterEmployees(highEarnerFilter).forEach((employee) => {
    console.log(`  ${employee.name} (${employee.role}) - Rs.${employee.salary} - band: ${salaryBand(employee.salary)}`);
});

console.log("\n-- Employees on leave (union type status === \"On Leave\") --");
service.filterEmployees((employee) => employee.status === "On Leave").forEach((employee) => {
    console.log(`  ${employee.name} (${employee.employeeId}) is ${describeStatus(employee.status)}.`);
});

// =====================================================================
// 9. Department and Manager usage
// =====================================================================
console.log("\n========== 9. Department and Manager Usage ==========");
engineering.displayDepartment();
finance.displayDepartment();

manager.conductReview(tester);
console.log(`[Main] Manager summary       -> ${manager.getSummary()}`);
console.log(`[Main] Manager.getTeamSummary() -> ${manager.getTeamSummary()}`);
console.log(`[Main] getEmployeeCount()    -> Engineering: ${engineering.getEmployeeCount()}, Finance: ${finance.getEmployeeCount()}`);
console.log(`[Main] getAverageSalary()    -> Engineering: Rs.${engineering.getAverageSalary()}, Finance: Rs.${finance.getAverageSalary()}`);
console.log(`[Main] getEmployees()        -> Engineering: ${engineering.getEmployees().map((employee) => employee.name).join(", ")}`);

// =====================================================================
// 10. Payroll summary
// =====================================================================
console.log("\n========== 10. Payroll Summary ==========");
const totalPayroll: number = service.getTotalPayroll();
console.log(`Total monthly payroll of ${service.listEmployees().length} employees: Rs.${totalPayroll}`);
console.log(`Estimated annual payroll: Rs.${totalPayroll * 12}`);
console.log(`Bonus for the manager at 12%: Rs.${calculateBonus(manager.salary, 12)}`);
console.log(`Company: ${companyName} | Financial year: ${financialYear} | Payroll open: ${isPayrollOpen}`);
console.log(`Office locations: ${officeLocations.join(" | ")} | Allowed leave days: ${allowedLeaveDays.join(", ")}`);
console.log("\n################ END OF EMPLOYEE MANAGEMENT APPLICATION ################");
