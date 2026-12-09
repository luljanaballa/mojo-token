// Mojo (MOJO) web app – reads the token from a public RPC and sends
// transactions through the visitor's wallet (MetaMask or any EIP-1193 wallet).
(() => {
  "use strict";

  // ---------- configuration ----------
  // For local testing you can override any value in the URL, e.g.
  // index.html?rpc=http://127.0.0.1:8545&chainId=31337&address=0x...
  const params = new URLSearchParams(location.search);
  const CONFIG = {
    address: params.get("address") || "0xa38e80F8DB85d154F5D9a041ad33043E8F7bC474",
    chainId: Number(params.get("chainId") || 11155111),
    chainName: params.get("chainId") ? "Local network" : "Sepolia",
    rpc: params.get("rpc") || "https://ethereum-sepolia-rpc.publicnode.com",
    explorer: params.has("rpc") ? "" : "https://sepolia.etherscan.io",
    decimals: 18,
    transferLookback: 50000, // blocks to search for recent transfers
    transferChunk: 9000,
    maxTransfers: 10
  };

  const ABI = [
    "function totalSupply() view returns (uint256)",
    "function MAX_SUPPLY() view returns (uint256)",
    "function balanceOf(address) view returns (uint256)",
    "function owner() view returns (address)",
    "function transfer(address to, uint256 amount) returns (bool)",
    "function burn(uint256 amount)",
    "function mint(address to, uint256 amount)",
    "event Transfer(address indexed from, address indexed to, uint256 value)"
  ];

  const { ethers } = window;
  const $ = id => document.getElementById(id);
  const readProvider = new ethers.JsonRpcProvider(CONFIG.rpc, CONFIG.chainId, { staticNetwork: true });
  const token = new ethers.Contract(CONFIG.address, ABI, readProvider);

  const state = { account: null, signer: null, owner: null, balance: 0n, maxSupply: 0n, supply: 0n };

  // ---------- helpers ----------
  const fmt = value => {
    const n = Number(ethers.formatUnits(value, CONFIG.decimals));
    return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  };
  const short = addr => `${addr.slice(0, 6)}…${addr.slice(-4)}`;
  // The zero address means new tokens (as sender) or burned tokens (as receiver)
  const party = (addr, side) => addr === ethers.ZeroAddress
    ? document.createTextNode(side === "from" ? "— (minted)" : "— (burned)")
    : explorerLink(`address/${addr}`, short(addr));
  const explorerLink = (path, text) => {
    if (!CONFIG.explorer) return document.createTextNode(text);
    const a = document.createElement("a");
    a.href = `${CONFIG.explorer}/${path}`;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = text;
    return a;
  };

  function notify(message, kind = "") {
    const box = $("status");
    box.textContent = message;
    box.className = `notice ${kind}`.trim();
    box.hidden = !message;
  }

  function friendlyError(err) {
    if (err?.code === "ACTION_REJECTED" || err?.code === 4001 || err?.info?.error?.code === 4001) {
      return "You cancelled the transaction in your wallet.";
    }
    return err?.reason || err?.shortMessage || err?.info?.error?.message || err?.message || "Something went wrong.";
  }

  function parseAmount(raw) {
    const text = String(raw).trim();
    if (!text || Number(text) <= 0) throw new Error("Enter an amount greater than 0.");
    try {
      return ethers.parseUnits(text, CONFIG.decimals);
    } catch {
      throw new Error("Enter a valid amount (up to 18 decimals).");
    }
  }

  function parseAddress(raw) {
    const text = String(raw).trim();
    if (!ethers.isAddress(text)) throw new Error("Enter a valid 0x… address.");
    return ethers.getAddress(text);
  }

  function setWalletButtons() {
    document.querySelectorAll("[data-needs-wallet]").forEach(b => { b.disabled = !state.signer; });
  }

  // ---------- reading the chain ----------
  async function loadStats() {
    try {
      const [supply, maxSupply, owner] = await Promise.all([
        token.totalSupply(), token.MAX_SUPPLY(), token.owner()
      ]);
      Object.assign(state, { supply, maxSupply, owner });
      $("supply").textContent = `${fmt(supply)} MOJO`;
      $("max-supply").textContent = `${fmt(maxSupply)} MOJO`;
      const pct = maxSupply > 0n ? Number((supply * 10000n) / maxSupply) / 100 : 0;
      $("supply-bar").style.width = `${Math.min(pct, 100)}%`;
      $("supply-pct").textContent = `${pct}% of the maximum supply exists`;
      $("owner").textContent = owner;
      updateOwnerPanel();
    } catch (err) {
      notify(`Could not read the token from ${CONFIG.chainName}: ${friendlyError(err)}`, "error");
    }
  }

  async function loadBalance() {
    if (!state.account) {
      $("balance").textContent = "–";
      $("account").textContent = "Connect a wallet to see it";
      return;
    }
    state.balance = await token.balanceOf(state.account);
    $("balance").textContent = `${fmt(state.balance)} MOJO`;
    $("account").textContent = short(state.account);
    $("account").title = state.account;
  }

  async function loadTransfers() {
    const body = $("transfers");
    const row = (cells, cls = "") => {
      const tr = document.createElement("tr");
      cells.forEach((c, i) => {
        const td = document.createElement("td");
        if (i === 2) td.className = "num";
        if (c instanceof Node) td.appendChild(c); else td.textContent = c;
        tr.appendChild(td);
      });
      if (cls) tr.className = cls;
      return tr;
    };

    try {
      const latest = await readProvider.getBlockNumber();
      const floor = Math.max(0, latest - CONFIG.transferLookback);
      const filter = token.filters.Transfer();
      let events = [];
      for (let to = latest; to > floor && events.length < CONFIG.maxTransfers; to -= CONFIG.transferChunk) {
        const from = Math.max(floor, to - CONFIG.transferChunk + 1);
        try {
          const chunk = await token.queryFilter(filter, from, to);
          events = events.concat(chunk.reverse());
        } catch (err) {
          // Public RPCs often keep logs for recent blocks only ("pruned history").
          // Show what was found so far; the explorer link covers older history.
          if (to === latest) throw err;
          break;
        }
      }
      events = events.slice(0, CONFIG.maxTransfers);

      body.replaceChildren();
      if (!events.length) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 4;
        td.className = "muted";
        td.textContent = "No transfers in the last few thousand blocks. ";
        if (CONFIG.explorer) td.appendChild(explorerLink(`token/${CONFIG.address}`, "See the full history on Etherscan"));
        tr.appendChild(td);
        body.appendChild(tr);
        return;
      }
      events.forEach(e => {
        const { from, to, value } = e.args;
        body.appendChild(row([
          party(from, "from"),
          party(to, "to"),
          fmt(value),
          explorerLink(`tx/${e.transactionHash}`, short(e.transactionHash))
        ]));
      });
      if (CONFIG.explorer) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 4;
        td.className = "tiny muted";
        td.appendChild(explorerLink(`token/${CONFIG.address}`, "Full history on Etherscan →"));
        tr.appendChild(td);
        body.appendChild(tr);
      }
    } catch (err) {
      body.replaceChildren(row(["Could not load transfers: " + friendlyError(err), "", "", ""], "muted"));
    }
  }

  function updateOwnerPanel() {
    const isOwner = state.account && state.owner && state.account.toLowerCase() === state.owner.toLowerCase();
    $("mint-form").hidden = !isOwner;
  }

  // ---------- wallet ----------
  async function ensureNetwork() {
    const hex = "0x" + CONFIG.chainId.toString(16);
    const current = await window.ethereum.request({ method: "eth_chainId" });
    if (current.toLowerCase() === hex) return;
    try {
      await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: hex }] });
    } catch (err) {
      throw new Error(`Please switch your wallet to ${CONFIG.chainName}.`);
    }
  }

  async function connect() {
    if (!window.ethereum) {
      notify("No wallet found. Install MetaMask (metamask.io) to send MOJO – you can still view the token without it.", "error");
      return;
    }
    try {
      const [account] = await window.ethereum.request({ method: "eth_requestAccounts" });
      await ensureNetwork();
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      state.signer = await browserProvider.getSigner(account);
      state.account = ethers.getAddress(account);
      $("connect").textContent = short(state.account);
      $("network").textContent = CONFIG.chainName;
      $("network").className = "pill";
      notify("");
      setWalletButtons();
      updateOwnerPanel();
      await loadBalance();
    } catch (err) {
      notify(friendlyError(err), "error");
    }
  }

  function disconnectedState() {
    Object.assign(state, { account: null, signer: null, balance: 0n });
    $("connect").textContent = "Connect wallet";
    $("network").textContent = "Not connected";
    $("network").className = "pill pill-muted";
    setWalletButtons();
    updateOwnerPanel();
    loadBalance();
  }

  // Runs a transaction from the connected wallet and refreshes the page data.
  async function send(form, label, buildTx) {
    const button = form.querySelector("button[type=submit]");
    try {
      if (!state.signer) throw new Error("Connect your wallet first.");
      const tx = await buildTx(token.connect(state.signer));
      button.disabled = true;
      notify(`${label}: waiting for confirmation…`);
      await tx.wait();
      form.reset();
      await Promise.all([loadStats(), loadBalance(), loadTransfers()]);
      notify(`${label} confirmed.`, "ok");
    } catch (err) {
      notify(friendlyError(err), "error");
    } finally {
      button.disabled = !state.signer;
    }
  }

  // ---------- events ----------
  $("connect").addEventListener("click", connect);
  $("refresh").addEventListener("click", () => Promise.all([loadStats(), loadBalance(), loadTransfers()]));

  $("send-form").addEventListener("submit", e => {
    e.preventDefault();
    send(e.target, "Transfer", c => {
      const to = parseAddress($("send-to").value);
      const amount = parseAmount($("send-amount").value);
      if (amount > state.balance) throw new Error("The amount is larger than your balance.");
      return c.transfer(to, amount);
    });
  });

  $("burn-form").addEventListener("submit", e => {
    e.preventDefault();
    send(e.target, "Burn", c => {
      const amount = parseAmount($("burn-amount").value);
      if (amount > state.balance) throw new Error("You cannot burn more than your balance.");
      return c.burn(amount);
    });
  });

  $("mint-form").addEventListener("submit", e => {
    e.preventDefault();
    send(e.target, "Mint", c => {
      const to = parseAddress($("mint-to").value);
      const amount = parseAmount($("mint-amount").value);
      if (state.supply + amount > state.maxSupply) throw new Error("This would exceed the 21 million maximum supply.");
      return c.mint(to, amount);
    });
  });

  $("watch").addEventListener("click", async () => {
    try {
      const added = await window.ethereum.request({
        method: "wallet_watchAsset",
        params: {
          type: "ERC20",
          options: {
            address: CONFIG.address,
            symbol: "MOJO",
            decimals: CONFIG.decimals,
            image: new URL("logo.svg", location.href).href
          }
        }
      });
      notify(added ? "MOJO was added to your wallet." : "MOJO was not added.", added ? "ok" : "");
    } catch (err) {
      notify(friendlyError(err), "error");
    }
  });

  if (window.ethereum?.on) {
    window.ethereum.on("accountsChanged", accounts => (accounts.length ? connect() : disconnectedState()));
    window.ethereum.on("chainChanged", () => location.reload());
  }

  // ---------- start ----------
  $("contract-address").textContent = CONFIG.address;
  if (CONFIG.explorer) $("contract-link").href = `${CONFIG.explorer}/token/${CONFIG.address}`;
  setWalletButtons();
  loadStats();
  loadTransfers();
})();
