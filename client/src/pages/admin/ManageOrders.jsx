import { Eye, RefreshCw, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../../api/client.js';
import { adminApi } from '../../api/services.js';
import EmptyState from '../../components/EmptyState.jsx';
import FoodImage from '../../components/FoodImage.jsx';
import { PageLoader, Spinner } from '../../components/Loader.jsx';
import Modal from '../../components/Modal.jsx';
import OrderTracker from '../../components/OrderTracker.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import useDebounce from '../../hooks/useDebounce.js';
import { NEXT_STATUS, STATUS_LABEL } from '../../utils/constants.js';
import { dateTime, money } from '../../utils/format.js';

const FILTERS = ['All', 'Placed', 'Accepted', 'Preparing', 'Ready', 'Completed', 'Rejected', 'Cancelled'];
const ACTION_LABEL = { Accepted: 'Accept', Rejected: 'Reject', Preparing: 'Start preparing', Ready: 'Mark ready', Completed: 'Complete' };

function Actions({ order, onChange, busy }) {
  const next = NEXT_STATUS[order.status] || [];
  if (!next.length) return <span className="text-xs text-ink-400">No actions</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {next.map((s) => (
        <button
          key={s}
          disabled={busy}
          onClick={() => onChange(order, s)}
          className={`${s === 'Rejected' ? 'btn-danger' : s === 'Completed' ? 'btn-success' : 'btn-primary'} btn-sm`}
        >
          {ACTION_LABEL[s]}
        </button>
      ))}
    </div>
  );
}

export default function ManageOrders() {
  const [status, setStatus] = useState('All');
  const [search, setSearch] = useState('');
  const q = useDebounce(search);
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [viewing, setViewing] = useState(null);

  const load = useCallback(
    () =>
      adminApi
        .orders({ status, search: q || undefined, page })
        .then(setData)
        .catch((err) => toast.error(getErrorMessage(err))),
    [status, q, page]
  );

  useEffect(() => {
    load();
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => setPage(1), [status, q]);

  const changeStatus = async (order, next) => {
    let reason;
    if (next === 'Rejected') {
      reason = window.prompt('Reason for rejecting (shown to the student):', 'Item not available right now');
      if (reason === null) return;
    }
    setBusyId(order._id);
    try {
      const res = await adminApi.setStatus(order._id, next, reason);
      toast.success(res.message);
      setData((d) => ({ ...d, orders: d.orders.map((o) => (o._id === order._id ? res.order : o)) }));
      if (viewing?._id === order._id) setViewing(res.order);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Orders</h1>
          <p className="text-sm text-ink-500">Auto-refreshes every 20 seconds</p>
        </div>
        <button className="btn-secondary" onClick={load}><RefreshCw className="h-4 w-4" /> Refresh</button>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input className="input pl-10" placeholder="Search order number" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((s) => (
          <button key={s} className={status === s ? 'chip-on' : 'chip-off'} onClick={() => setStatus(s)}>{STATUS_LABEL[s] || s}</button>
        ))}
      </div>

      {!data ? (
        <PageLoader />
      ) : data.orders.length === 0 ? (
        <EmptyState emoji="🧾" title="No orders here" />
      ) : (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead className="border-b border-ink-100 bg-ink-50">
                <tr>
                  <th className="table-th">Order</th>
                  <th className="table-th">Student</th>
                  <th className="table-th">Items</th>
                  <th className="table-th">Total</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Actions</th>
                  <th className="table-th" />
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {data.orders.map((o) => (
                  <tr key={o._id} className="align-top hover:bg-ink-50/60">
                    <td className="table-td">
                      <p className="font-semibold">{o.orderNumber}</p>
                      <p className="text-xs text-ink-500">{dateTime(o.createdAt)}</p>
                      <p className="text-xs capitalize text-ink-500">{o.fulfillment}</p>
                    </td>
                    <td className="table-td">
                      <p className="font-medium">{o.userId?.name || '—'}</p>
                      <p className="text-xs text-ink-500">{o.userId?.email}</p>
                    </td>
                    <td className="table-td max-w-[220px] text-ink-700">{o.items.map((i) => `${i.title} ×${i.quantity}`).join(', ')}</td>
                    <td className="table-td font-semibold">{money(o.totalPrice)}</td>
                    <td className="table-td"><StatusBadge status={o.status} /></td>
                    <td className="table-td">{busyId === o._id ? <Spinner className="h-4 w-4" /> : <Actions order={o} onChange={changeStatus} busy={!!busyId} />}</td>
                    <td className="table-td"><button className="btn-ghost p-2" onClick={() => setViewing(o)} aria-label="View order"><Eye className="h-4 w-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.pages > 1 && (
            <div className="flex items-center justify-center gap-3 text-sm">
              <button className="btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
              <span>Page {data.page} of {data.pages}</span>
              <button className="btn-secondary btn-sm" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          )}
        </>
      )}

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing ? `Order ${viewing.orderNumber}` : ''} size="max-w-3xl">
        {viewing && (
          <div className="space-y-6">
            <OrderTracker order={viewing} />
            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-ink-50 p-4">
                <p className="font-semibold">{viewing.userId?.name}</p>
                <p className="text-ink-500">{viewing.userId?.email}</p>
                {viewing.userId?.phone && <p className="text-ink-500">{viewing.userId.phone}</p>}
              </div>
              <div className="rounded-xl bg-ink-50 p-4">
                <p><span className="text-ink-500">Mode:</span> <span className="capitalize">{viewing.fulfillment}</span></p>
                {viewing.deliveryLocation && <p><span className="text-ink-500">Location:</span> {viewing.deliveryLocation}</p>}
                <p><span className="text-ink-500">Payment:</span> <span className="uppercase">{viewing.paymentMethod}</span> ({viewing.paymentStatus})</p>
                {viewing.note && <p><span className="text-ink-500">Note:</span> {viewing.note}</p>}
              </div>
            </div>
            <ul className="divide-y divide-ink-100">
              {viewing.items.map((i) => (
                <li key={i.food} className="flex items-center gap-3 py-2.5 text-sm">
                  <FoodImage src={i.image} alt={i.title} category={i.category} className="h-10 w-10 rounded-lg" />
                  <span className="flex-1">{i.title} × {i.quantity}</span>
                  <span className="font-semibold">{money(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-4">
              <span className="text-lg font-bold">Total {money(viewing.totalPrice)}</span>
              <Actions order={viewing} onChange={changeStatus} busy={!!busyId} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
