import React from "react";
import "./App.css";

function App() {
  const tg = window.Telegram?.WebApp;

  React.useEffect(() => {
    tg?.ready();
    tg?.expand();
  }, []);

  const user = tg?.initDataUnsafe?.user;

  return (
    <div className="app">
      <header>
        <h2>MyCrypto</h2>
        <span>● Wallet Active</span>
      </header>

      <section className="balance">
        <p>Total Balance</p>
        <h1>$1,250.00</h1>
        <small>≈ 1,250 USDT</small>
      </section>

      <div className="actions">
        {["Buy", "Sell", "Send", "Receive"].map(item => (
          <button key={item} onClick={() =>
            tg?.showAlert(`${item} feature coming soon`)
          }>
            {item}
          </button>
        ))}
      </div>

      <h3>Your Assets</h3>

      <div classNam
e="coin">
        <span>₿ Bitcoin</span>
        <b>0.015 BTC</b>
      </div>

      <div className="coin">
        <span>₮ Tether USDT</span>
        <b>750 USDT</b>
      </div>

      <div className="coin">
        <span>◆ Ethereum</span>
        <b>0.25 ETH</b>
      </div>

      <footer>
        Welcome {user?.first_name || "User"}
      </footer>
    </div>
  );
}

export default App;
