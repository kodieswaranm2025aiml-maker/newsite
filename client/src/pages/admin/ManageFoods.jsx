import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../../api/client.js';
import { foodApi } from '../../api/services.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import FoodImage from '../../components/FoodImage.jsx';
import { PageLoader } from '../../components/Loader.jsx';
import Modal from '../../components/Modal.jsx';
import VegBadge from '../../components/VegBadge.jsx';
import useDebounce from '../../hooks/useDebounce.js';
import { CATEGORIES } from '../../utils/constants.js';
import { money } from '../../utils/format.js';
import FoodForm from './FoodForm.jsx';

export default function ManageFoods() {
  const [foods, setFoods] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const q = useDebounce(search);
  const [editing, setEditing] = useState(undefined); // undefined = closed, null = new, object = edit
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () =>
    foodApi
      .list({ search: q || undefined, category, sort: 'name', limit: 200 })
      .then((r) => setFoods(r.foods))
      .catch((err) => toast.error(getErrorMessage(err)));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, category]);

  const save = async (fd) => {
    setSaving(true);
    try {
      const res = editing ? await foodApi.update(editing._id, fd) : await foodApi.create(fd);
      toast.success(res.message);
      setEditing(undefined);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (food) => {
    setFoods((list) => list.map((f) => (f._id === food._id ? { ...f, availability: !f.availability } : f)));
    try {
      toast.success((await foodApi.setAvailability(food._id, !food.availability)).message);
    } catch (err) {
      toast.error(getErrorMessage(err));
      load();
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      toast.success((await foodApi.remove(deleting._id)).message);
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Food items</h1>
          <p className="text-sm text-ink-500">{foods?.length ?? '…'} items</p>
        </div>
        <button className="btn-primary" onClick={() => setEditing(null)}><Plus className="h-4 w-4" /> Add food</button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input className="input pl-10" placeholder="Search food" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input sm:w-52" value={category} onChange={(e) => setCategory(e.target.value)}>
          {['All', ...CATEGORIES].map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {foods === null ? (
        <PageLoader />
      ) : foods.length === 0 ? (
        <EmptyState title="No food items" message="Add your first item to the menu." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-ink-100 bg-ink-50">
              <tr>
                <th className="table-th">Item</th>
                <th className="table-th">Category</th>
                <th className="table-th">Price</th>
                <th className="table-th">Sold</th>
                <th className="table-th">Available</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {foods.map((f) => (
                <tr key={f._id} className="hover:bg-ink-50/60">
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      <FoodImage src={f.image} alt={f.title} category={f.category} className="h-11 w-11 shrink-0 rounded-lg" />
                      <span className="flex items-center gap-2 font-semibold"><VegBadge isVeg={f.isVeg} /> {f.title}</span>
                    </div>
                  </td>
                  <td className="table-td text-ink-500">{f.category}</td>
                  <td className="table-td font-semibold">{money(f.price)}</td>
                  <td className="table-td text-ink-500">{f.orderCount}</td>
                  <td className="table-td">
                    <button
                      role="switch"
                      aria-checked={f.availability}
                      aria-label={`Toggle availability for ${f.title}`}
                      onClick={() => toggle(f)}
                      className={`relative h-6 w-11 rounded-full transition ${f.availability ? 'bg-leaf-500' : 'bg-ink-200'}`}
                    >
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${f.availability ? 'left-[22px]' : 'left-0.5'}`} />
                    </button>
                  </td>
                  <td className="table-td">
                    <div className="flex justify-end gap-1">
                      <button className="btn-ghost p-2" onClick={() => setEditing(f)} aria-label={`Edit ${f.title}`}><Pencil className="h-4 w-4" /></button>
                      <button className="btn-ghost p-2 text-red-600 hover:bg-red-50" onClick={() => setDeleting(f)} aria-label={`Delete ${f.title}`}><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={editing !== undefined} onClose={() => setEditing(undefined)} title={editing ? `Edit ${editing.title}` : 'Add food item'}>
        <FoodForm initial={editing} onSubmit={save} saving={saving} />
      </Modal>
      <ConfirmDialog
        open={!!deleting}
        title="Delete food item?"
        message={`"${deleting?.title}" will be removed from the menu. Past orders keep their record.`}
        confirmLabel="Delete"
        danger
        loading={busy}
        onConfirm={remove}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
