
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
    const subtotal = sale.items.reduce((acc, item) => acc + item.quantity * item.price, 0);
    const taxRate = sale.taxRate || 0;
    const discount = sale.discount || 0;
    const shipping = sale.shipping || 0;
    const taxAmount = subtotal * (taxRate / 100);
    const total = subtotal - discount + taxAmount + shipping;
    const balanceDue = total - (sale.amountPaid || 0);


    const companyLogo = settings?.adminLogoUrl || settings?.logoUrl;
    
  return (
    <div className="bg-white text-gray-800 p-12 font-sans text-sm">
        <div className="flex justify-between items-start mb-8">
            <div>
                <h1 className="text-4xl font-extrabold text-gray-800">{settings?.companyName || 'GarmentFlow'}</h1>
                <p className="text-gray-500 mt-2">{settings?.companyAddress}</p>
                {settings?.companyPhone && <p className="text-gray-500">{settings.companyPhone}</p>}
                {settings?.companyEmail && <p className="text-gray-500">{settings.companyEmail}</p>}
            </div>
            <div className="text-right">
                 {companyLogo && (
                   <div className="flex justify-end mb-2">
                    <Image src={companyLogo} alt="Company Logo" width={80} height={80} className='' unoptimized />
                   </div>
                 )}
                <h2 className="text-2xl font-bold uppercase text-gray-500">INVOICE</h2>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
                <h3 className="font-bold text-gray-500 mb-2 text-xs uppercase tracking-wider">Bill To</h3>
                <p className="font-semibold text-gray-800">{customer.name}</p>
                <p className="text-gray-600">{customer.address}</p>
                <p className="text-gray-600">{customer.contact}</p>
            </div>
             <div className="text-right">
                <div className="mb-2">
                    <span className="font-bold text-gray-500 text-xs uppercase tracking-wider">Invoice #</span>
                    <p className="font-semibold">{sale.id.toUpperCase().slice(0, 8)}</p>
                </div>
                 <div>
                    <span className="font-bold text-gray-500 text-xs uppercase tracking-wider">Date</span>
                    <p className="font-semibold">{new Date(sale.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
            </div>
        </div>

      <table className="w-full mb-8">
        <thead className='text-left'>
          <tr className="bg-gray-800 text-white">
            <th className="p-3 font-semibold text-sm rounded-l-lg">Description</th>
            <th className="p-3 font-semibold text-sm text-center">Quantity</th>
            <th className="p-3 font-semibold text-sm text-right">Unit Price</th>
            <th className="p-3 font-semibold text-sm text-right rounded-r-lg">Total</th>
          </tr>
        </thead>
        <tbody>
          {sale.items.map((item, index) => (
            <tr key={index} className="border-b border-gray-200">
              <td className="p-3">{item.description}</td>
              <td className="p-3 text-center">{item.quantity.toLocaleString('bn-BD')}</td>
              <td className="p-3 text-right">{formatCurrency(item.price)}</td>
              <td className="p-3 text-right font-medium">{formatCurrency(item.quantity * item.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      
      <div className="flex justify-end">
        <div className="w-full max-w-sm space-y-2 text-gray-700">
            <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
            </div>
            {discount > 0 && (
                <div className="flex justify-between">
                    <span>Discount</span>
                    <span className="text-green-600">-{formatCurrency(discount)}</span>
                </div>
            )}
             {taxRate > 0 && (
                <div className="flex justify-between">
                    <span>Tax ({taxRate}%)</span>
                    <span>{formatCurrency(taxAmount)}</span>
                </div>
            )}
             {shipping > 0 && (
                <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>{formatCurrency(shipping)}</span>
                </div>
            )}
            <div className="border-t border-gray-300 my-2"></div>
             <div className="flex justify-between text-lg">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
            </div>
             <div className="flex justify-between text-lg">
                <span>Amount Paid</span>
                <span className="text-green-600">-{formatCurrency(sale.amountPaid)}</span>
            </div>
            <div className="border-t-2 border-gray-800 my-2"></div>
            <div className="flex justify-between bg-gray-800 text-white p-3 rounded-lg">
                <span className="font-bold text-xl">Balance Due</span>
                <span className="font-bold text-xl">{formatCurrency(balanceDue)}</span>
            </div>
        </div>
      </div>
      
       <div className="text-center text-gray-500 text-xs pt-12 mt-8 border-t">
        <p>Thank you for your business!</p>
      </div>
    </div>
  );
};
