'use client';

import { TopNavigation } from '@/components/TopNavigation';
import { FeedbackForm } from '@/components/FeedbackForm';

export default function FeedbackPage() {
  return (
    <div className="min-h-screen bg-[#F7FDF9]">
      <TopNavigation />
      
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            💬 Help Improve EcoSense
          </h1>
          <p className="text-gray-600">Your feedback helps us make EcoSense better</p>
        </div>
        <FeedbackForm />
      </div>
    </div>
  );
}

