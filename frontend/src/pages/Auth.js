import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain } from 'lucide-react';
import { toast } from 'sonner';

export const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, register, user } = useAuth();
  const [mode, setMode] = useState(searchParams.get('mode') || 'login');
  const [loading, setLoading] = useState(false);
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

    let result;
    if (mode === 'login') {
      result = await login(formData.email, formData.password);
    } else {
      result = await register(formData.name, formData.email, formData.password);
    }

    setLoading(false);

    if (result.success) {
      toast.success(mode === 'login' ? 'Welcome back!' : 'Account created successfully!');
      navigate('/dashboard');
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: '#FFF9E8' }}
    >
      <Card
        className="w-full max-w-md slide-up"
        style={{
          backgroundColor: '#FFFFFF',
          borderColor: '#D4C5B9'
        }}
      >
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Brain className="w-12 h-12" style={{ color: '#2C1A13' }} />
          </div>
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
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <Label htmlFor="name" style={{ color: '#4B2E2F' }}>Name</Label>
                <Input
                  data-testid="auth-name-input"
                  id="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{
                    borderColor: '#D4C5B9',
                    backgroundColor: '#FFF9E8'
                  }}
                />
              </div>
            )}
            <div>
              <Label htmlFor="email" style={{ color: '#4B2E2F' }}>Email</Label>
              <Input
                data-testid="auth-email-input"
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                style={{
                  borderColor: '#D4C5B9',
                  backgroundColor: '#FFF9E8'
                }}
              />
            </div>
            <div>
              <Label htmlFor="password" style={{ color: '#4B2E2F' }}>Password</Label>
              <Input
                data-testid="auth-password-input"
                id="password"
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                style={{
                  borderColor: '#D4C5B9',
                  backgroundColor: '#FFF9E8'
                }}
              />
            </div>
            <Button
              data-testid="auth-submit-btn"
              type="submit"
              className="w-full"
              disabled={loading}
              style={{
                backgroundColor: '#2C1A13',
                color: '#FFF9E8'
              }}
            >
              {loading ? 'Please wait...' : (mode === 'login' ? 'Sign In' : 'Create Account')}
            </Button>
          </form>
          <div className="mt-4 text-center">
            <button
              data-testid="auth-toggle-btn"
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              className="text-sm"
              style={{ color: '#4B2E2F' }}
            >
              {mode === 'login'
                ? "Don't have an account? Sign up"
                : 'Already have an account? Sign in'}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};