import React, { useState, useEffect, useCallback } from 'react';
import { documentsAPI } from '@/utils/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Upload, FileText, Trash2, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';

export const DocumentsTab = ({ projectId }) => {
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadDocuments = async () => {
    try {
      const data = await documentsAPI.getAll(projectId);
      setDocuments(data);
    } catch (error) {
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
    const interval = setInterval(loadDocuments, 5000);
    return () => clearInterval(interval);
  }, [projectId]);

  const onDrop = useCallback(async (acceptedFiles) => {
    const pdfFiles = acceptedFiles.filter(file => file.type === 'application/pdf');
    
    if (pdfFiles.length === 0) {
      toast.error('Please upload PDF files only');
      return;
    }

    setUploading(true);

    for (const file of pdfFiles) {
      try {
        await documentsAPI.upload(projectId, file);
        toast.success(`${file.name} uploaded successfully`);
      } catch (error) {
        toast.error(`Failed to upload ${file.name}`);
      }
    }

    setUploading(false);
    loadDocuments();
  }, [projectId]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: true
  });

  const handleDelete = async (documentId) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    
    try {
      await documentsAPI.delete(projectId, documentId);
      toast.success('Document deleted');
      loadDocuments();
    } catch (error) {
      toast.error('Failed to delete document');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5" style={{ color: '#2C8B3E' }} />;
      case 'processing':
        return <Clock className="w-5 h-5" style={{ color: '#D97706' }} />;
      case 'failed':
        return <XCircle className="w-5 h-5" style={{ color: '#DC2626' }} />;
      default:
        return <Clock className="w-5 h-5" style={{ color: '#4B2E2F' }} />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card style={{ backgroundColor: '#FFFFFF', borderColor: '#D4C5B9' }}>
        <CardContent className="pt-6">
          <div
            {...getRootProps()}
            className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors"
            style={{
              borderColor: isDragActive ? '#2C1A13' : '#D4C5B9',
              backgroundColor: isDragActive ? '#F5EEDC' : '#FFF9E8'
            }}
            data-testid="document-upload-zone"
          >
            <input {...getInputProps()} data-testid="document-upload-input" />
            <Upload className="w-12 h-12 mx-auto mb-4" style={{ color: '#4B2E2F' }} />
            <p className="text-lg font-semibold mb-2" style={{ color: '#2C1A13' }}>
              {uploading ? 'Uploading...' : isDragActive ? 'Drop PDFs here' : 'Upload Research Papers'}
            </p>
            <p style={{ color: '#4B2E2F' }}>
              Drag & drop PDF files or click to browse
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Documents List */}
      {loading ? (
        <p style={{ color: '#4B2E2F' }}>Loading documents...</p>
      ) : documents.length === 0 ? (
        <Card style={{ backgroundColor: '#FFFFFF', borderColor: '#D4C5B9' }}>
          <CardContent className="py-12 text-center">
            <FileText className="w-12 h-12 mx-auto mb-4" style={{ color: '#4B2E2F' }} />
            <p style={{ color: '#4B2E2F' }}>No documents uploaded yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {documents.map((doc, index) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                style={{ backgroundColor: '#FFFFFF', borderColor: '#D4C5B9' }}
                data-testid={`document-${doc.id}`}
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="flex items-center space-x-2">
                        <FileText className="w-5 h-5" style={{ color: '#4B2E2F' }} />
                        <span style={{ color: '#2C1A13' }}>{doc.filename}</span>
                      </CardTitle>
                      <CardDescription className="mt-2">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(doc.status)}
                          <span style={{ color: '#4B2E2F' }}>
                            {doc.status === 'completed' && `${doc.total_chunks} chunks processed`}
                            {doc.status === 'processing' && 'Processing...'}
                            {doc.status === 'failed' && 'Processing failed'}
                          </span>
                        </div>
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(doc.id)}
                      data-testid={`delete-document-${doc.id}`}
                    >
                      <Trash2 className="w-4 h-4" style={{ color: '#4B2E2F' }} />
                    </Button>
                  </div>
                </CardHeader>
                {doc.status === 'processing' && (
                  <CardContent>
                    <Progress value={50} className="w-full" />
                  </CardContent>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};