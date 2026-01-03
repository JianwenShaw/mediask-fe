export type Predicate<T> = (value: T) => boolean;
export type Mapper<T, R> = (value: T) => R;
export type Fn<TArgs extends readonly unknown[] = readonly unknown[], R = unknown> = (...args: TArgs) => R;

export const identity = <T>(value: T): T => value;
export const noop = (): void => undefined;

export const isDefined = <T>(value: T | null | undefined): value is T => value !== null && value !== undefined;

export const assertNever = (value: never, message = 'Unexpected value'): never => {
    throw new Error(`${message}: ${String(value)}`);
};

/**
 * pipe：从左到右组合函数
 */
export const pipe =
    <A, B>(ab: Mapper<A, B>) =>
        (a: A): B => ab(a);

/**
 * pipe2：两个函数组合（A -> B -> C）
 */
export const pipe2 =
    <A, B, C>(ab: Mapper<A, B>, bc: Mapper<B, C>) =>
        (a: A): C => bc(ab(a));

/**
 * compose2：两个函数组合（A -> B -> C），从右到左
 */
export const compose2 =
    <A, B, C>(bc: Mapper<B, C>, ab: Mapper<A, B>) =>
        (a: A): C => bc(ab(a));

export type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

export const mapResult = <T, E, R>(result: Result<T, E>, mapper: Mapper<T, R>): Result<R, E> => {
    return result.ok ? ok(mapper(result.value)) : result;
};

export const mapError = <T, E, E2>(result: Result<T, E>, mapper: Mapper<E, E2>): Result<T, E2> => {
    return result.ok ? result : err(mapper(result.error));
};

export const unwrapOr = <T, E>(result: Result<T, E>, fallback: T): T => {
    return result.ok ? result.value : fallback;
};

export const tryCatch = <T, E = unknown>(fn: () => T, mapThrown?: (thrown: unknown) => E): Result<T, E> => {
    try {
        return ok(fn());
    } catch (thrown) {
        return err(mapThrown ? mapThrown(thrown) : (thrown as E));
    }
};


