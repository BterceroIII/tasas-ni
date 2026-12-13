import { AppLogger, findLocation } from '../app-logger';

describe('AppLogger', () => {
  it('writes date, time, level, file location and message', () => {
    const write = jest.spyOn(process.stdout, 'write').mockReturnValue(true);

    new AppLogger('Context', { colors: false }).log('hello');
    const line = String(write.mock.calls[0][0]);
    write.mockRestore();

    expect(line).toMatch(
      /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} \[INFO\] \[src\/commons\/logger\/test\/app-logger.spec.ts:\d+\] hello\n$/,
    );
  });

  it('skips library frames and finds the app frame', () => {
    const stack = [
      'Error: boom',
      '    at run (/app/node_modules/pg/index.js:1:1)',
      '    at async Repo.find (/app/src/generated/prisma/client.ts:2:2)',
      `    at async Repo.find (${process.cwd()}/src/modules/a/a.repository.ts:42:7)`,
    ].join('\n');

    expect(findLocation(stack)).toBe('src/modules/a/a.repository.ts:42');
  });
});
