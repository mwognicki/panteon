export function firstDefined<T>(values: readonly [...(T | null | undefined)[], T]): T;
export function firstDefined<T>(values: readonly (T | null | undefined)[]): T | undefined;
export function firstDefined<T>(values: readonly (T | null | undefined)[]): T | undefined {
  return values.find((value): value is T => value !== null && value !== undefined);
}

export function itemOr<T>(item: T, available: readonly [T, ...T[]]): T {
  return available.includes(item) ? item : available[0];
}
