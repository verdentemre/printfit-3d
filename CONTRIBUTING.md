# Contributing to PrintFit 3D

Thanks for helping make 3D printing easier to inspect.

## Run locally
From a checkout, run `python3 -m http.server 8000` and open
`http://localhost:8000`. A modern browser is recommended.

## Report a bug
Open an issue with the browser/OS, what you did, expected and observed behavior,
and a minimal reproduction. If geometry is relevant, provide a synthetic or
shareable test model. Never upload confidential models, customer details or
files you do not have permission to redistribute.

## Submit code
- Fork the repository and open a pull request describing the change.
- Include a reproducible test for geometry, import/export or fit changes.
- Run `node tests/geometry.test.cjs` and `python3 tests/verify_3mf.py`.
- Keep the application usable offline after the page has loaded: no tracking,
  required account, server upload or paid service.
- Be precise about limitations; this is not a certified mechanical simulation
  or a replacement for a slicer and physical tolerance testing.

By contributing, you agree that your contribution is available under the
repository's MIT license.
