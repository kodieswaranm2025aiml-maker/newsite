import { ArrowLeft, CreditCard, Smartphone, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { orderApi } from '../api/services.js';
import { PageLoader } from '../components/Loader.jsx';
import { money } from '../utils/format.js';

const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM', 'Other UPI app'];

export default function Payment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [selectedApp, setSelectedApp] = useState('Google Pay');
  const [busy, setBusy] = useState(false);
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvv: '' });
  const [cardError, setCardError] = useState('');

  useEffect(() => {
    orderApi.get(id).then((r) => setOrder(r.order)).catch(() => setOrder(false));
  }, [id]);

  const qrText = useMemo(
    () => order ? `DEMO ONLY | CANTEEN ORDER ${order.orderNumber} | AMOUNT INR ${order.totalPrice}` : '',
    [order]
  );

  if (order === null) return <PageLoader />;
  if (!order) return <div className="container-app py-16 text-center"><h1 className="text-2xl font-bold">Order not found</h1><Link className="btn-primary mt-5" to="/orders">My orders</Link></div>;
  if (order.paymentMethod === 'cash') return <div className="container-app py-16 text-center"><p>This order is set to cash at counter.</p><Link className="btn-primary mt-4" to={`/order-confirmation/${id}`}>View bill</Link></div>;

  const finishDemoPayment = async () => {
    setBusy(true);
    try {
      await orderApi.completeDemoPayment(id);
      toast.success('Demo payment completed');
      navigate(`/order-confirmation/${id}`, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Demo payment is unavailable');
    } finally {
      setBusy(false);
    }
  };

  const submitCard = (event) => {
    event.preventDefault();
    const digits = card.number.replace(/\s/g, '');
    if (card.name.trim().length < 2) return setCardError('Enter the cardholder name.');
    if (!/^\d{16}$/.test(digits)) return setCardError('For this demo, enter a 16-digit test card number.');
    const checksum = digits.split('').reverse().reduce((total, digit, index) => {
      let value = Number(digit);
      if (index % 2 === 1) { value *= 2; if (value > 9) value -= 9; }
      return total + value;
    }, 0);
    if (checksum % 10 !== 0) return setCardError('Use a valid demo card number, such as 4242 4242 4242 4242.');
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry)) return setCardError('Enter expiry as MM/YY.');
    const [month, year] = card.expiry.split('/').map(Number);
    if (new Date(2000 + year, month, 0, 23, 59, 59) < new Date()) return setCardError('This demo card has expired.');
    if (!/^\d{3,4}$/.test(card.cvv)) return setCardError('Enter a 3 or 4 digit demo CVV.');
    setCardError('');
    finishDemoPayment();
  };

  return (
    <div className="container-app max-w-4xl py-8">
      <Link to="/orders" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700"><ArrowLeft className="h-4 w-4" /> My orders</Link>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="card p-5 sm:p-7">
          {order.paymentMethod === 'upi' ? (
            <>
              <div className="flex items-center gap-3"><Smartphone className="h-7 w-7 text-brand-600" /><div><h1 className="text-2xl font-bold">Pay using UPI</h1><p className="text-sm text-ink-500">Choose an app and scan the demo QR.</p></div></div>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {UPI_APPS.map((app) => <button type="button" key={app} onClick={() => setSelectedApp(app)} className={`rounded-xl border-2 p-3 text-left text-sm font-semibold ${selectedApp === app ? 'border-brand-600 bg-brand-50 text-brand-800' : 'border-ink-100 hover:border-ink-300'}`}>{app}</button>)}
              </div>
              <div className="mt-6 rounded-2xl bg-ink-50 p-5 text-center">
                <p className="font-semibold">Scan with {selectedApp}</p>
                <img className="mx-auto mt-4 h-52 w-52 rounded-xl border bg-white p-2" src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(qrText)}`} alt="Demo QR code containing non-payment demonstration text" />
                <p className="mt-3 text-xs font-bold uppercase tracking-wide text-amber-700">Demo QR — not a payment QR</p>
                <p className="mt-1 break-all text-xs text-ink-500">Demo reference: {order.orderNumber}</p>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3"><CreditCard className="h-7 w-7 text-brand-600" /><div><h1 className="text-2xl font-bold">Card payment demo</h1><p className="text-sm text-ink-500">Enter test values to preview the checkout flow.</p></div></div>
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Demo only. Do not enter real card details. These fields are used only in your browser and are never sent to the server.</div>
              <form className="mt-5 space-y-4" onSubmit={submitCard}>
                <div><label className="label" htmlFor="card-name">Cardholder name</label><input id="card-name" autoComplete="off" className="input" placeholder="Demo User" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} /></div>
                <div><label className="label" htmlFor="card-number">Card number</label><input id="card-number" inputMode="numeric" autoComplete="off" maxLength={19} className="input" placeholder="4242 4242 4242 4242" value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value.replace(/[^\d ]/g, '').slice(0, 19) })} /></div>
                <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="card-expiry">Expiry (MM/YY)</label><input id="card-expiry" autoComplete="off" className="input" placeholder="12/29" maxLength={5} value={card.expiry} onChange={(e) => setCard({ ...card, expiry: e.target.value.replace(/[^\d/]/g, '').slice(0, 5) })} /></div><div><label className="label" htmlFor="card-cvv">CVV</label><input id="card-cvv" inputMode="numeric" autoComplete="off" type="password" maxLength={4} className="input" placeholder="123" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })} /></div></div>
                {cardError && <p className="field-error">{cardError}</p>}
                <button className="btn-primary w-full py-3" disabled={busy || !import.meta.env.DEV}>{busy ? 'Processing demo…' : `Simulate payment · ${money(order.totalPrice)}`}</button>
              </form>
            </>
          )}
          {order.paymentMethod === 'upi' && <button onClick={finishDemoPayment} disabled={busy || !import.meta.env.DEV} className="btn-primary mt-5 w-full py-3">{busy ? 'Processing demo…' : 'I have completed payment (demo)'}</button>}
          {!import.meta.env.DEV && <p className="mt-3 text-xs text-amber-700">Demo payment simulation is disabled in production. Configure a real payment gateway to accept online payments.</p>}
          <p className="mt-4 flex items-center justify-center gap-2 text-xs text-ink-500"><ShieldCheck className="h-4 w-4" /> No real money is transferred in this demonstration.</p>
        </section>

        <aside className="card h-fit p-5">
          <h2 className="font-bold">Order summary</h2>
          <p className="mt-2 text-xs text-ink-500">{order.orderNumber}</p>
          <div className="my-4 space-y-3 border-y border-dashed border-ink-200 py-4">
            {order.items.map((item, index) => <div key={`${item.food}-${index}`} className="flex justify-between gap-3 text-sm"><span>{item.title} × {item.quantity}</span><span className="font-semibold">{money(item.price * item.quantity)}</span></div>)}
          </div>
          <div className="flex justify-between text-lg font-bold"><span>Total</span><span>{money(order.totalPrice)}</span></div>
          <p className="mt-3 text-xs text-ink-500">Payment status: <span className="font-semibold capitalize">{order.paymentStatus}</span></p>
        </aside>
      </div>
    </div>
  );
}
