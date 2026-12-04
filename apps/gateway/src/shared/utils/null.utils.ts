export type TNullMap<T extends Record<string, unknown>> = Partial<{
  [K in keyof T]: T[K] | null;
}>;

// @todo Consider a resolver overload for remapping values.
export function nullOr<T>(source?: T | null, target?: T): T | undefined {
  if (source) {
    return source;
  }
  if (source === null) {
    return undefined;
  }
  return target;
}

export function nullMap<T extends Record<never, unknown>>(
  source: TNullMap<T>,
  target: T,
): Partial<T> {
  const resolved: Partial<T> = {};
  Object.keys(source).forEach((key: string) => {
    Object.assign(resolved, { [key]: nullOr(source[key as keyof T], target[key as keyof T]) });
  });
  return resolved;
}
