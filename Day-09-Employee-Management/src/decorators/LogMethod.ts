/**
 * Method Decorator: LogMethod
 * ---------------------------
 * A method decorator receives the prototype, the method name and the property
 * descriptor. LogMethod wraps the original method so that every call logs when
 * the method starts, when it completes (with its return value) and if it throws.
 *
 * The wrapper uses a regular function (not an arrow function) so `this` stays
 * bound to the instance the method was called on, and it returns the original
 * return value so callers see no difference.
 */

/** Small helper that keeps log lines readable for objects, arrays and primitives. */
function formatValue(value: unknown): string {
    if (value === undefined) {
        return "undefined";
    }
    if (value === null) {
        return "null";
    }
    if (typeof value === "string") {
        return `"${value}"`;
    }
    if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
        return String(value);
    }
    if (Array.isArray(value)) {
        return `[${value.map((item) => formatValue(item)).join(", ")}]`;
    }
    if (typeof value === "object") {
        const constructorName = (value as { constructor?: { name?: string } }).constructor?.name ?? "Object";
        return constructorName === "Object" ? JSON.stringify(value) : `${constructorName} {...}`;
    }
    return String(value);
}

export function LogMethod(target: object, propertyKey: string, descriptor: PropertyDescriptor): PropertyDescriptor {
    const originalValue: unknown = descriptor.value;
    if (typeof originalValue !== "function") {
        throw new Error(`[LogMethod] @LogMethod can only be applied to methods (found on "${propertyKey}").`);
    }

    const originalMethod = originalValue as (...args: unknown[]) => unknown;

    descriptor.value = function (this: unknown, ...args: unknown[]): unknown {
        const argsText = args.length > 0 ? args.map((argument) => formatValue(argument)).join(", ") : "no arguments";
        console.log(`[LogMethod] -> Entering ${propertyKey}() with arguments: ${argsText}`);

        try {
            const result = originalMethod.apply(this, args);
            const resultText = result === undefined ? "void" : formatValue(result);
            console.log(`[LogMethod] <- ${propertyKey}() executed successfully. Return value: ${resultText}`);
            return result;
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            console.log(`[LogMethod] !! ${propertyKey}() failed: ${message}`);
            throw error; // re-throw so callers still receive the original error
        }
    };

    return descriptor;
}
