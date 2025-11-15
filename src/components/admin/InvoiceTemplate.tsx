
'use client';

import React from 'react';
import type { Sale, Customer, AppSettings } from '@/lib/types';
import Image from 'next/image';

interface InvoiceTemplateProps {
  sale: Sale;
  customer: Customer;
  settings: AppSettings | null;
}

const formatCurrency = (amount: number, showSymbol = true) => {
    return new Intl.NumberFormat('bn-BD', {
        style: showSymbol ? 'currency' : 'decimal',
        currency: 'BDT',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
};


export const InvoiceTemplate: React.FC<InvoiceTemplateProps> = ({ sale, customer, settings }) => {
    const subtotal = sale.totalAmount;
    const balanceDue = sale.totalAmount - sale.amountPaid;

    const companyLogo = settings?.adminLogoUrl || settings?.logoUrl;

  return (
    <div className="bg-white text-gray-900 p-8 font-sans">
      {/* Header */}
      <div className="flex justify-between items-start border-b-2 border-gray-800 pb-4 mb-8">
        <div>
           {companyLogo && (
             <Image src={companyLogo} alt="Company Logo" width={100} height={100} className='mb-2' />
           )}
          <h1 className="text-3xl font-bold text-gray-900">{settings?.companyName || 'GarmentFlow'}</h1>
          <p className="text-gray-600">{settings?.companyAddress || '123 Garment Street, Dhaka, Bangladesh'}</p>
        </div>
        <div className="text-right">
          <h2 className="text-4xl font-bold uppercase text-gray-400">ইনভয়েস</h2>
          <p className="text-gray-600 mt-2">ইনভয়েস #: {sale.id.toUpperCase().slice(0, 8)}</p>
          <p className="text-gray-600">তারিখ: {new Date(sale.date).toLocaleDateString('bn-BD')}</p>
        </div>
      </div>

      {/* Bill To */}
      <div className="mb-8">
        <h3 className="font-bold mb-2 border-b pb-1">বিল করুন</h3>
        <p className="font-semibold">{customer.name}</p>
        <p>{customer.address}</p>
        <p>{customer.contact}</p>
      </div>

      {/* Items Table */}
      <table className="w-full mb-8">
        <thead className='text-left'>
          <tr className="bg-gray-800 text-white">
            <th className="p-3 font-semibold">আইটেমের বিবরণ</th>
            <th className="p-3 font-semibold text-center">পরিমাণ</th>
            <th className="p-3 font-semibold text-right">একক দর</th>
            <th className="p-3 font-semibold text-right">মোট</th>
          </tr>
        </thead>
        <tbody>
          {sale.items.map((item, index) => (
            <tr key={index} className="border-b">
              <td className="p-3">{item.description}</td>
              <td className="p-3 text-center">{item.quantity.toLocaleString('bn-BD')}</td>
              <td className="p-3 text-right">{formatCurrency(item.price)}</td>
              <td className="p-3 text-right">{formatCurrency(item.quantity * item.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end mb-8">
        <div className="w-full max-w-xs">
          <div className="flex justify-between py-2 border-b">
            <span>মোট বিল</span>
            <span className="font-semibold">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span>পরিশোধিত</span>
            <span className="font-semibold">{formatCurrency(sale.amountPaid)}</span>
          </div>
          <div className="flex justify-between py-2 font-bold text-lg bg-gray-100 p-2 rounded">
            <span>বকেয়া</span>
            <span>{formatCurrency(balanceDue)}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-gray-500 text-xs pt-4 border-t">
        <p>ইনভয়েস সংক্রান্ত কোনো প্রশ্নের জন্য আমাদের সাথে যোগাযোগ করুন।</p>
        <p>ধন্যবাদ!</p>
      </div>
    </div>
  );
};
