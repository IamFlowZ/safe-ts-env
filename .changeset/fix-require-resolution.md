---
"safe-ts-env": patch
---

Make the package resolvable from CommonJS. The `exports` map only declared an `import` condition, so `require('safe-ts-env')` failed with `ERR_PACKAGE_PATH_NOT_EXPORTED`. Also stop publishing coverage reports, tests and repo config in the tarball.
