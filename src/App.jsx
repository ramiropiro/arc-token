import { useState, useEffect } from "react";
import { createToken } from "./eth";

export default function App() {
  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [supply, setSupply] = useState("");
  const [loading, setLoading] = useState(false);
  const [tokenAddress, setTokenAddress] = useState(null);
  const [error, setError] = useState(null);
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setTokenAddress(null);

    if (!name || !symbol || !supply) {
      setError("Todos los campos son obligatorios");
      return;
    }

    if (symbol.length < 3 || symbol.length > 6) {
      setError("El símbolo debe tener entre 3 y 6 caracteres");
      return;
    }

    try {
      setLoading(true);
      const address = await createToken(
        name,
        symbol.toUpperCase(),
        Number(supply)
      );
      setTokenAddress(address);
    } catch (err) {
      setError(err.message || "Error al crear el token");
    } finally {
      setLoading(false);
    }
  }

  async function addToMetamask() {
    await window.ethereum.request({
      method: "wallet_watchAsset",
      params: {
        type: "ERC20",
        options: {
          address: tokenAddress,
          symbol: symbol.toUpperCase(),
          decimals: 18
        }
      }
    });
  }

  return (
    <div className="page">
      <div className="card">

        {/* Theme toggle */}
        <button
          className="theme-toggle"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
        </button>

        {/* Arc logo */}
        <div className="logo">
          <img
            src="https://testnet.arcscan.app/assets/configs/network_logo.svg"
            alt="Arc"
          />
        </div>

        <h1>Arc Token Generator</h1>
        <p className="subtitle">Create ERC-20 tokens on Arc Testnet</p>

        <form onSubmit={handleSubmit} className="form">
          <label>
            Token Name
            <input
              placeholder="Play Token"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </label>

          <label>
            Symbol
            <input
              placeholder="PLAY"
              value={symbol}
              onChange={e => setSymbol(e.target.value)}
            />
          </label>

          <label>
            Total Supply
            <input
              type="number"
              placeholder="1000000000"
              value={supply}
              onChange={e => setSupply(e.target.value)}
            />
          </label>

          <button disabled={loading} className="primary">
            {loading ? "Deploying token…" : "Create Token"}
          </button>
        </form>

        {error && <div className="error">{error}</div>}

        {tokenAddress && (
          <div className="success">
            <p><b>Token deployed successfully</b></p>
            <code>{tokenAddress}</code>

            <button onClick={addToMetamask} className="secondary">
              Add to MetaMask
            </button>
          </div>
        )}

        <div className="footer">
          ⚠️ Arc Testnet only · No real value
        </div>
      </div>
    </div>
  );
}
