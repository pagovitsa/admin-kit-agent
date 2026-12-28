# Admin Kit Agent 0.3.1 review and 0.3.2 verification

28 December 2026 · bcoders

**Result** — Two invoice input defects reproduced in 0.3.1 and corrected in 0.3.2. The public source distribution includes the MIT license and separate third-party notices.

## Method

The review used a clean extraction of the 0.3.1 archive and a freshly scaffolded project. The application passed 110 unit tests. A separate Chromium sweep covered 57 routes including redirects, in both themes at 390 px (en-US, Europe/Athens) and 1024 px (el-GR, Asia/Tokyo). All 228 visits returned HTTP 200 after redirects, had a single H1 and the expected theme, and showed no horizontal overflow, recorded page or console errors, or violations under the selected axe WCAG A/AA rules.

Clipboard tests then exercised inputs outside the existing route checks. On both Payment and Business invoices, paste each sample into Unit price after entering a valid amount, leave the field and inspect the preview and Print action.

| Finding | Observed in 0.3.1 | Verified in 0.3.2 |
| --- | --- | --- |
| High · Missing amount | A lone dollar sign or USD silently became $0.00. Printing remained available. | A missing number blocks preview and print. Explicit zero is accepted. |
| High · Hidden separators | The digits 12 and 50 separated by U+200E were joined into 1250, displayed as $1,250.00. | Directional controls between digits are rejected. Correcting the input to 12,50 restores $12.50 and printing. |

The manual test sequence was automated and replayed for 11 inputs per invoice before and after the patch. The release adds five unit cases and two browser test definitions. The simulated hook timeout was extended to reduce failures under concurrent build load. Production hook limits are unchanged.

## Release checks

| Scope | Result |
| --- | ---: |
| Strict plugin verification on Node 20.19.0 and 24.12.0 | 181/181 on each |
| Application unit tests | 115/115 |
| QA checker | 23/23 |
| Route checks | 228/228 |
| Browser regression checks | 108/108 |
| Functional checks | 48/48 |

The production build and Claude Code directory validation passed. Formatting was rechecked after updating the notices. The React Compiler still skips memoization for TanStack Table's useReactTable. ESLint 9 remains in use for plugin compatibility.

## Scope limits

This is a code and browser review, not an external certification. Automated accessibility results cover the tested states only. Authentication, storage and messaging are demonstrations. Server authorization and real financial processing require separate implementation and review.
