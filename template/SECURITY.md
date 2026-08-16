# Security policy

Report product vulnerabilities privately to the repository owner rather than through public issues.

- Never commit `.env` files, API keys, signing files, tokens, or credentials.
- Do not persist secrets or sensitive server payloads in Redux/MMKV.
- Validate untrusted API data at service boundaries.
- Review native dependency release notes before upgrading.
- Do not run `yarn audit` fixes blindly; they can install incompatible React Native versions.

React Native toolchain advisories may be transitive build-time findings without a non-breaking fix. Document accepted risk and upgrade through tested releases rather than forcing incompatible dependency resolutions.
