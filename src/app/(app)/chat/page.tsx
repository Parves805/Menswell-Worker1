'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { ChatMessage } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

// Mock Data
const mockMessages: ChatMessage[] = [
    { id: '1', senderId: 'user1', text: 'আমার গত মাসের বেতন কত হয়েছে?', timestamp: new Date(Date.now() - 3 * 60 * 1000).toISOString(), isRead: true },
    { id: '2', senderId: 'admin', text: 'আপনার গত মাসের বেতনের হিসাব করা হচ্ছে। অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন।', timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(), isRead: true },
    { id: '3', senderId: 'user1', text: 'ঠিক আছে।', timestamp: new Date(Date.now() - 1 * 60 * 1000).toISOString(), isRead: false },
];


export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>(mockMessages);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isLoading = false;
  const currentUserId = 'user1'; // Mock current user

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;

    const messageData: ChatMessage = {
      id: new Date().toISOString(),
      text: newMessage,
      senderId: currentUserId,
      timestamp: new Date().toISOString(),
      isRead: false,
    };
    
    setMessages(prev => [...prev, messageData]);
    setNewMessage('');
  };

  return (
    <Card className="flex flex-col h-[calc(100vh-12rem)] md:h-[calc(100vh-8rem)]">
      <CardHeader>
        <CardTitle>অ্যাডমিনের সাথে চ্যাট করুন</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto p-0">
        <ScrollArea className="h-full">
            <div className='p-4 space-y-4'>
                {isLoading && <p className="text-center text-muted-foreground">বার্তা লোড হচ্ছে...</p>}
                {!isLoading && messages?.map((msg) => (
                <div
                    key={msg.id}
                    className={cn(
                    'flex items-end gap-2',
                    msg.senderId === currentUserId ? 'justify-end' : 'justify-start'
                    )}
                >
                    {msg.senderId !== currentUserId && (
                    <Avatar className="h-8 w-8">
                        <AvatarImage src="https://picsum.photos/seed/admin/40/40" alt="Admin" />
                        <AvatarFallback>A</AvatarFallback>
                    </Avatar>
                    )}
                    <div
                    className={cn(
                        'max-w-xs rounded-lg px-4 py-2 text-sm',
                        msg.senderId === currentUserId
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    )}
                    >
                    <p>{msg.text}</p>
                    </div>
                    {msg.senderId === currentUserId && (
                    <Avatar className="h-8 w-8">
                        <AvatarImage src={'https://picsum.photos/seed/99/40/40'} alt={'User'} />
                        <AvatarFallback>U</AvatarFallback>
                    </Avatar>
                    )}
                </div>
                ))}
                <div ref={messagesEndRef} />
                {!isLoading && messages?.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                        <p>কোনো বার্তা পাওয়া যায়নি।</p>
                        <p className="text-xs">আপনার প্রশ্ন দিয়ে চ্যাট শুরু করুন।</p>
                    </div>
                )}
            </div>
        </ScrollArea>
      </CardContent>
      <div className="p-4 border-t">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <Input
            type="text"
            placeholder="আপনার বার্তা লিখুন..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            autoComplete="off"
          />
          <Button type="submit" size="icon" disabled={!newMessage.trim()}>
            <Send className="h-4 w-4" />
            <span className="sr-only">বার্তা পাঠান</span>
          </Button>
        </form>
      </div>
    </Card>
  );
}
