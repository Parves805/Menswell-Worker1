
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
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(
      `WorkerID:${worker.id}\nName:${worker.name}`
    )}&qzone=1`;

    return (
        <div ref={ref} className="w-[204px] h-[323px] p-3 bg-white font-sans flex flex-col text-black border-2 border-gray-200" style={{ fontFamily: "'Noto Sans Bengali', sans-serif" }}>
            {/* Header */}
            <div className="text-center space-y-1">
                {companyLogo && <Image src={companyLogo} alt="Company Logo" width={32} height={32} className="object-contain mx-auto" unoptimized />}
                <h1 className="text-sm font-bold text-primary">{companyName}</h1>
                <div className="w-full h-[2px] bg-primary"></div>
            </div>

            {/* Body */}
            <div className="flex-grow flex flex-col items-center justify-center pt-3 gap-2">
                 <Image
                    src={worker.photoUrl || 'https://picsum.photos/seed/placeholder/100/120'}
                    alt={worker.name}
                    width={100}
                    height={120}
                    className="object-cover border-2 border-gray-300 rounded-md"
                    unoptimized
                />
                 <div className="text-center">
                    <p className="font-bold text-lg leading-tight">{worker.name}</p>
                    <p className="font-semibold text-xs text-gray-600">{worker.designation}</p>
                </div>
            </div>

            {/* Footer */}
            <div className="mt-auto text-center space-y-1">
                 <div className="w-full h-1 bg-primary rounded-full"></div>
                 <p className="text-[10px] font-semibold text-gray-700">{settings?.companyAddress || 'Dhaka, Bangladesh'}</p>
            </div>
        </div>
    );
});
IDCardFront.displayName = 'IDCardFront';

const IDCardBack = React.forwardRef<HTMLDivElement, { worker: Worker; settings: AppSettings | null }>(
    ({ worker, settings }, ref) => {
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(
      `WorkerID:${worker.id}\nName:${worker.name}`
    )}&qzone=1`;

    return (
        <div ref={ref} className="w-[204px] h-[323px] p-3 bg-white font-sans flex flex-col text-black border-2 border-gray-200" style={{ fontFamily: "'Noto Sans Bengali', sans-serif" }}>
             <div className="text-xs space-y-1.5 flex-grow">
                <p><span className="font-medium text-gray-600">কর্মী আইডি:</span> <span className="font-semibold">{worker.id}</span></p>
                <p><span className="font-medium text-gray-600">যোগদান:</span> <span>{new Date(worker.joinDate).toLocaleDateString('bn-BD')}</span></p>
                <p><span className="font-medium text-gray-600">রক্তের গ্রুপ:</span> <span className="font-bold">O+</span></p>
                <p><span className="font-medium text-gray-600">ঠিকানা:</span> <span>আপনার কর্মীর ঠিকানা এখানে দিন</span></p>
                <p><span className="font-medium text-gray-600">জরুরী যোগাযোগ:</span> <span>+8801XXXXXXX</span></p>
            </div>
            
             <Image src={qrCodeUrl} alt="QR Code" width={60} height={60} className="mx-auto" unoptimized />

             <div className="mt-auto text-[9px] text-center space-y-1">
                <p className="font-semibold">কার্ডটি পাওয়া গেলে নিচের ঠিকানায় ফেরত দিন।</p>
                <p className="font-medium">{settings?.companyAddress || 'Dhaka, Bangladesh'}</p>
                <div className="w-full h-1 bg-primary rounded-full mt-2"></div>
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

