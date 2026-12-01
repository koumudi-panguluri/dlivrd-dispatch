import { DriverStatus, OrderStatus } from '../types';

export function StatusBadge({ status }: { status: OrderStatus | DriverStatus }) {
  return <span className={`badge badge--${status}`}>{status}</span>;
}
