// Publikon kodin burim te kontrates ne explorer (Etherscan / Basescan / Arbiscan)
// dhe ne Sourcify, qe kushdo ta lexoje dhe ta krahasoje me kontraten ne rrjet.
const fs = require("fs");
const path = require("path");
const hre = require("hardhat");
const { EXPLORERS } = require("./explorers");

async function main() {
  const net = hre.network.name;
  const file = path.join(__dirname, "..", "deployments", `${net}.json`);
  if (!fs.existsSync(file)) throw new Error(`Tokeni nuk eshte hedhur ende ne ${net}.`);
  const { address, owner } = JSON.parse(fs.readFileSync(file, "utf8"));

  if (!process.env.ETHERSCAN_API_KEY) {
    console.log("Mungon ETHERSCAN_API_KEY ne .env - verifikohet vetem ne Sourcify.");
  }

  try {
    await hre.run("verify:verify", { address, constructorArguments: [owner] });
  } catch (e) {
    if (/already verified/i.test(e.message)) console.log("Kontrata eshte verifikuar tashme.");
    else throw e;
  }
  if (EXPLORERS[net]) console.log(`Kodi: ${EXPLORERS[net]}/address/${address}#code`);
}

main().catch((e) => { console.error(e.message || e); process.exitCode = 1; });
