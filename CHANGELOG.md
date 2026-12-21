# type-safe-env

## 1.0.1

### Patch Changes

- 3ea82d7: Parse the env file's JSON contents. Previously the Buffer's `toJSON()` shape was handed to the schema, so every real file failed validation.
- 91c5fbd: Make the package resolvable from CommonJS. The `exports` map only declared an `import` condition, so `require('safe-ts-env')` failed with `ERR_PACKAGE_PATH_NOT_EXPORTED`. Also stop publishing coverage reports, tests and repo config in the tarball.

## 1.0.0

### Major Changes

- d962b63: Initial release
