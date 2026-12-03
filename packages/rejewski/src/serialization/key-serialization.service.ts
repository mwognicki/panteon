import { NotImplementedError } from "../errors/not-implemented.error";
import type { IKeySerializationService, TKey } from "../types";

export class KeySerializationService implements IKeySerializationService {
  serializeKey(_key: TKey): Promise<string> {
    return Promise.reject(new NotImplementedError("serializeKey"));
  }

  parseKey(_serialized: string): Promise<TKey> {
    return Promise.reject(new NotImplementedError("parseKey"));
  }
}
