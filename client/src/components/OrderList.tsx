import { useState } from 'react';
import { haversine, km } from '../geo';
import { useAppDispatch, useAppSelector } from '../store';
import { assignOrder, deliverOrder, selectOrder } from '../store/dispatchSlice';
import { Order } from '../types';
import { StatusBadge } from './StatusBadge';

const STATUS_ORDER = { pending: 0, assigned: 1, delivered: 2 } as const;

export function OrderList() {
  const { orders, selectedOrderId } = useAppSelector((s) => s.dispatch);
  const dispatch = useAppDispatch();
  const sorted = [...orders].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.id.localeCompare(b.id));

  return (
    <section className="panel">
      <h2 className="panel__title">Orders <span className="count">{orders.length}</span></h2>
      <ul className="list">
        {sorted.map((o) => (
          <li key={o.id}>
            <button
              className={`card ${selectedOrderId === o.id ? 'card--selected' : ''}`}
              onClick={() => dispatch(selectOrder(o.id))}
              aria-expanded={selectedOrderId === o.id}
            >
              <div className="card__row">
                <span className="mono">{o.id}</span>
                <StatusBadge status={o.status} />
              </div>
              <div className="card__title">{o.customer}</div>
              <div className="card__meta">
                {o.pickup.label} → {o.dropoff.label} · {km(haversine(o.pickup, o.dropoff))}
              </div>
            </button>
            {selectedOrderId === o.id && <OrderActions order={o} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

function OrderActions({ order }: { order: Order }) {
  const { drivers, busy } = useAppSelector((s) => s.dispatch);
  const dispatch = useAppDispatch();
  // Suggest the driver closest to the pickup first.
  const ranked = [...drivers].sort((a, b) => haversine(a.location, order.pickup) - haversine(b.location, order.pickup));
  const [driverId, setDriverId] = useState(ranked.find((d) => d.status === 'available')?.id ?? ranked[0]?.id ?? '');
  const driver = drivers.find((d) => d.id === order.driverId);

  if (order.status === 'pending') {
    return (
      <div className="actions">
        <label className="actions__label" htmlFor={`driver-${order.id}`}>Assign to</label>
        <select id={`driver-${order.id}`} value={driverId} onChange={(e) => setDriverId(e.target.value)}>
          {ranked.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name} · {d.status} · {km(haversine(d.location, order.pickup))} away
            </option>
          ))}
        </select>
        <button className="btn btn--primary" disabled={busy || !driverId}
          onClick={() => dispatch(assignOrder({ orderId: order.id, driverId }))}>
          Assign
        </button>
      </div>
    );
  }
  if (order.status === 'assigned') {
    return (
      <div className="actions">
        <span className="actions__label">Driver: <strong>{driver?.name}</strong></span>
        <button className="btn" disabled={busy} onClick={() => dispatch(deliverOrder(order.id))}>Mark delivered</button>
      </div>
    );
  }
  return <div className="actions"><span className="actions__label">Delivered by <strong>{driver?.name}</strong></span></div>;
}
