/**
 * Class Decorator: LogClass
 * -------------------------
 * A decorator is a function that receives the class constructor and can observe
 * or replace it. LogClass runs once, when the decorated class is defined, and
 * logs a message together with the class name.
 *
 * Usage: @LogClass above "export class Employee { ... }"
 */
export function LogClass<T extends abstract new (...args: any[]) => any>(target: T): T {
    console.log(`[LogClass] Class decorator executed -> class "${target.name}" has been decorated.`);
    return target;
}
