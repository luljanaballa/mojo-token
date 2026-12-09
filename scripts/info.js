const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const file = path.join(__dirname, "..", "deployments", `${hre.network.name}.json`);
  if (!fs.existsSync(file)) throw new Error("Tokeni nuk eshte hedhur ende ne kete rrjet. Ekzekuto: npm run deploy");
  const { address } = JSON.parse(fs.readFileSync(file, "utf8"));
  const [me] = await hre.ethers.getSigners();
  const mojo = await hre.ethers.getContractAt("Mojo", address);
  const who = process.env.ADDRESS || me.address;

  console.log(`Token:      ${await mojo.name()} (${await mojo.symbol()})`);
  console.log(`Kontrata:   ${address}`);
  console.log(`Furnizimi:  ${hre.ethers.formatUnits(await mojo.totalSupply(), 18)} MOJO`);
  console.log(`Bilanci i ${who}: ${hre.ethers.formatUnits(await mojo.balanceOf(who), 18)} MOJO`);
}

main().catch((e) => { console.error(e.message || e); process.exitCode = 1; });
