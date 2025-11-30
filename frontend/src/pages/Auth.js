import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain, Loader2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, register, user, loading: authLoading } = useAuth();
  const [mode, setMode] = useState(searchParams.get('mode') || 'login');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Basic validation
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (mode === 'register' && !formData.name) {
      toast.error('Please enter your name');
      setLoading(false);
      return;
    }

    if (mode === 'register' && formData.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      let result;
      if (mode === 'login') {
        result = await login(formData.email, formData.password);
      } else {
        result = await register(formData.name, formData.email, formData.password);
      }

      if (result.success) {
        toast.success(mode === 'login' ? 'Welcome back!' : 'Account created successfully!');
        navigate('/dashboard');
      } else {
        toast.error(result.error || `Authentication failed. Please try again.`);
      }
    } catch (error) {
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Demo login for testing
  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      const result = await login('demo@example.com', 'password');
      if (result.success) {
        toast.success('Welcome to CogniScope!');
        navigate('/dashboard');
      } else {
        toast.error('Demo login failed. Please try manual registration.');
      }
    } catch (error) {
      toast.error('Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FFF9E8' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          >
            <Brain className="w-12 h-12" style={{ color: '#2C1A13' }} />
          </motion.div>
          <p className="mt-4" style={{ color: '#4B2E2F' }}>Loading...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-8"
      style={{ backgroundColor: '#FFF9E8' }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card
          className="slide-up"
          style={{
            backgroundColor: '#FFFFFF',
            borderColor: '#D4C5B9'
          }}
        >
          <CardHeader className="text-center">
            <motion.div 
              className="flex justify-center mb-4"
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
            >
              <Brain className="w-12 h-12" style={{ color: '#2C1A13' }} />
            </motion.div>
            <CardTitle
              className="text-3xl font-bold"
              style={{ color: '#2C1A13' }}
            >
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </CardTitle>
            <CardDescription style={{ color: '#4B2E2F' }}>
              {mode === 'login'
                ? 'Sign in to continue your research'
                : 'Start your literature review journey'}
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <motion.form 
              onSubmit={handleSubmit} 
              className="space-y-4"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {mode === 'register' && (
                <motion.div variants={itemVariants}>
                  <Label htmlFor="name" style={{ color: '#4B2E2F' }}>Full Name *</Label>
                  <Input
                    data-testid="auth-name-input"
                    id="name"
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    style={{
                      borderColor: '#D4C5B9',
                      backgroundColor: '#FFF9E8'
                    }}
                  />
                </motion.div>
              )}
              
              <motion.div variants={itemVariants}>
                <Label htmlFor="email" style={{ color: '#4B2E2F' }}>Email Address *</Label>
                <Input
                  data-testid="auth-email-input"
                  id="email"
                  type="email"
                  required
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{
                    borderColor: '#D4C5B9',
                    backgroundColor: '#FFF9E8'
                  }}
                />
              </motion.div>
              
              <motion.div variants={itemVariants} className="relative">
                <Label htmlFor="password" style={{ color: '#4B2E2F' }}>Password *</Label>
                <div className="relative">
                  <Input
                    data-testid="auth-password-input"
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    style={{
                      borderColor: '#D4C5B9',
                      backgroundColor: '#FFF9E8'
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ color: '#4B2E2F' }}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {mode === 'register' && (
                  <p className="text-xs mt-1" style={{ color: '#4B2E2F' }}>
                    Password must be at least 6 characters long
                  </p>
                )}
              </motion.div>

              <motion.div variants={itemVariants}>
                <Button
                  data-testid="auth-submit-btn"
                  type="submit"
                  className="w-full relative overflow-hidden"
                  disabled={loading}
                  style={{
                    backgroundColor: '#2C1A13',
                    color: '#FFF9E8'
                  }}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {mode === 'login' ? 'Signing In...' : 'Creating Account...'}
                    </>
                  ) : (
                    mode === 'login' ? 'Sign In' : 'Create Account'
                  )}
                </Button>
              </motion.div>

              {/* Demo Login Button */}
              {mode === 'login' && (
                <motion.div variants={itemVariants}>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={handleDemoLogin}
                    disabled={loading}
                    style={{
                      borderColor: '#D4C5B9',
                      color: '#4B2E2F',
                      backgroundColor: 'transparent'
                    }}
                  >
                    Try Demo Account
                  </Button>
                </motion.div>
              )}
            </motion.form>

            <motion.div 
              className="mt-4 text-center"
              variants={itemVariants}
            >
              <button
                data-testid="auth-toggle-btn"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login');
                  setFormData({ name: '', email: '', password: '' });
                }}
                className="text-sm hover:underline transition-all"
                style={{ color: '#4B2E2F' }}
                disabled={loading}
              >
                {mode === 'login'
                  ? "Don't have an account? Sign up"
                  : 'Already have an account? Sign in'}
              </button>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};