'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { submitFeedback } from '@/lib/api';
import { TopNavigation } from '@/components/TopNavigation';
import { MessageSquare, CheckCircle } from 'lucide-react';

export default function FeedbackPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const emojis = [
    { value: 1, emoji: '😡', label: 'Very Poor' },
    { value: 2, emoji: '😕', label: 'Poor' },
    { value: 3, emoji: '😐', label: 'Neutral' },
    { value: 4, emoji: '🙂', label: 'Good' },
    { value: 5, emoji: '🤩', label: 'Excellent' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!rating) {
      return;
    }

    setSubmitting(true);
    try {
      await submitFeedback({
        rating,
        comment: message || undefined,
        email: email || undefined,
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
      setRating(null);
      
      setTimeout(() => setSubmitted(false), 5000);
    } catch (error: any) {
      console.error('Error submitting feedback:', error);
      alert('Failed to submit feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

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

        {submitted ? (
          <Card className="border-green-200 bg-green-50 animate-fade-in">
            <CardContent className="pt-6 text-center py-12">
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <p className="text-green-700 text-lg font-semibold mb-2">
                Thank you! Your feedback has been recorded 🌿
              </p>
              <p className="text-green-600 text-sm">We appreciate your input!</p>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-gray-200 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#2A7E6A]" />
                Share Your Thoughts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Satisfaction Scale */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    How satisfied are you with EcoSense? *
                  </label>
                  <div className="flex justify-between gap-2">
                    {emojis.map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setRating(item.value)}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all flex-1 ${
                          rating === item.value
                            ? 'border-[#2A7E6A] bg-[#6CC4A1] bg-opacity-20 scale-105'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <span className="text-4xl">{item.emoji}</span>
                        <span className="text-xs font-medium text-gray-600">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#2A7E6A] focus:border-[#2A7E6A] transition-all"
                    placeholder="Your name"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#2A7E6A] focus:border-[#2A7E6A] transition-all"
                    placeholder="your@email.com"
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Message (Optional)
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={5}
                    className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#2A7E6A] focus:border-[#2A7E6A] transition-all resize-none"
                    placeholder="Tell us what you think about EcoSense..."
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting || !rating}
                  className="w-full px-6 py-3 bg-[#2A7E6A] text-white rounded-xl hover:bg-[#1f5f4f] transition-all shadow-md hover:shadow-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

