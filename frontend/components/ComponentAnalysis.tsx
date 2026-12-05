import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  AlertTriangle,
  CheckCircle,
  Eye,
  ShieldCheck,
  RefreshCw,
  Search,
  ArrowLeft,
  HelpCircle,
  AlertCircle,
  Trash2,
  Image as ImageIcon,
  X,
  Layers,
  AlertOctagon
} from 'lucide-react';
import { analyzeAutomotiveComponentImage } from '../services/geminiService';
import { useWorkshop } from '../context/WorkshopContext';

interface ComponentAnalysisProps {
  setActiveTab?: (tab: string) => void;
}

const SUPPORTED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export const ComponentAnalysis: React.FC<ComponentAnalysisProps> = ({ setActiveTab }) => {
  const { t } = useWorkshop();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>('image/jpeg');
  const [fileName, setFileName] = useState<string>('');
  const [technicianNotes, setTechnicianNotes] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const [analysisResult, setAnalysisResult] = useState<{
    componentName: string;
    systemSubsystem: string;
    primaryFunction: string;
    directlyVisibleFeatures?: string[];
    observedDefects?: string[];
    possibleDefectsNeedingVerification?: string[];
    recommendedPhysicalChecks: string[];
    confidenceScore: number;
    safetyCaution: string;
    isTrainingCutawayComponent?: boolean;
  } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setAnalysisError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.warn('Camera access error:', err);
      setAnalysisError('Could not open camera. Please use "Upload Photo" instead or check device camera permissions.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setSelectedImage(dataUrl);
        setImageMimeType('image/jpeg');
        setFileName(`camera-snap-${Date.now()}.jpg`);
        setAnalysisError(null);
        setAnalysisResult(null);
        stopCamera();
      }
    } catch (err: any) {
      setAnalysisError('Failed to capture frame from video stream. Please try again or upload a photo.');
    }
  };

  const triggerFileInput = () => {
    if (isCameraActive) {
      stopCamera();
    }
    setAnalysisError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileType = file.type.toLowerCase();
    const isSupported =
      SUPPORTED_MIME_TYPES.includes(fileType) ||
      /\.(jpe?g|png|webp)$/i.test(file.name);

    if (!isSupported) {
      setAnalysisError('Unsupported image format. Please select a JPG, JPEG, PNG, or WebP photo.');
      return;
    }

    const resolvedMime = fileType.includes('png')
      ? 'image/png'
      : fileType.includes('webp')
      ? 'image/webp'
      : 'image/jpeg';

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        setSelectedImage(result);
        setImageMimeType(resolvedMime);
        setFileName(file.name);
        setAnalysisError(null);
        setAnalysisResult(null);
      }
    };
    reader.onerror = () => {
      setAnalysisError('Failed to read the selected image file. Please try another image.');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setFileName('');
    setAnalysisResult(null);
    setAnalysisError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const runAnalysis = async () => {
    if (!selectedImage) return;
    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const base64Data = selectedImage.includes(',')
        ? selectedImage.split(',')[1]
        : selectedImage;

      if (!base64Data) {
        throw new Error('Image data could not be parsed. Please select another image.');
      }

      const result = await analyzeAutomotiveComponentImage(
        base64Data,
        imageMimeType,
        technicianNotes
      );
      setAnalysisResult(result);
    } catch (err: any) {
      console.error('Component analysis failed:', err);
      setAnalysisResult(null);
      setAnalysisError(
        err?.message || 'Component analysis request failed. Please check your network connection and try again.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6">
      {/* Hidden File Input supporting JPG, JPEG, PNG, WebP */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="hidden"
        aria-label="Upload component photo"
      />

      {/* Top back bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab && setActiveTab('home')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-mitra-500" />
          <span>{t.home}</span>
        </button>
        <span className="text-xs text-slate-500 font-medium">Gemini 3.8 Flash Vision</span>
      </div>

      {/* Header with Visible Action Buttons */}
      <div className="p-5 rounded-2xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Camera className="w-5 h-5 text-emerald-500" /> {t.cards.scanTitle}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            Snap or upload a photo of any automotive component to analyze visible features, observed defects, and physical verification checks.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2 w-full sm:w-auto">
          {!isCameraActive ? (
            <button
              onClick={startCamera}
              type="button"
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
            >
              <Camera className="w-4 h-4" />
              <span>Take Photo</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={capturePhoto}
                type="button"
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 animate-pulse shadow-sm"
              >
                <Eye className="w-4 h-4" />
                <span>Snap Photo</span>
              </button>
              <button
                onClick={stopCamera}
                type="button"
                className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-workshop-800 text-slate-700 dark:text-slate-200 text-xs font-semibold"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            onClick={triggerFileInput}
            type="button"
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-mitra-500 hover:bg-mitra-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Photo</span>
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {analysisError && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-xs text-red-900 dark:text-red-200 flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Image Notice</p>
              <p className="text-[11px] mt-0.5 leading-relaxed">{analysisError}</p>
            </div>
          </div>
          <button
            onClick={() => setAnalysisError(null)}
            className="text-red-500 hover:text-red-700 p-1"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Grid: Upload & Preview on Left, Inspection Report on Right */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Left: Interactive Preview & Controls */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-mitra-500" />
              Component Photo Viewport
            </span>
            {selectedImage && (
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold truncate max-w-[150px]">
                {fileName || 'Photo Ready'}
              </span>
            )}
          </div>

          {/* Clickable Image Viewport / Dropzone */}
          <div
            onClick={!isCameraActive && !selectedImage ? triggerFileInput : undefined}
            className={`aspect-video rounded-2xl bg-slate-50 dark:bg-slate-950 overflow-hidden flex flex-col items-center justify-center border-2 border-dashed relative transition-all ${
              selectedImage
                ? 'border-solid border-slate-200 dark:border-slate-800'
                : 'border-slate-300 dark:border-slate-700 hover:border-mitra-500 dark:hover:border-mitra-400 cursor-pointer group'
            }`}
          >
            {isCameraActive ? (
              <video ref={videoRef} className="w-full h-full object-cover" playsInline autoPlay />
            ) : selectedImage ? (
              <img
                src={selectedImage}
                alt="Selected component"
                className="w-full h-full object-contain p-2"
              />
            ) : (
              <div className="text-center p-6 space-y-2 pointer-events-none">
                <div className="w-12 h-12 rounded-2xl bg-mitra-50 dark:bg-mitra-950/50 text-mitra-600 dark:text-mitra-400 mx-auto flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                    Tap to upload component image
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Supports JPG, JPEG, PNG, or WebP
                  </p>
                </div>
              </div>
            )}

            {isAnalyzing && (
              <div className="absolute inset-0 bg-white/90 dark:bg-workshop-950/90 backdrop-blur-xs flex flex-col items-center justify-center gap-2 p-4 text-center z-10">
                <RefreshCw className="w-8 h-8 text-mitra-500 animate-spin" />
                <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white">
                  Gemini 3.8 Flash is analyzing component geometry...
                </span>
                <span className="text-[11px] text-slate-500">Checking visible wear, defects and connections</span>
              </div>
            )}
          </div>

          {/* Replace / Remove Controls when photo is loaded */}
          {selectedImage && !isCameraActive && (
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={triggerFileInput}
                className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-workshop-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Replace Photo</span>
              </button>

              <button
                type="button"
                onClick={handleRemoveImage}
                className="py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            </div>
          )}

          {/* Technician Context Note Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Technician Notes (Optional):
            </label>
            <input
              type="text"
              value={technicianNotes}
              onChange={(e) => setTechnicianNotes(e.target.value)}
              placeholder="e.g., 'Removed from cylinder 1 due to misfire code P0301'"
              className="w-full bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-mitra-500"
            />
          </div>

          {/* Primary Action Button */}
          <button
            onClick={runAnalysis}
            disabled={!selectedImage || isAnalyzing || isCameraActive}
            className="w-full py-3.5 rounded-2xl bg-mitra-500 hover:bg-mitra-600 disabled:opacity-40 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-mitra-500/20 transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            <Search className="w-4 h-4" />
            <span>Identify & Inspect Part</span>
          </button>
        </div>

        {/* Right: ELI15 Part Explanation & Strict Evidence Categorization */}
        <div className="p-5 rounded-3xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-extrabold uppercase text-slate-500">Inspection Report</span>
            {analysisResult && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                Visual Clarity Score: {analysisResult.confidenceScore}%
              </span>
            )}
          </div>

          {analysisResult ? (
            <div className="space-y-3.5 text-xs leading-relaxed">
              {/* Training Cutaway Warning Banner */}
              {analysisResult.isTrainingCutawayComponent && (
                <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-900 dark:text-red-200 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-red-700 dark:text-red-300">
                    <AlertOctagon className="w-4 h-4 text-red-600 flex-shrink-0" />
                    <span>TRAINING / CUTAWAY COMPONENT WARNING</span>
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    This part is identified as a sectioned, cutaway, or training demonstration model. It is intended solely for vocational training at ITI institutes and <strong>MUST NEVER</strong> be installed on an operational road vehicle.
                  </p>
                </div>
              )}

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">1. Identified Component</span>
                <p className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {analysisResult.componentName}
                </p>
                <p className="text-mitra-600 dark:text-mitra-400 font-semibold">{analysisResult.systemSubsystem}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900">
                <span className="text-[10px] uppercase font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5" /> What does it do? (In simple words)
                </span>
                <p className="text-blue-900 dark:text-blue-200 mt-1 leading-relaxed">
                  {analysisResult.primaryFunction}
                </p>
              </div>

              {/* Directly Visible Features */}
              {analysisResult.directlyVisibleFeatures && analysisResult.directlyVisibleFeatures.length > 0 && (
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500">2. Directly Visible Features</span>
                  <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 mt-0.5 space-y-0.5">
                    {analysisResult.directlyVisibleFeatures.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Observed Physical Defects */}
              <div>
                <span className="text-[10px] uppercase font-bold text-red-500">3. Observed Physical Defects</span>
                {analysisResult.observedDefects && analysisResult.observedDefects.length > 0 ? (
                  <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 mt-0.5 space-y-0.5">
                    {analysisResult.observedDefects.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-500 italic mt-0.5">No gross external structural fractures observed in photo.</p>
                )}
              </div>

              {/* Possible Defects Needing Verification */}
              {analysisResult.possibleDefectsNeedingVerification && analysisResult.possibleDefectsNeedingVerification.length > 0 && (
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400">
                    4. Possible Internal Defects (Cannot be proven by 2D photo alone)
                  </span>
                  <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 mt-0.5 space-y-0.5">
                    {analysisResult.possibleDefectsNeedingVerification.map((pd, i) => (
                      <li key={i}>{pd}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Mandatory Physical Checks */}
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">
                  5. Mandatory Physical / Electrical Verification
                </span>
                <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 mt-0.5 space-y-0.5">
                  {analysisResult.recommendedPhysicalChecks.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>

              {analysisResult.safetyCaution && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-[11px] flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 flex-shrink-0 text-amber-600 mt-0.5" />
                  <span><strong>Safety Notice:</strong> {analysisResult.safetyCaution}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 space-y-2">
              <Camera className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700" />
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                No component inspected yet
              </p>
              <p className="text-[11px] max-w-xs mx-auto">
                Take a photo or upload an image on the left, then tap &quot;Identify &amp; Inspect Part&quot;.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
