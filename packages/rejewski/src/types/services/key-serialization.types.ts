import type { TKey } from "../keys.types";

export interface IKeySerializationService {
  serializeKey(key: TKey): Promise<string>;
  parseKey(serialized: string): Promise<TKey>;
}
