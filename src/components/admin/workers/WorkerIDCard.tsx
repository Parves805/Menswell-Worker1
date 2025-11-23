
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
    const companyName = settings?.companyName || 'Dream Studio';
    const companySlogan = 'Your Slogan Goes Here';

    return (
        <div 
            ref={ref} 
            className="w-[204px] h-[323px] bg-white font-sans flex flex-col text-black shadow-lg overflow-hidden" 
            style={{ fontFamily: "'Noto Sans Bengali', sans-serif" }}
        >
            <div className="relative h-[100px] w-full bg-primary">
                 {/* Curved background */}
                <div className="absolute bottom-0 left-0 w-full h-[50px] bg-white" style={{ borderTopLeftRadius: '50% 50px', borderTopRightRadius: '50% 50px' }}></div>
                <div className='absolute top-0 left-0 w-full p-4 text-center'>
                    <div className="flex justify-center items-center gap-2 mb-1">
                        {companyLogo && <div className="bg-white/80 rounded-full p-0.5"><Image src={companyLogo} alt="Logo" width={20} height={20} className="object-contain" unoptimized /></div>}
                        <h1 className="text-sm font-bold text-white">{companyName}</h1>
                    </div>
                    <p className='text-white/80 text-[8px]'>{companySlogan}</p>
                </div>
            </div>

            <div className="relative flex-grow flex flex-col items-center -mt-[65px] z-10 px-2">
                 <div className="relative w-24 h-24 rounded-full border-4 border-white shadow-lg overflow-hidden">
                    <Image
                        src={worker.photoUrl || 'https://picsum.photos/seed/placeholder/100/120'}
                        alt={worker.name}
                        layout="fill"
                        className="object-cover"
                        unoptimized
                    />
                 </div>
                 <div className="text-center mt-3">
                    <p className="font-bold text-lg leading-tight text-gray-800">{worker.name}</p>
                    <p className="font-semibold text-xs text-primary">{worker.designation}</p>
                </div>
                <div className='text-left w-full mt-4 space-y-1.5 text-[10px] pl-2'>
                    <p><span className='font-bold text-primary'>ID No :</span> <span className='font-medium text-gray-600'>{worker.id.slice(0,10)}</span></p>
                    <p><span className='font-bold text-primary'>DOB :</span> <span className='font-medium text-gray-600'>MM/DD/YEAR</span></p>
                    <p><span className='font-bold text-primary'>Phone :</span> <span className='font-medium text-gray-600'>{worker.contact}</span></p>
                    <p><span className='font-bold text-primary'>Email :</span> <span className='font-medium text-gray-600'>{worker.id.slice(0,5).toLowerCase()}@example.com</span></p>
                </div>
            </div>
            
            <div className='relative h-[60px] w-full bg-primary mt-auto'>
                <div className='absolute -top-[29px] left-0 w-full h-[30px] bg-white' style={{ borderBottomLeftRadius: '50% 30px', borderBottomRightRadius: '50% 30px' }}></div>
            </div>
        </div>
    );
});
IDCardFront.displayName = 'IDCardFront';

const IDCardBack = React.forwardRef<HTMLDivElement, { worker: Worker; settings: AppSettings | null }>(
    ({ worker, settings }, ref) => {
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=50x50&data=${encodeURIComponent(
      `WorkerID:${worker.id}\nName:${worker.name}`
    )}&qzone=1&margin=0`;
    const companyLogo = settings?.adminLogoUrl || settings?.logoUrl || 'https://picsum.photos/seed/logo/32/32';
    const companyName = settings?.companyName || 'Dream Studio';
    const companySlogan = 'Your Slogan Goes Here';

    return (
        <div 
            ref={ref} 
            className="w-[204px] h-[323px] bg-white font-sans flex flex-col text-black shadow-lg overflow-hidden" 
            style={{ fontFamily: "'Noto Sans Bengali', sans-serif" }}
        >
            <div className="relative h-[50px] w-full bg-primary">
                 <div className="absolute bottom-0 left-0 w-full h-[25px] bg-white" style={{ borderTopLeftRadius: '50% 25px', borderTopRightRadius: '50% 25px' }}></div>
            </div>
            
            <div className="px-4 text-[9px] text-gray-600 space-y-2 mt-2">
                <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed non risus.</p>
                <p>Suspendisse lectus tortor, dignissim sit amet, adipiscing nec, ultricies sed, dolor.</p>
                <p>Cras elementum ultrices diam. Maecenas ligula massa, varius a, semper Congue.</p>
            </div>

            <div className="px-4 mt-6 text-[10px] space-y-1.5">
                <p><span className='font-bold text-gray-700'>Joined Date :</span> <span className='font-medium text-gray-500'>{new Date(worker.joinDate).toLocaleDateString('en-GB')}</span></p>
                <p><span className='font-bold text-gray-700'>Expire Date :</span> <span className='font-medium text-gray-500'>MM/DD/YEAR</span></p>
                <p><span className='font-bold text-gray-700'>Emp ID :</span> <span className='font-medium text-gray-500'>{worker.id.slice(0,6).toUpperCase()}</span></p>
            </div>
            
            <div className="px-4 mt-8 text-right">
                <p className="font-serif italic text-lg">{worker.name.split(' ')[0]}</p>
                <p className="text-xs text-gray-500 border-t border-gray-400 inline-block">Signature</p>
            </div>

            <div className='relative h-[65px] w-full bg-primary mt-auto'>
                <div className='absolute -top-[29px] left-0 w-full h-[30px] bg-white' style={{ borderBottomLeftRadius: '50% 30px', borderBottomRightRadius: '50% 30px' }}></div>
                 <div className='absolute top-0 left-0 w-full p-3'>
                    <div className='flex items-center justify-between'>
                        <div className='text-left'>
                             <div className="flex items-center gap-1.5">
                                {companyLogo && <div className="bg-white/80 rounded-full p-0.5"><Image src={companyLogo} alt="Logo" width={16} height={16} className="object-contain" unoptimized /></div>}
                                <h1 className="text-[11px] font-bold text-white">{companyName}</h1>
                            </div>
                            <p className='text-white/80 text-[7px] pl-0.5'>{companySlogan}</p>
                        </div>
                        <Image src={qrCodeUrl} alt="QR Code" width={40} height={40} unoptimized className="bg-white p-0.5 rounded-sm" />
                    </div>
                </div>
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
