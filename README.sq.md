# Mojo (MOJO) - token ERC-20 ne Sepolia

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

### 7. (Opsionale) Verifiko kodin publikisht
```
npx hardhat verify --network sepolia ADRESA_E_KONTRATES ADRESA_JOTE
```
Keshtu kushdo e sheh kodin burimor te kontrates.

### 8. (Opsionale) Shihe ne MetaMask
Ne MetaMask zgjidh rrjetin Sepolia, pastaj **Import tokens** dhe ngjit adresen e kontrates.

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
