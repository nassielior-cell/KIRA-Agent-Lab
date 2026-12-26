# License, source and attribution

Original project source code that Elior Nassi is entitled to license is offered under the [Mozilla Public License 2.0](LICENSE). Source files carry an SPDX identifier. This includes the Python examples, tests, Team components, styles and browser host. The project build scripts in `desktop-demo/package.json` are covered on the same basis.

> This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not distributed with this file, You can obtain one at https://mozilla.org/MPL/2.0/.

The [matching v1.1.0 source](https://github.com/nassielior-cell/KIRA-Agent-Lab/tree/v1.1.0) includes the [build instructions](desktop-demo/README.md). Obtain a ZIP from GitHub’s Code menu or check out that tag. When distributing a build, make the corresponding covered source available, tell recipients where to obtain it, and retain applicable notices. Published modifications to covered files must be available under the MPL. See the [license](LICENSE) for the terms.

## Scope and exceptions

Elior Nassi directed this project with substantial AI assistance. No exclusive ownership of AI output is assumed. Third-party contributions retain their terms. The lockfile records external packages. The generated JSON contains fictional test values. The MPL grant does not extend to presentation content, documentation, media, branding or third-party notices. The screenshot in `media/` shows the synthetic interface. The `docs/` directory holds public demonstration materials with separate notices in `docs/legal.html` and the demo’s `THIRD_PARTY_NOTICES.txt`. Those presentation exceptions do not change the license on embedded project code.

KIRA extends [Hermes Agent by Nous Research](https://github.com/NousResearch/hermes-agent). This lab includes selected KIRA overlay modules. It does not include the desktop base, Hermes runtime or registered credentials. There is no claim of endorsement.

- The Python lab uses the standard library and separately installed [tzdata 2026.6](https://pypi.org/project/tzdata/2026.6/) under Apache-2.0. No timezone package is bundled.
- The browser bundle uses React, React DOM, scheduler, Motion, Framer Motion, motion-dom, motion-utils and Lucide icons including Feather portions. The locked helper package tslib contributed no modules to the compiled JavaScript. The [package table](desktop-demo/README.md) gives the versions. See the [complete browser notices](desktop-demo/THIRD_PARTY_NOTICES.txt). esbuild and its platform binary run at build time only. The UI uses system fonts.

## Python selections

- workplan59 retains order and schedule plus the two-line need helper from commerce30.
- method59 retains the table parser, validation helper, empty marker check, delimiters and name rule.
- handoff59 retains the source reader and envelope checks. One project-specific identity exception was removed. mock_routes is new and returns synthetic metadata only.
- journal44 retains only its text filter. criteria59 omits the internal model instruction. Selection, model proposals and fixtures in demo.py are new.


## Hermes Agent

The following original terms are retained for attribution.

MIT License

Copyright (c) 2025 Nous Research

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

Third-Party Credentials and Fork Notice

Open-source forks and redistributions of Hermes Agent need their own Google
Cloud OAuth client and must not reuse Nous Research's Google Cloud OAuth Client
ID. A fork's or redistribution's own OAuth client will not get Connect with
Gemini access unless it is approved by Google. The MIT License above applies to
the software source code and does not grant permission to reuse Nous Research's
registered client credentials.
