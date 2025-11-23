
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, User, MessageSquare } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { ChatMessage, Worker } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

// Mock Data
const mockWorkers: Worker[] = Array.from({ length: 5 }, (_, i) => ({
    id: `w${i+1}`,
    name: `কর্মী ${i+1}`,
    photoUrl: `https://picsum.photos/seed/worker-chat${i+1}/40/40`,
    designation: 'সুইং অপারেটর',
    department: 'সুইং',
    joinDate: '2023-01-10T10:00:00Z',
    basicSalary: 12000,
    contact: `0170000000${i+1}`,
}));

const mockMessages: { [key: string]: ChatMessage[] } = {
    'w1': [
        { id: 'm1', senderId: 'w1', text: 'আমার গত মাসের বেতন কত হয়েছে?', timestamp: new Date(Date.now() - 3 * 60 * 1000).toISOString(), isRead: true },
        { id: 'm2', senderId: 'admin', text: 'আপনার গত মাসের বেতনের হিসাব করা হচ্ছে। অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন।', timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(), isRead: true },
    ],
    'w2': [
        { id: 'm3', senderId: 'w2', text: 'আমার অগ্রিম টাকার অনুরোধের কী অবস্থা?', timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), isRead: false },
    ],
};


export default function AdminChatPage() {
  const [newMessage, setNewMessage] = useState('');
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  const workers = mockWorkers;
  const isLoadingWorkers = false;

  const adminUser = {
      photoURL: 'https://picsum.photos/seed/admin/40/40'
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (selectedWorker) {
        setIsLoadingMessages(true);
        setTimeout(() => {
            setMessages(mockMessages[selectedWorker.id] || []);
            setIsLoadingMessages(false);
        }, 500);
    } else {
        setMessages([]);
    }
  }, [selectedWorker]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !selectedWorker) return;

    const messageData: ChatMessage = {
      id: `m${Date.now()}`,
      text: newMessage,
      senderId: 'admin', // Special ID for admin
      timestamp: new Date().toISOString(),
      isRead: false,
    };
    
    setMessages(prev => [...prev, messageData]);
    setNewMessage('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh-8rem)]">
        {/* Workers List */}
        <Card className={cn(
            "lg:col-span-1 flex-col",
            selectedWorker && "hidden lg:flex"
        )}>
            <CardHeader>
                <CardTitle>কর্মীদের চ্যাট</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-0 overflow-y-auto">
                <ScrollArea className="h-full">
                {isLoadingWorkers && <p className='p-4 text-center'>কর্মী তালিকা লোড হচ্ছে...</p>}
                {!isLoadingWorkers && workers?.map(worker => (
                    <button
                        key={worker.id}
                        onClick={() => setSelectedWorker(worker)}
                        className={cn(
                            "flex items-center gap-3 w-full text-left p-3 hover:bg-muted/50",
                            selectedWorker?.id === worker.id && "bg-muted"
                        )}
                    >
                        <Avatar className="h-10 w-10">
                            <AvatarImage src={worker.photoUrl} alt={worker.name} />
                            <AvatarFallback>{worker.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">{worker.name}</p>
                            <p className="text-sm text-muted-foreground truncate">{worker.designation}</p>
                        </div>
                    </button>
                ))}
                </ScrollArea>
            </CardContent>
        </Card>

        {/* Chat Window */}
        <Card className={cn(
            "lg:col-span-2 flex-col h-full",
            !selectedWorker && "hidden lg:flex",
            selectedWorker && "flex"
        )}>
            {!selectedWorker ? (
                 <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                    <MessageSquare className="w-12 h-12 mb-4"/>
                    <p className="text-lg">একজন কর্মীকে নির্বাচন করুন</p>
                    <p className="text-sm">বাম পাশ থেকে একজন কর্মীকে নির্বাচন করে চ্যাট শুরু করুন।</p>
                </div>
            ) : (
                <>
                <CardHeader className="border-b flex-row items-center gap-3">
                    <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSelectedWorker(null)}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-left"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
                    </Button>
                    <CardTitle className="flex items-center gap-3">
                         <Avatar className="h-10 w-10">
                            <AvatarImage src={selectedWorker.photoUrl} alt={selectedWorker.name} />
                            <AvatarFallback>{selectedWorker.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                         {selectedWorker.name}
                         <p className="text-sm font-normal text-muted-foreground">{selectedWorker.designation}</p>
                        </div>
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                    {isLoadingMessages && <p className="text-center text-muted-foreground">বার্তা লোড হচ্ছে...</p>}
                    {!isLoadingMessages && messages?.map((msg) => (
                    <div
                        key={msg.id}
                        className={cn(
                        'flex items-end gap-2',
                        msg.senderId === 'admin' ? 'justify-end' : 'justify-start'
                        )}
                    >
                        {msg.senderId !== 'admin' && (
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={selectedWorker.photoUrl} alt={selectedWorker.name} />
                            <AvatarFallback>{selectedWorker.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        )}
                        <div
                        className={cn(
                            'max-w-xs md:max-w-md rounded-lg px-4 py-2 text-sm',
                            msg.senderId === 'admin'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        )}
                        >
                        <p>{msg.text}</p>
                        </div>
                        {msg.senderId === 'admin' && (
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={adminUser?.photoURL ?? 'https://picsum.photos/seed/admin/40/40'} alt="Admin" />
                            <AvatarFallback>A</AvatarFallback>
                        </Avatar>
                        )}
                    </div>
                    ))}
                    <div ref={messagesEndRef} />
                    {!isLoadingMessages && messages?.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                            <p>কোনো বার্তা পাওয়া যায়নি।</p>
                            <p className="text-xs">আপনার বার্তা দিয়ে চ্যাট শুরু করুন।</p>
                        </div>
                    )}
                </CardContent>
                <div className="p-4 border-t bg-background">
                    <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <Input
                        type="text"
                        placeholder="বার্তা লিখুন..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        autoComplete="off"
                        disabled={!selectedWorker}
                    />
                    <Button type="submit" size="icon" disabled={!newMessage.trim() || !selectedWorker}>
                        <Send className="h-4 w-4" />
                        <span className="sr-only">বার্তা পাঠান</span>
                    </Button>
                    </form>
                </div>
                </>
            )}
        </Card>
    </div>
  );
}
