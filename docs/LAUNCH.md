# Launch notes

Public repo: https://github.com/AhmedSamirElsaka/create-rn-foundation

## Pre-publish checklist

- [x] Replace GitHub username placeholders (`AhmedSamirElsaka`)
- [x] Remove machine-local paths from README
- [x] CI workflow + badge
- [x] MIT license, SECURITY, CONTRIBUTING
- [ ] Optional: short demo GIF/video (onboarding → language alert → restart → RTL)
- [ ] Tag `v1.6.4` after first green Actions run
- [ ] Later: `npm publish` when the CLI API feels stable

## Install for users (GitHub first)

```bash
npx github:AhmedSamirElsaka/create-rn-foundation MyApp ~/work --lang ar
```

## LinkedIn post (ready to paste)

I got tired of starting every React Native app by rewiring the same infrastructure.

New projects waste days on folder structure, theme tokens, Arabic/English + RTL, splash/icons, navigation shell, persistence, and AI coding rules — before any real product work.

So I open-sourced **create-rn-foundation**: a CLI that scaffolds a maintainable React Native foundation:

• Fresh native RN project + typed feature architecture  
• Light/dark theme from a JSON color scheme  
• Arabic/English with confirm → restart → RTL (no layout flash)  
• Onboarding + Home/Settings shell (not a fake product app)  
• Redux/MMKV, React Query, BootSplash, tests, Cursor/Claude rules  

One command:

```bash
npx github:AhmedSamirElsaka/create-rn-foundation MyApp ~/work --lang ar --colors ./colors.json
```

If you build RN apps for bilingual markets (or just want a clean start), try it and tell me what you would add next.

Repo: https://github.com/AhmedSamirElsaka/create-rn-foundation

#ReactNative #TypeScript #MobileDev #OpenSource #RTL
