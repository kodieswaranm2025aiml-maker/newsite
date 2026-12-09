import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../../api/client.js';
import { adminApi } from '../../api/services.js';
import EmptyState from '../../components/EmptyState.jsx';
import { PageLoader } from '../../components/Loader.jsx';
import useDebounce from '../../hooks/useDebounce.js';
import { dateOnly, money } from '../../utils/format.js';

export default function Users() {
  const [search, setSearch] = useState('');
  const q = useDebounce(search);
  const [data, setData] = useState(null);

  useEffect(() => {
    adminApi.users({ search: q || undefined, limit: 100 }).then(setData).catch((err) => toast.error(getErrorMessage(err)));
  }, [q]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Students</h1>
        <p className="text-sm text-ink-500">{data?.total ?? '…'} registered</p>
      </div>
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input className="input pl-10" placeholder="Search name or email" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {!data ? (
        <PageLoader />
      ) : data.users.length === 0 ? (
        <EmptyState emoji="🎓" title="No students found" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-ink-100 bg-ink-50">
              <tr><th className="table-th">Name</th><th className="table-th">Email</th><th className="table-th">Phone</th><th className="table-th">Orders</th><th className="table-th">Spent</th><th className="table-th">Joined</th></tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {data.users.map((u) => (
                <tr key={u._id}>
                  <td className="table-td font-semibold">{u.name}</td>
                  <td className="table-td text-ink-500">{u.email}</td>
                  <td className="table-td text-ink-500">{u.phone || '—'}</td>
                  <td className="table-td">{u.orders}</td>
                  <td className="table-td font-semibold">{money(u.spent)}</td>
                  <td className="table-td text-ink-500">{dateOnly(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
