# ADR 0021: Windows Antigravity generation data directory

Status: accepted for development. Date: 2026-12-05.

## Problem and decision

The restricted generator refuses inherited hooks and executable plugin components. Real Windows acceptance confirmed that disabling two installed plugins allowed generation, but changing a user's plugin state for routine generation would affect other sessions and require reliable restoration.

Windows Wiki generation now defaults to a dedicated Antigravity child-process data directory under the extension's external storage. The machine-scoped `antigravityIsolatedWindowsProfile` setting can explicitly opt out. Only the child receives new USERPROFILE, HOME, APPDATA and LOCALAPPDATA paths; case aliases are removed before assigning them. The parent environment, existing plugin enablement, login files and persistent proxy settings are not edited. No account files or tokens are copied. The trusted CLI may reuse the existing operating-system account credentials, as observed on this Windows host; this is not a promise of authentication portability. Other hosts may require authentication in the selected environment.

The profile root must be an existing absolute regular directory. Its AppData directories refuse symlinks/junctions and escaping paths before descending or writing. The profile must neither contain nor live inside the repository or knowledge store. The source confirmation identifies use of the independent Windows environment before backend access. Version/plugin inventory runs with the same cwd and child environment as generation. The selected profile's hooks and executable plugin components are still refused, and the exact CLI, strict permission receipt, source/output/usage/cancellation/publication guards remain unchanged.

Linux keeps its existing host profile. An explicitly supplied Windows profile on another platform fails rather than silently changing its account/configuration scope. Generation never automatically toggles plugins or falls back to the original profile after a failure.

## Persistence, recovery and rollback

This adds no canonical knowledge, candidate or publication-journal format. Antigravity owns files in the separate data directory; the extension does not parse or export its account data. The directory is retained between explicitly requested generations. Scratch cancellation does not delete it, and no recursive profile cleanup is performed.

Opting out returns to the prior default-profile preflight, including its customization rejection. Downgrading the extension does not copy profile data or migrate knowledge. Existing full-store backup and schema compatibility requirements continue to apply. A reset or account repair must follow the CLI's own authentication workflow in the selected environment; do not solve it by copying tokens between homes.

## Evidence and limits

Windows CLI1.5.23 / gemini-4-neon-low generated one article/two cards through an independently redirected child environment with original plugins enabled. The product profileDirectory interface separately generated one article/two cards using the initialized directory, with original knowledge unchanged and model-free candidate reopening. A first product-interface attempt in a fresh directory timed out and remains a failed sample; it does not prove a particular initialization or network cause. No automatic retry or timeout expansion was added.

Tests cover child environment isolation, retained original files, path/file/junction refusal without writing through links, profile hook refusal, unsupported platforms and repository/store overlap. Official Windows VS Code Antigravity chat authentication is separate from this CLI evidence. This is scoped data-directory separation with a trusted CLI, not an operating-system sandbox against a malicious executable or local filesystem process.
