import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { X, Image as ImageIcon } from 'lucide-react';

interface SimpleImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  className?: string;
  label?: string;
}

export const SimpleImageUpload: React.FC<SimpleImageUploadProps> = ({ 
  value, 
  onChange, 
  className = '',
  label = 'Image'
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Get API base URL for uploads (memoized)
  const getApiBaseUrl = useMemo(() => {
    const envUrl = (import.meta as any)?.env?.VITE_API_BASE_URL as string | undefined;
    if (envUrl) {
      const base = envUrl.replace(/\/$/, '').replace(/\/api$/, '');
      return { uploadBase: base, previewBase: base };
    }
    if (typeof window !== 'undefined') {
      const host = window.location.hostname;
      const isLocalhost = host === 'localhost' || host === '127.0.0.1';
      const isLanIp = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(host);
      if (isLocalhost || isLanIp) {
        const baseHost = isLocalhost ? 'localhost' : host;
        const base = `http://${baseHost}:3001`;
        return { uploadBase: base, previewBase: base };
      }
      // On production, uploads go to same origin, preview uses same origin
      const origin = window.location.origin;
      return { uploadBase: origin, previewBase: origin };
    }
    const base = 'https://dogtasweb.pikir.biz';
    return { uploadBase: base, previewBase: base };
  }, []);

  const apiBaseUrl = getApiBaseUrl.uploadBase;
  const previewBaseUrl = getApiBaseUrl.previewBase;

  // Convert URL to preview URL
  const getPreviewUrl = useCallback((url: string) => {
    if (!url) return null;
    // If it's already a full URL (base64 or http), return as-is
    if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    // Otherwise, it's a relative URL (e.g., /uploads/product_123.jpg)
    // Use the preview base URL
    return `${previewBaseUrl}${url}`;
  }, [previewBaseUrl]);

  // Preview state
  const [preview, setPreview] = useState<string | null>(() => getPreviewUrl(value || ''));
  
  // Update preview when value changes
  useEffect(() => {
    setPreview(getPreviewUrl(value || ''));
  }, [value, getPreviewUrl]);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('image', file);

      const uploadUrl = `${apiBaseUrl}/api/upload`;
      
      const response = await fetch(uploadUrl, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        
        // Store relative URL (e.g., /uploads/product_123.jpg)
        const imageUrl = result.url;
        
        // Update preview - use previewBaseUrl
        const previewUrl = `${previewBaseUrl}${imageUrl}`;
        setPreview(previewUrl);
        
        // Call onChange with relative URL (so it's saved correctly)
        onChange(imageUrl);
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Upload failed' }));
        throw new Error(errorData.error || `Upload failed: ${response.status}`);
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <Label>{label}</Label>
      
      {preview ? (
        <div className="relative">
          <div className="aspect-square w-full max-w-xs rounded-lg overflow-hidden border border-gray-200">
            <img
              src={preview}
              alt="Preview"
              className="w-full h-full object-cover"
            />
          </div>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="absolute -top-2 -right-2 rounded-full w-6 h-6 p-0"
            onClick={handleRemove}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      ) : (
        <div
          className="aspect-square w-full max-w-xs rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-gray-400 transition-colors"
          onClick={handleClick}
        >
          <ImageIcon className="h-8 w-8 text-gray-400 mb-2" />
          <p className="text-sm text-gray-500 text-center">
            Click to upload image
          </p>
          <p className="text-xs text-gray-400 mt-1">
            JPEG, PNG, GIF, WebP (max 5MB)
          </p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {isUploading && (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
          Processing image...
        </div>
      )}

      {preview && (
        <div className="text-xs text-gray-500">
          Image loaded successfully
        </div>
      )}
    </div>
  );
};