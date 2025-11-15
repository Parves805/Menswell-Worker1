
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
    // We remove the default BDT symbol because we are using a custom taka icon or text
    const formatted = new Intl.NumberFormat('bn-BD', {
        style: 'decimal', // Changed from 'currency'
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
    return `৳${formatted}`;
};


export const InvoiceTemplate: React.FC<InvoiceTemplateProps> = ({ sale, customer, settings }) => {
    const subtotal = sale.totalAmount;
    const balanceDue = sale.totalAmount - sale.amountPaid;

    const companyLogo = settings?.adminLogoUrl || settings?.logoUrl;
    const primaryColor = settings?.themeColor ? `hsl(${settings.themeColor.h}, ${settings.themeColor.s}%, ${settings_themeColor_l}%)` : '#16A34A';


  return (
    <div className="bg-white text-gray-900 p-10 font-sans text-base">
      {/* Header */}
      <div className="flex justify-between items-start pb-6 mb-8 border-b">
        <div className='w-1/2'>
           {companyLogo && (
             <Image src={companyLogo} alt="Company Logo" width={80} height={80} className='mb-4' unoptimized />
           )}
          <h1 className="text-3xl font-bold text-gray-800">{settings?.companyName || 'GarmentFlow'}</h1>
          <p className="text-gray-500 text-sm mt-1">{settings?.companyAddress || '123 Garment Street, Dhaka, Bangladesh'}</p>
        </div>
        <div className="text-right">
          <h2 className="text-5xl font-bold uppercase" style={{ color: primaryColor }}>ইনভয়েস</h2>
          <p className="text-gray-500 mt-2 text-sm">ইনভয়েস #: {sale.id.toUpperCase().slice(0, 8)}</p>
          <p className="text-gray-500 text-sm">তারিখ: {new Date(sale.date).toLocaleDateString('bn-BD')}</p>
        </div>
      </div>

      {/* Bill To */}
      <div className="mb-10">
        <h3 className="font-bold text-gray-500 mb-2 text-sm uppercase tracking-wider">বিল করুন</h3>
        <p className="font-semibold text-lg text-gray-800">{customer.name}</p>
        <p className="text-gray-600">{customer.address}</p>
        <p className="text-gray-600">{customer.contact}</p>
      </div>

      {/* Items Table */}
      <table className="w-full mb-10">
        <thead className='text-left'>
          <tr style={{ backgroundColor: primaryColor }} className="text-white">
            <th className="p-3 font-semibold text-sm rounded-l-lg">আইটেমের বিবরণ</th>
            <th className="p-3 font-semibold text-sm text-center">পরিমাণ</th>
            <th className="p-3 font-semibold text-sm text-right">একক দর</th>
            <th className="p-3 font-semibold text-sm text-right rounded-r-lg">মোট</th>
          </tr>
        </thead>
        <tbody>
          {sale.items.map((item, index) => (
            <tr key={index} className="border-b">
              <td className="p-3">{item.description}</td>
              <td className="p-3 text-center">{item.quantity.toLocaleString('bn-BD')}</td>
              <td className="p-3 text-right">{formatCurrency(item.price)}</td>
              <td className="p-3 text-right font-medium">{formatCurrency(item.quantity * item.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end mb-10">
        <div className="w-full max-w-sm">
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">সাব-টোটাল</span>
            <span className="font-semibold">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">পরিশোধিত</span>
            <span className="font-semibold text-green-600">{formatCurrency(sale.amountPaid)}</span>
          </div>
          <div className="flex justify-between py-2 font-bold text-xl p-2 rounded-lg mt-2" style={{ backgroundColor: primaryColor, color: 'white' }}>
            <span>বকেয়া</span>
            <span>{formatCurrency(balanceDue)}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-gray-500 text-sm pt-6 border-t">
        <p className="font-semibold">{settings?.companyName || 'GarmentFlow'}</p>
        <p>ইনভয়েস সংক্রান্ত কোনো প্রশ্নের জন্য আমাদের সাথে যোগাযোগ করুন।</p>
        <p className='mt-1'>{settings?.companyPhone && <span>ফোন: {settings.companyPhone}</span>} {settings?.companyEmail && <span>| ইমেইল: {settings.companyEmail}</span>}</p>
        <p className='font-bold mt-2' style={{ color: primaryColor }}>ধন্যবাদ!</p>
      </div>
    </div>
  );
};
