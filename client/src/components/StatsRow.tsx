import { haversine, km } from '../geo';
import { useAppSelector } from '../store';

export function StatsRow() {
  const { orders, drivers } = useAppSelector((s) => s.dispatch);
  const open = orders.filter((o) => o.status !== 'delivered').length;
  const pending = orders.filter((o) => o.status === 'pending').length;
  const available = drivers.filter((d) => d.status === 'available').length;
  const avg = orders.length ? orders.reduce((sum, o) => sum + haversine(o.pickup, o.dropoff), 0) / orders.length : 0;

  const stats = [
    { label: 'Open orders', value: open, hint: `${pending} awaiting a driver` },
    { label: 'Available drivers', value: `${available}/${drivers.length}`, hint: 'ready for dispatch' },
    { label: 'Avg delivery distance', value: km(avg), hint: 'pickup → dropoff' },
  ];
  return (
    <div className="stats">
      {stats.map((s) => (
        <div className="stat" key={s.label}>
          <div className="stat__label">{s.label}</div>
          <div className="stat__value">{s.value}</div>
          <div className="stat__hint">{s.hint}</div>
        </div>
      ))}
    </div>
  );
}
