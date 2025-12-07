import React, { useCallback, useState } from 'react';
import { UploadedFile } from '../types';

interface FileUploadProps {
  onFilesSelected: (files: UploadedFile[]) => void;
  isLoading: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelected, isLoading }) => {
  const [previews, setPreviews] = useState<string[]>([]);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const fileList = Array.from(files) as File[];
    const newPreviews: string[] = [];
    const uploadedFiles: UploadedFile[] = [];

    let processedCount = 0;

    fileList.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        newPreviews.push(result);
        
        // Extract base64 data only (remove data:image/xyz;base64, prefix)
        const base64Data = result.split(',')[1];
        
        uploadedFiles.push({
          id: Math.random().toString(36).substring(7),
          data: base64Data,
          mimeType: file.type
        });

        processedCount++;
        if (processedCount === fileList.length) {
          setPreviews(newPreviews);
          onFilesSelected(uploadedFiles);
        }
      };
      reader.readAsDataURL(file);
    });
  }, [onFilesSelected]);

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-white rounded-2xl shadow-xl border-2 border-dashed border-indigo-200">
      <div className="text-center space-y-4">
        <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        
        <h2 className="text-2xl font-bold text-gray-800">Upload Homework</h2>
        <p className="text-gray-500">Take photos of your textbook, notes, or worksheet.</p>

        <label className={`block w-full cursor-pointer ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}>
          <input 
            type="file" 
            accept="image/*" 
            multiple 
            onChange={handleFileChange} 
            className="hidden" 
          />
          <span className="inline-block px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition duration-200 transform hover:scale-105 shadow-lg">
            {isLoading ? 'Processing...' : 'Select Photos'}
          </span>
        </label>
      </div>

      {previews.length > 0 && (
        <div className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-4">
          {previews.map((src, idx) => (
            <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 shadow-sm">
              <img src={src} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUpload;