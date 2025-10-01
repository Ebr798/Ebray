
import React from 'react';

interface VideoPlayerProps {
  src: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ src }) => {
  return (
    <div className="mt-8">
      <h2 className="text-2xl font-semibold mb-4 text-center">الفيديو الخاص بك جاهز!</h2>
      <video
        src={src}
        controls
        autoPlay
        loop
        className="w-full rounded-lg shadow-2xl shadow-purple-500/20"
      >
        متصفحك لا يدعم عرض الفيديو.
      </video>
    </div>
  );
};

export default VideoPlayer;
