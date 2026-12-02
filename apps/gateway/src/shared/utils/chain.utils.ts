export function firstDefined<T>(values: readonly T[]): NonNullable<T> {
  const value = values.find(
    (candidate): candidate is NonNullable<T> => candidate !== null && candidate !== undefined,
  );
  if (value === undefined) {
    throw new Error("firstDefined requires at least one defined value");
  }
  return value;
}

export function itemOr<T>(item: T, arr: readonly T[], resolver?: number): T;
export function itemOr<T>(
  item: T,
  arr: readonly T[],
  resolver: (value: T, index: number) => boolean,
): T | undefined;
export function itemOr<T>(
  item: T,
  arr: readonly T[],
  resolver: number | ((value: T, index: number) => boolean) = 0,
): T | undefined {
  if (arr.length === 0) {
    throw new Error("itemOr requires a non-empty array");
  }
  if (arr.includes(item)) return item;

  if (typeof resolver === "number") {
    if (!Number.isInteger(resolver) || resolver < 0 || resolver >= arr.length) {
      throw new Error("itemOr requires a valid fallback index");
    }
    return arr[resolver];
  }

  return arr.find(resolver);
}
