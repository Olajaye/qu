'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Camera, VideoOff, Loader2, RefreshCw, Check, ArrowLeft } from 'lucide-react';

// Types
interface User {
  id: string;
  full_name: string;
  profile_picture_url?: string;
}

interface Quip {
  id: string;
  video_url: string;
  creator_id: string;
  creator_name: string;
  creator_profile_picture_url?: string;
  service_id?: string;
  view_count: number;
}

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (quip: Quip) => void;
}

// Dummy API functions (replace with actual API calls)
const dummyGetCurrentUser = async (): Promise<User> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  return {
    id: 'user-123',
    full_name: 'John Doe',
    profile_picture_url: 'https://example.com/profile.jpg'
  };
};

const dummyUploadFile = async (file: File): Promise<{ file_url: string }> => {
  // Simulate upload delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  return {
    file_url: URL.createObjectURL(file) // Using object URL for demo purposes
  };
};

const dummyCreateQuip = async (quipData: Partial<Quip>): Promise<Quip> => {
  await new Promise(resolve => setTimeout(resolve, 1500));
  return {
    id: `quip-${Date.now()}`,
    video_url: quipData.video_url || '',
    creator_id: quipData.creator_id || '',
    creator_name: quipData.creator_name || '',
    creator_profile_picture_url: quipData.creator_profile_picture_url,
    service_id: quipData.service_id,
    view_count: 0
  };
};

export default function CameraCaptureModal({ isOpen, onClose, onSuccess }: CameraCaptureModalProps) {
  const [permissionState, setPermissionState] = useState<'idle' | 'pending' | 'granted' | 'denied'>('idle');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [timer, setTimer] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * Clean up media stream
   */
  const cleanupStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  /**
   * Reset all component states
   */
  const resetState = useCallback(() => {
    cleanupStream();
    setPermissionState('idle');
    setIsRecording(false);
    setRecordedBlob(null);
    setIsUploading(false);
    setTimer(0);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
  }, [cleanupStream]);

  /**
   * Handle modal close with cleanup
   */
  const handleClose = () => {
    resetState();
    onClose();
  };

  /**
   * Request camera and microphone permissions
   */
  const requestPermissions = useCallback(async () => {
    setPermissionState('pending');
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: true,
      });
      setStream(mediaStream);
      setPermissionState('granted');
    } catch (err) {
      console.error("Error accessing media devices.", err);
      setPermissionState('denied');
    }
  }, []);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      resetState();
    }
  }, [isOpen, resetState]);

  // Set video source when stream is available
  useEffect(() => {
    if (permissionState === 'granted' && stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [permissionState, stream]);

  /**
   * Start recording video
   */
  const startRecording = () => {
    if (stream) {
      setRecordedBlob(null);
      setIsRecording(true);
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      mediaRecorderRef.current = recorder;
      const chunks: BlobPart[] = [];
      
      recorder.ondataavailable = (event) => chunks.push(event.data);
      
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        setRecordedBlob(blob);
      };

      recorder.start();
      timerIntervalRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    }
  };

  /**
   * Stop recording video
   */
  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }
  };

  /**
   * Handle video upload process
   */
  const handleUpload = async () => {
    if (!recordedBlob) return;
    setIsUploading(true);
    
    try {
      const user = await dummyGetCurrentUser();
      const file = new File([recordedBlob], `quip-${Date.now()}.webm`, { type: 'video/webm' });
      
      // Upload file (dummy implementation)
      const { file_url } = await dummyUploadFile(file);

      // Create quip (dummy implementation)
      const newQuip = await dummyCreateQuip({
        video_url: file_url,
        creator_id: user.id,
        creator_name: user.full_name,
        creator_profile_picture_url: user.profile_picture_url,
        view_count: 0
      });
      
      onSuccess?.(newQuip);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  /**
   * Render appropriate content based on permission state
   */
  const renderContent = () => {
    switch (permissionState) {
      case 'idle':
        return (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-30 p-4">
            <div className="bg-gray-800 p-6 rounded-2xl text-center max-w-sm w-full shadow-lg">
              <div className="w-16 h-16 bg-indigo-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Camera className="w-8 h-8 text-indigo-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Record a Quip</h3>
              <p className="text-gray-400 mb-6">
                Allow access to your camera and microphone to get started.
              </p>
              <Button onClick={requestPermissions} className="w-full bg-indigo-600 hover:bg-indigo-700">
                Continue
              </Button>
            </div>
          </div>
        );
      case 'pending':
        return (
          <div className="flex flex-col items-center justify-center h-full text-white">
            <Loader2 className="w-8 h-8 animate-spin" />
            <p className="mt-4">Waiting for permission...</p>
          </div>
        );
      case 'denied':
        return (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-30 p-4">
            <div className="bg-gray-800 p-6 rounded-2xl text-center max-w-sm w-full shadow-lg">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <VideoOff className="w-8 h-8 text-red-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Access Denied</h3>
              <p className="text-gray-400 mb-6">
                Please enable camera and microphone access in your browser settings to record.
              </p>
              <Button onClick={requestPermissions} className="w-full bg-indigo-600 hover:bg-indigo-700">
                Try Again
              </Button>
            </div>
          </div>
        );
      case 'granted':
        return (
          <>
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            
            {recordedBlob && (
              <video 
                src={URL.createObjectURL(recordedBlob)} 
                autoPlay 
                loop 
                className="w-full h-full object-cover absolute inset-0 z-10" 
              />
            )}

            {/* Back button in upper left */}
            <div className="absolute top-4 left-4 z-20">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="rounded-full bg-black/50 text-white hover:bg-black/70" 
                  onClick={handleClose}
                >
                    <ArrowLeft className="w-6 h-6" />
                </Button>
            </div>

            <div className="absolute bottom-8 left-0 right-0 z-20 flex items-center justify-center space-x-8">
              {isUploading ? (
                <Loader2 className="w-16 h-16 animate-spin text-white" />
              ) : (
                recordedBlob ? (
                  <>
                    <Button 
                      className="w-20 h-20 rounded-full bg-gray-600/80 hover:bg-gray-500/80 text-white flex-col" 
                      onClick={() => setRecordedBlob(null)}
                    >
                      <RefreshCw className="w-6 h-6" />
                      <span className="text-xs mt-1">Retake</span>
                    </Button>
                    <Button 
                      className="w-20 h-20 rounded-full bg-green-600/80 hover:bg-green-500/80 text-white flex-col" 
                      onClick={handleUpload}
                    >
                      <Check className="w-8 h-8" />
                      <span className="text-xs mt-1">Post</span>
                    </Button>
                  </>
                ) : (
                  <button 
                    onClick={isRecording ? stopRecording : startRecording} 
                    className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center"
                  >
                    <div className={`w-16 h-16 rounded-full transition-all ${isRecording ? 'bg-red-500' : 'bg-red-500/50'}`} />
                  </button>
                )
              )}
            </div>

            {isRecording && (
              <div className="absolute top-5 left-1/2 transform -translate-x-1/2 z-20 bg-black/50 rounded-full px-3 py-1.5 flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                <span className="font-mono text-sm text-white">
                  {new Date(timer * 1000).toISOString().substr(14, 5)}
                </span>
              </div>
            )}
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-black border-none p-0 w-full h-full max-w-full max-h-full sm:max-w-md sm:max-h-[80vh] sm:rounded-2xl overflow-hidden">
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}