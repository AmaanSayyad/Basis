# BASISSOL staking program

Anchor program that holds `$BASISSOL` in a program vault and returns principal on unstake.

- Stake vault: associated token account owned by the config PDA
- Reward vault: separate PDA token account, same mint and authority
- Lock terms: 7, 30, 90, 180, and 360 days
- Term yields match OpenGap: 3.5%, 15%, 45%, 90%, and 180%
- On-chain rate is 18250 bps yearly so each lock accrues that term yield
- Reward rates default to 0 until the authority sets them
- Rewards pay only from tokens already in the reward vault
- The authority cannot withdraw staked principal

## Local tests

```bash
cargo-build-sbf --tools-version v1.52 --manifest-path programs/staking/Cargo.toml
anchor test --skip-build
```

Do not deploy this program to mainnet from this workspace unless that is an explicit separate step. The website stake page stays disabled until the program and config account exist on the cluster it queries.
