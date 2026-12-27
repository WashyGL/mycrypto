import React, { useState, useEffect } from 'react';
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

  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!address || !wallet) {
      setBalance(null);
      return;
    }

    let cancelled = false;

    async function fetchBalance() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(
          `https://toncenter.com/api/v2/getAddressBalance?address=${encodeURIComponent(address)}`
        );

        if (!response.ok) {
          throw new Error('Could not retrieve balance');
        }

        const data = await response.json();

        if (!data.ok) {
          throw new Error('TON API request failed');
        }

        if (!cancelled) {
          setBalance(
            (Number(data.result) / 1000000000).toFixed(4)
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchBalance();

    const timer = setInterval(fetchBalance, 15000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [address, wallet]);

  if (!restored) {
    return (
      <div className="app">
        <h2>MyCrypto</h2>
        <p>Restoring wallet connection...</p>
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
        <p>Total TON Balance</p>
        <h1>
          {loading && balance === null
            ? 'Loading...'
            : balance !== null
            ? `${balance} TON`
            : '0.0000 TON'}
        </h1>
        <small>
          {wallet ? 'TON Mainnet' : 'Connect your wallet'}
        </small>
        {error && <p>{error}</p>}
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
            <b>TON Mainnet</b>
          </div>
        </>
      )}

      <h3>Supported Assets</h3>

      <div className="coin">
        <span>💎 Toncoin</span>
        <b>{balance !== null ? `${balance} TON` : 'TON'}</b>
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
