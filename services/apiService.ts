
import { User, LoyaltyCode, Withdrawal } from '../types';

// Normalize the base URL
const BASE_URL = 'https://plascon-uganda.nauticaltech.ug/api'.replace(/\/$/, '');

/**
 * Public headers for login/signup.
 */
const getPublicHeaders = () => ({
  'Accept': 'application/json',
  'Content-Type': 'application/json',
});

/**
 * Authenticated headers for all requests requiring a session.
 */
const getAuthHeaders = () => {
  const token = localStorage.getItem('auth_token');
  return {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
  };
};

/**
 * Robust response handler for the loyalty API.
 * Handles both standard HTTP errors and application-level status flags.
 */
async function handleResponse(response: Response, isOptionalList = false) {
  let result: any;
  try {
    result = await response.json();
  } catch (e) {
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new Error("Unauthorized: Please log in again.");
      }
      throw new Error(`Server error (${response.status})`);
    }
    return isOptionalList ? [] : {};
  }

  // Some APIs use result.status (boolean or string), others might use result.success
  const status = result?.status;
  const isError = status === 'error' || status === false || status === 'false' || result?.success === false;

  if (!response.ok || isError) {
    let errorMessage = result.message || result.error || 'Operation failed';

    // Handle validation errors from nested data objects
    if (result.data && typeof result.data === 'object' && !Array.isArray(result.data)) {
      const details = Object.entries(result.data)
        .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
        .join(' | ');
      if (details) errorMessage = details;
    }

    throw new Error(errorMessage);
  }

  return result;
}

const normalizeUser = (data: any): User => {
  return {
    ...data,
    id: data.id || data.user_id,
    name: data.name || data.fullname || data.username,
    phone: data.phone || data.msisdn || data.mobile || '',
    email: data.email || '',
    points: typeof data.points === 'number' ? data.points : 0,
    wallet: data.wallet // Do not default to { wallet_balance: 0 } here, let App decide merging
  };
};

export const api = {
  async login(phone: string, pin: string): Promise<{ user: User; token: string }> {
    const response = await fetch(`${BASE_URL}/user/login`, {
      method: 'POST',
      headers: getPublicHeaders(),
      body: JSON.stringify({ phone, password: pin }),
    });
    const result = await handleResponse(response);
    const token = result.auth_token || result.token || result.data?.token;
    const rawUser = result.data || result.user || result;
    const userData = normalizeUser(rawUser);

    localStorage.setItem('auth_token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    // Also save phone to local storage for failover
    if (userData.phone) {
      localStorage.setItem('user_phone', userData.phone);
    }

    return { user: userData, token };
  },

  async signup(data: any): Promise<{ user: User; token: string; message?: string }> {
    const response = await fetch(`${BASE_URL}/register/customer`, {
      method: 'POST',
      headers: getPublicHeaders(),
      body: JSON.stringify({ ...data, password: data.pin }), // Password might be ignored if not provided
    });
    const result = await handleResponse(response);
    // If signup returns a token immediately, existing flow works.
    // If it returns "OTP sent", the UI handles it via success message but no token?
    // User requested explicit flow: Signup -> OTP -> PIN.
    // So signup might NOT return a full token yet, or it does but user isn't fully active.
    // We return what we have.
    const token = result.auth_token || result.token;
    return { user: normalizeUser(result.data), token, message: result.message };
  },

  async verifyOtp(phone: string, otp: string): Promise<any> {
    // Placeholder endpoint - verify OTP usually returns success or temp token
    // Ideally: POST /verify-otp
    const response = await fetch(`${BASE_URL}/validate/otp`, {
      method: 'POST',
      headers: getPublicHeaders(), // or Auth headers if token was returned from signup
      body: JSON.stringify({ phone, otp, code: otp }),
    });
    return handleResponse(response);
  },

  async setupPin(phone: string, pin: string, confirmPin?: string): Promise<{ user: User; token: string }> {
    // Placeholder endpoint - set PIN completes the process
    // Ideally: POST /set-pin
    const response = await fetch(`${BASE_URL}/set/password`, {
      method: 'POST',
      headers: getPublicHeaders(),
      body: JSON.stringify({ phone, pin, password: pin, confirm_password: confirmPin }),
    });
    const result = await handleResponse(response);
    const token = result.auth_token || result.token || result.data?.token;
    return { user: normalizeUser(result.data || result.user || result), token };
  },

  async getProfile(): Promise<User> {
    // Standardizing on /user/profile which matches the /user/login pattern
    const response = await fetch(`${BASE_URL}/user/profile`, { headers: getAuthHeaders() });
    const result = await handleResponse(response);
    return normalizeUser(result.data || result);
  },

  async getLoyaltyHistory(phone: string, page: number = 1): Promise<{ data: LoyaltyCode[]; meta: any }> {
    try {
      // Using query parameter for better compatibility with standard GET requests
      const response = await fetch(`${BASE_URL}/user/vouchers?phone=${encodeURIComponent(phone)}&page=${page}`, {
        headers: getAuthHeaders()
      });
      const result = await handleResponse(response, true);
      //console.log("apiService: handleResponse success. Raw result:", result);

      let data: LoyaltyCode[] = [];
      let meta: any = {};

      if (Array.isArray(result)) {
        data = result;
      } else if (result.data && Array.isArray(result.data.data)) {
        data = result.data.data;
        meta = result.data;
      } else if (Array.isArray(result.data)) {
        data = result.data;
        meta = result;
      } else if (result.vouchers && Array.isArray(result.vouchers.data)) {
        data = result.vouchers.data;
        meta = result.vouchers;
      } else if (Array.isArray(result.vouchers)) {
        data = result.vouchers;
        meta = result;
      } else {
        // Fallback: search for ANY array in the object
        //console.warn("apiService: Standard paths failed. Searching for any array in:", result);
        const keys = Object.keys(result);
        let found = false;
        for (const key of keys) {
          if (Array.isArray(result[key])) {
            //console.log(`apiService: Found fallback array at result.${key}`);
            data = result[key];
            meta = result;
            found = true;
            break;
          }
        }

        if (!found) {
          //console.error("apiService: No array found in response!");
          data = [];
          meta = result;
        }
      }

      // Map fields to ensure compatibility
      data = data.map((item: any) => ({
        ...item,
        code: item.code || item.message || 'Unknown Code',
        date: item.date || item.created_at || new Date().toISOString(),
        points: item.points || 0,
        status: item.status || 'Pending'
      }));

      return { data, meta };
    } catch (e) {
      //console.log('apiService: Fetch history FAILED:', e);
      return { data: [], meta: {} };
    }
  },

  async submitRedeemCode(code: string, phone: string): Promise<LoyaltyCode> {
    const response = await fetch(`${BASE_URL}/validate/voucher`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ "voucher": code, "phone": phone }),
    });
    const result = await handleResponse(response);
    return result.data || result;
  },

  async getWithdrawals(phone: string): Promise<{ withdrawals: Withdrawal[], lifetime: number }> {
    try {
      const response = await fetch(`${BASE_URL}/user/withdraws?phone=${encodeURIComponent(phone)}&limit=10`, {
        headers: getAuthHeaders(),
        cache: 'no-store',
      });
      // console.log("apiService: handleResponse success. Raw result:", response);
      const result = await handleResponse(response, true);

      // New structure: 
      // { "status":"success", "message":"...", "lifetime_withdrawal":"392000", "data": [...] }

      let rawList: any[] = [];
      let lifetime = 0;

      if (result.data && Array.isArray(result.data)) {
        rawList = result.data;
      } else if (Array.isArray(result)) {
        // Fallback specific for some specific endpoints behaving differently
        rawList = result;
      }

      if (result.lifetime_withdrawal) {
        // Parse string "392000" to number
        lifetime = Number(result.lifetime_withdrawal) || 0;
      } else if (result.lifetime) {
        lifetime = Number(result.lifetime) || 0;
      }

      // Map to internal Withdrawal type
      const withdrawals: Withdrawal[] = rawList.map((item: any) => ({
        id: item.id?.toString() || Math.random().toString(),
        amount: Number(item.transaction_amount) || Number(item.amount) || 0,
        method: item.transaction_type || 'Unknown',
        status: (item.transaction_status === 'completed' || item.transaction_status === 'success' ? 'Completed' : item.transaction_status === 'pending' ? 'Processing' : 'Failed') as any,
        date: item.created_at ? new Date(item.created_at).toLocaleDateString() : new Date().toLocaleDateString()
      }));

      // Refined Method Mapping
      const refinedWithdrawals = withdrawals.map((w, idx) => {
        const original = rawList[idx];
        let method = 'Mobile Money'; // Default

        // Check transaction_description or type if needed, but keeping simple default for now as per previous logic
        if (original.transaction_params) {
          try {
            const params = typeof original.transaction_params === 'string'
              ? JSON.parse(original.transaction_params)
              : original.transaction_params;
            if (params.channel === 'bank') method = 'Bank Transfer';
            else if (params.channel === 'paypal') method = 'PayPal';
          } catch (e) { }
        }
        return { ...w, method };
      });

      return { withdrawals: refinedWithdrawals, lifetime };
    } catch (e) {
      //console.error('Fetch withdrawals failed:', e);
      return { withdrawals: [], lifetime: 0 };
    }
  },
};

export const getStoredUser = (): User | null => {
  try {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  } catch (e) {
    return null;
  }
};
