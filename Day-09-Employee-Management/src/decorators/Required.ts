/**
 * Property Decorator: Required
 * ----------------------------
 * A property decorator runs when the class is defined, BEFORE any instance
 * exists, so it cannot validate an instance value directly. Instead, @Required
 * records the decorated property names as metadata against the class constructor
 * (in a WeakMap, so nothing leaks onto the class itself).
 *
 * Later, at runtime, validateRequiredFields() in Employee reads this metadata
 * with getRequiredFields() and checks the actual instance values (empty string,
 * whitespace-only string, undefined or null). This metadata approach works even
 * with modern class-field semantics, where fields are created with [[Define]]
 * and would bypass accessor-based validation.
 */
const requiredFields = new WeakMap<Function, string[]>();

export function Required(target: object, propertyKey: string): void {
    const constructor = target.constructor;
    const fields = requiredFields.get(constructor) ?? [];
    if (!fields.includes(propertyKey)) {
        fields.push(propertyKey);
    }
    requiredFields.set(constructor, fields);
    console.log(`[Required] Property decorator registered "${constructor.name}.${propertyKey}" as a required field.`);
}

/**
 * Returns the required property names registered for an instance's class,
 * walking the prototype chain so subclasses (e.g. Manager) inherit the
 * requirements declared on their base class (Employee).
 */
export function getRequiredFields(instance: object): string[] {
    const result: string[] = [];
    let current: Function | null = instance.constructor as Function;

    while (current !== null && current !== Function.prototype && current !== Object) {
        const fields = requiredFields.get(current);
        if (fields !== undefined) {
            for (const field of fields) {
                if (!result.includes(field)) {
                    result.push(field);
                }
            }
        }
        current = Object.getPrototypeOf(current) as Function | null;
    }

    return result;
}
