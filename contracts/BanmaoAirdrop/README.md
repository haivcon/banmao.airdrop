# BanmaoMultiSender on X Layer

The Airdrop interface uses BanmaoMultiSender.sol. See [deployment.ts](../../app/defi/airdrop/distributor/deployment.ts)
for the address. Set NEXT_PUBLIC_BANMAO_MULTISENDER to an empty string to preview without a configured contract.

## Verification

In banmao.airdrop, run `npm run verify` to assemble the website under .preview, test MultiSender and check TypeScript.
In banmao.fun, run `npm run multisender:verify` after installing the locked dependencies.
The test suite uses BanmaoAirdrop.sol as the gas comparison baseline.

## Solidity changes

Run `npm run prepare:site` from banmao.airdrop, followed by `npm --prefix .preview run multisender:build`.
Copy .preview/app/defi/airdrop/distributor/multiAbi.ts back to the same relative path in the source repository and verify again.
The compiler uses Solidity 0.8.30, Shanghai, viaIR and 200 optimizer runs.
Git synchronization only updates source files. Deployment and contract address verification are separate operations.
