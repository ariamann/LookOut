import React, { useRef, useState, useEffect } from 'react';
import { analyzeVideoFrame } from '../../services/geminiService';
import { LocationStatus } from '../../types';

interface CameraViewProps {
  onCancel: () => void;
  onPost: (videoUrl: string, thumbnailUrl: string, description: string, location: string, coordinates?: { lat: number, lng: number }) => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCancel, onPost }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [locationName, setLocationName] = useState("Unknown Location");
  const [coordinates, setCoordinates] = useState<{lat: number, lng: number} | undefined>(undefined);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Timer
  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => setElapsed(e => e + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // Start Camera on Mount
  useEffect(() => {
    let isMounted = true;
    let activeStream: MediaStream | null = null;

    async function startCamera() {
      setCameraError(null);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (isMounted) setCameraError("Camera API not supported in this browser.");
        return;
      }

      const getStream = async (constraints: MediaStreamConstraints) => {
        try {
          return await navigator.mediaDevices.getUserMedia(constraints);
        } catch (err) {
          console.warn("GUM failed:", constraints, err);
          return null;
        }
      };

      // Strategy 1: Ideal Mobile (Rear Camera + Audio)
      let stream = await getStream({ video: { facingMode: 'environment' }, audio: true });

      // Strategy 2: Front Camera + Audio (Fallback)
      if (!stream && isMounted) {
         stream = await getStream({ video: { facingMode: 'user' }, audio: true });
      }

      // Strategy 3: Any Video + Audio (Generic Fallback)
      if (!stream && isMounted) {
          stream = await getStream({ video: true, audio: true });
      }

      // Strategy 4: Video Only (Rear) - If microphone fails
      if (!stream && isMounted) {
         console.warn("Audio access failed, trying video only (environment).");
         stream = await getStream({ video: { facingMode: 'environment' } });
      }

      // Strategy 5: Video Only (Any) - Last resort
      if (!stream && isMounted) {
          console.warn("Trying absolute fallback video only.");
          stream = await getStream({ video: true });
      }

      // Handle unmount during async operation
      if (!isMounted) {
        if (stream) stream.getTracks().forEach(t => t.stop());
        return;
      }

      if (stream) {
          activeStream = stream;
          if (videoRef.current) {
              videoRef.current.srcObject = stream;
              // Ensure video plays (required for Safari)
              videoRef.current.play().catch(e => console.error("Video play error:", e));
          }
      } else {
          setCameraError("Could not access camera. Please check permissions and try again.");
      }
    }

    startCamera();

    // Get location
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                if(isMounted) {
                    setCoordinates({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                    setLocationName(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
                }
            },
            (err) => {
                console.warn("Geolocation denied/error:", err);
                if(isMounted) setLocationName("Unknown Area");
            },
            { enableHighAccuracy: false, timeout: 5000 }
        );
    }

    return () => {
      isMounted = false;
      // Cleanup tracks
      if (activeStream) {
        activeStream.getTracks().forEach(t => t.stop());
      }
      if (videoRef.current && videoRef.current.srcObject) {
         const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
         tracks.forEach(t => t.stop());
      }
    };
  }, []);

  const startRecording = () => {
    if (!videoRef.current?.srcObject) return;
    
    chunksRef.current = [];
    const stream = videoRef.current.srcObject as MediaStream;
    
    // Determine supported mime type
    let mimeType = 'video/webm';
    if (MediaRecorder.isTypeSupported('video/webm; codecs=vp9')) {
        mimeType = 'video/webm; codecs=vp9';
    } else if (MediaRecorder.isTypeSupported('video/mp4')) {
        mimeType = 'video/mp4'; // Safari support
    } else if (MediaRecorder.isTypeSupported('video/webm')) {
        mimeType = 'video/webm';
    }

    try {
        const mediaRecorder = new MediaRecorder(stream, { mimeType });
        
        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };

        mediaRecorder.onstop = async () => {
          const blob = new Blob(chunksRef.current, { type: mimeType });
          const url = URL.createObjectURL(blob);
          setRecordedUrl(url);
          
          // Capture thumbnail/frame for AI
          captureFrame();
        };

        mediaRecorder.start();
        setIsRecording(true);
        mediaRecorderRef.current = mediaRecorder;
    } catch (e) {
        console.error("MediaRecorder error:", e);
        alert("Recording failed. Browser may not support this format.");
        setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const captureFrame = () => {
      if (!videoRef.current) return;
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
          ctx.drawImage(videoRef.current, 0, 0);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
          setThumbnailUrl(dataUrl);
      }
  };

  const handlePost = async () => {
    if (!recordedUrl || !thumbnailUrl) return;
    setIsAnalyzing(true);
    
    // 1. Analyze with Gemini
    // Clean base64 string
    const base64Data = thumbnailUrl.includes(',') ? thumbnailUrl.split(',')[1] : thumbnailUrl;
    const description = await analyzeVideoFrame(base64Data);
    
    // 2. Submit
    onPost(recordedUrl, thumbnailUrl, description, locationName, coordinates);
    setIsAnalyzing(false);
  };

  const handleRetryCamera = () => {
      // Force re-mount component logic roughly or just reload page if desperate,
      // but simpler is to ask user to check permissions.
      // For now, let's just reload the component logic by toggling.
      window.location.reload(); 
  };

  // Preview Mode
  if (recordedUrl) {
    return (
      <div className="h-screen w-full bg-black flex flex-col relative">
        <video 
            src={recordedUrl} 
            className="flex-1 w-full h-full object-cover" 
            autoPlay 
            loop 
            playsInline 
        />
        
        {/* Overlay Loading */}
        {isAnalyzing && (
            <div className="absolute inset-0 bg-black/80 z-50 flex flex-col items-center justify-center">
                <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-white font-mono animate-pulse">AI Analyzing Scene...</p>
            </div>
        )}

        {/* Controls */}
        <div className="absolute bottom-0 w-full p-8 bg-gradient-to-t from-black to-transparent flex justify-between items-center">
             <button onClick={() => { setRecordedUrl(null); setElapsed(0); }} className="text-white font-medium p-4">
                Retake
             </button>
             <button 
                onClick={handlePost}
                className="bg-red-600 text-white px-8 py-3 rounded-full font-bold shadow-lg active:scale-95 transition-transform"
            >
                Post to Lookout
             </button>
        </div>
      </div>
    );
  }

  // Error Mode
  if (cameraError) {
      return (
        <div className="h-screen w-full bg-black flex flex-col items-center justify-center p-8 text-center">
             <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
             </div>
             <h2 className="text-white text-xl font-bold mb-2">Camera Access Error</h2>
             <p className="text-gray-400 mb-8">{cameraError}</p>
             <div className="flex space-x-4">
                 <button onClick={onCancel} className="text-white font-medium px-6 py-2">
                    Cancel
                 </button>
                 <button onClick={handleRetryCamera} className="bg-red-600 text-white px-6 py-2 rounded-full font-bold">
                    Retry
                 </button>
             </div>
        </div>
      );
  }

  // Recording Mode
  return (
    <div className="h-screen w-full bg-black relative flex flex-col">
       <div className="absolute top-4 right-4 z-20">
          <button onClick={onCancel} className="bg-black/40 backdrop-blur-md text-white p-2 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
       </div>

      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        muted 
        className="h-full w-full object-cover transform scale-x-[-1] md:scale-x-100" 
      />
      
      <div className="absolute bottom-0 w-full h-48 bg-gradient-to-t from-black via-transparent to-transparent flex flex-col items-center justify-center pb-8 space-y-4">
         {isRecording && (
             <div className="bg-red-600/80 px-3 py-1 rounded text-white font-mono text-sm mb-4">
                 00:0{elapsed}
             </div>
         )}
         
         <div className="relative">
             <button 
                className={`w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all ${isRecording ? 'border-red-500 scale-110' : 'border-white'}`}
                onClick={isRecording ? stopRecording : startRecording}
             >
                 <div className={`rounded-full transition-all ${isRecording ? 'w-8 h-8 bg-red-600 rounded-sm' : 'w-16 h-16 bg-white'}`}></div>
             </button>
         </div>
         <p className="text-xs text-gray-300 drop-shadow-md">Hold to record, tap to stop</p>
      </div>
    </div>
  );
};

export default CameraView;