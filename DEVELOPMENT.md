# Development setup

Use a fresh checkout. The browser and Python examples run independently. The following versions were used for local testing on Windows.

## Python path

Run from the repository root with CPython 3.13 and the standard SQLite module.

```sh
python -m venv .venv
```

In PowerShell, activate with `./.venv/Scripts/Activate.ps1`. In a POSIX shell use `. .venv/bin/activate`. Alternatively invoke the environment’s Python executable directly.

```sh
python -m pip install -r requirements.txt
python -B supplier_review.py
python -B demo.py
python -B journey.py
python -B -m unittest discover -v
```

If your terminal cannot display Unicode, enable Python UTF-8 mode before redirecting the output. Run <code>python -X utf8 -B supplier_review.py</code> for the supplier table. Only the timezone data package requires a download. If a zone cannot be found, run `python -m pip show tzdata` using the same interpreter. A separate interpreter starts with empty memory and a new schedule.

## Team interface

Use Node.js 22 and npm 10. In `desktop-demo`, run `npm ci --ignore-scripts --no-audit --no-fund`, `npm run build` and `npm test`. Setup downloads the locked packages. Keep optional dependencies enabled for the platform-specific esbuild binary. If the page is blank, confirm that the built JavaScript and CSS are in `desktop-demo/dist/` and that you opened `desktop-demo/index.html`. Rebuild after making changes.

[Try the interaction](desktop-demo/README.md) or [verify the result](TESTING.md). No API keys or runtime configuration are required.
