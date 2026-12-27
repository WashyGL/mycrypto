
import React, { useState, useEffect } from 'react';
import {
  TonConnectButton,
  useTonWallet,
  useTonAddress,
  useIsConnectionRestored
} from '@tonconnect/ui-react';

import './App.css';

const USDT_MASTER =
  'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs';

function App() {
  const wallet = useTonWallet();
  const address = useTonAddress();
  const restored = useIsConnectionRestored();

  const [balance, setBalance] = useState(null);
  const [usdt, setUsdt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!wallet || !address) {
      setBalance(null);
      setUsdt(null);
      return;
    }

    let cancelled = false;

    async function fetchBalances() {
      setLoading(true);
      setError('');

      try {
        const tonResponse = await fetch(
          `https://toncenter.com/api/v2/getAddressBalance?address=${encodeURIComponent(address)}`
        );

        if (!tonResponse.ok) {
          throw new Error('TON balance request failed');
        }

        const tonData = await tonResponse.json();

        if (!tonData.ok) {
          throw new Error('Could not read TON balance');
        }

        const usdtUrl = new URL(
          'https://toncenter.com/api/v3/jetton/wallets'
        );

        usdtUrl.searchParams.set('owner_address', address);
        usdtUrl.searchParams.set('jetton_address', USDT_MASTER);
        usdtUrl.searchParams.set('limit', '10');

        const usdtResponse = await fetch(usdtUrl);

        if (!usdtResponse.ok) {
          throw new Error('USDT balance request failed');
        }

        const usdtData = await usdtResponse.json();

        const tokenWallet = usdtData.jetton_wallets?.find(
          item => item.jetton?.address === USDT_MASTER ||
                  item.jetton === USDT_MASTER
        );

        const usdtBalance = tokenWallet
          ? Number(tokenWallet.balance) / 1000000
          : 0;

        if (!cancelled) {
          setBalance(
            (Number(tonData.result) / 1000000000).toFixed(4)
          );
          setUsdt(usdtBalance.toFixed(2));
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

    fetchBalances();

    const timer = setInterval(fetchBalances, 30000);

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
        <small>TON Mainnet</small>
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
        <b>{balance !== null ? `${balance} TON` : 'Loading...'}</b>
      </div>

      <div className="coin">
        <span>💵 USDT</span>
        <b>
          {usdt !== null ? `${usdt} USDT` : 'Loading...'}
        </b>
      </div>

      {error && <p>{error}</p>}

      <footer>MyCrypto Wallet</footer>
    </div>
  );
}

export default App;

