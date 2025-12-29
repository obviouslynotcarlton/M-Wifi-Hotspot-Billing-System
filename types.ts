
export interface Transaction {
  id: string;
  checkout_request_id: string;
  phone_number: string;
  amount: number;
  mpesa_receipt: string | null;
  status: 'PENDING' | 'SUCCESS' | 'CANCELLED' | 'FAILED';
  mac_address: string;
  created_at: string;
}

export type STKPushStep = 'IDLE' | 'VALIDATING' | 'TOKEN_GEN' | 'PUSHING' | 'AWAITING_PIN' | 'COMPLETED' | 'ERROR';

export interface RouterStatus {
  connected: boolean;
  activeUsers: number;
  cpuLoad: string;
  uptime: string;
}

export type Plan = {
  id: string;
  name: string;
  price: number;
  duration: string;
  speed: string;
};
