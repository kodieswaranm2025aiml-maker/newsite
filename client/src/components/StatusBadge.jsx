import { STATUS_LABEL, STATUS_STYLES } from '../utils/constants.js';

export default function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_STYLES[status] || 'bg-ink-100'}`}>{STATUS_LABEL[status] || status}</span>;
}
