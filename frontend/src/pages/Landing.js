import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { FileText, Brain, TrendingUp, Users, Search, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

export const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <FileText className="w-8 h-8" />,
      title: "Smart Document Processing",
      description: "Upload hundreds of PDFs and extract insights automatically with AI-powered analysis."
    },
    {
      icon: <Brain className="w-8 h-8" />,
      title: "RAG-Powered Intelligence",
      description: "Ask questions and get citation-backed answers from your entire research corpus."
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: "Advanced Analytics",
      description: "Visualize trends, patterns, and relationships across your literature collection."
    },
    {
      icon: <Search className="w-8 h-8" />,
      title: "Semantic Search",
      description: "Find relevant papers using natural language queries, not just keywords."
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: "Visual Insights",
      description: "Interactive charts and graphs to understand your research landscape."
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Collaboration Ready",
      description: "Share projects and insights with your research team seamlessly."
    }
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FFF9E8' }}>
      {/* Navbar */}
      <nav className="border-b" style={{ borderColor: '#D4C5B9', backgroundColor: '#FFFFFF' }}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Brain className="w-8 h-8" style={{ color: '#2C1A13' }} />
            <h1 className="text-2xl font-bold" style={{ color: '#2C1A13' }}>CogniScope</h1>
          </div>
          <div className="flex space-x-4">
            <Button
              data-testid="landing-login-btn"
              variant="ghost"
              onClick={() => navigate('/auth?mode=login')}
              className="hover-lift"
              style={{ color: '#4B2E2F' }}
            >
              Login
            </Button>
            <Button
              data-testid="landing-signup-btn"
              onClick={() => navigate('/auth?mode=register')}
              className="hover-lift"
              style={{
                backgroundColor: '#2C1A13',
                color: '#FFF9E8',
                borderRadius: '9999px',
                paddingLeft: '1.5rem',
                paddingRight: '1.5rem'
              }}
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 text-center fade-in">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1
            className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6"
            style={{ color: '#2C1A13' }}
          >
            AI Co-pilot for
            <br />
            <span style={{ color: '#4B2E2F' }}>Literature Review</span>
          </h1>
          <p
            className="text-lg sm:text-xl max-w-3xl mx-auto mb-10"
            style={{ color: '#4B2E2F' }}
          >
            Transform your research workflow with CogniScope. Upload PDFs, extract insights,
            and accelerate your literature review with AI-powered intelligence.
          </p>
          <Button
            data-testid="hero-get-started-btn"
            onClick={() => navigate('/auth?mode=register')}
            size="lg"
            className="hover-lift"
            style={{
              backgroundColor: '#2C1A13',
              color: '#FFF9E8',
              borderRadius: '9999px',
              paddingLeft: '2.5rem',
              paddingRight: '2.5rem',
              paddingTop: '1.5rem',
              paddingBottom: '1.5rem',
              fontSize: '1.125rem'
            }}
          >
            Start Your Research Journey
          </Button>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section
        className="py-20"
        style={{ backgroundColor: '#FFFFFF' }}
      >
        <div className="max-w-7xl mx-auto px-6">
          <h2
            className="text-4xl font-bold text-center mb-16"
            style={{ color: '#2C1A13' }}
          >
            Powerful Features for Researchers
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="p-6 rounded-lg hover-lift"
                style={{
                  backgroundColor: '#FFF9E8',
                  border: '1px solid #D4C5B9'
                }}
              >
                <div
                  className="mb-4"
                  style={{ color: '#2C1A13' }}
                >
                  {feature.icon}
                </div>
                <h3
                  className="text-xl font-semibold mb-2"
                  style={{ color: '#2C1A13' }}
                >
                  {feature.title}
                </h3>
                <p style={{ color: '#4B2E2F' }}>
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20" style={{ backgroundColor: '#F5EEDC' }}>
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2
            className="text-4xl font-bold mb-6"
            style={{ color: '#2C1A13' }}
          >
            Ready to Transform Your Research?
          </h2>
          <p
            className="text-lg mb-10"
            style={{ color: '#4B2E2F' }}
          >
            Join researchers worldwide using CogniScope to accelerate their literature review process.
          </p>
          <Button
            data-testid="cta-get-started-btn"
            onClick={() => navigate('/auth?mode=register')}
            size="lg"
            className="hover-lift"
            style={{
              backgroundColor: '#2C1A13',
              color: '#FFF9E8',
              borderRadius: '9999px',
              paddingLeft: '2.5rem',
              paddingRight: '2.5rem',
              paddingTop: '1.5rem',
              paddingBottom: '1.5rem'
            }}
          >
            Get Started Free
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8" style={{ borderColor: '#D4C5B9', backgroundColor: '#FFFFFF' }}>
        <div className="max-w-7xl mx-auto px-6 text-center" style={{ color: '#4B2E2F' }}>
          <p>&copy; 2025 CogniScope. Powered by AI for Research Excellence.</p>
        </div>
      </footer>
    </div>
  );
};