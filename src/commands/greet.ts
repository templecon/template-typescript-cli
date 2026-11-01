/**
 * Options for {@link greet}.
 */
export type GreetOptions = {
    /** Upper-case the greeting. */
    shout?: boolean;
};

/**
 * Builds a greeting. Pure on purpose: printing is the caller's job.
 */
export function greet(name: string, { shout = false }: GreetOptions = {}) {
    const message = `Hello, ${name}!`;

    return shout ? message.toUpperCase() : message;
}
