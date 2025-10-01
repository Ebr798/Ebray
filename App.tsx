
import React, { useState, useEffect, useCallback } from 'react';
import { generateVideo } from './services/geminiService';
import Header from './components/Header';
import PromptInput from './components/PromptInput';
import LoadingSpinner from './components/LoadingSpinner';
import VideoPlayer from './components/VideoPlayer';
import ErrorMessage from './components/ErrorMessage';
import { LOADING_MESSAGES } from './constants';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>(LOADING_MESSAGES[0]);

  useEffect(() => {
    // FIX: Use ReturnType<typeof setInterval> for browser compatibility instead of NodeJS.Timeout.
    let interval: ReturnType<typeof setInterval>;
    if (isLoading) {
      let messageIndex = 0;
      interval = setInterval(() => {
        messageIndex = (messageIndex + 1) % LOADING_MESSAGES.length;
        setLoadingMessage(LOADING_MESSAGES[messageIndex]);
      }, 3000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isLoading]);
  
  // Cleanup object URL to prevent memory leaks
  useEffect(() => {
    return () => {
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [videoUrl]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setVideoUrl(null);
    setLoadingMessage(LOADING_MESSAGES[0]);

    try {
      const url = await generateVideo(prompt);
      setVideoUrl(url);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, isLoading]);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-3xl mx-auto">
        <Header />
        <main className="mt-8">
          <PromptInput
            prompt={prompt}
            setPrompt={setPrompt}
            onSubmit={handleSubmit}
            isLoading={isLoading}
          />

          {isLoading && <LoadingSpinner message={loadingMessage} />}
          
          {error && <ErrorMessage message={error} />}

          {videoUrl && !isLoading && <VideoPlayer src={videoUrl} />}
          
          {!isLoading && !videoUrl && !error && (
            <div className="text-center mt-12 p-8 border-2 border-dashed border-gray-700 rounded-lg">
                <p className="text-gray-400">سيظهر الفيديو الذي تم إنشاؤه هنا.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;