
import React, { useState, useEffect } from 'react';
import { WIFI_PLANS } from '../constants';
import { STKPushStep, Transaction } from '../types';

interface LandingPageProps {
  onTransactionComplete?: (tx: Transaction) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onTransactionComplete }) => {
  const [phone, setPhone] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(WIFI_PLANS[0]);
  const [step, setStep] = useState<STKPushStep>('IDLE');
  const [errorMessage, setErrorMessage] = useState('');

  const steps: Record<STKPushStep, string> = {
    IDLE: '',
    VALIDATING: 'Validating phone number...',
    TOKEN_GEN: 'Generating Daraja Access Token...',
    PUSHING: 'Pushing STK to your phone...',
    AWAITING_PIN: 'Please enter your M-Pesa PIN...',
    COMPLETED: 'Payment Successful!',
    ERROR: 'Transaction Failed'
  };

  const simulateStep = async (next: STKPushStep, delay: number) => {
    return new Promise(resolve => {
      setTimeout(() => {
        setStep(next);
        resolve(true);
      }, delay);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep('VALIDATING');
    setErrorMessage('');

    try {
      await simulateStep('TOKEN_GEN', 800);
      await simulateStep('PUSHING', 1200);
      
      // Real-world scenario: STK might timeout (DS_timeout)
      if (phone === '000000000') {
        throw new Error('DS_timeout: Request took too long to reach Safaricom.');
      }

      await simulateStep('AWAITING_PIN', 3000);

      // Randomly simulate a cancellation if phone ends in 1
      if (phone.endsWith('1')) {
        throw new Error('User cancelled the transaction.');
      }

      const newTx: Transaction = {
        id: Math.random().toString(36).substr(2, 9),
        checkout_request_id: `ws_CO_${Date.now()}`,
        phone_number: `254${phone}`,
        amount: selectedPlan.price,
        mpesa_receipt: `RKH${Math.random().toString(36).toUpperCase().substr(0, 7)}`,
        status: 'SUCCESS',
        mac_address: '00:1A:2B:3C:4D:5E',
        created_at: new Date().toISOString(),
      };

      setStep('COMPLETED');
      if (onTransactionComplete) onTransactionComplete(newTx);
    } catch (err: any) {
      setStep('ERROR');
      setErrorMessage(err.message || 'An unexpected error occurred during STK push.');
    }
  };

  const reset = () => {
    setStep('IDLE');
    setErrorMessage('');
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 transition-all duration-500">
        <div className="bg-green-600 p-8 text-center text-white">
          <div className="mb-4 inline-flex p-3 bg-white/20 rounded-full">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold">Connect to M-Wifi</h2>
          <p className="opacity-90 mt-2">Fast, Reliable, and Affordable Internet</p>
        </div>

        <div className="p-6">
          {step === 'IDLE' ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Select a Plan</label>
                <div className="grid grid-cols-2 gap-3">
                  {WIFI_PLANS.map((plan) => (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlan(plan)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        selectedPlan.id === plan.id 
                        ? 'border-green-600 bg-green-50 ring-2 ring-green-600/20' 
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="text-xs font-semibold text-slate-500 uppercase">{plan.name}</div>
                      <div className="text-lg font-bold text-slate-900">KES {plan.price}</div>
                      <div className="text-xs text-slate-500">{plan.duration} @ {plan.speed}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-2">M-Pesa Phone Number</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">+254</span>
                  <input
                    id="phone"
                    type="tel"
                    required
                    placeholder="712345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))}
                    className="w-full pl-16 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-600 focus:border-transparent transition-all outline-none"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500 italic">An STK Push will be sent to this number.</p>
              </div>

              <button
                disabled={phone.length < 9}
                className="w-full py-4 bg-green-600 hover:bg-green-700 disabled:bg-slate-300 text-white font-bold rounded-xl shadow-lg shadow-green-600/30 transition-all flex items-center justify-center space-x-2"
              >
                <span>Pay KES {selectedPlan.price} Now</span>
              </button>
            </form>
          ) : step === 'COMPLETED' ? (
            <div className="text-center py-8 space-y-4 animate-in fade-in zoom-in duration-300">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900">Connected!</h3>
              <p className="text-slate-600">Your device has been authorized for {selectedPlan.duration}. Enjoy the high-speed wifi!</p>
              <button onClick={reset} className="text-green-600 font-medium hover:underline">Purchase for another device</button>
            </div>
          ) : step === 'ERROR' ? (
            <div className="text-center py-8 space-y-4 animate-in fade-in zoom-in duration-300">
              <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900">Payment Failed</h3>
              <p className="text-rose-600 text-sm font-medium">{errorMessage}</p>
              <p className="text-slate-500 text-sm">Please try again or use a different number.</p>
              <button 
                onClick={reset}
                className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : (
            <div className="py-12 flex flex-col items-center justify-center space-y-6">
              <div className="relative">
                <div className="w-20 h-20 border-4 border-green-100 border-t-green-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-bold text-green-600">STK</span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-slate-900">{steps[step]}</p>
                <p className="text-sm text-slate-500 mt-1">Don't lock your phone screen.</p>
              </div>
              
              <div className="w-full bg-slate-100 rounded-full h-1.5 mt-4">
                <div 
                  className="bg-green-600 h-1.5 rounded-full transition-all duration-500" 
                  style={{ width: step === 'VALIDATING' ? '20%' : step === 'TOKEN_GEN' ? '40%' : step === 'PUSHING' ? '70%' : '90%' }}
                ></div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start space-x-3">
        <svg className="w-6 h-6 text-blue-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div className="text-sm text-blue-800">
          <p className="font-semibold">Captive Portal Details</p>
          <p className="opacity-80">Device ID: 00:1A:2B:3C:4D:5E. Status: Waiting for Payment</p>
          <p className="mt-1 text-xs italic">Tip: Use 000000000 to simulate a timeout or end in '1' to simulate a cancellation.</p>
        </div>
      </div>
    </div>
  );
};
