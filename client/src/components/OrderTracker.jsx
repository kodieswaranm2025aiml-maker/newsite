import { Check, ChefHat, ClipboardCheck, PackageCheck, Receipt, XCircle } from 'lucide-react';
import { TRACK_STEPS } from '../utils/constants.js';
import { dateTime } from '../utils/format.js';

const ICONS = [Receipt, ClipboardCheck, ChefHat, PackageCheck, Check];

/** Visual timeline: Placed → Accepted → Preparing → Ready → Completed */
export default function OrderTracker({ order }) {
  if (['Rejected', 'Cancelled'].includes(order.status)) {
    return (
      <div className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-red-800">
        <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <p className="font-semibold">Order {order.status.toLowerCase()}</p>
          {order.rejectionReason && <p className="text-sm">{order.rejectionReason}</p>}
        </div>
      </div>
    );
  }

  const current = TRACK_STEPS.findIndex((s) => s.key === order.status);
  const timeOf = (key) => order.statusHistory?.find((h) => h.status === key)?.at;

  return (
    <ol className="relative grid gap-0 sm:grid-cols-5">
      {TRACK_STEPS.map((step, i) => {
        const Icon = ICONS[i];
        const done = i <= current;
        const active = i === current && order.status !== 'Completed';
        return (
          <li key={step.key} className="relative flex gap-3 pb-6 sm:flex-col sm:items-center sm:pb-0 sm:text-center">
            {i < TRACK_STEPS.length - 1 && (
              <span
                className={`absolute left-5 top-10 h-[calc(100%-2.5rem)] w-0.5 sm:left-[calc(50%+1.25rem)] sm:top-5 sm:h-0.5 sm:w-[calc(100%-2.5rem)] ${
                  i < current ? 'bg-leaf-500' : 'bg-ink-200'
                }`}
              />
            )}
            <span
              className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition ${
                done ? 'border-leaf-500 bg-leaf-500 text-white' : 'border-ink-200 bg-white text-ink-400'
              } ${active ? 'ring-4 ring-leaf-100' : ''}`}
            >
              <Icon className="h-5 w-5" />
            </span>
            <div className="sm:mt-2">
              <p className={`text-sm font-semibold ${done ? 'text-ink-900' : 'text-ink-400'}`}>{step.label}</p>
              {timeOf(step.key) && <p className="text-xs text-ink-500">{dateTime(timeOf(step.key))}</p>}
              {active && <p className="text-xs font-medium text-leaf-700">In progress</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
