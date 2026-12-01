import { km } from '../geo';
import { pathKm, driverStops } from '../routeUtils';
import { useAppDispatch, useAppSelector } from '../store';
import { optimizeRoute, selectDriver } from '../store/dispatchSlice';
import { Driver } from '../types';
import { StatusBadge } from './StatusBadge';

export function DriverList() {
  const { drivers, orders, selectedDriverId } = useAppSelector((s) => s.dispatch);
  const dispatch = useAppDispatch();

  return (
    <section className="panel">
      <h2 className="panel__title">Drivers <span className="count">{drivers.length}</span></h2>
      <ul className="list">
        {drivers.map((d) => {
          const active = orders.filter((o) => o.driverId === d.id && o.status === 'assigned').length;
          return (
            <li key={d.id}>
              <button
                className={`card ${selectedDriverId === d.id ? 'card--selected' : ''}`}
                onClick={() => dispatch(selectDriver(d.id))}
                aria-expanded={selectedDriverId === d.id}
              >
                <div className="card__row">
                  <span className="card__title">{d.name}</span>
                  <StatusBadge status={d.status} />
                </div>
                <div className="card__meta">
                  {d.vehicle} · {active} active {active === 1 ? 'order' : 'orders'}
                  {d.route && ' · route optimized'}
                </div>
              </button>
              {selectedDriverId === d.id && <DriverActions driver={d} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function DriverActions({ driver }: { driver: Driver }) {
  const { orders, optimization, busy } = useAppSelector((s) => s.dispatch);
  const dispatch = useAppDispatch();
  const stops = driverStops(driver, orders);
  const result = optimization?.driverId === driver.id ? optimization : null;

  if (stops.length === 0) {
    return <div className="actions"><span className="actions__label">No stops yet — assign an order to this driver.</span></div>;
  }
  return (
    <div className="actions actions--column">
      <span className="actions__label">
        {stops.length} stops · current route {km(pathKm([driver.location, ...stops]))}
      </span>
      {stops.length > 2 && (
        <button className="btn btn--primary" disabled={busy} onClick={() => dispatch(optimizeRoute(driver.id))}>
          Optimize route
        </button>
      )}
      {result && (
        <div className="savings">
          <div><span>Before</span><strong>{km(result.beforeKm)}</strong></div>
          <div><span>After</span><strong>{km(result.afterKm)}</strong></div>
          <div className="savings__delta">
            <span>Saved</span>
            <strong>
              {km(result.beforeKm - result.afterKm)}
              {result.beforeKm > 0 && ` (${Math.round((1 - result.afterKm / result.beforeKm) * 100)}%)`}
            </strong>
          </div>
        </div>
      )}
    </div>
  );
}
