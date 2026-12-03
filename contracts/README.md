# NEREO contracts

| Contract | What it does |
| --- | --- |
| `NUSD.sol` | **nUSD** — 18-decimal ERC-20 (with EIP-2612 permit). Only the minter can mint/burn. |
| `NUSDMinter.sol` | Peg module: deposit USDC → mint nUSD 1:1, return nUSD → get USDC. Holds the USDC reserve. |

## Safety model

- **Fully backed:** every nUSD is backed by USDC held in `NUSDMinter`; rounding always favours the reserve.
- **Owner cannot touch reserves.** The owner can only: set fees (max 1%), set a supply cap, pause minting,
  pause redemptions (emergencies), change the fee recipient, withdraw *accrued fees*, rescue unrelated tokens.
- **Two-step ownership** (`Ownable2Step`) on both contracts. Use a multisig (e.g. Safe) as owner, ideally behind a timelock.
- `NUSD.setMinter` is the most powerful switch (it decides who can mint) — keep it on the multisig.
- **Not audited.** Get an independent audit before holding real user funds.

## Build & test

```bash
cd contracts
forge install foundry-rs/forge-std OpenZeppelin/openzeppelin-contracts@v5.1.0 --no-git
forge build
forge test -vv
```

## Deploy (Elysium, chain 99901)

```bash
export OWNER=0xYourMultisig          # optional, defaults to deployer
export FEE_RECIPIENT=0xTreasury      # optional, defaults to OWNER
export MINT_CAP=100000               # optional, whole nUSD (0 = no cap)
forge script script/Deploy.s.sol --rpc-url elysium --broadcast --account <keystore-name>
```

If `OWNER` differs from the deployer, call `acceptOwnership()` from `OWNER` on both contracts.

Then put the addresses in the web app: `src/app/config.ts` → `TOKENS.nUSD.address` and `SWAP_ROUTER` (the NUSDMinter).

## User flow

1. `usdc.approve(minter, amount)` → `minter.mint(amount, receiver, minOut)`
2. `nusd.approve(minter, amount)` → `minter.redeem(amount, receiver, minOut)`

`previewMint` / `previewRedeem` return the exact output and fee.
