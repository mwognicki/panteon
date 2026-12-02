export function firstDefined<T>(values: readonly T[]): NonNullable<T> {
  const value = values.find(
    (candidate): candidate is NonNullable<T> => candidate !== null && candidate !== undefined,
  );
  if (value === undefined) {
    throw new Error("firstDefined requires at least one defined value");
  }
  return value;
}

export function itemOr<T>(item: T, available: readonly T[]): T {
  if (available.length === 0) {
    throw new Error("itemOr requires a non-empty array");
  }
  return available.includes(item) ? item : (available[0] as T);
}
