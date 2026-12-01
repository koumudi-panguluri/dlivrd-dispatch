export interface LatLng { lat: number; lng: number }
export type OrderStatus = 'pending' | 'assigned' | 'delivered';
export type DriverStatus = 'available' | 'busy';

export interface Order {
  id: string;
  customer: string;
  pickup: LatLng & { label: string };
  dropoff: LatLng & { label: string };
  status: OrderStatus;
  driverId: string | null;
}

export interface Driver {
  id: string;
  name: string;
  vehicle: string;
  location: LatLng;
  status: DriverStatus;
  route: string[] | null;
}

export interface Stop extends LatLng {
  id: string;
  orderId?: string;
  kind?: 'pickup' | 'dropoff';
  after?: string;
}

export interface Optimization {
  driverId: string;
  original: Stop[];
  optimized: Stop[];
  beforeKm: number;
  afterKm: number;
}
