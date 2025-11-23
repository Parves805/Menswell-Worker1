
'use client';

import React from 'react';
import type { Worker, AppSettings } from '@/lib/types';
import Image from 'next/image';
import { Phone, MapPin, Droplets, User } from 'lucide-react';

interface WorkerIDCardProps {
  worker: Worker;
  settings: AppSettings | null;
  side: 'front' | 'back';
}

const IDCardFront = React.forwardRef<HTMLDivElement, { worker: Worker; settings: AppSettings | null }>(
    ({ worker, settings }, ref) => {
    const companyLogo = settings?.adminLogoUrl || settings?.logoUrl || 'https://picsum.photos/seed/logo/40/40';
    const companyName = settings?.companyName || 'মেনসওয়েল';
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=${encodeURIComponent(
      `WorkerID:${worker.id}`
    )}&qzone=1&margin=1`;

    return (
        <div 
            ref={ref} 
            className="w-[204px] h-[323px] bg-white font-sans flex flex-col text-black shadow-lg overflow-hidden" 
            style={{ fontFamily: "'Noto Sans Bengali', sans-serif" }}
        >
            {/* Header */}
            <div className="relative h-[70px] w-full bg-slate-800 text-white flex items-center justify-center p-2">
                 <div className="flex items-center gap-2">
                    {companyLogo && <div className="bg-white rounded-md p-0.5"><Image src={companyLogo} alt="লোগো" width={28} height={28} className="object-contain" unoptimized /></div>}
                    <h1 className="text-base font-bold tracking-wider">{companyName}</h1>
                </div>
                <div className="absolute -bottom-4 right-0 bg-primary text-white text-[10px] font-bold px-4 py-1 rounded-l-full shadow-md">
                    পরিচয় পত্র
                </div>
            </div>

            {/* Profile Picture */}
            <div className="relative flex justify-center -mt-10 z-10">
                 <div className="relative w-[88px] h-[88px] rounded-full border-4 border-white shadow-lg overflow-hidden bg-gray-200">
                    <Image
                        src={worker.photoUrl || 'https://picsum.photos/seed/placeholder/100/120'}
                        alt={worker.name}
                        fill
                        className="object-cover"
                        unoptimized
                    />
                 </div>
            </div>

            {/* Worker Info */}
            <div className="text-center mt-2">
                <p className="font-bold text-lg leading-tight text-gray-800">{worker.name}</p>
                <p className="font-medium text-xs text-primary">{worker.designation}</p>
            </div>
            
            {/* Details */}
            <div className='flex-grow w-full mt-4 px-3 text-[10px] space-y-3'>
                <div className='flex items-center gap-2'>
                    <div className="w-8 text-center">
                        <User className="h-3.5 w-3.5 text-primary inline-block"/>
                    </div>
                    <div>
                        <p className='font-bold text-slate-500 -mb-0.5'>কর্মী আইডি</p>
                        <p className='font-semibold text-slate-700'>{worker.id.slice(0,10).toUpperCase()}</p>
                    </div>
                </div>
                 <div className='flex items-center gap-2'>
                    <div className="w-8 text-center">
                        <Droplets className="h-3.5 w-3.5 text-primary inline-block"/>
                    </div>
                    <div>
                        <p className='font-bold text-slate-500 -mb-0.5'>রক্তের গ্রুপ</p>
                        <p className='font-semibold text-slate-700'>O+ (Positive)</p>
                    </div>
                </div>
            </div>

            {/* Footer with QR */}
            <div className='w-full mt-auto p-3 flex items-end justify-between'>
                <div className='text-[8px] text-slate-500'>
                    <p className='font-bold'>যোগদানের তারিখ:</p>
                    <p>{new Date(worker.joinDate).toLocaleDateString('bn-BD')}</p>
                </div>
                 <div className="bg-white p-1 rounded-md shadow-inner">
                    <Image src={qrCodeUrl} alt="QR কোড" width={40} height={40} unoptimized />
                </div>
            </div>
        </div>
    );
});
IDCardFront.displayName = 'IDCardFront';

const IDCardBack = React.forwardRef<HTMLDivElement, { worker: Worker; settings: AppSettings | null }>(
    ({ worker, settings }, ref) => {
    const companyAddress = settings?.companyAddress || '১২৩, প্রধান সড়ক, ঢাকা-১২১৬';
    const emergencyContact = '+৮৮০-XXX-XXXXXX';
    
    return (
        <div 
            ref={ref} 
            className="w-[204px] h-[323px] bg-white font-sans flex flex-col text-black shadow-lg overflow-hidden" 
            style={{ fontFamily: "'Noto Sans Bengali', sans-serif" }}
        >
             <div className="w-full h-2 bg-primary"></div>
             <div className="p-3 text-[10px] space-y-3 flex-grow">
                <div>
                    <h3 className="font-bold text-primary mb-1">শর্তাবলী:</h3>
                    <ul className="list-disc list-inside space-y-1 text-slate-600 text-[9px]">
                        <li>এই কার্ডটি কোম্পানির সম্পত্তি।</li>
                        <li>কার্ডটি হস্তান্তরযোগ্য নয়।</li>
                        <li>হারিয়ে গেলে কর্তৃপক্ষকে জানান।</li>
                        <li>কর্মস্থলে সর্বদা প্রদর্শন করুন।</li>
                    </ul>
                </div>
                
                <div>
                     <h3 className="font-bold text-primary mb-1">জরুরী প্রয়োজনে যোগাযোগ:</h3>
                     <div className="flex items-center gap-2 text-slate-600">
                        <Phone className="h-3 w-3"/>
                        <span>{emergencyContact}</span>
                     </div>
                </div>

                <div>
                     <h3 className="font-bold text-primary mb-1">ঠিকানা:</h3>
                     <div className="flex items-start gap-2 text-slate-600">
                        <MapPin className="h-3 w-3 mt-0.5"/>
                        <span>{companyAddress}</span>
                     </div>
                </div>
             </div>

             <div className="px-3 pb-8 text-center">
                <div className="w-3/5 mx-auto border-t-2 border-slate-400 pt-1">
                    <p className="text-[9px] text-slate-500">কর্তৃপক্ষের স্বাক্ষর</p>
                </div>
            </div>

            <div className="w-full h-2 bg-slate-800 mt-auto"></div>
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
