import React from 'react';
import { Order } from '../types';
import { Package, Clock, CheckCircle, MapPin, Phone } from 'lucide-react';

interface OrderListProps {
  orders: Order[];
}

export const OrderList: React.FC<OrderListProps> = ({ orders }) => {
  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-white mb-6">Recent Orders</h2>
      
      {orders.length === 0 ? (
        <div className="text-center py-20 bg-slate-800/30 rounded-2xl border border-slate-800">
          <Package className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg">No orders negotiated yet.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-colors">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-2 py-1 bg-blue-500/10 text-blue-400 text-xs rounded font-mono">#{order.id.slice(-6)}</span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(order.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-white">{order.item}</h3>
                  <div className="flex items-center gap-2 text-slate-400 text-sm mt-1">
                    <span className="text-slate-300">Qty: {order.quantity}</span>
                    <span>•</span>
                    <span className="text-emerald-400 font-bold">₹{order.finalPrice.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex flex-col md:items-end gap-2">
                  <div className="flex items-center gap-2 text-slate-300">
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold">
                      {order.customerName.charAt(0)}
                    </div>
                    <span className="text-sm font-medium">{order.customerName}</span>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                     <div className="flex items-center gap-1 text-slate-500 text-xs">
                        <Phone className="w-3 h-3" />
                        {order.customerContact}
                      </div>
                      <div className="flex items-center gap-1 text-slate-500 text-xs text-right max-w-xs">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        {order.deliveryAddress}
                      </div>
                  </div>
                </div>

                <div className="md:border-l border-slate-700 md:pl-6 flex items-center">
                  <span className="flex items-center gap-2 text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full text-sm font-medium">
                    <CheckCircle className="w-4 h-4" />
                    Confirmed
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};