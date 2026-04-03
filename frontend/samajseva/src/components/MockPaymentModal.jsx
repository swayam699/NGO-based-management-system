import React, { useState, useEffect } from 'react';
import { CreditCard, Building2, Smartphone, ShieldCheck, X, Loader2, CheckCircle2, QrCode } from 'lucide-react';
import DonationBill from './DonationBill';

const MockPaymentModal = ({ isOpen, onClose, amount, ngoName, donorName, onSuccess, isVerifying }) => {
  const [step, setStep] = useState('select_method'); // select_method, show_qr, processing, success, viewing_bill
  const [selectedMethod, setSelectedMethod] = useState('');
  const [transactionInfo, setTransactionInfo] = useState(null);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep('select_method');
      setSelectedMethod('');
    }
  }, [isOpen]);

  // Transition to bill once verification is complete
  useEffect(() => {
    if (step === 'success' && !isVerifying && transactionInfo) {
      // Delay slightly for better UX before showing bill
      const timer = setTimeout(() => {
        setStep('viewing_bill');
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [step, isVerifying, transactionInfo]);

  if (!isOpen) return null;

  const handlePay = () => {
    if (!selectedMethod) return;
    
    if (selectedMethod === 'upi') {
      setStep('show_qr');
    } else {
      processPayment();
    }
  };

  const processPayment = () => {
    setStep('processing');
    
    // Simulate network request delays
    setTimeout(() => {
      const mockResponse = {
        razorpay_payment_id: `pay_mock_${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        razorpay_order_id: `order_mock_${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        razorpay_signature: `sign_mock_${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        date: new Date().toISOString(),
        finalAmount: amount
      };
      
      setTransactionInfo(mockResponse);
      setStep('success');
      
      // Call parent success handler to trigger backend verification
      onSuccess(mockResponse);
    }, 2000);
  };

  // If viewing bill, render the specialized component
  if (step === 'viewing_bill') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
        <DonationBill 
          donorName={donorName || "Valued Donor"}
          ngoName={ngoName}
          amount={transactionInfo?.finalAmount || amount}
          transactionId={transactionInfo?.razorpay_payment_id}
          date={transactionInfo?.date}
          onBack={onClose}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in duration-300">
        
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-100 p-6 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="h-6 w-6 text-indigo-600" />
            <span className="font-bold text-slate-800 tracking-tight text-lg">Secure Donation Gateway</span>
          </div>
          {step === 'select_method' && (
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors bg-slate-100 p-1 rounded-full">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {step === 'select_method' && (
            <div className="space-y-6 animate-in slide-in-from-right-4">
              <div className="text-center space-y-2">
                <p className="text-sm font-medium text-slate-500 uppercase tracking-widest">Contributing to</p>
                <h3 className="text-2xl font-bold text-slate-800 tracking-tight">{ngoName}</h3>
                <div className="inline-block px-6 py-2 bg-indigo-50 rounded-2xl">
                  <span className="text-4xl font-black text-indigo-600">₹{amount}</span>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Select Payment Method</p>
                
                <button 
                  onClick={() => setSelectedMethod('upi')}
                  className={`w-full flex items-center p-4 rounded-2xl border-2 transition-all ${selectedMethod === 'upi' ? 'border-indigo-600 bg-indigo-50/50 shadow-md translate-x-1' : 'border-slate-100 hover:border-indigo-200'}`}
                >
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center mr-4 shadow-sm ${selectedMethod === 'upi' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    <Smartphone className="h-6 w-6" />
                  </div>
                  <div className="text-left flex-1">
                    <p className={`font-bold ${selectedMethod === 'upi' ? 'text-indigo-900' : 'text-slate-700'}`}>UPI / QR CODE</p>
                    <p className="text-xs text-slate-500">GPay, PhonePe, Paytm, Any UPI App</p>
                  </div>
                </button>

                <button 
                  onClick={() => setSelectedMethod('card')}
                  className={`w-full flex items-center p-4 rounded-2xl border-2 transition-all ${selectedMethod === 'card' ? 'border-indigo-600 bg-indigo-50/50 shadow-md translate-x-1' : 'border-slate-100 hover:border-indigo-200'}`}
                >
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center mr-4 shadow-sm ${selectedMethod === 'card' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    <CreditCard className="h-6 w-6" />
                  </div>
                  <div className="text-left flex-1">
                    <p className={`font-bold ${selectedMethod === 'card' ? 'text-indigo-900' : 'text-slate-700'}`}>DEBIT / CREDIT CARD</p>
                    <p className="text-xs text-slate-500">Visa, MasterCard, RuPay, Maestro</p>
                  </div>
                </button>
              </div>

              <button 
                onClick={handlePay}
                disabled={!selectedMethod}
                className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold py-4 rounded-2xl shadow-xl shadow-slate-900/20 transition-all transform hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-2"
              >
                <span>Complete Payment</span>
                <span className="bg-white/20 px-2 py-0.5 rounded text-sm font-medium">₹{amount}</span>
              </button>
            </div>
          )}

          {step === 'show_qr' && (
            <div className="py-2 flex flex-col items-center justify-center space-y-4 animate-in slide-in-from-right-4">
              <div className="text-center space-y-1">
                <h3 className="text-xl font-bold text-slate-800 tracking-tight">Scan QR Code</h3>
                <p className="text-sm text-slate-500">Open your UPI app to pay</p>
              </div>
              
              <div className="bg-white p-6 border-2 border-indigo-100 rounded-3xl shadow-lg relative overflow-hidden group">
                 <div className="absolute inset-0 bg-indigo-600 opacity-0 group-hover:opacity-5 transition-opacity" />
                 <img 
                   src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=mock@upi&pn=${encodeURIComponent(ngoName)}&am=${amount}&cu=INR`} 
                   alt="UPI QR Code" 
                   className="h-52 w-52 object-contain rounded-xl" 
                 />
              </div>
              
              <div className="flex bg-indigo-50 px-6 py-3 rounded-full items-center space-x-3 text-indigo-700 mt-2 border border-indigo-100">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="text-sm font-bold tracking-tight">Waiting for contribution...</span>
              </div>
              
              <button 
                onClick={processPayment} 
                className="mt-6 text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors uppercase tracking-widest bg-slate-50 px-4 py-2 rounded-xl"
              >
                Simulate Success
              </button>
            </div>
          )}

          {step === 'processing' && (
            <div className="py-12 flex flex-col items-center justify-center space-y-6 animate-in fade-in">
              <div className="relative">
                <Loader2 className="h-16 w-16 text-indigo-600 animate-spin" />
                <ShieldCheck className="h-6 w-6 text-indigo-400 absolute inset-0 m-auto" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-bold text-slate-800 tracking-tight">Finalizing Donation</h3>
                <p className="text-sm text-slate-500 text-center max-w-[280px]">Verifying your transaction with the bank. Please stay on this screen.</p>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="py-12 flex flex-col items-center justify-center space-y-6 animate-in zoom-in-95">
              <div className="h-24 w-24 bg-emerald-100 rounded-full flex items-center justify-center mb-2 shadow-inner">
                 <CheckCircle2 className="h-12 w-12 text-emerald-600" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-3xl font-black text-slate-800 tracking-tighter">SUCCESSFUL!</h3>
                {isVerifying ? (
                   <div className="flex items-center justify-center gap-2 text-slate-500 font-medium animate-pulse">
                     <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
                     <span>Generating your official bill...</span>
                   </div>
                ) : (
                  <p className="text-sm text-slate-500 font-medium">Your contribution has been received.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-5 text-center border-t border-slate-100">
          <div className="flex items-center justify-center gap-2 mb-1">
            <svg className="h-4 w-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <p className="text-xs font-bold text-slate-700 uppercase tracking-tighter">PCI-DSS Compliant Gateway</p>
          </div>
          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest">
            Secured by SSL 256-bit Encryption
          </p>
        </div>
      </div>
    </div>
  );
};

export default MockPaymentModal;
