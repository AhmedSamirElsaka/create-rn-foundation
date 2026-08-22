# Launch notes

Public repo: https://github.com/AhmedSamirElsaka/create-rn-foundation

## Pre-publish checklist

- [x] Replace GitHub username placeholders (`AhmedSamirElsaka`)
- [x] Remove machine-local paths from README
- [x] CI workflow + badge
- [x] MIT license, SECURITY, CONTRIBUTING
- [x] Optional: short demo GIF/video (onboarding → language alert → restart → RTL)
- [x] Tag `v1.0.0` as the first public release
- [x] `npm publish` `create-rn-foundation@1.0.0` (exclude `.venv` / frames / secrets)

Demo assets: [`docs/demo/create-rn-foundation-demo.gif`](../docs/demo/create-rn-foundation-demo.gif) / [`.mp4`](../docs/demo/create-rn-foundation-demo.mp4)

## Install for users

```bash
npx create-rn-foundation MyApp ~/work --lang ar
```

npm: https://www.npmjs.com/package/create-rn-foundation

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
npx create-rn-foundation MyApp ~/work --lang ar --colors ./colors.json
```

If you build RN apps for bilingual markets (or just want a clean start), try it and tell me what you would add next.

npm: https://www.npmjs.com/package/create-rn-foundation  
Repo: https://github.com/AhmedSamirElsaka/create-rn-foundation

#ReactNative #TypeScript #MobileDev #OpenSource #RTL
