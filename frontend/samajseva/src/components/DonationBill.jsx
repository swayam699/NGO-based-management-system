import React from "react";
import { Download, CheckCircle2, Building2, MapPin, Calendar, ReceiptText, ShieldCheck } from "lucide-react";

/**
 * DonationBill - A beautifully designed receipt component for donations.
 * This component is designed to be both visually stunning on-screen
 * and clean when printed.
 */
const DonationBill = ({ donorName, ngoName, amount, transactionId, date, onBack }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-3xl overflow-hidden animate-in fade-in zoom-in-95 duration-500 max-w-lg mx-auto print:shadow-none print:border-none">
      {/* Visual Header - Hidden on Print */}
      <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 text-white text-center print:hidden">
        <div className="h-16 w-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/30">
          <CheckCircle2 className="h-10 w-10 text-white" />
        </div>
        <h2 className="text-2xl font-bold">Donation Receipt</h2>
        <p className="text-indigo-100 mt-1 opacity-80">Thank you for your generous contribution!</p>
      </div>

      {/* Bill Content */}
      <div id="printable-receipt" className="p-8 space-y-8 bg-white print:p-4 print:text-black">
        
        {/* Header - Shown on Print as well */}
        <div className="flex justify-between items-start border-b border-slate-100 pb-6 print:border-slate-300">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Building2 className="h-5 w-5 text-indigo-600 print:text-black" />
              <h3 className="font-bold text-slate-800 text-lg uppercase tracking-tight">{ngoName}</h3>
            </div>
            <div className="flex items-center text-slate-500 text-sm">
              <MapPin className="h-3 w-3 mr-1" />
              <span>Registered Charitable Organization</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Receipt No.</p>
            <p className="font-mono text-sm text-slate-700">{transactionId?.split('_')[2] || 'R-88421'}</p>
          </div>
        </div>

        {/* Transaction Summary Box */}
        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 print:bg-white print:border-none print:p-0">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase mb-1">Donor Name</p>
              <p className="font-bold text-slate-800">{donorName}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-slate-400 uppercase mb-1">Date</p>
              <p className="font-bold text-slate-800">{new Date(date).toLocaleDateString()}</p>
            </div>
            <div className="mt-4">
              <p className="text-xs font-bold text-slate-400 uppercase mb-1">Transaction ID</p>
              <p className="font-mono text-xs text-indigo-600 print:text-black">{transactionId}</p>
            </div>
            <div className="mt-4 text-right">
              <p className="text-xs font-bold text-slate-400 uppercase mb-1">Status</p>
              <p className="text-xs font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full inline-block print:border print:border-black print:bg-white">SUCCESSFUL</p>
            </div>
          </div>
        </div>

        {/* Amount Section */}
        <div className="border-t-2 border-dashed border-slate-200 pt-6 print:border-slate-300">
          <div className="flex justify-between items-center bg-indigo-50/50 p-4 rounded-xl print:bg-white print:border print:border-slate-100">
            <span className="font-semibold text-slate-600">Total Donation Amount</span>
            <span className="text-3xl font-black text-indigo-600 print:text-black">₹{amount}</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-4 text-center italic">
            This is a computer-generated receipt and does not require a physical signature. 
            Donations are tax-exempt under Section 80G of the Income Tax Act.
          </p>
        </div>

        {/* Footer Branding */}
        <div className="flex items-center justify-center gap-2 pt-4 border-t border-slate-50 opacity-40">
           <ShieldCheck className="h-4 w-4" />
           <span className="text-xs font-semibold tracking-tighter uppercase whitespace-nowrap">SamajSeva Digital Network</span>
        </div>
      </div>

      {/* Action Buttons - Hidden on Print */}
      <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3 print:hidden">
        <button 
          onClick={onBack}
          className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-white transition-all"
        >
          Close
        </button>
        <button 
          onClick={handlePrint}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2"
        >
          <Download className="h-4 w-4" />
          <span>Save / Print</span>
        </button>
      </div>

      {/* Global CSS for Print - Embedded within component */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-receipt, #printable-receipt * {
            visibility: visible;
          }
          #printable-receipt {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .rounded-3xl { border-radius: 0 !important; }
        }
      `}} />
    </div>
  );
};

export default DonationBill;
