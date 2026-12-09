# Mojo (MOJO) - token ERC-20 ne Sepolia, Base dhe Arbitrum

Token i vertete ERC-20 ne rrjetin e provave **Sepolia** te Ethereum-it.
Funksionon si cdo monedhe kripto (adrese, transferta, Etherscan), por **nuk ka vlere monetare**.

| | |
|---|---|
| Emri | Mojo |
| Simboli | MOJO |
| Decimale | 18 |
| Furnizimi fillestar | 1 000 000 MOJO (i shkon pronarit) |
| Furnizimi maksimal | 21 000 000 MOJO |
| Funksione | transfer, burn (djegie), mint (vetem pronari) |

## Hapat

### 1. Instalo paketat (vetem nje here)
```
cd ~/Desktop/mojo-token
npm install
```

### 2. Provo qe gjithcka punon
```
npm test
```
Duhet te dalin 7 teste te gjelbra.

### 3. Krijo portofolin per testnet
```
npm run wallet
```
Te jep **adresen publike** (fillon me `0x...`). Celesi privat ruhet ne skedarin `.env`.
Mos ia jep askujt dhe mos e perdor per para te verteta.

### 4. Merr Sepolia ETH falas (per tarifat)
Hap nje nga keto faqe, ngjit adresen nga hapi 3 dhe kerko ETH:
- Google Cloud Web3 Faucet: https://cloud.google.com/application/web3/faucet/ethereum/sepolia (me llogari Google)
- Sepolia PoW Faucet: https://sepolia-faucet.pk910.de (pa llogari, "minon" ne shfletues per pak minuta)

Mjafton 0.01 Sepolia ETH.

### 5. Hidhe tokenin ne Sepolia
```
npm run deploy
```
Ne fund te jep adresen e kontrates dhe linkun ne Etherscan, p.sh.
`https://sepolia.etherscan.io/token/0x...`

### 6. Perdore
Shiko tokenin dhe bilancin:
```
npm run info
```
Dergo MOJO dikujt:
```
TO=0xAdresaEMarresit AMOUNT=100 npm run send
```

### 7. Verifiko kodin publikisht
1. Krijo nje llogari falas te https://etherscan.io dhe merr nje **API Key** (My Account → API Keys).
2. Shtoje ne `.env` si rresht te ri: `ETHERSCAN_API_KEY=celesi_yt`
3. Ekzekuto:
```
npm run verify:sepolia
```
Kontrata merr nje ✓ te gjelber ne Etherscan dhe kushdo e lexon kodin burimor. I njejti celes vlen edhe per Base dhe Arbitrum.

### 7b. Hidhe ne rrjete te tjera testimi (Base Sepolia, Arbitrum Sepolia)
I njejti portofol dhe i njejti kod. Te duhet vetem pak ETH testimi falas ne secilin rrjet:
- Base Sepolia: https://www.alchemy.com/faucets/base-sepolia
- Arbitrum Sepolia: https://www.alchemy.com/faucets/arbitrum-sepolia

Pastaj:
```
npm run deploy:base
npm run verify:base

npm run deploy:arbitrum
npm run verify:arbitrum
```
Adresat ruhen te `deployments/baseSepolia.json` dhe `deployments/arbitrumSepolia.json`.

### 8. (Opsionale) Shihe ne MetaMask
Ne MetaMask zgjidh rrjetin Sepolia, pastaj **Import tokens** dhe ngjit adresen e kontrates.

## Faqja web

Faqja e token-it ndodhet te dosja `docs/` dhe publikohet me GitHub Pages:
https://luljanaballa.github.io/mojo-token/

Aty kushdo sheh furnizimin dhe transfertat e fundit. Me MetaMask mund te dergosh, te djegesh dhe ta shtosh MOJO ne portofol. Paneli "Mint" shfaqet vetem per pronarin.

## Struktura
- `contracts/Mojo.sol` - kontrata e tokenit (OpenZeppelin ERC-20)
- `scripts/create-wallet.js` - krijon portofolin e testnet-it
- `scripts/deploy.js` - hedh tokenin ne rrjet
- `scripts/info.js`, `scripts/send.js` - bilanci dhe transfertat
- `test/Mojo.test.js` - testet
- `deployments/sepolia.json` - krijohet pas hedhjes, me adresen e kontrates

## Siguria
- `.env` nuk duhet ngarkuar ne GitHub (eshte ne `.gitignore`).
- Ky portofol eshte vetem per testnet.
