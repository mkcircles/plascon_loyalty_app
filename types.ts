
export interface User {
  id: string | number;
  name: string;
  phone: string;
  msisdn?: string;
  email?: string;
  points?: number;
  level?: string;
  status?: string;
  group?: string;
  token?: string;
  wallet?: {
    wallet_balance: number;
  };
}

export const getStoredUser = (): User | null => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export interface LoyaltyCode {
  id: string | number;
  message?: string;
  from?: string;
  link_id?: string;
  status: string;
  processed_at?: string;
  created_at?: string;
  code: string;
  points: number;
  date?: string;
}

export interface Withdrawal {
  id: string;
  amount: number;
  method: string;
  status: 'Completed' | 'Processing' | 'Failed';
  date: string;
}

export interface ColorData {
  hex: string;
  name: string;
  rgb: string;
}
