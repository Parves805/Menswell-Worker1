
'use client';

import React, { useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Wallet, Phone, Calendar, Briefcase, Tag, Printer } from 'lucide-react';
import type { Worker, AdvancePayment, AppSettings } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { WorkerIDCard } from './WorkerIDCard';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export function WorkerCard({ 
    worker, 
    totalAdvance, 
    isLoadingAdvances,
    settings
}: { 
    worker: Worker;
    totalAdvance: number;
    isLoadingAdvances: boolean;
    settings: AppSettings | null;
}) {
    const idCardFrontRef = useRef<HTMLDivElement>(null);
    const idCardBackRef = useRef<HTMLDivElement>(null);


    const handlePrintIdCard = async () => {
        const frontElement = idCardFrontRef.current;
        const backElement = idCardBackRef.current;
        if (!frontElement || !backElement) return;

        const elements = [
            { el: frontElement, name: 'Front' },
            { el: backElement, name: 'Back' }
        ];

        // Standard ID card size (CR80) is 54mm x 85.6mm
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: [54, 85.6]
        });

        for (let i = 0; i < elements.length; i++) {
            const { el } = elements[i];

            // Temporarily make the element visible for rendering
            el.style.position = 'absolute';
            el.style.left = '-9999px';
            el.style.opacity = '1';
            el.style.zIndex = '-100';

            const canvas = await html2canvas(el, {
                scale: 3, // Increase scale for better quality
                useCORS: true,
                backgroundColor: null, // Use transparent background
            });

             // Hide the element again
            el.style.position = 'fixed';
            el.style.left = '-9999px';
            el.style.opacity = '0';
            
            const imgData = canvas.toDataURL('image/png');
            
            if (i > 0) {
                pdf.addPage();
            }
            pdf.addImage(imgData, 'PNG', 0, 0, 54, 85.6);
        }

        pdf.save(`${worker.name}_ID_Card.pdf`);
    };

    return (
        <>
            <div style={{ position: 'fixed', left: '-9999px', opacity: 0, zIndex: -100 }}>
                <WorkerIDCard ref={idCardFrontRef} worker={worker} settings={settings} side="front" />
                <WorkerIDCard ref={idCardBackRef} worker={worker} settings={settings} side="back" />
            </div>
            <Card key={worker.id} className="flex flex-col">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-muted/50 rounded-t-lg">
                    <CardTitle className="text-sm font-medium">মোট অগ্রিম</CardTitle>
                    <Wallet className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent className="pt-2 pb-4 bg-muted/50">
                    {isLoadingAdvances ? (
                        <Skeleton className="h-7 w-28" />
                    ) : (
                        <div className="text-2xl font-bold text-destructive">{formatCurrency(totalAdvance)}</div>
                    )}
                </CardContent>
                
                <div className="p-6 flex flex-col items-center text-center flex-1">
                    <Avatar className="h-24 w-24 mb-4 border-4 border-background ring-2 ring-primary">
                        <AvatarImage src={worker.photoUrl} alt={worker.name} />
                        <AvatarFallback>{worker.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <h3 className="text-xl font-bold">{worker.name}</h3>
                    <p className="text-sm text-primary font-medium">{worker.designation}</p>
                </div>
                
                <div className="px-6 pb-6 text-sm text-muted-foreground space-y-3">
                    <div className="flex items-center gap-3">
                        <Calendar className="h-4 w-4" />
                        <span>যোগদান: {new Date(worker.joinDate).toLocaleDateString('bn-BD')}</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <Phone className="h-4 w-4" />
                        <span>{worker.contact || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <Briefcase className="h-4 w-4" />
                        <span>বিভাগ: {worker.department || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <Tag className="h-4 w-4" />
                        <span>মূল বেতন: {formatCurrency(worker.basicSalary || 0)}</span>
                    </div>
                </div>

                <div className="px-6 pb-4 mt-auto">
                    <Button onClick={handlePrintIdCard} variant="outline" className="w-full">
                        <Printer className="mr-2 h-4 w-4" />
                        প্রিন্ট আইডি কার্ড
                    </Button>
                </div>
            </Card>
        </>
    );
}
