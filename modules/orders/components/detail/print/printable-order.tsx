'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Order } from '@/types/admin';
import { format } from 'date-fns';

interface PrintableOrderProps {
  order: Order;
  staffName: string;
}

export const PrintableOrder: React.FC<PrintableOrderProps> = ({ order, staffName }) => {
  const { t } = useTranslation();
  
  return (
    <div className="hidden print:block p-8 bg-white text-black font-sans leading-normal">
      <div className="flex justify-between items-start border-b-2 border-black pb-4 mb-6">
        <div>
          <h1 className="text-2xl font-black">{t('orders.detail.print.header')}</h1>
          <p className="text-sm font-bold uppercase tracking-widest opacity-70">Admin Dashboard</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-mono font-bold">{order.id}</p>
          <p className="text-xs">{format(new Date(order.createdAt), 'MMM dd, yyyy, hh:mm a')}</p>
          <p className="text-xs uppercase font-bold mt-1">Status: {order.status}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div className="space-y-4">
          <section>
            <h3 className="text-xs font-black uppercase border-b border-black/20 pb-1 mb-2">Customer</h3>
            <p className="font-bold">{order.customerName}</p>
            <p>{order.customerPhone}</p>
          </section>
          <section>
            <h3 className="text-xs font-black uppercase border-b border-black/20 pb-1 mb-2">Payment</h3>
            <p className="font-medium text-sm">{order.paymentMethod.toUpperCase()}</p>
            <p className="text-xs font-bold uppercase text-slate-500">
              {order.status !== 'pending' ? `Verified by ${order.handledByStaffName}` : 'Unverified'}
            </p>
          </section>
        </div>
        <div>
          <h3 className="text-xs font-black uppercase border-b border-black/20 pb-1 mb-2">{t('orders.detail.print.shipTo')}</h3>
          <p className="font-bold">{order.shippingAddress.fullName}</p>
          <p>{order.shippingAddress.phone}</p>
          <p className="mt-1 whitespace-pre-wrap">{order.shippingAddress.addressLine}</p>
          <p>{order.shippingAddress.township}, {order.shippingAddress.city}</p>
        </div>
      </div>

      <table className="w-full border-collapse mb-8">
        <thead>
          <tr className="border-b-2 border-black">
            <th className="py-2 text-left text-xs font-black uppercase">Item</th>
            <th className="py-2 text-center text-xs font-black uppercase w-20">Qty</th>
            <th className="py-2 text-right text-xs font-black uppercase w-32">Price</th>
            <th className="py-2 text-right text-xs font-black uppercase w-32">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/10">
          {order.items.map((item, i) => (
            <tr key={i} className="text-sm">
              <td className="py-3 pr-4">
                <p className="font-bold">{item.productNameEn}</p>
                {item.variantAttributes && (
                  <p className="text-[10px] opacity-70">
                    {Object.entries(item.variantAttributes).map(([k,v]) => `${k}:${v}`).join(' • ')}
                  </p>
                )}
              </td>
              <td className="py-3 text-center">{item.quantity}</td>
              <td className="py-3 text-right">{item.priceAtOrder.toLocaleString()}</td>
              <td className="py-3 text-right font-bold">{item.lineTotal.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-black">
            <td colSpan={2} className="py-4"></td>
            <td className="py-4 text-right text-sm font-bold uppercase">Subtotal</td>
            <td className="py-4 text-right font-bold">{order.subtotal.toLocaleString()} Ks</td>
          </tr>
          <tr>
            <td colSpan={2}></td>
            <td className="py-2 text-right text-lg font-black uppercase border-t border-black/10">Total</td>
            <td className="py-2 text-right text-xl font-black border-t border-black/10">{order.total.toLocaleString()} Ks</td>
          </tr>
        </tfoot>
      </table>

      {order.internalNote && (
        <div className="p-4 border border-black/20 rounded-lg mb-8 bg-slate-50">
          <h3 className="text-xs font-black uppercase mb-2">{t('orders.detail.print.internalNote')}</h3>
          <p className="text-sm italic">{order.internalNote}</p>
        </div>
      )}

      <div className="flex justify-between items-end mt-12 pt-8 border-t border-black/5 opacity-50 text-[10px] uppercase font-bold">
        <p>{t('orders.detail.print.printedBy', { who: staffName })}</p>
        <p>{t('orders.detail.print.at', { time: format(new Date(), 'PPpp') })}</p>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * { visibility: hidden; }
          .print-mode, .print-mode * { visibility: visible; }
          .print-mode { position: absolute; left: 0; top: 0; width: 100%; }
        }
      `}} />
    </div>
  );
};

