# Mojo (MOJO) – Multi-Chain ERC-20 Token

[![tests](https://github.com/luljanaballa/mojo-token/actions/workflows/test.yml/badge.svg)](https://github.com/luljanaballa/mojo-token/actions/workflows/test.yml)

**Live web app:** https://luljanaballa.github.io/mojo-token/

An ERC-20 token written in Solidity, tested with Hardhat and deployed to **Ethereum Sepolia**. The project is also configured for the Layer 2 test networks **Base Sepolia** and **Arbitrum Sepolia**.

## Deployments

| Network | Chain ID | Contract |
|---|---|---|
| Ethereum Sepolia | 11155111 | [`0xa38e80F8DB85d154F5D9a041ad33043E8F7bC474`](https://sepolia.etherscan.io/token/0xa38e80F8DB85d154F5D9a041ad33043E8F7bC474) |
| Base Sepolia | 84532 | not deployed yet – `npm run deploy:base` |
| Arbitrum Sepolia | 421614 | not deployed yet – `npm run deploy:arbitrum` |

> Educational project. These are test networks, so MOJO has no monetary value.

## Web app

A static web app in [`docs/`](docs/) (HTML, CSS and JavaScript with ethers.js v6, no build step), published with GitHub Pages:

- reads total supply, maximum supply, owner and recent transfers from a public Sepolia RPC – no wallet needed
- connects MetaMask (or any EIP-1193 wallet) and switches it to Sepolia
- shows your balance and lets you **send** and **burn** MOJO
- **mint** panel that only appears for the contract owner, with the 21M cap checked before sending
- one-click **Add MOJO to MetaMask**
- validates addresses and amounts before anything reaches the wallet, and works on phones

To try it against a local chain:

```bash
npx hardhat node
npm run deploy:local -- --network localhost
# serve docs/ and open:
# index.html?rpc=http://127.0.0.1:8545&chainId=31337&address=<local contract address>
```

## Features

| | |
|---|---|
| Name / symbol | Mojo / MOJO |
| Decimals | 18 |
| Initial supply | 1,000,000 MOJO, minted to the owner |
| Maximum supply | 21,000,000 MOJO (enforced on-chain) |
| Minting | owner only (`Ownable`) |
| Burning | any holder (`ERC20Burnable`) |

Built on audited [OpenZeppelin Contracts v5](https://docs.openzeppelin.com/contracts/5.x/).

## Tech stack

Solidity 0.8.24 · OpenZeppelin · Hardhat · ethers.js v6 · Mocha/Chai

## Project structure

```
contracts/Mojo.sol         ERC-20 contract
scripts/create-wallet.js   creates a testnet-only wallet and stores the key in .env
scripts/deploy.js          deploys the contract and saves the address to deployments/<network>.json
scripts/verify.js          publishes the source code on Etherscan / Basescan / Arbiscan and Sourcify
scripts/info.js            shows token info and balances
scripts/send.js            transfers MOJO
scripts/explorers.js       block explorer and faucet links per network
test/Mojo.test.js          unit tests
docs/                      web app (GitHub Pages)
.github/workflows/         runs the tests on every push
deployments/               addresses of the live deployments (one JSON file per network)
```

## Getting started

```bash
npm install
npm test               # 7 passing tests
```

### Deploy

```bash
npm run wallet           # creates a testnet wallet (key saved to .env, never committed)
# fund the printed address with test ETH from a faucet on each network

npm run deploy           # Ethereum Sepolia
npm run deploy:base      # Base Sepolia
npm run deploy:arbitrum  # Arbitrum Sepolia

npm run info             # or info:base / info:arbitrum
TO=0x... AMOUNT=100 npm run send
```

### Verify the source code

Add `ETHERSCAN_API_KEY=...` to `.env` (one Etherscan API v2 key works for every network), then:

```bash
npm run verify:sepolia
npm run verify:base
npm run verify:arbitrum
```

## Tests

- name, symbol and decimals
- initial supply goes to the owner
- transfers between accounts
- rejects transfers above the balance
- only the owner can mint
- minting cannot exceed the 21M maximum supply
- burning reduces the total supply

## Author

Luljana Balla – M.Sc. student in Quantum Information Technology, "Aleksandër Moisiu" University of Durrës

Albanian instructions: [README.sq.md](README.sq.md)
