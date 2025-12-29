
import React from 'react';

export const CodePreview: React.FC = () => {
  return (
    <div className="space-y-12">
      <div>
        <h2 className="text-3xl font-bold text-slate-900">Core Architecture</h2>
        <p className="text-slate-500 mt-2">The complete technical implementation for M-Pesa STK Push and Mikrotik RouterOS.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <CodeBlock 
          title="1. M-Pesa STK Push (Node.js)" 
          description="Handles Safaricom Daraja API authentication and triggers the payment request."
          code={`import axios from 'axios';

/**
 * TRIGGERS MPESA STK PUSH
 * @param {string} phone - User's phone number (2547...)
 * @param {number} amount - Amount in KES
 */
export async function triggerStkPush(phone, amount) {
  try {
    // 1. Generate Auth Token
    const auth = Buffer.from(\`\${process.env.CONSUMER_KEY}:\${process.env.CONSUMER_SECRET}\`).toString('base64');

    const { data: { access_token } } = await axios.get(
      'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
      { headers: { Authorization: \`Basic \${auth}\` } }
    );

    // 2. Prepare STK Request with precise Timestamp
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
    const password = Buffer.from(
      \`\${process.env.SHORTCODE}\${process.env.PASSKEY}\${timestamp}\`
    ).toString('base64');

    const payload = {
      BusinessShortCode: process.env.SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: amount,
      PartyA: phone,
      PartyB: process.env.SHORTCODE,
      PhoneNumber: phone,
      CallBackURL: \`\${process.env.CALLBACK_URL}\`,
      AccountReference: 'M-WIFI-PORTAL',
      TransactionDesc: 'Hotspot Internet'
    };

    const res = await axios.post(
      'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
      payload,
      { 
        headers: { Authorization: \`Bearer \${access_token}\` },
        timeout: 10000 // 10s timeout to catch 'DS_timeout'
      }
    );

    return res.data;
  } catch (error) {
    // CRITICAL: Catching Daraja-specific network errors
    if (error.code === 'ECONNABORTED' || error.message.includes('DS_timeout')) {
      console.error('DARJA TIMEOUT ERROR: Safaricom Gateway did not respond in time.');
      throw new Error('STK Push request timed out. Please try again.');
    }
    
    console.error('STK_PUSH_ERROR:', error.response?.data || error.message);
    throw new Error(error.response?.data?.errorMessage || 'M-Pesa service unavailable');
  }
}`}
        />

        <CodeBlock 
          title="2. M-Pesa Callback (Express)" 
          description="Receives async confirmation from Safaricom and verifies success."
          code={`import express from 'express';
const router = express.Router();

// POST /api/callback
router.post('/callback', async (req, res) => {
  const { Body: { stkCallback } } = req.body;
  const requestId = stkCallback.CheckoutRequestID;

  console.log(\`Processing STK result for \${requestId}\`);

  if (stkCallback.ResultCode === 0) {
    // RESULT 0 = SUCCESS
    const meta = stkCallback.CallbackMetadata.Item;
    const details = {
      receipt: meta.find(i => i.Name === 'MpesaReceiptNumber').Value,
      amount: meta.find(i => i.Name === 'Amount').Value,
      phone: meta.find(i => i.Name === 'PhoneNumber').Value
    };

    // Trigger local logic
    await db.transactions.update({ status: 'SUCCESS', receipt: details.receipt })
           .where({ checkout_id: requestId });

    // AUTH ON ROUTER
    const { mac_address } = await db.transactions.findOne({ checkout_id: requestId });
    await mikrotikService.activateUser(mac_address);

  } else {
    // RESULT 1032 = Cancelled by User
    // RESULT 1 = Insufficient Funds
    console.warn(\`Payment Failed (\${stkCallback.ResultCode}): \${stkCallback.ResultDesc}\`);
    await db.transactions.update({ status: 'FAILED' }).where({ checkout_id: requestId });
  }

  return res.json({ ResultCode: 0, ResultDesc: "Success" });
});`}
        />

        <CodeBlock 
          title="3. Router Authorization" 
          description="Connects to Mikrotik RB750Gr3 via API and activates user."
          code={`import { RouterOSAPI } from 'node-routeros';

/**
 * MIKROTIK MAC AUTHORIZATION
 */
export async function activateUser(mac) {
  const connection = new RouterOSAPI({
    host: process.env.ROUTER_IP,
    user: process.env.ROUTER_USER,
    password: process.env.ROUTER_PASSWORD
  });

  try {
    await connection.connect();
    
    // 1. Add to active hotspot users
    await connection.write('/ip/hotspot/active/add', [
      \`=mac-address=\${mac}\`,
      \`=user=\${mac}\`,
      \`=comment=M-Wifi-Auto-Auth\`
    ]);

    // 2. Clear from walled garden (if applicable)
    console.log(\`Device \${mac} is now LIVE\`);
    
  } catch (err) {
    console.error('ROUTER_OS_FAILURE:', err);
  } finally {
    connection.close();
  }
}`}
        />

        <CodeBlock 
          title="4. Database Schema (PostgreSQL)" 
          description="Supabase-compatible schema for transaction tracking."
          code={`-- TRANSACTIONS TABLE
CREATE TABLE transactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  checkout_request_id TEXT UNIQUE NOT NULL,
  phone_number TEXT NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  mpesa_receipt TEXT, -- Populated during callback
  status TEXT DEFAULT 'PENDING', -- PENDING, SUCCESS, FAILED
  mac_address TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES
CREATE INDEX idx_checkout_id ON transactions (checkout_request_id);
CREATE INDEX idx_mac_status ON transactions (mac_address, status);

-- SECURITY: RLS Policy (Read only for authenticated admins)
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view all" ON transactions
  FOR SELECT USING (auth.role() = 'authenticated');`}
        />
      </div>
    </div>
  );
};

const CodeBlock: React.FC<{ title: string; description: string; code: string }> = ({ title, description, code }) => (
  <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-xl flex flex-col">
    <div className="px-6 py-4 bg-slate-800 flex justify-between items-center">
      <div>
        <h4 className="text-white font-bold">{title}</h4>
        <p className="text-slate-400 text-xs mt-1">{description}</p>
      </div>
      <div className="flex space-x-1.5">
        <div className="w-3 h-3 rounded-full bg-rose-500"></div>
        <div className="w-3 h-3 rounded-full bg-amber-500"></div>
        <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
      </div>
    </div>
    <div className="p-6 overflow-auto max-h-96">
      <pre className="text-sm font-mono text-green-400">
        <code>{code}</code>
      </pre>
    </div>
  </div>
);
