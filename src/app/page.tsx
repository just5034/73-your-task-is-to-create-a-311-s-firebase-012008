'use client';

import { useState, useEffect } from 'react';
import type { DraftData } from '@/components/report-preview';
import ReportPreview from '@/components/report-preview';
import ReportForm from '@/components/report-form';
import type { FormValues } from '@/components/report-form';
import { FileText } from 'lucide-react';

export default function Home() {
  const [draft, setDraft] = useState<DraftData | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    // Cleanup function to revoke object URL
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  function handleFormSubmit(data: FormValues) {
    const draftData: DraftData = {
      requestType: data.requestType,
      address: data.address,
      description: data.description,
      photo: data.photo?.[0]?.name ?? null,
    };
    setDraft(draftData);

    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }

    if (data.photo?.[0]) {
      const newUrl = URL.createObjectURL(data.photo[0]);
      setPhotoPreviewUrl(newUrl);
    } else {
      setPhotoPreviewUrl(null);
    }
  }

  return (
    <div className="min-h-screen bg-background font-body text-foreground">
      <header className="py-10">
        <div className="container mx-auto max-w-4xl px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
             <FileText className="w-9 h-9 text-primary" />
             <h1 className="text-4xl font-bold tracking-tight text-foreground font-headline">
                Civic Reporting Tool
             </h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Draft a non-emergency service request for your city.
          </p>
        </div>
      </header>
      <main className="pb-16">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="space-y-12">
            <ReportForm onSubmit={handleFormSubmit} />
            {draft && <ReportPreview draft={draft} photoPreviewUrl={photoPreviewUrl} />}
          </div>
        </div>
      </main>
    </div>
  );
}
