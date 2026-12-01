import { useEffect } from 'react';
import { DriverList } from './components/DriverList';
import { MapView } from './components/MapView';
import { OrderList } from './components/OrderList';
import { StatsRow } from './components/StatsRow';
import { useAppDispatch, useAppSelector } from './store';
import { dismissError, fetchAll, resetDemo } from './store/dispatchSlice';

export default function App() {
  const dispatch = useAppDispatch();
  const { loading, error, busy } = useAppSelector((s) => s.dispatch);

  useEffect(() => { dispatch(fetchAll()); }, [dispatch]);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand__mark" aria-hidden>◆</span>
          <span className="brand__name">Dispatch</span>
          <span className="brand__city">Nashville, TN</span>
        </div>
        <button className="btn btn--ghost" disabled={busy} onClick={() => dispatch(resetDemo())}>Reset demo</button>
      </header>

      {error && (
        <div className="toast" role="alert">
          {error}
          <button className="toast__close" onClick={() => dispatch(dismissError())} aria-label="Dismiss">×</button>
        </div>
      )}

      <main className="layout">
        <aside className="sidebar">
          <StatsRow />
          {loading ? <p className="muted">Loading dispatch board…</p> : (<><OrderList /><DriverList /></>)}
        </aside>
        <div className="map-wrap">
          <MapView />
          <div className="legend">
            <span><i className="dot dot--driver" />Driver</span>
            <span><i className="dot dot--pickup" />Pickup</span>
            <span><i className="dot dot--dropoff" />Dropoff</span>
          </div>
        </div>
      </main>
    </div>
  );
}
