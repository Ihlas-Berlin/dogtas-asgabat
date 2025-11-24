import React, { useState, useRef, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

interface MultipleImageUploadProps {
  images: string[];
  onChange: (images: string[]) => void;
  className?: string;
  maxImages?: number;
}

export const MultipleImageUpload: React.FC<MultipleImageUploadProps> = ({ 
  images, 
  onChange, 
  className,
  maxImages = 5 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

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
  const getPreviewUrl = (url: string) => {
    if (!url) return '';
    // If it's already a full URL (http/https), return as-is
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    // If it's base64 (legacy), return as-is
    if (url.startsWith('data:image')) {
      return url;
    }
    // Otherwise, it's a relative URL (e.g., /uploads/product_123.jpg)
    return `${previewBaseUrl}${url}`;
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setError(null);
    setUploading(true);

    try {
      const newImages: string[] = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        if (!file.type.startsWith('image/')) {
          setError(`File ${file.name} is not an image.`);
          continue;
        }
        
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
          setError(`File ${file.name} is too large (max 5MB).`);
          continue;
        }

        if (images.length + newImages.length >= maxImages) {
          setError(`Maximum ${maxImages} images allowed.`);
          break;
        }

        try {
          // Upload to server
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
            newImages.push(imageUrl);
          } else {
            const errorData = await response.json().catch(() => ({ error: 'Upload failed' }));
            setError(`Failed to upload ${file.name}: ${errorData.error || 'Upload failed'}`);
            continue;
          }
        } catch (err) {
          setError(`Failed to upload ${file.name}. Please try again.`);
          continue;
        }
      }

      if (newImages.length > 0) {
        onChange([...images, ...newImages]);
      }
    } catch (err) {
      setError('Failed to process images.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    onChange(newImages);
  };

  const handleMoveImage = (fromIndex: number, toIndex: number) => {
    const newImages = [...images];
    const [moved] = newImages.splice(fromIndex, 1);
    newImages.splice(toIndex, 0, moved);
    onChange(newImages);
  };

  const handleAddMore = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <Label>Product Images ({images.length}/{maxImages})</Label>
      
      {/* Upload Area */}
      <div
        className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors duration-200"
        onClick={handleAddMore}
      >
        <Upload className="w-8 h-8 text-gray-400 mb-2" />
        <p className="mb-2 text-sm text-gray-500">
          <span className="font-semibold">Click to upload</span> or drag and drop
        </p>
        <p className="text-xs text-gray-500">PNG, JPG, GIF, WEBP (MAX. 5MB each)</p>
        <p className="text-xs text-gray-500">Up to {maxImages} images</p>
      </div>

      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/jpeg,image/png,image/gif,image/webp"
        multiple
      />

      {/* Image Grid - First image is larger (main image) */}
      {images.length > 0 && (
        <div className="space-y-4">
          {/* Main Image (First) - Larger */}
          <div className="relative group">
            <div className="border-2 border-blue-500 rounded-lg p-2 bg-blue-50">
              <Label className="text-xs text-blue-600 mb-2 block">Main Product Image</Label>
              <img
                src={getPreviewUrl(images[0])}
                alt="Main product image"
                className="w-full h-64 md:h-80 object-cover rounded-lg border border-gray-200"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-4 right-4 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveImage(0);
                }}
              >
                <X className="h-4 w-4" />
              </Button>
              <div className="absolute bottom-3 left-3 bg-blue-600 text-white text-xs px-2 py-1 rounded font-semibold">
                Main Image
              </div>
            </div>
          </div>
          
          {/* Other Images (Smaller Grid) */}
          {images.length > 1 && (
            <div>
              <Label className="text-xs text-gray-600 mb-2 block">Additional Images ({images.length - 1}) - Drag to reorder</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {images.slice(1).map((image, index) => {
                  const actualIndex = index + 1;
                  return (
                    <div 
                      key={actualIndex} 
                      className="relative group cursor-move"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', String(actualIndex));
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.currentTarget.classList.add('opacity-50');
                      }}
                      onDragLeave={(e) => {
                        e.currentTarget.classList.remove('opacity-50');
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.currentTarget.classList.remove('opacity-50');
                        const draggedIndex = parseInt(e.dataTransfer.getData('text/plain'));
                        if (draggedIndex !== actualIndex) {
                          handleMoveImage(draggedIndex, actualIndex);
                        }
                      }}
                    >
                      <img
                        src={getPreviewUrl(image)}
                        alt={`Product image ${actualIndex + 1}`}
                        className="w-full h-24 object-cover rounded-lg border border-gray-200"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute -top-2 -right-2 w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveImage(actualIndex);
                        }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="icon"
                        className="absolute -top-2 -left-2 w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-blue-500 hover:bg-blue-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveImage(actualIndex, 0); // Move to first position
                        }}
                        title="Make this main image"
                      >
                        <span className="text-white text-xs">★</span>
                      </Button>
                      <div className="absolute bottom-1 left-1 bg-black/50 text-white text-xs px-1 rounded">
                        {actualIndex + 1}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add More Button */}
      {images.length < maxImages && (
        <Button
          type="button"
          variant="outline"
          onClick={handleAddMore}
          disabled={uploading}
          className="w-full"
        >
          {uploading ? 'Uploading...' : `Add More Images (${images.length}/${maxImages})`}
        </Button>
      )}

      {/* Error Message */}
      {error && <p className="text-sm text-red-500">{error}</p>}
      
      {/* Success Message */}
      {images.length > 0 && !error && (
        <p className="text-sm text-green-500">
          {images.length} image{images.length !== 1 ? 's' : ''} uploaded successfully.
        </p>
      )}
    </div>
  );
};