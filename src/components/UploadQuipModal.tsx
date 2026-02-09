'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, Video, Camera, Film, CheckCircle, AlertCircle } from 'lucide-react';
import CameraCaptureModal from './CameraCaptureModal';

// Types
interface Service {
  id: string;
  title: string;
}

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

interface UploadQuipModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadComplete?: () => void;
}

// Feature flag - set to true for direct camera access
const OPEN_CAMERA_DIRECT = false; // TODO: Make this configurable

// Dummy API functions (replace with actual API calls)
const dummyUploadFile = async (file: File): Promise<{ file_url: string }> => {
  // Simulate upload delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  return {
    file_url: URL.createObjectURL(file) // Using object URL for demo purposes
  };
};

const dummyGetCurrentUser = async (): Promise<User> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  return {
    id: 'user-123',
    full_name: 'John Doe',
    profile_picture_url: 'https://example.com/profile.jpg'
  };
};

const dummyGetUserServices = async (userId: string): Promise<Service[]> => {
  await new Promise(resolve => setTimeout(resolve, 800));
  return [
    { id: 'service-1', title: 'Web Development Service' },
    { id: 'service-2', title: 'Mobile App Development' },
    { id: 'service-3', title: 'UI/UX Design Consultation' }
  ];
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

export default function UploadQuipModal({ isOpen, onClose, onUploadComplete }: UploadQuipModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [linkedServiceId, setLinkedServiceId] = useState<string>('');
  const [userServices, setUserServices] = useState<Service[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'processing' | 'success' | 'error'>('idle');
  const [uploadedQuip, setUploadedQuip] = useState<Quip | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [showLibraryPicker, setShowLibraryPicker] = useState(false);

  const libraryInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      loadUserServices();
      resetForm();
      
      // Feature flag: open camera directly
      if (OPEN_CAMERA_DIRECT) {
        setShowCameraModal(true);
      }
    }
  }, [isOpen]);

  // Listen for file picker events from camera modal
  useEffect(() => {
    const handleOpenFilePicker = () => {
      setShowLibraryPicker(true);
      setTimeout(() => {
        libraryInputRef.current?.click();
      }, 100);
    };

    window.addEventListener('openFilePicker', handleOpenFilePicker);
    return () => window.removeEventListener('openFilePicker', handleOpenFilePicker);
  }, []);

  /**
   * Load user's services for linking to quips
   */
  const loadUserServices = async () => {
    try {
      const user = await dummyGetCurrentUser();
      const services = await dummyGetUserServices(user.id);
      setUserServices(services);
    } catch (error) {
      console.error('Failed to load user services:', error);
    }
  };

  /**
   * Handle file selection from library
   */
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check if it's a video or image
    if (file.type.startsWith('video/')) {
      // Check video duration (we'll do a rough check client-side)
      const video = document.createElement('video');
      video.preload = 'metadata';
      
      video.onloadedmetadata = () => {
        if (video.duration > 15) {
          alert('Please select a video that is 15 seconds or shorter.');
          return;
        }
        setSelectedFile(file);
        setUploadStatus('idle');
        setErrorMessage('');
        setShowLibraryPicker(false);
      };
      
      video.src = URL.createObjectURL(file);
    } else if (file.type.startsWith('image/')) {
      setSelectedFile(file);
      setUploadStatus('idle');
      setErrorMessage('');
      setShowLibraryPicker(false);
    } else {
      alert('Please select a video (≤15s) or image file.');
    }
    
    // Reset the input value to allow selecting the same file again
    e.target.value = '';
  };

  /**
   * Handle the upload process
   */
  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadProgress(0);
    setUploadStatus('uploading');
    setErrorMessage('');

    try {
      const user = await dummyGetCurrentUser();

      // Upload progress simulation
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev < 70) return prev + Math.random() * 15;
          return Math.min(prev + 2, 85);
        });
      }, 300);

      // Upload file (dummy implementation)
      const { file_url } = await dummyUploadFile(selectedFile);

      clearInterval(progressInterval);
      setUploadProgress(90);
      setUploadStatus('processing');

      // Create the quip (dummy implementation)
      const newQuip = await dummyCreateQuip({
        video_url: file_url,
        creator_id: user.id,
        creator_name: user.full_name,
        creator_profile_picture_url: user.profile_picture_url,
        service_id: linkedServiceId || undefined,
        view_count: 0
      });

      setUploadProgress(100);
      setUploadStatus('success');
      setUploadedQuip(newQuip);

      // Auto-close after 3 seconds if user doesn't interact
      setTimeout(() => {
        if (uploadStatus === 'success') {
          handleViewQuip();
        }
      }, 3000);

    } catch (error) {
      console.error('Upload failed:', error);
      setUploadStatus('error');
      setErrorMessage('Upload failed. Please check your connection and try again.');
    } finally {
      setIsUploading(false);
    }
  };

  /**
   * Open camera capture modal
   */
  const handleCameraCapture = () => {
    setShowCameraModal(true);
  };

  /**
   * Trigger library file input
   */
  const handleLibraryUpload = () => {
    libraryInputRef.current?.click();
  };

  /**
   * Handle successful camera capture
   */
  const handleCameraSuccess = (quip: Quip) => {
    // Camera modal handled the upload, just close and refresh
    setShowCameraModal(false);
    onUploadComplete?.();
  };

  /**
   * Navigate to quips page
   */
  const handleViewQuip = () => {
    // Using Next.js router would be better here
    window.location.href = '/quips';
    resetForm();
    onClose();
  };

  /**
   * Reset form for another upload
   */
  const handleUploadAnother = () => {
    resetForm();
    // Keep modal open for another upload
  };

  /**
   * Reset all form states
   */
  const resetForm = () => {
    setSelectedFile(null);
    setLinkedServiceId('');
    setUploadProgress(0);
    setUploadStatus('idle');
    setUploadedQuip(null);
    setErrorMessage('');
    setShowLibraryPicker(false);
  };

  /**
   * Handle modal close with cleanup
   */
  const handleClose = () => {
    if (!isUploading) {
      resetForm();
      setShowCameraModal(false);
      onClose();
    }
  };

  // If feature flag is enabled and camera modal is open, don't show this modal
  if (OPEN_CAMERA_DIRECT && showCameraModal) {
    return (
      <CameraCaptureModal
        isOpen={showCameraModal}
        onClose={() => {
          setShowCameraModal(false);
          onClose();
        }}
        onSuccess={handleCameraSuccess}
      />
    );
  }

  // Success state
  if (uploadStatus === 'success') {
    return (
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2 text-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-400" />
              <span>Quip Posted Successfully!</span>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 pt-4 text-center">
            <div className="w-16 h-16 bg-green-400 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            
            <div>
              <p className="text-lg font-medium text-white mb-2">Your Quip is now live!</p>
              <p className="text-gray-400">It's been added to your profile and the main feed.</p>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleViewQuip}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700"
              >
                View My Quip
              </Button>
              <Button
                onClick={handleUploadAnother}
                variant="outline"
                className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                Upload Another
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Error state
  if (uploadStatus === 'error') {
    return (
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2 text-center justify-center text-red-400">
              <AlertCircle className="w-6 h-6" />
              <span>Upload Failed</span>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 pt-4 text-center">
            <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-8 h-8 text-white" />
            </div>
            
            <div>
              <p className="text-lg font-medium text-white mb-2">Something went wrong</p>
              <p className="text-gray-400">{errorMessage}</p>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={() => setUploadStatus('idle')}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700"
              >
                Try Again
              </Button>
              <Button
                onClick={handleClose}
                variant="outline"
                className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <>
      <Dialog open={isOpen && !showCameraModal} onOpenChange={handleClose}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Video className="w-5 h-5 text-indigo-400" />
              <span>Upload a Quip</span>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 pt-4">
            {/* File Upload or Preview */}
            <div>
              {selectedFile ? (
                <div className="space-y-4">
                  <p className="text-sm font-medium text-gray-200">
                    {selectedFile.type.startsWith('video/') ? 'Video' : 'Image'} Preview
                  </p>
                  <div className="relative">
                    {selectedFile.type.startsWith('video/') ? (
                      <video src={URL.createObjectURL(selectedFile)} controls className="w-full rounded-lg" />
                    ) : (
                      <img src={URL.createObjectURL(selectedFile)} alt="Selected" className="w-full rounded-lg" />
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full border-gray-600 text-gray-300 hover:bg-gray-700"
                    onClick={() => setSelectedFile(null)}
                    disabled={isUploading}
                  >
                    Clear Selection
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <input
                    type="file"
                    accept="video/*,image/*"
                    onChange={handleFileSelect}
                    ref={libraryInputRef}
                    className="hidden" 
                  />

                  <Button 
                    onClick={handleCameraCapture}
                    className="w-full bg-red-600 hover:bg-red-700 text-lg py-6 flex items-center gap-3"
                  >
                    <Camera className="w-6 h-6" />
                    Record with Camera
                  </Button>
                  
                  <Button 
                    onClick={handleLibraryUpload}
                    variant="outline" 
                    className="w-full border-gray-600 text-gray-300 hover:bg-gray-700 text-lg py-6 flex items-center gap-3"
                  >
                    <Film className="w-6 h-6" />
                    Upload from Library
                  </Button>
                </div>
              )}
            </div>

            {/* Link to Service */}
            {selectedFile && !isUploading && (
              <div>
                <label className="block text-sm font-medium mb-2">Link to Your Service (Optional)</label>
                <Select value={linkedServiceId} onValueChange={setLinkedServiceId}>
                  <SelectTrigger className="bg-gray-700 border-gray-600">
                    <SelectValue placeholder="Select a service to link..." />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="">No service linked</SelectItem>
                    {userServices.map((service) => (
                      <SelectItem key={service.id} value={service.id}>
                        {service.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Upload Progress */}
            {isUploading && (
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>
                    {uploadStatus === 'uploading' && 'Uploading your media...'}
                    {uploadStatus === 'processing' && 'Processing and posting...'}
                  </span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 h-3 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 text-center">
                  {uploadStatus === 'uploading' && 'Please keep this window open...'}
                  {uploadStatus === 'processing' && 'Almost done! Your Quip will be live soon.'}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            {!isUploading && (
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-600">
                <Button 
                  variant="outline" 
                  onClick={handleClose}
                  className="border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpload}
                  disabled={!selectedFile}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Quip
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Camera Capture Modal */}
      <CameraCaptureModal
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        onSuccess={handleCameraSuccess}
      />
    </>
  );
}