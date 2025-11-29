import React, { useState, useEffect, useRef } from 'react';
import { chatAPI } from '@/utils/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Bot, User, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export const ChatTab = ({ projectId }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => {
    loadChatHistory();
  }, [projectId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadChatHistory = async () => {
    try {
      const data = await chatAPI.getHistory(projectId);
      setMessages(data);
    } catch (error) {
      toast.error('Failed to load chat history');
    } finally {
      setLoadingHistory(false);
    }
  };

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    setLoading(true);

    // Add user message immediately
    const tempUserMsg = {
      id: Date.now().toString(),
      role: 'user',
      content: userMessage,
      created_at: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      const response = await chatAPI.sendMessage(projectId, userMessage);
      setMessages(prev => [...prev, response]);
    } catch (error) {
      toast.error('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="space-y-4">
      <Card style={{ backgroundColor: '#FFFFFF', borderColor: '#D4C5B9', height: '600px', display: 'flex', flexDirection: 'column' }}>
        <CardHeader style={{ borderBottom: '1px solid #D4C5B9' }}>
          <CardTitle className="flex items-center space-x-2">
            <Bot className="w-6 h-6" style={{ color: '#2C1A13' }} />
            <span style={{ color: '#2C1A13' }}>AI Research Assistant</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col p-0">
          {/* Messages */}
          <ScrollArea
            ref={scrollRef}
            className="flex-1 p-6"
            style={{ backgroundColor: '#FFF9E8' }}
          >
            {loadingHistory ? (
              <p style={{ color: '#4B2E2F' }}>Loading chat history...</p>
            ) : messages.length === 0 ? (
              <div className="text-center py-12">
                <Bot className="w-16 h-16 mx-auto mb-4" style={{ color: '#4B2E2F' }} />
                <p className="text-lg" style={{ color: '#2C1A13' }}>Start asking questions about your research papers</p>
                <p className="mt-2" style={{ color: '#4B2E2F' }}>I'll provide answers with citations</p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg, index) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    data-testid={`chat-message-${msg.role}-${index}`}
                  >
                    <div
                      className="max-w-[80%] rounded-lg p-4"
                      style={{
                        backgroundColor: msg.role === 'user' ? '#2C1A13' : '#FFFFFF',
                        color: msg.role === 'user' ? '#FFF9E8' : '#4B2E2F',
                        border: msg.role === 'assistant' ? '1px solid #D4C5B9' : 'none'
                      }}
                    >
                      <div className="flex items-start space-x-2 mb-2">
                        {msg.role === 'assistant' ? (
                          <Bot className="w-5 h-5 mt-1" style={{ color: '#2C1A13' }} />
                        ) : (
                          <User className="w-5 h-5 mt-1" />
                        )}
                        <div className="flex-1">
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                          {msg.citations && msg.citations.length > 0 && (
                            <div className="mt-4 space-y-2">
                              <p className="text-sm font-semibold" style={{ color: '#2C1A13' }}>Citations:</p>
                              {msg.citations.map((citation, idx) => (
                                <div
                                  key={idx}
                                  className="text-sm p-2 rounded"
                                  style={{ backgroundColor: '#F5EEDC' }}
                                >
                                  <div className="flex items-center space-x-2">
                                    <FileText className="w-4 h-4" style={{ color: '#4B2E2F' }} />
                                    <span className="font-medium" style={{ color: '#2C1A13' }}>
                                      {citation.document_title}
                                    </span>
                                  </div>
                                  <p className="mt-1" style={{ color: '#4B2E2F' }}>{citation.text}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div
                      className="rounded-lg p-4"
                      style={{ backgroundColor: '#FFFFFF', border: '1px solid #D4C5B9' }}
                    >
                      <div className="flex items-center space-x-2">
                        <Bot className="w-5 h-5" style={{ color: '#2C1A13' }} />
                        <span style={{ color: '#4B2E2F' }}>Thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>

          {/* Input Area */}
          <div className="p-4 border-t" style={{ borderColor: '#D4C5B9', backgroundColor: '#FFFFFF' }}>
            <div className="flex space-x-2">
              <Textarea
                data-testid="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask a question about your research papers..."
                className="flex-1"
                rows={2}
                disabled={loading}
                style={{ borderColor: '#D4C5B9', backgroundColor: '#FFF9E8' }}
              />
              <Button
                data-testid="chat-send-btn"
                onClick={handleSend}
                disabled={loading || !input.trim()}
                style={{ backgroundColor: '#2C1A13', color: '#FFF9E8' }}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};