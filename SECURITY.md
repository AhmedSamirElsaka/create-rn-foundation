# Security policy

Do not report vulnerabilities through public issues. Contact the repository owner privately with the affected version, reproduction, and impact.

## Dependency advisories

At the time of the 1.1.0 release, the latest React Native toolchain reports
transitive `image-size`/Metro and `uuid`/config-plugin advisories. npm proposes
downgrading React Native or BootSplash as the automatic fix, which is not safe.
These packages process trusted local build inputs in this template; nevertheless,
review each generated dependency snapshot and upstream releases.

Never run automatic audit fixes blindly in a React Native app. They may replace the pinned native baseline with incompatible major versions.

## Secrets

Generated projects do not contain API hosts, credentials, signing keys, analytics IDs, or authentication providers. Keep secrets out of Git and configure them through a reviewed environment strategy when the product requires it.
