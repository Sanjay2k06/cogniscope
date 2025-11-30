import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { FileText, Brain, TrendingUp, Users, Search, BarChart3, Zap, Shield, Rocket, Star, ArrowRight, CheckCircle, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Color palette constants
const COLORS = {
  cream: '#FFF9E8',
  white: '#FFFFFF',
  beige: '#D4C5B9',
  espresso: '#2C1A13',
  lightBeige: '#E8DED1',
  darkBeige: '#B8A99A'
};

const RotatingText = ({ texts, interval = 2000 }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % texts.length);
    }, interval);
    return () => clearInterval(timer);
  }, [texts.length, interval]);

  return (
    <div className="inline-block relative h-16 md:h-20 w-full text-center">
      <AnimatePresence mode="wait">
        <motion.span
          key={currentIndex}
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 1.1 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="absolute inset-0 w-full flex items-center justify-center text-3xl md:text-4xl lg:text-5xl font-bold"
          style={{ color: COLORS.espresso }}
        >
          {texts[currentIndex]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
};

const FloatingElement = ({ children, delay = 0 }) => (
  <motion.div
    initial={{ y: 0 }}
    animate={{ 
      y: [-10, 10, -10],
    }}
    transition={{ 
      duration: 4, 
      delay,
      repeat: Infinity,
      ease: "easeInOut"
    }}
  >
    {children}
  </motion.div>
);

const PulseGlow = () => (
  <motion.div
    className="absolute inset-0 rounded-full opacity-20"
    style={{ backgroundColor: COLORS.beige }}
    animate={{ 
      scale: [1, 1.2, 1],
      opacity: [0.1, 0.3, 0.1]
    }}
    transition={{ 
      duration: 3,
      repeat: Infinity,
      ease: "easeInOut"
    }}
  />
);

export const Landing = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hoveredFeature, setHoveredFeature] = useState(null);

  const rotatingTexts = [
    "Literature Review",
    "Research Analysis",
    "Academic Discovery",
    "Knowledge Synthesis",
    "Paper Analysis"
  ];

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
    }
  ];

  const stats = [
    { number: "10K+", label: "Research Papers Processed" },
    { number: "500+", label: "Active Researchers" },
    { number: "95%", label: "Time Saved" },
    { number: "4.9/5", label: "User Rating" }
  ];

  const benefits = [
    "No credit card required",
    "Start in 2 minutes",
    "Cancel anytime",
    "24/7 Support"
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: COLORS.cream }}>
      {/* Navbar */}
      <nav 
        className="fixed top-0 w-full z-50 border-b backdrop-blur-md"
        style={{ 
          backgroundColor: `${COLORS.white}CC`,
          borderColor: COLORS.beige
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
          <motion.div 
            className="flex items-center space-x-2 cursor-pointer"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            onClick={() => navigate('/')}
          >
            <div className="relative">
              <PulseGlow />
              <Brain className="w-8 h-8 relative z-10" style={{ color: COLORS.espresso }} />
            </div>
            <h1 className="text-2xl font-bold" style={{ color: COLORS.espresso }}>CogniScope</h1>
          </motion.div>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-4">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Button
                variant="ghost"
                onClick={() => navigate('/auth?mode=login')}
                className="hover:scale-105 transition-transform"
                style={{ color: COLORS.espresso, backgroundColor: 'transparent' }}
              >
                Login
              </Button>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Button
                onClick={() => navigate('/auth?mode=register')}
                className="hover:scale-105 transition-transform shadow-lg"
                style={{ 
                  backgroundColor: COLORS.espresso, 
                  color: COLORS.cream 
                }}
              >
                Get Started
              </Button>
            </motion.div>
          </div>

          {/* Mobile Menu Button */}
          <motion.button
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            whileTap={{ scale: 0.95 }}
            style={{ color: COLORS.espresso }}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </motion.button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t"
              style={{ borderColor: COLORS.beige, backgroundColor: COLORS.white }}
            >
              <div className="px-4 py-4 space-y-4">
                <Button
                  variant="ghost"
                  onClick={() => {
                    navigate('/auth?mode=login');
                    setIsMenuOpen(false);
                  }}
                  className="w-full justify-center"
                  style={{ color: COLORS.espresso }}
                >
                  Login
                </Button>
                <Button
                  onClick={() => {
                    navigate('/auth?mode=register');
                    setIsMenuOpen(false);
                  }}
                  className="w-full justify-center"
                  style={{ 
                    backgroundColor: COLORS.espresso, 
                    color: COLORS.cream 
                  }}
                >
                  Get Started
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              initial={{ scale: 0.5, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 100 }}
              className="flex justify-center mb-8"
            >
              <div className="relative">
                <PulseGlow />
                <FloatingElement delay={0.5}>
                  <Brain className="w-24 h-24 md:w-32 md:h-32 relative z-10" style={{ color: COLORS.espresso }} />
                </FloatingElement>
              </div>
            </motion.div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6" style={{ color: COLORS.espresso }}>
              AI Co-pilot for
              <br />
              <RotatingText texts={rotatingTexts} />
            </h1>
            
            <motion.p 
              className="text-xl max-w-3xl mx-auto mb-10 leading-relaxed"
              style={{ color: COLORS.espresso }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              Transform your research workflow with CogniScope. Upload PDFs, extract insights,
              and accelerate your literature review with AI-powered intelligence.
            </motion.p>

            {/* Benefits List */}
            <motion.div 
              className="flex flex-wrap justify-center gap-4 mb-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              {benefits.map((benefit, index) => (
                <motion.div
                  key={index}
                  className="flex items-center space-x-2 px-4 py-2 rounded-full"
                  style={{ backgroundColor: COLORS.lightBeige }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <CheckCircle className="w-4 h-4" style={{ color: COLORS.espresso }} />
                  <span className="text-sm font-medium" style={{ color: COLORS.espresso }}>
                    {benefit}
                  </span>
                </motion.div>
              ))}
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
            >
              <Button
                onClick={() => navigate('/auth?mode=register')}
                size="lg"
                className="px-8 py-3 text-lg hover:scale-105 transition-transform shadow-lg group"
                style={{ 
                  backgroundColor: COLORS.espresso, 
                  color: COLORS.cream 
                }}
              >
                Start Your Research Journey
                <motion.div
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <ArrowRight className="w-5 h-5 ml-2" />
                </motion.div>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16" style={{ backgroundColor: COLORS.white }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className="p-6 rounded-lg cursor-pointer"
                style={{ backgroundColor: COLORS.cream }}
              >
                <div 
                  className="text-3xl md:text-4xl font-bold mb-2"
                  style={{ color: COLORS.espresso }}
                >
                  {stat.number}
                </div>
                <div 
                  className="text-sm md:text-base font-medium"
                  style={{ color: COLORS.espresso }}
                >
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20" style={{ backgroundColor: COLORS.cream }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.h2 
            className="text-4xl font-bold text-center mb-16"
            style={{ color: COLORS.espresso }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            Powerful Features for Researchers
          </motion.h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ 
                  scale: 1.05,
                  y: -5
                }}
                onHoverStart={() => setHoveredFeature(index)}
                onHoverEnd={() => setHoveredFeature(null)}
                className="text-center p-8 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden"
                style={{ 
                  backgroundColor: COLORS.white,
                  border: `2px solid ${hoveredFeature === index ? COLORS.beige : 'transparent'}`,
                  boxShadow: hoveredFeature === index ? `0 20px 40px ${COLORS.beige}40` : '0 4px 20px rgba(0,0,0,0.1)'
                }}
              >
                <motion.div
                  animate={{ 
                    scale: hoveredFeature === index ? 1.2 : 1,
                    rotate: hoveredFeature === index ? 5 : 0
                  }}
                  transition={{ duration: 0.3 }}
                  className="mb-6 flex justify-center"
                  style={{ color: COLORS.espresso }}
                >
                  {feature.icon}
                </motion.div>
                <h3 
                  className="text-xl font-semibold mb-4"
                  style={{ color: COLORS.espresso }}
                >
                  {feature.title}
                </h3>
                <p 
                  className="leading-relaxed"
                  style={{ color: COLORS.espresso }}
                >
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20" style={{ backgroundColor: COLORS.espresso }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to Accelerate Your Research?
            </h2>
            <p className="text-xl mb-10 max-w-2xl mx-auto" style={{ color: COLORS.beige }}>
              Join hundreds of researchers who are already saving time and discovering insights faster with CogniScope.
            </p>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                onClick={() => navigate('/auth?mode=register')}
                size="lg"
                className="px-8 py-3 text-lg shadow-2xl"
                style={{ 
                  backgroundColor: COLORS.cream, 
                  color: COLORS.espresso 
                }}
              >
                Get Started Free
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer 
        className="border-t py-12"
        style={{ 
          backgroundColor: COLORS.white,
          borderColor: COLORS.beige
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <motion.div 
            className="flex items-center justify-center space-x-2 mb-4"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <Brain className="w-6 h-6" style={{ color: COLORS.espresso }} />
            <h3 className="text-xl font-bold" style={{ color: COLORS.espresso }}>CogniScope</h3>
          </motion.div>
          <p style={{ color: COLORS.espresso }}>
            &copy; 2025 CogniScope. Powered by AI for Research Excellence.
          </p>
        </div>
      </footer>
    </div>
  );
};