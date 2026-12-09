// Krijon nje portofol te ri VETEM per testnet dhe e ruan celesin ne .env
// Celesi privat qendron vetem ne kompjuterin tend. Mos ia jep askujt.
const fs = require("fs");
const path = require("path");
const { Wallet } = require("ethers");

const envPath = path.join(__dirname, "..", ".env");
const existing = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";

if (/^PRIVATE_KEY=0x[0-9a-fA-F]{64}/m.test(existing)) {
  const key = existing.match(/^PRIVATE_KEY=(0x[0-9a-fA-F]{64})/m)[1];
  console.log("Ke tashme nje portofol ne .env - nuk e mbishkruaj.");
  console.log("Adresa jote:", new Wallet(key).address);
  process.exit(0);
}

const wallet = Wallet.createRandom();
fs.writeFileSync(envPath, existing + (existing && !existing.endsWith("\n") ? "\n" : "") + `PRIVATE_KEY=${wallet.privateKey}\n`, { mode: 0o600 });

console.log("U krijua portofoli i ri (vetem per Sepolia testnet).");
console.log("");
console.log("Adresa jote publike (kete mund ta japesh):");
console.log("  " + wallet.address);
console.log("");
console.log("Celesi privat u ruajt ne skedarin .env. Mos e nda me askend dhe");
console.log("mos e perdor kete portofol per para te verteta.");
