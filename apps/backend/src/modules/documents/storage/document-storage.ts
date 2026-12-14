export abstract class DocumentStorage {
  abstract save(content: Buffer, sha256: string): Promise<string>;
  abstract read(path: string): Promise<Buffer>;
}
