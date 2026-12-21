import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { z } from 'zod';
import { getEnv } from '../src';

// These tests deliberately do NOT mock `fs` or `path`. The 1.0.0 release
// shipped broken because every test mocked the file read to return the
// "right" answer, so nothing ever exercised a real file on disk.
describe('getEnv against real files on disk', () => {
  const ENV_FILE_NAME = 'env.json';
  const TEMPORARY_DIRECTORY_PREFIX = 'safe-ts-env-';

  const stackSchema = z.object({
    name: z.string(),
    region: z.string(),
    instanceCount: z.number().int().positive(),
  });

  let temporaryDirectory: string;

  const writeEnvFile = (fileContents: string): string => {
    const envFilePath = join(temporaryDirectory, ENV_FILE_NAME);
    writeFileSync(envFilePath, fileContents, 'utf8');
    return envFilePath;
  };

  beforeEach(() => {
    temporaryDirectory = mkdtempSync(
      join(tmpdir(), TEMPORARY_DIRECTORY_PREFIX),
    );
  });

  afterEach(() => {
    rmSync(temporaryDirectory, { recursive: true, force: true });
  });

  it('returns the contents of a real JSON file that matches the schema', () => {
    const expectedEnv = {
      name: 'test-stack',
      region: 'us-west-2',
      instanceCount: 3,
    };
    const envFilePath = writeEnvFile(JSON.stringify(expectedEnv));

    expect(getEnv(envFilePath, stackSchema)).toEqual(expectedEnv);
  });

  it('resolves an array of path segments to the same real file', () => {
    const expectedEnv = {
      name: 'test-stack',
      region: 'us-west-2',
      instanceCount: 3,
    };
    writeEnvFile(JSON.stringify(expectedEnv));

    expect(getEnv([temporaryDirectory, ENV_FILE_NAME], stackSchema)).toEqual(
      expectedEnv,
    );
  });

  it('throws a ZodError when a real file does not match the schema', () => {
    const envFilePath = writeEnvFile(JSON.stringify({ name: 'test-stack' }));

    expect(() => getEnv(envFilePath, stackSchema)).toThrow(z.ZodError);
  });

  it('throws a SyntaxError when a real file is not valid JSON', () => {
    const envFilePath = writeEnvFile('{ not json');

    expect(() => getEnv(envFilePath, stackSchema)).toThrow(SyntaxError);
  });

  it('throws ENOENT when the file does not exist', () => {
    const missingFilePath = join(temporaryDirectory, 'does-not-exist.json');

    expect(() => getEnv(missingFilePath, stackSchema)).toThrow(
      expect.objectContaining({ code: 'ENOENT' }),
    );
  });
});
