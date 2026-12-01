import { Driver, Order } from './types';

// Around Nashville, TN.
export function seedOrders(): Order[] {
  const o = (
    id: string, customer: string,
    pickup: [number, number, string], dropoff: [number, number, string],
    status: Order['status'] = 'pending', driverId: string | null = null,
  ): Order => ({
    id, customer,
    pickup: { lat: pickup[0], lng: pickup[1], label: pickup[2] },
    dropoff: { lat: dropoff[0], lng: dropoff[1], label: dropoff[2] },
    status, driverId,
  });
  return [
    o('ORD-1001', 'Harper & Co.', [36.1627, -86.7816, 'Broadway Market'], [36.1447, -86.8027, 'Vanderbilt'], 'assigned', 'DRV-1'),
    o('ORD-1002', 'Gulch Coffee', [36.1520, -86.7845, 'The Gulch'], [36.1866, -86.7520, 'East Nashville'], 'assigned', 'DRV-1'),
    o('ORD-1003', 'Midtown Florals', [36.1530, -86.7980, 'Midtown'], [36.1340, -86.7590, 'Berry Hill'], 'assigned', 'DRV-1'),
    o('ORD-1004', 'Germantown Deli', [36.1780, -86.7880, 'Germantown'], [36.2090, -86.7680, 'Inglewood']),
    o('ORD-1005', '12 South Goods', [36.1250, -86.7890, '12 South'], [36.1060, -86.8180, 'Green Hills']),
    o('ORD-1006', 'Sylvan Supply', [36.1580, -86.8370, 'Sylvan Park'], [36.1700, -86.8600, 'The Nations']),
    o('ORD-1007', 'Five Points Pizza', [36.1760, -86.7500, 'Five Points'], [36.1630, -86.7230, 'Shelby Park']),
    o('ORD-1008', 'Music Row Prints', [36.1490, -86.7920, 'Music Row'], [36.1210, -86.7700, 'Melrose'], 'delivered', 'DRV-3'),
  ];
}

export function seedDrivers(): Driver[] {
  return [
    { id: 'DRV-1', name: 'Maya Chen', vehicle: 'Van', location: { lat: 36.1600, lng: -86.7750 }, status: 'busy', route: null },
    { id: 'DRV-2', name: 'Luis Ortega', vehicle: 'Bike', location: { lat: 36.1700, lng: -86.7950 }, status: 'available', route: null },
    { id: 'DRV-3', name: 'Ama Owusu', vehicle: 'Car', location: { lat: 36.1300, lng: -86.7800 }, status: 'available', route: null },
    { id: 'DRV-4', name: 'Sam Patel', vehicle: 'Van', location: { lat: 36.1650, lng: -86.8300 }, status: 'available', route: null },
  ];
}
