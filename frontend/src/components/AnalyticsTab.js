import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '@/utils/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, CheckCircle2, Clock, MessageSquare, Layers } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export const AnalyticsTab = ({ projectId }) => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [projectId]);

  const loadAnalytics = async () => {
    try {
      const data = await analyticsAPI.get(projectId);
      setAnalytics(data);
    } catch (error) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <p style={{ color: '#4B2E2F' }}>Loading analytics...</p>;
  }

  if (!analytics) {
    return <p style={{ color: '#4B2E2F' }}>No analytics available</p>;
  }

  // Get safe values with defaults
  const total_documents = analytics.total_documents || 0;
  const completed_documents = analytics.completed_documents || 0;
  const processing_documents = analytics.processing_documents || 0;
  const total_chunks = analytics.total_chunks || 0;
  const total_chats = analytics.total_chats || 0;
  const documents = analytics.documents || []; // This is the key fix

  const stats = [
    {
      title: 'Total Documents',
      value: total_documents,
      icon: <FileText className="w-6 h-6" />,
      color: '#2C1A13'
    },
    {
      title: 'Completed',
      value: completed_documents,
      icon: <CheckCircle2 className="w-6 h-6" />,
      color: '#2C8B3E'
    },
    {
      title: 'Processing',
      value: processing_documents,
      icon: <Clock className="w-6 h-6" />,
      color: '#D97706'
    },
    {
      title: 'Text Chunks',
      value: total_chunks,
      icon: <Layers className="w-6 h-6" />,
      color: '#4B2E2F'
    },
    {
      title: 'Chat Queries',
      value: total_chats,
      icon: <MessageSquare className="w-6 h-6" />,
      color: '#2C1A13'
    }
  ];

  const statusData = [
    { name: 'Completed', value: completed_documents, color: '#2C8B3E' },
    { name: 'Processing', value: processing_documents, color: '#D97706' }
  ];

  // FIXED: Now using the safe 'documents' variable that's guaranteed to be an array
  const documentsData = documents.slice(0, 10).map(doc => ({
    name: doc.filename?.substring(0, 20) + '...' || 'Unknown Document',
    chunks: doc.total_chunks || 0
  }));

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card
              style={{ backgroundColor: '#FFFFFF', borderColor: '#D4C5B9' }}
              data-testid={`stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <CardHeader className="pb-2">
                <CardDescription style={{ color: '#4B2E2F' }}>{stat.title}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <p className="text-3xl font-bold" style={{ color: stat.color }}>
                    {stat.value}
                  </p>
                  <div style={{ color: stat.color }}>{stat.icon}</div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Document Status Pie Chart */}
        <Card style={{ backgroundColor: '#FFFFFF', borderColor: '#D4C5B9' }}>
          <CardHeader>
            <CardTitle style={{ color: '#2C1A13' }}>Document Status</CardTitle>
          </CardHeader>
          <CardContent>
            {statusData.some(d => d.value > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ${entry.value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center">
                <p style={{ color: '#4B2E2F' }}>No documents yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Documents Chunks Bar Chart */}
        <Card style={{ backgroundColor: '#FFFFFF', borderColor: '#D4C5B9' }}>
          <CardHeader>
            <CardTitle style={{ color: '#2C1A13' }}>Chunks per Document</CardTitle>
          </CardHeader>
          <CardContent>
            {documentsData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={documentsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#D4C5B9" />
                  <XAxis dataKey="name" tick={{ fill: '#4B2E2F', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#4B2E2F' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #D4C5B9' }}
                  />
                  <Bar dataKey="chunks" fill="#2C1A13" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center">
                <p style={{ color: '#4B2E2F' }}>No documents yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};