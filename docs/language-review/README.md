# Language review

The launcher has no signed-in dashboard. Its player menu is the main-screen equivalent. Canvas text, game-specific instructions and offline loading need more coverage.

The English catalogue contains 1256 candidate UI strings. The other catalogues combine hand-edited labels and local machine translation. Counts are dictionary entries, not verified screen coverage. Native translations may resolve before the browser lookup. Names, user input and product names should stay unchanged. Exact matches can still collide with user content. Interpolated messages, uncommon errors, aria labels and in-app notices need an application-level review. A translation may briefly show its source during loading. Review the language with fluent speakers before release.

| Locale | Entries | English fallbacks |
| --- | ---: | ---: |
| ms | 795 | 461 |
| id | 881 | 375 |
| zh | 989 | 267 |
| ja | 805 | 451 |
| ko | 749 | 507 |
| th | 802 | 454 |
| vi | 738 | 518 |
| ar | 686 | 570 |
| fr | 875 | 381 |
| de | 967 | 289 |
| es | 908 | 348 |
| pt | 945 | 311 |
| it | 891 | 365 |

The picker uses 28 countries plus Another country and 14 languages. The hint is separate from the saved selection. The app keeps the explicit choice locally in a cookie and localStorage. Legal body text is intended to stay English with a localized notice. Delivery channels, accounts, payments, public URLs and sharing are outside this change.

## Proof

These local 390 × 844 captures use no production accounts. The harness supplied local catalogues and simulated host headers. German was also inspected for overflow. Check the real host's header and cache behavior before merge.
