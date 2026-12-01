import L, { LatLngExpression } from 'leaflet';
import { useEffect, useRef } from 'react';
import { CircleMarker, MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet';
import { driverStops } from '../routeUtils';
import { useAppDispatch, useAppSelector } from '../store';
import { selectDriver, selectOrder } from '../store/dispatchSlice';
import { LatLng } from '../types';

const COLORS = { driver: '#4f46e5', pickup: '#0d9488', dropoff: '#d97706', route: '#4f46e5', ghost: '#94a3b8' };
const pt = (p: LatLng): LatLngExpression => [p.lat, p.lng];

const numberIcon = (n: number) =>
  L.divIcon({ className: 'stop-num', html: `<span>${n}</span>`, iconSize: [22, 22], iconAnchor: [11, 11] });

function FitOnLoad({ points }: { points: LatLng[] }) {
  const map = useMap();
  const done = useRef(false);
  useEffect(() => {
    if (done.current || points.length === 0) return;
    map.fitBounds(L.latLngBounds(points.map(pt)), { padding: [40, 40] });
    done.current = true;
  }, [map, points]);
  return null;
}

export function MapView() {
  const { orders, drivers, selectedOrderId, selectedDriverId, optimization } = useAppSelector((s) => s.dispatch);
  const dispatch = useAppDispatch();
  const selectedOrder = orders.find((o) => o.id === selectedOrderId);
  const selectedDriver = drivers.find((d) => d.id === selectedDriverId);
  const visibleOrders = orders.filter((o) => o.status !== 'delivered' || o.id === selectedOrderId);
  const allPoints = [...drivers.map((d) => d.location), ...orders.flatMap((o) => [o.pickup, o.dropoff])];

  // Faint route for every busy driver so the map shows the whole operation.
  const backgroundRoutes = drivers
    .filter((d) => d.id !== selectedDriverId)
    .map((d) => ({ id: d.id, path: [d.location, ...driverStops(d, orders)] }))
    .filter((r) => r.path.length > 1);

  const selectedRoute = selectedDriver ? [selectedDriver.location, ...driverStops(selectedDriver, orders)] : null;
  const orderDriver = selectedOrder && drivers.find((d) => d.id === selectedOrder.driverId);
  const showGhost = optimization && optimization.driverId === selectedDriverId && selectedDriver;

  return (
    <MapContainer center={[36.16, -86.78]} zoom={13} zoomSnap={0.25} className="map" zoomControl>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitOnLoad points={allPoints} />

      {backgroundRoutes.map((r) => (
        <Polyline key={r.id} positions={r.path.map(pt)} pathOptions={{ color: COLORS.route, weight: 2, opacity: 0.25 }} />
      ))}

      {showGhost && (
        <Polyline positions={[selectedDriver.location, ...optimization.original].map(pt)}
          pathOptions={{ color: COLORS.ghost, weight: 3, dashArray: '6 8' }}>
          <Tooltip sticky>Original order</Tooltip>
        </Polyline>
      )}
      {selectedRoute && selectedRoute.length > 1 && (
        <>
          <Polyline positions={selectedRoute.map(pt)} pathOptions={{ color: COLORS.route, weight: 5, opacity: 0.9 }} />
          {selectedRoute.slice(1).map((s, i) => (
            <Marker key={`${i}-${s.lat}`} position={pt(s)} icon={numberIcon(i + 1)} interactive={false} />
          ))}
        </>
      )}

      {selectedOrder && (
        <Polyline
          positions={(orderDriver && selectedOrder.status === 'assigned'
            ? [orderDriver.location, selectedOrder.pickup, selectedOrder.dropoff]
            : [selectedOrder.pickup, selectedOrder.dropoff]).map(pt)}
          pathOptions={{ color: COLORS.route, weight: 5, dashArray: selectedOrder.status === 'pending' ? '8 8' : undefined }}
        />
      )}

      {visibleOrders.map((o) => {
        const dim = (selectedOrderId && o.id !== selectedOrderId) || (selectedDriverId && o.driverId !== selectedDriverId);
        const opacity = dim ? 0.3 : 1;
        const onClick = { click: () => dispatch(selectOrder(o.id)) };
        return [
          <CircleMarker key={`${o.id}-p`} center={pt(o.pickup)} radius={7} eventHandlers={onClick}
            pathOptions={{ color: '#fff', weight: 2, fillColor: COLORS.pickup, fillOpacity: opacity, opacity }}>
            <Tooltip>{o.id} pickup · {o.pickup.label}</Tooltip>
          </CircleMarker>,
          <CircleMarker key={`${o.id}-d`} center={pt(o.dropoff)} radius={7} eventHandlers={onClick}
            pathOptions={{ color: COLORS.dropoff, weight: 3, fillColor: '#fff', fillOpacity: opacity, opacity }}>
            <Tooltip>{o.id} dropoff · {o.dropoff.label}</Tooltip>
          </CircleMarker>,
        ];
      })}

      {drivers.map((d) => (
        <CircleMarker key={d.id} center={pt(d.location)} radius={d.id === selectedDriverId ? 12 : 10}
          eventHandlers={{ click: () => dispatch(selectDriver(d.id)) }}
          pathOptions={{ color: '#fff', weight: 3, fillColor: COLORS.driver, fillOpacity: d.status === 'busy' ? 1 : 0.6 }}>
          <Tooltip>{d.name} · {d.status}</Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
