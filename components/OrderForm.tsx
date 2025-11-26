import React, { useState, useEffect } from 'react';
import { AuthService } from '../services/auth';
import { Order, UserProfile } from '../types';
import { MockDB } from '../services/mockDb';
import { CheckCircle, Truck, User, MapPin, Edit2, RotateCcw, Mail } from 'lucide-react';

interface OrderFormProps {
  draftDetails: any; // From AI tool call
  onConfirm: (order: Order) => void;
  onCancel: () => void;
}

export const OrderForm: React.FC<OrderFormProps> = ({ draftDetails, onConfirm, onCancel }) => {
  const [useProfile, setUseProfile] = useState(true);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [formData, setFormData] = useState<UserProfile>({
    fullName: '',
    phoneNumber: '',
    addressLine1: '',
    city: '',
    pincode: ''
  });

  const currentUser = AuthService.getCurrentUser();

  useEffect(() => {
    if (useProfile && currentUser?.profile) {
      setFormData(currentUser.profile);
    } else if (!useProfile) {
      setFormData({
        fullName: '',
        phoneNumber: '',
        addressLine1: '',
        city: '',
        pincode: ''
      });
    }
  }, [useProfile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setIsSendingEmail(true);

    const fullAddress = `${formData.addressLine1}, ${formData.city} - ${formData.pincode}`;

    const newOrder: Order = {
      id: Date.now().toString(),
      userId: currentUser.id,
      item: draftDetails.productName,
      quantity: Number(draftDetails.quantity),
      finalPrice: Number(draftDetails.negotiatedPrice),
      basePriceAtSale: 0, // In real app, fetch from product catalog
      customerName: formData.fullName,
      customerContact: formData.phoneNumber,
      deliveryAddress: fullAddress,
      status: 'Confirmed',
      timestamp: new Date().toISOString()
    };

    // Simulate Email Sending Delay
    setTimeout(() => {
        MockDB.addOrder(newOrder);
        setIsSendingEmail(false);
        onConfirm(newOrder);
    }, 2000);
  };

  if (isSendingEmail) {
    return (
        <div className="flex flex-col items-center justify-center h-full bg-white dark:bg-slate-900 text-center p-8 animate-in fade-in duration-500">
            <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-6 animate-pulse">
                <Mail className="w-10 h-10 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Sending Confirmation...</h2>
            <p className="text-slate-500 dark:text-slate-400">Please wait while we email the order details to {currentUser?.email}.</p>
        </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto h-full overflow-y-auto bg-slate-50 dark:bg-slate-900 transition-colors">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl overflow-hidden shadow-2xl">
        <div className="bg-blue-600 p-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white">Finalize Your Order</h2>
            <p className="text-blue-100 opacity-90">Great! We've saved your negotiated deal.</p>
          </div>
          <div className="bg-white/10 p-3 rounded-xl">
             <Truck className="w-8 h-8 text-white" />
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-0">
          
          {/* Left: Summary of Deal */}
          <div className="md:col-span-1 bg-slate-50 dark:bg-slate-900/50 p-6 border-r border-slate-200 dark:border-slate-700">
             <h3 className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-4">Negotiated Summary</h3>
             
             <div className="space-y-6">
                <div>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Product</p>
                  <p className="text-xl font-semibold text-slate-900 dark:text-white">{draftDetails.productName}</p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Quantity</p>
                  <p className="text-xl font-semibold text-slate-900 dark:text-white">{draftDetails.quantity} Units</p>
                </div>
                <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Agreed Price</p>
                  <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">₹{draftDetails.negotiatedPrice}</p>
                </div>
             </div>
             
             <div className="mt-8">
               <button onClick={onCancel} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 dark:hover:text-white text-sm transition-colors">
                  <RotateCcw className="w-4 h-4" /> Cancel & Return
               </button>
             </div>
          </div>

          {/* Right: Input Form */}
          <div className="md:col-span-2 p-6 md:p-8 bg-white dark:bg-slate-800">
            <div className="flex gap-4 mb-6 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl">
               <button 
                 type="button"
                 onClick={() => setUseProfile(true)}
                 className={`flex-1 py-2 text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-all ${useProfile ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
               >
                 <User className="w-4 h-4" /> My Profile
               </button>
               <button 
                  type="button"
                  onClick={() => setUseProfile(false)}
                 className={`flex-1 py-2 text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-all ${!useProfile ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
               >
                 <Edit2 className="w-4 h-4" /> Order for Others
               </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm text-slate-500 dark:text-slate-400">Recipient Name</label>
                  <input 
                    required
                    type="text" 
                    value={formData.fullName}
                    onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-slate-900 dark:text-white mt-1 focus:border-blue-500"
                    placeholder="Recipient Full Name"
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="text-sm text-slate-500 dark:text-slate-400">Phone Number</label>
                  <input 
                    required
                    type="tel" 
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-slate-900 dark:text-white mt-1 focus:border-blue-500"
                    placeholder="+91..."
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="text-sm text-slate-500 dark:text-slate-400">Pincode</label>
                  <input 
                    required
                    type="text" 
                    value={formData.pincode}
                    onChange={(e) => setFormData({...formData, pincode: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-slate-900 dark:text-white mt-1 focus:border-blue-500"
                    placeholder="600001"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-sm text-slate-500 dark:text-slate-400">Delivery Address</label>
                  <input 
                    required
                    type="text" 
                    value={formData.addressLine1}
                    onChange={(e) => setFormData({...formData, addressLine1: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-slate-900 dark:text-white mt-1 focus:border-blue-500"
                    placeholder="Street, Building, Flat No."
                  />
                </div>
                 <div className="col-span-2">
                  <label className="text-sm text-slate-500 dark:text-slate-400">City / Area</label>
                  <input 
                    required
                    type="text" 
                    value={formData.city}
                    onChange={(e) => setFormData({...formData, city: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-slate-900 dark:text-white mt-1 focus:border-blue-500"
                    placeholder="e.g. Adyar, Chennai"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full mt-6 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl shadow-xl shadow-emerald-500/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
              >
                <CheckCircle className="w-5 h-5" />
                Confirm & Place Order
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};