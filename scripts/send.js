// Perdorimi: TO=0xAdresa AMOUNT=100 npm run send
const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const { TO, AMOUNT } = process.env;
  if (!TO || !hre.ethers.isAddress(TO)) throw new Error("Jep nje adrese te sakte: TO=0x... AMOUNT=100 npm run send");
  if (!AMOUNT || Number(AMOUNT) <= 0) throw new Error("Jep nje shume me te madhe se 0: AMOUNT=100");

  const file = path.join(__dirname, "..", "deployments", `${hre.network.name}.json`);
  if (!fs.existsSync(file)) throw new Error("Tokeni nuk eshte hedhur ende. Ekzekuto: npm run deploy");
  const { address } = JSON.parse(fs.readFileSync(file, "utf8"));

  const mojo = await hre.ethers.getContractAt("Mojo", address);
  const tx = await mojo.transfer(TO, hre.ethers.parseUnits(AMOUNT, 18));
  console.log(`Po dergohen ${AMOUNT} MOJO te ${TO}...`);
  await tx.wait();
  console.log("U dergua.");
  if (hre.network.name === "sepolia") console.log(`Transaksioni: https://sepolia.etherscan.io/tx/${tx.hash}`);
}

main().catch((e) => { console.error(e.message || e); process.exitCode = 1; });
