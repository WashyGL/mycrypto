
import React from 'react';
import {
  TonConnectButton,
  useTonWallet,
  useTonAddress,
  useIsConnectionRestored
} from '@tonconnect/ui-react';

import './App.css';

function App() {
  const wallet = useTonWallet();
  const address = useTonAddress();
  const restored = useIsConnectionRestored();

  if (!restored) {
    return (
      <div className="app">
        <h2>MyCrypto</h2>
        <p>Restoring your wallet connection...</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header>
        <h2>MyCrypto</h2>
        <span>● Wallet Ready</span>
      </header>

      <section className="balance">
        <p>Wallet Status</p>
        <h2>{wallet ? 'Connected' : 'Not Connected'}</h2>
        <small>
          {wallet
            ? 'Your wallet connection is active'
            : 'Connect your TON wallet'}
        </small>
      </section>

      <div className="wallet-connect">
        <h3>My Wallet</h3>
        <TonConnectButton />
      </div>

      {wallet && (
        <>
          <h3>Wallet Address</h3>
          <div className="coin">
            <span>{address}</span>
          </div>

          <div className="coin">
            <span>Network</span>
            <b>{wallet.account.chain}</b>
          </div>
        </>
      )}

      <h3>Supported Assets</h3>

      <div className="coin">
        <span>💎 Toncoin</span>
        <b>TON</b>
      </div>

      <div className="coin">
        <span>💵 Tether</span>
        <b>TON Jetton</b>
      </div>

      <footer>MyCrypto Wallet</footer>
    </div>
  );
}

export default App;

