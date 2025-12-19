
import React, { useRef, useEffect, useState } from 'react';

interface CameraModuleProps {
  onCapture: (base64: string) => void;
  isAnalyzing: boolean;
}

const CameraModule: React.FC<CameraModuleProps> = ({ onCapture, isAnalyzing }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    async function setupCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Camera access denied", err);
      }
    }
    setupCamera();

    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  const captureFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        const base64 = dataUrl.split(',')[1];
        onCapture(base64);
      }
    }
  };

  return (
    <div className="relative w-full aspect-video rounded-2xl overflow-hidden border-2 border-indigo-500/30 group">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover"
      />
      <canvas ref={canvasRef} className="hidden" />
      
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
        <button
          onClick={captureFrame}
          disabled={isAnalyzing}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 text-white px-6 py-3 rounded-full font-semibold shadow-xl transform transition hover:scale-105 active:scale-95 flex items-center gap-2"
        >
          {isAnalyzing ? (
            <><i className="fas fa-circle-notch animate-spin"></i> Analyzing...</>
          ) : (
            <><i className="fas fa-camera"></i> Scan My Face</>
          )}
        </button>
      </div>

      {isAnalyzing && (
        <div className="absolute inset-0 border-4 border-indigo-500 animate-pulse pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-1 bg-indigo-400/50 animate-[scan_2s_ease-in-out_infinite]"></div>
        </div>
      )}

      <style>{`
        @keyframes scan {
          0% { transform: translateY(0); }
          50% { transform: translateY(100%); }
          100% { transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default CameraModule;
