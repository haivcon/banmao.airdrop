# Banmao Airdrop

This repository owns the [Airdrop module](https://banmao.fun/defi/airdrop).
Files in the sync scope become **public** in haivcon/banmao.fun. Never commit keys, environment files or user data.

## Development

Use Node 22.18+ and Git. Run `npm run dev` and open http://localhost:3000/defi/airdrop.
The first run clones the website into .preview, copies the module and installs the website lockfile dependencies.
Edit files in the source repository and restart the command to refresh the preview. Stage new files and deletions with Git first.
To refresh the website baseline, rename .preview and run again. Run `npm run verify` for TypeScript checks.

## Publishing

Push to main. The [Sync Airdrop workflow](https://github.com/haivcon/banmao.fun/actions/workflows/airdrop-sync.yml)
checks every 15 minutes or on manual dispatch from main. GitHub may delay scheduled runs.
It opens a pull request when managed files change and merges after quality and Vercel pass.
Edit these paths here. Direct changes to the same files in the website can be overwritten.

- app/defi/airdrop for UI, workers, translations, ABI and deployment settings
- app/api/airdrop-records and lib/airdrop for the API, schema and queries
- contracts/BanmaoAirdrop/BanmaoMultiSender.sol for the active contract
- public/airdrop for new assets, public/defi/banmao_airdrop.{png,webp}, public/social/airdrop-v1.png and public/images/burn-3d/airdrop-gift.png

The website supplies wallet integration, navigation, shared metadata, the Turso client and dependencies.
Add new dependencies to the website first. Revert a source commit and push to main to roll back.
Sync never deploys smart contracts. Keep multiAbi.ts aligned with the contract (Solidity 0.8.30, Shanghai, viaIR, optimizer 200).
