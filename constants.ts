
import { Plan } from './types';

export const WIFI_PLANS: Plan[] = [
  { id: '1h', name: '1 Hour Nitro', price: 10, duration: '1 Hour', speed: '5Mbps' },
  { id: '3h', name: '3 Hour Turbo', price: 20, duration: '3 Hours', speed: '5Mbps' },
  { id: '24h', name: 'Daily Max', price: 50, duration: '24 Hours', speed: '10Mbps' },
  { id: '7d', name: 'Weekly Prime', price: 250, duration: '7 Days', speed: '10Mbps' },
  { id: '30d', name: 'Monthly Ultra', price: 800, duration: '30 Days', speed: '15Mbps' },
];

export const MOCK_TRANSACTIONS = [
  {
    id: '1',
    checkout_request_id: 'ws_CO_240520241030',
    phone_number: '254712345678',
    amount: 50,
    mpesa_receipt: 'RHE67XJ9A1',
    status: 'SUCCESS',
    mac_address: '00:1A:2B:3C:4D:5E',
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    checkout_request_id: 'ws_CO_240520241031',
    phone_number: '254798765432',
    amount: 10,
    mpesa_receipt: null,
    status: 'PENDING',
    mac_address: 'A1:B2:C3:D4:E5:F6',
    created_at: new Date().toISOString(),
  }
];
