'use client';

import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, FileText, ImageIcon, Type, Calendar } from 'lucide-react';
import { Separator } from './ui/separator';
import { useState, useEffect } from 'react';

export type DraftData = {
  requestType: string;
  address: string;
  description: string;
  photo: string | null;
};

type ReportPreviewProps = {
  draft: DraftData;
  photoPreviewUrl: string | null;
};

export default function ReportPreview({ draft, photoPreviewUrl }: ReportPreviewProps) {
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    setCurrentDate(new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }));
  }, []);

  const detailItems = [
    { icon: Calendar, label: 'Date', value: currentDate },
    { icon: Type, label: 'Request Type', value: draft.requestType },
    { icon: MapPin, label: 'Location', value: draft.address },
    { icon: FileText, label: 'Description', value: draft.description, pre: true },
    { icon: ImageIcon, label: 'Attached Photo', value: draft.photo || 'None' },
  ];

  return (
    <Card className="animate-in fade-in-0 slide-in-from-top-10 duration-500 shadow-lg">
      <CardHeader>
        <CardTitle>Request Draft</CardTitle>
        <CardDescription>Review your generated service request below. This is a preview and has not been submitted.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {detailItems.map((item, index) => item.value && (
            <div key={item.label}>
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 text-muted-foreground pt-1">
                  <item.icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-foreground">{item.label}</p>
                  {item.pre ? (
                    <p className="text-muted-foreground whitespace-pre-wrap">{item.value}</p>
                  ) : (
                    <p className="text-muted-foreground">{item.value}</p>
                  )}
                </div>
              </div>
              {index < detailItems.length - 1 && <Separator className="mt-6" />}
            </div>
          ))}
          
          {photoPreviewUrl && (
            <div>
              <div className="mt-4 aspect-video relative w-full max-w-md mx-auto overflow-hidden rounded-lg border">
                <Image
                  src={photoPreviewUrl}
                  alt="Uploaded image preview"
                  fill
                  className="object-cover"
                  data-ai-hint="photo preview"
                />
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
