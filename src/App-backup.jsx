
import React, { useState, useEffect } from 'react';
import { Address } from '@ton/core';
import {
  TonConnectButton,
  useTonWallet,
  useTonAddress,
    useIsConnectionRestored,
  useTonConnectUI
} from '@tonconnect/ui-react';
import { QRCodeSVG } from 'qrcode.react';
import './App.css';

const USDT_MASTER =
  'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs';

function App() {
  const wallet = useTonWallet();
const address = useTonAddress();
const restored = useIsConnectionRestored();
const [tonConnectUI] = useTonConnectUI();

  const [balance, setBalance] = useState(null);
  const [usdt, setUsdt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
const [recipient, setRecipient] = useState('');
const [amount, setAmount] = useState('');
const [sending, setSending] = useState(false);
const [sendMessage, setSendMessage] = useState('');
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
        const tonUrl = new URL(
          'https://toncenter.com/api/v2/getAddressBalance'
        );
        tonUrl.searchParams.set('address', address);

        const tonResponse = await fetch(tonUrl);
        if (!tonResponse.ok) throw new Error('TON balance unavailable');

        const tonData = await tonResponse.json();
        if (!tonData.ok) throw new Error('TON balance unavailable');

        const usdtUrl = new URL(
          'https://toncenter.com/api/v3/jetton/wallets'
        );
        usdtUrl.searchParams.set('owner_address', address);
        usdtUrl.searchParams.set('jetton_address', USDT_MASTER);
        usdtUrl.searchParams.set('limit', '10');

        const usdtResponse = await fetch(usdtUrl);
        if (!usdtResponse.ok) throw new Error('USDT balance unavailable');

        const usdtData = await usdtResponse.json();

        const tokenWallet = usdtData.jetton_wallets?.find(
          item => item.jetton?.address === USDT_MASTER ||
                  item.jetton === USDT_MASTER
        );

        if (!cancelled) {
          setBalance(
            (Number(tonData.result) / 1000000000).toFixed(4)
          );
          setUsdt(
            tokenWallet
              ? (Number(tokenWallet.balance) / 1000000).toFixed(2)
              : '0.00'
          );
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchBalances();
    const timer = setInterval(fetchBalances, 30000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [address, wallet]);

  async function copyAddress() {
    if (!address) return;

    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy address. Please copy it manually.');
    }
  }
  async function sendTON(event) {
    event.preventDefault();
    setSendMessage('');

    if (!wallet || !address) {
      setSendMessage('Connect your wallet first.');
      return;
    }

    if (wallet.account.chain !== '-239') {
      setSendMessage('Please connect a TON Mainnet wallet.');
      return;
    }

    let parsedRecipient;

    try {
      parsedRecipient = Address.parse(recipient.trim()).toString();
    } catch {
      setSendMessage('Enter a valid TON wallet address.');
      return;
    }

    const amountText = amount.trim();

    if (!/^\d+(\.\d{1,9})?$/.test(amountText)) {
      setSendMessage('Enter a valid amount with up to 9 decimal places.');
      return;
    }

    const [whole, fraction = ''] = amountText.split('.');
    const nanoAmount = (
      BigInt(whole) * 1000000000n +
      BigInt(fraction.padEnd(9, '0'))
    ).toString();

    if (BigInt(nanoAmount) <= 0n) {
      setSendMessage('Amount must be greater than zero.');
      return;
    }

    if (!window.confirm(
      `Send ${amountText} TON to ${parsedRecipient}? Check the address carefully.`
    )) return;

    setSending(true);

    try {
      await tonConnectUI.sendTransaction({
        validUntil: Math.floor(Date.now() / 1000) + 300,
        messages: [{
          address: parsedRecipient,
          amount: nanoAmount
        }]
      });

      setSendMessage(
        'Wallet accepted the request. Check your wallet or blockchain explorer for confirmation.'
      );
      setRecipient('');
      setAmount('');
    } catch (err) {
      setSendMessage(err.message || 'Transaction was cancelled or failed.');
    } finally {
      setSending(false);
    }
  }
  if (!restored) {
    return <div className="app">Restoring wallet connection...</div>;
  }

  return (
    <div className="app">
      <header>
        <h2>MyCrypto</h2>
        <span>● Wallet Ready</span>
      </header>

      <section className="balance">
        <p>Total TON Balance</p>
        <h1>{balance !== null ? `${balance} TON` : 'Loading...'}</h1>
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

          <section className="balance">
            <h3>Receive Crypto</h3>
            <p>Scan this QR code to receive TON or USDT</p>
            <QRCodeSVG value={address} size={200} />
            <p>{address}</p>
            <button onClick={copyAddress}>
              {copied ? 'Copied!' : 'Copy Wallet Address'}
            </button>
          </section>
          <section className="balance">
            <h3>Send TON</h3>

            <form onSubmit={sendTON}>
              <input
                type="text"
                value={recipient}
                onChange={e => setRecipient(e.target.value)}
                placeholder="Recipient TON address"
                required
              />

              <input
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="Amount in TON (e.g. 0.1)"
                required
              />

              <button type="submit" disabled={sending}>
                {sending ? 'Waiting for wallet...' : 'Send TON'}
              </button>
            </form>

            {sendMessage && <p>{sendMessage}</p>}
          </section>
          <section className="balance">
            <h3>Send TON</h3>

            <form onSubmit={sendTON}>
              <input
                type="text"
                value={recipient}
                onChange={e => setRecipient(e.target.value)}
                placeholder="Recipient TON address"
                required
              />

              <input
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="Amount in TON (e.g. 0.1)"
                required
              />

              <button type="submit" disabled={sending}>
                {sending ? 'Waiting for wallet...' : 'Send TON'}
              </button>
            </form>

            {sendMessage && <p>{sendMessage}</p>}
          </section>
        </>
      )}

      <h3>Supported Assets</h3>

      <div className="coin">
        <span>💎 Toncoin</span>
        <b>{balance !== null ? `${balance} TON` : 'Loading...'}</b>
      </div>

      <div className="coin">
        <span>💵 USDT</span>
        <b>{usdt !== null ? `${usdt} USDT` : 'Loading...'}</b>
      </div>

      {error && <p>{error}</p>}

      <footer>MyCrypto Wallet</footer>
    </div>
  );
}

export default App;

