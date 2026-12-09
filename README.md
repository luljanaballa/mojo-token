# Mojo (MOJO) – ERC-20 Token on Ethereum Sepolia

An ERC-20 token written in Solidity, tested with Hardhat and deployed to the **Ethereum Sepolia testnet**.

**Live contract:** [`0xa38e80F8DB85d154F5D9a041ad33043E8F7bC474`](https://sepolia.etherscan.io/token/0xa38e80F8DB85d154F5D9a041ad33043E8F7bC474)

> Educational project. Sepolia is a test network, so MOJO has no monetary value.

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
scripts/deploy.js          deploys the contract and saves the address to deployments/
scripts/info.js            shows token info and balances
scripts/send.js            transfers MOJO
test/Mojo.test.js          unit tests
deployments/sepolia.json   address of the live deployment
```

## Getting started

```bash
npm install
npm test               # 7 passing tests
```

### Deploy to Sepolia

```bash
npm run wallet         # creates a testnet wallet (key saved to .env, never committed)
# fund the printed address with Sepolia ETH from a faucet
npm run deploy
npm run info
TO=0x... AMOUNT=100 npm run send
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
