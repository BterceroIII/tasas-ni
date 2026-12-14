import { createHash } from 'node:crypto';
import { DocumentsService } from '../documents.service';
import { RegisterDocumentInput } from '../interfaces/register-document.interface';

const hash = (text: string) => createHash('sha256').update(text).digest('hex');

const inputWith = (text: string): RegisterDocumentInput => ({
  source: 'BCN_SOAP',
  logicalKey: 'soap:2012-01',
  url: 'https://servicios.bcn.gob.ni/Tc_Servicio/ServicioTC.asmx',
  contentType: 'text/xml',
  content: Buffer.from(text),
});

describe('DocumentsService.register', () => {
  const repository = { findLatestByKey: jest.fn(), create: jest.fn() };
  const storage = { save: jest.fn(), read: jest.fn() };
  const service = new DocumentsService(repository as never, storage);

  beforeEach(() => {
    jest.resetAllMocks();
    storage.save.mockResolvedValue('storage/file');
    repository.create.mockImplementation((data: object) =>
      Promise.resolve({ id: 'new-id', ...data }),
    );
  });

  it('saves a new document as version 1', async () => {
    repository.findLatestByKey.mockResolvedValue(null);

    const result = await service.register(inputWith('A'));

    expect(storage.save).toHaveBeenCalledWith(Buffer.from('A'), hash('A'));
    expect(repository.create).toHaveBeenCalledWith({
      source: 'BCN_SOAP',
      logicalKey: 'soap:2012-01',
      url: 'https://servicios.bcn.gob.ni/Tc_Servicio/ServicioTC.asmx',
      contentType: 'text/xml',
      sha256: hash('A'),
      sizeBytes: 1,
      storagePath: 'storage/file',
      version: 1,
    });
    expect(result).toMatchObject({ isNew: true, document: { id: 'new-id' } });
  });

  it('writes nothing when the content did not change', async () => {
    const latest = { id: 'old-id', version: 1, sha256: hash('A') };
    repository.findLatestByKey.mockResolvedValue(latest);

    const result = await service.register(inputWith('A'));

    expect(result).toEqual({ document: latest, isNew: false });
    expect(storage.save).not.toHaveBeenCalled();
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('saves changed content as the next version', async () => {
    repository.findLatestByKey.mockResolvedValue({
      version: 1,
      sha256: hash('A'),
    });

    const result = await service.register(inputWith('B'));

    expect(result).toMatchObject({
      isNew: true,
      document: { version: 2, sha256: hash('B') },
    });
  });

  // A, B, A: only the latest version counts, so going back is also a change.
  it('saves a new version when the content goes back to an older one', async () => {
    repository.findLatestByKey.mockResolvedValue({
      version: 2,
      sha256: hash('B'),
    });

    const result = await service.register(inputWith('A'));

    expect(result).toMatchObject({
      isNew: true,
      document: { version: 3, sha256: hash('A') },
    });
  });
});
