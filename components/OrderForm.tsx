import React, { useState, useEffect } from 'react';
import { AuthService } from '../services/auth';
import { Order, UserProfile } from '../types';
import { MockDB } from '../services/mockDb';
import { CheckCircle, Truck, User, MapPin, Edit2, RotateCcw } from 'lucide-react';

interface OrderFormProps {
  draftDetails: any; // From AI tool call
  onConfirm: (order: Order) => void;
  onCancel: () => void;
}

export const OrderForm: React.FC<OrderFormProps> = ({ draftDetails, onConfirm, onCancel }) => {
  const [useProfile, setUseProfile] = useState(true);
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
      // Clear for manual entry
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

    const fullAddress = `${formData.addressLine1}, ${formData.city} - ${formData.pincode}`;

    const newOrder: Order = {
      id: Date.now().toString(),
      userId: currentUser.id,
      item: draftDetails.productName,
      quantity: Number(draftDetails.quantity),
      finalPrice: Number(draftDetails.negotiatedPrice),
      customerName: formData.fullName,
      customerContact: formData.phoneNumber,
      deliveryAddress: fullAddress,
      status: 'Confirmed',
      timestamp: new Date().toISOString()
    };

    MockDB.addOrder(newOrder);
    onConfirm(newOrder);
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto h-full overflow-y-auto">
      <div className="bg-slate-800 border border-slate-700 rounded-3xl overflow-hidden shadow-2xl">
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
          <div className="md:col-span-1 bg-slate-900/50 p-6 border-r border-slate-700">
             <h3 className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-4">Negotiated Summary</h3>
             
             <div className="space-y-6">
                <div>
                  <p className="text-slate-400 text-sm">Product</p>
                  <p className="text-xl font-semibold text-white">{draftDetails.productName}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Quantity</p>
                  <p className="text-xl font-semibold text-white">{draftDetails.quantity} Units</p>
                </div>
                <div className="pt-4 border-t border-slate-700">
                  <p className="text-slate-400 text-sm">Agreed Price</p>
                  <p className="text-3xl font-bold text-emerald-400">₹{draftDetails.negotiatedPrice}</p>
                </div>
             </div>
             
             <div className="mt-8">
               <button onClick={onCancel} className="flex items-center gap-2 text-slate-500 hover:text-white text-sm transition-colors">
                  <RotateCcw className="w-4 h-4" /> Cancel & Return
               </button>
             </div>
          </div>

          {/* Right: Input Form */}
          <div className="md:col-span-2 p-6 md:p-8">
            <div className="flex gap-4 mb-6 p-1 bg-slate-900 rounded-xl">
               <button 
                 type="button"
                 onClick={() => setUseProfile(true)}
                 className={`flex-1 py-2 text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-all ${useProfile ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'}`}
               >
                 <User className="w-4 h-4" /> My Profile
               </button>
               <button 
                  type="button"
                  onClick={() => setUseProfile(false)}
                 className={`flex-1 py-2 text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-all ${!useProfile ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'}`}
               >
                 <Edit2 className="w-4 h-4" /> Order for Others
               </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm text-slate-400">Recipient Name</label>
                  <input 
                    required
                    type="text" 
                    value={formData.fullName}
                    onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white mt-1"
                    placeholder="Recipient Full Name"
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="text-sm text-slate-400">Phone Number</label>
                  <input 
                    required
                    type="tel" 
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white mt-1"
                    placeholder="+91..."
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="text-sm text-slate-400">Pincode</label>
                  <input 
                    required
                    type="text" 
                    value={formData.pincode}
                    onChange={(e) => setFormData({...formData, pincode: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white mt-1"
                    placeholder="600001"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-sm text-slate-400">Delivery Address</label>
                  <input 
                    required
                    type="text" 
                    value={formData.addressLine1}
                    onChange={(e) => setFormData({...formData, addressLine1: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white mt-1"
                    placeholder="Street, Building, Flat No."
                  />
                </div>
                 <div className="col-span-2">
                  <label className="text-sm text-slate-400">City / Area</label>
                  <input 
                    required
                    type="text" 
                    value={formData.city}
                    onChange={(e) => setFormData({...formData, city: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white mt-1"
                    placeholder="e.g. Adyar, Chennai"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full mt-6 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl shadow-xl shadow-emerald-900/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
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