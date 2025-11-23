
'use client';

import React from 'react';
import type { Worker, AppSettings } from '@/lib/types';
import Image from 'next/image';

interface WorkerIDCardProps {
  worker: Worker;
  settings: AppSettings | null;
  side: 'front' | 'back';
}

const IDCardFront = React.forwardRef<HTMLDivElement, { worker: Worker; settings: AppSettings | null }>(
    ({ worker, settings }, ref) => {
    const companyLogo = settings?.adminLogoUrl || settings?.logoUrl || 'https://picsum.photos/seed/logo/32/32';
    const companyName = settings?.companyName || 'GarmentFlow';

    return (
        <div 
            ref={ref} 
            className="w-[204px] h-[323px] bg-white font-sans flex flex-col text-black border border-gray-200 shadow-lg" 
            style={{ fontFamily: "'Noto Sans Bengali', sans-serif" }}
        >
            {/* Header */}
            <div className="bg-primary text-primary-foreground text-center py-2.5">
                <div className="flex justify-center items-center gap-2">
                    {companyLogo && <div className="bg-white rounded-full p-0.5"><Image src={companyLogo} alt="Logo" width={24} height={24} className="object-contain" unoptimized /></div>}
                    <h1 className="text-sm font-bold">{companyName}</h1>
                </div>
            </div>

            {/* Body */}
            <div className="flex-grow flex flex-col items-center justify-center pt-4 gap-2 px-2">
                 <div className="relative w-[90px] h-[110px]">
                    <Image
                        src={worker.photoUrl || 'https://picsum.photos/seed/placeholder/100/120'}
                        alt={worker.name}
                        layout="fill"
                        className="object-cover border-2 border-primary rounded-lg shadow-md"
                        unoptimized
                    />
                 </div>
                 <div className="text-center mt-2">
                    <p className="font-bold text-lg leading-tight text-gray-800">{worker.name}</p>
                    <p className="font-semibold text-xs text-gray-500">{worker.designation}</p>
                </div>
            </div>

            {/* Footer */}
            <div className="mt-auto text-center space-y-1 pb-2">
                 <div className="w-full h-[5px] bg-primary"></div>
            </div>
        </div>
    );
});
IDCardFront.displayName = 'IDCardFront';

const IDCardBack = React.forwardRef<HTMLDivElement, { worker: Worker; settings: AppSettings | null }>(
    ({ worker, settings }, ref) => {
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${encodeURIComponent(
      `WorkerID:${worker.id}\nName:${worker.name}`
    )}&qzone=1&margin=0`;

    return (
        <div 
            ref={ref} 
            className="w-[204px] h-[323px] p-3 bg-white font-sans flex flex-col text-black border border-gray-200" 
            style={{ fontFamily: "'Noto Sans Bengali', sans-serif" }}
        >
             <div className="text-xs space-y-2 flex-grow text-gray-700 mt-2">
                <p><span className="font-medium">কর্মী আইডি:</span> <span className="font-semibold text-gray-900 block truncate">{worker.id}</span></p>
                <p><span className="font-medium">যোগদান:</span> <span className="font-semibold text-gray-900">{new Date(worker.joinDate).toLocaleDateString('bn-BD')}</span></p>
                <p><span className="font-medium">রক্তের গ্রুপ:</span> <span className="font-bold text-red-600">O+</span></p>
                <p><span className="font-medium">ঠিকানা:</span> <span className="font-semibold text-gray-900">আপনার কর্মীর ঠিকানা এখানে দিন</span></p>
                <p><span className="font-medium">জরুরী যোগাযোগ:</span> <span className="font-semibold text-gray-900">+8801XXXXXXX</span></p>
            </div>
            
            <div className="flex justify-center my-3">
             <Image src={qrCodeUrl} alt="QR Code" width={70} height={70} unoptimized />
            </div>

             <div className="mt-auto text-[9px] text-center space-y-1">
                <p className="font-semibold">কার্ডটি পাওয়া গেলে নিচের ঠিকানায় ফেরত দিন।</p>
                <p className="font-medium text-gray-600">{settings?.companyAddress || 'Dhaka, Bangladesh'}</p>
                <div className="w-full h-[5px] bg-primary mt-2"></div>
             </div>
        </div>
    );
});
IDCardBack.displayName = 'IDCardBack';


export const WorkerIDCard = React.forwardRef<HTMLDivElement, WorkerIDCardProps>(
  ({ worker, settings, side }, ref) => {
    if (side === 'back') {
      return <IDCardBack ref={ref} worker={worker} settings={settings} />;
    }
    return <IDCardFront ref={ref} worker={worker} settings={settings} />;
  }
);

WorkerIDCard.displayName = 'WorkerIDCard';
