import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { projectsAPI } from '@/utils/api';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Brain, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { DocumentsTab } from '@/components/DocumentsTab';
import { ChatTab } from '@/components/ChatTab';
import { AnalyticsTab } from '@/components/AnalyticsTab';

export const Project = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/auth?mode=login');
      return;
    }
    loadProject();
  }, [user, projectId, navigate]);

  const loadProject = async () => {
    try {
      const data = await projectsAPI.get(projectId);
      setProject(data);
    } catch (error) {
      toast.error('Failed to load project');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FFF9E8' }}>
        <p style={{ color: '#4B2E2F' }}>Loading project...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FFF9E8' }}>
      {/* Navbar */}
      <nav className="border-b" style={{ borderColor: '#D4C5B9', backgroundColor: '#FFFFFF' }}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Button
              data-testid="back-to-dashboard-btn"
              variant="ghost"
              onClick={() => navigate('/dashboard')}
              style={{ color: '#4B2E2F' }}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div className="flex items-center space-x-2">
              <Brain className="w-8 h-8" style={{ color: '#2C1A13' }} />
              <h1 className="text-2xl font-bold" style={{ color: '#2C1A13' }}>{project?.name}</h1>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Tabs defaultValue="documents" className="w-full">
          <TabsList
            className="grid w-full max-w-md grid-cols-3 mb-8"
            style={{ backgroundColor: '#FFFFFF', borderColor: '#D4C5B9' }}
          >
            <TabsTrigger
              data-testid="documents-tab"
              value="documents"
              style={{ color: '#4B2E2F' }}
            >
              Documents
            </TabsTrigger>
            <TabsTrigger
              data-testid="chat-tab"
              value="chat"
              style={{ color: '#4B2E2F' }}
            >
              AI Chat
            </TabsTrigger>
            <TabsTrigger
              data-testid="analytics-tab"
              value="analytics"
              style={{ color: '#4B2E2F' }}
            >
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="documents">
            <DocumentsTab projectId={projectId} />
          </TabsContent>

          <TabsContent value="chat">
            <ChatTab projectId={projectId} />
          </TabsContent>

          <TabsContent value="analytics">
            <AnalyticsTab projectId={projectId} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};