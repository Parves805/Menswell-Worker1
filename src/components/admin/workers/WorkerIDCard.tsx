
'use client';

import React from 'react';
import type { Worker, AppSettings } from '@/lib/types';
import Image from 'next/image';

interface WorkerIDCardProps {
  worker: Worker;
  settings: AppSettings | null;
}

export const WorkerIDCard = React.forwardRef<HTMLDivElement, WorkerIDCardProps>(
  ({ worker, settings }, ref) => {
    const companyLogo = settings?.adminLogoUrl || settings?.logoUrl || 'https://picsum.photos/seed/logo/32/32';
    const companyName = settings?.companyName || 'GarmentFlow';
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${encodeURIComponent(
      `WorkerID:${worker.id}`
    )}&qzone=1`;

    return (
      <div
        ref={ref}
        className="w-[323px] h-[204px] p-3 bg-white font-sans flex flex-col text-black border-2 border-gray-200"
        style={{ fontFamily: "'Noto Sans Bengali', sans-serif" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-primary pb-1">
          <div className="flex items-center gap-2">
            {companyLogo && (
              <Image
                src={companyLogo}
                alt="Company Logo"
                width={32}
                height={32}
                className="object-contain"
                unoptimized
              />
            )}
            <h1 className="text-sm font-bold text-primary">{companyName}</h1>
          </div>
          <p className="text-[10px] font-semibold bg-primary text-white px-2 py-0.5 rounded-sm">পরিচয়পত্র</p>
        </div>

        {/* Body */}
        <div className="flex-grow flex items-center gap-3 pt-3">
          <div className="flex-shrink-0">
            <Image
              src={worker.photoUrl || 'https://picsum.photos/seed/placeholder/100/120'}
              alt={worker.name}
              width={80}
              height={100}
              className="object-cover border-2 border-gray-300 rounded-md"
              unoptimized
            />
          </div>

          <div className="flex-grow text-[11px] leading-snug space-y-1">
            <p><span className="font-medium text-gray-600">নাম:</span> <span className="font-bold text-base">{worker.name}</span></p>
            <p><span className="font-medium text-gray-600">পদবি:</span> <span className="font-semibold">{worker.designation}</span></p>
            <p><span className="font-medium text-gray-600">কর্মী আইডি:</span> <span>{worker.id}</span></p>
            <p><span className="font-medium text-gray-600">যোগদান:</span> <span>{new Date(worker.joinDate).toLocaleDateString('bn-BD')}</span></p>
            <p><span className="font-medium text-gray-600">রক্তের গ্রুপ:</span> <span className="font-bold">O+</span></p>
          </div>

          <div className="flex-shrink-0 self-start">
             <Image src={qrCodeUrl} alt="QR Code" width={60} height={60} unoptimized />
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-auto">
            <p className="text-[9px] font-medium bg-gray-200 py-0.5">{settings?.companyAddress || 'Dhaka, Bangladesh'}</p>
        </div>
      </div>
    );
  }
);

WorkerIDCard.displayName = 'WorkerIDCard';
