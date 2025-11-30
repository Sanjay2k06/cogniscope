import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { projectsAPI } from '@/utils/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Brain, Plus, FolderOpen, LogOut, Trash2, Globe, Lock, Users, Search, Filter, BarChart3, Calendar, Clock, Sparkles, X, Rocket } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const COLORS = {
  cream: '#FFF9E8',
  white: '#FFFFFF',
  beige: '#D4C5B9',
  espresso: '#2C1A13',
  lightBeige: '#E8DED1',
  darkBeige: '#B8A99A'
};

export const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [newProject, setNewProject] = useState({ 
    name: '', 
    description: '',
    isPublic: false 
  });
  const [isCreating, setIsCreating] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });

  useEffect(() => {
    if (!user) {
      navigate('/auth?mode=login');
      return;
    }
    loadProjects();
  }, [user, navigate]);

  useEffect(() => {
    filterProjects();
  }, [projects, searchQuery, filter]);

  const loadProjects = async () => {
    try {
      const data = await projectsAPI.getAll();
      setProjects(Array.isArray(data) ? data : []);
    } catch (error) {
      showNotification('Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filterProjects = () => {
    let filtered = Array.isArray(projects) ? projects : [];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(project =>
        project?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project?.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Visibility filter
    if (filter === 'public') {
      filtered = filtered.filter(project => project?.isPublic);
    } else if (filter === 'private') {
      filtered = filtered.filter(project => !project?.isPublic);
    }

    setFilteredProjects(filtered);
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    
    // Auto hide after 4 seconds
    setTimeout(() => {
      setNotification(prev => ({ ...prev, show: false }));
    }, 4000);
  };

  const handleCreateProject = async (e) => {
    if (e) {
      e.preventDefault();
    }
    
    if (!newProject.name.trim()) {
      showNotification('Project name is required', 'error');
      return;
    }

    setIsCreating(true);
    try {
      await projectsAPI.create(newProject);
      showNotification('Project created successfully! 🎉');
      setDialogOpen(false);
      setNewProject({ name: '', description: '', isPublic: false });
      setTimeout(() => {
        loadProjects();
      }, 500);
    } catch (error) {
      showNotification('Failed to create project', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteProject = async (projectId, projectName) => {
    if (!window.confirm(`Are you sure you want to delete "${projectName}"? This action cannot be undone.`)) return;
    
    try {
      await projectsAPI.delete(projectId);
      showNotification('Project deleted successfully');
      loadProjects();
    } catch (error) {
      showNotification('Failed to delete project', 'error');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    showNotification('Logged out successfully');
  };

  const getProjectStats = () => {
    const total = Array.isArray(projects) ? projects.length : 0;
    const publicCount = Array.isArray(projects) ? projects.filter(p => p?.isPublic).length : 0;
    const privateCount = total - publicCount;
    const recentCount = Array.isArray(projects) ? projects.filter(p => {
      if (!p?.created_at) return false;
      const projectDate = new Date(p.created_at);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return projectDate > weekAgo;
    }).length : 0;

    return { total, publicCount, privateCount, recentCount };
  };

  const stats = getProjectStats();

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
        type: "spring",
        stiffness: 100
      }
    }
  };

  const cardHoverVariants = {
    rest: { 
      scale: 1,
      y: 0,
    },
    hover: { 
      scale: 1.02,
      y: -4,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25
      }
    }
  };

  const notificationVariants = {
    hidden: { opacity: 0, y: 100, scale: 0.8 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { type: "spring", stiffness: 300, damping: 25 }
    },
    exit: { 
      opacity: 0, 
      y: 100, 
      scale: 0.8,
      transition: { duration: 0.3 }
    }
  };

  const buttonGlowVariants = {
    initial: {
      boxShadow: "0 4px 14px 0 rgba(44, 26, 19, 0.3)",
    },
    hover: {
      boxShadow: [
        "0 4px 14px 0 rgba(44, 26, 19, 0.3)",
        "0 6px 20px 0 rgba(44, 26, 19, 0.4)",
        "0 8px 25px 0 rgba(44, 26, 19, 0.5)",
        "0 6px 20px 0 rgba(44, 26, 19, 0.4)",
        "0 4px 14px 0 rgba(44, 26, 19, 0.3)"
      ],
      scale: 1.05,
      transition: {
        boxShadow: {
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        },
        scale: {
          type: "spring",
          stiffness: 400,
          damping: 25
        }
      }
    },
    tap: {
      scale: 0.95,
      boxShadow: "0 2px 8px 0 rgba(44, 26, 19, 0.4)"
    }
  };

  return (
    <motion.div 
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: COLORS.cream }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Transparent Navbar */}
      <motion.nav 
        className="border-b sticky top-0 z-50 backdrop-blur-md bg-transparent shadow-sm flex-shrink-0"
        style={{ 
          borderColor: `${COLORS.beige}40` // More transparent border
        }}
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
          <div className="flex justify-between items-center">
            <motion.div 
              className="flex items-center space-x-3 cursor-pointer group"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/')}
            >
              <div className="relative">
                <motion.div
                  whileHover={{ rotate: 15 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Brain style={{ color: COLORS.espresso }} className="w-8 h-8 sm:w-10 sm:h-10" />
                </motion.div>
                <motion.div
                  className="absolute -top-1 -right-1"
                  animate={{ rotate: [0, 20, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Sparkles className="w-4 h-4" style={{ color: COLORS.darkBeige }} />
                </motion.div>
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-[#2C1A13] to-[#4A3329] bg-clip-text text-transparent">
                  CogniScope
                </h1>
                <p className="text-xs hidden sm:block" style={{ color: COLORS.espresso }}>Research Intelligence Platform</p>
              </div>
            </motion.div>
            
            <div className="flex items-center space-x-3">
              <div 
                className="hidden sm:flex items-center space-x-2 px-3 py-1 rounded-full backdrop-blur-sm"
                style={{ 
                  backgroundColor: `${COLORS.lightBeige}80`, // More transparent
                  border: `1px solid ${COLORS.beige}40`
                }}
              >
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium" style={{ color: COLORS.espresso }}>Welcome, {user?.name}</span>
              </div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  data-testid="dashboard-logout-btn"
                  variant="ghost"
                  onClick={handleLogout}
                  className="flex items-center space-x-2 backdrop-blur-sm"
                  style={{ 
                    color: COLORS.espresso, 
                    backgroundColor: `${COLORS.lightBeige}40`,
                    border: `1px solid ${COLORS.beige}30`
                  }}
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full">
        {/* Header Section */}
        <motion.div 
          className="mb-8 sm:mb-12 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <motion.h1 
            className="text-3xl sm:text-5xl font-bold mb-4 bg-gradient-to-r from-[#2C1A13] to-[#4A3329] bg-clip-text text-transparent"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            Research Dashboard
          </motion.h1>
          <motion.p 
            className="text-lg sm:text-xl max-w-2xl mx-auto"
            style={{ color: COLORS.espresso }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            Manage your research projects, collaborate with peers, and accelerate your discoveries
          </motion.p>
        </motion.div>

        {/* Stats Cards */}
        {!loading && projects.length > 0 && (
          <motion.div 
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-8"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={itemVariants}>
              <Card 
                className="backdrop-blur-sm hover:border-gray-300 transition-colors h-full"
                style={{ 
                  backgroundColor: `${COLORS.white}CC`,
                  borderColor: COLORS.beige 
                }}
              >
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium" style={{ color: COLORS.espresso }}>Total Projects</p>
                      <p className="text-2xl sm:text-3xl font-bold" style={{ color: COLORS.espresso }}>{stats.total}</p>
                    </div>
                    <div className="p-3 rounded-xl" style={{ backgroundColor: COLORS.lightBeige }}>
                      <FolderOpen style={{ color: COLORS.espresso }} className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card 
                className="backdrop-blur-sm hover:border-gray-300 transition-colors h-full"
                style={{ 
                  backgroundColor: `${COLORS.white}CC`,
                  borderColor: COLORS.beige 
                }}
              >
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium" style={{ color: COLORS.espresso }}>Public</p>
                      <p className="text-2xl sm:text-3xl font-bold" style={{ color: COLORS.espresso }}>{stats.publicCount}</p>
                    </div>
                    <div className="p-3 rounded-xl" style={{ backgroundColor: COLORS.lightBeige }}>
                      <Globe style={{ color: COLORS.espresso }} className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card 
                className="backdrop-blur-sm hover:border-gray-300 transition-colors h-full"
                style={{ 
                  backgroundColor: `${COLORS.white}CC`,
                  borderColor: COLORS.beige 
                }}
              >
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium" style={{ color: COLORS.espresso }}>Private</p>
                      <p className="text-2xl sm:text-3xl font-bold" style={{ color: COLORS.espresso }}>{stats.privateCount}</p>
                    </div>
                    <div className="p-3 rounded-xl" style={{ backgroundColor: COLORS.lightBeige }}>
                      <Lock style={{ color: COLORS.espresso }} className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card 
                className="backdrop-blur-sm hover:border-gray-300 transition-colors h-full"
                style={{ 
                  backgroundColor: `${COLORS.white}CC`,
                  borderColor: COLORS.beige 
                }}
              >
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium" style={{ color: COLORS.espresso }}>This Week</p>
                      <p className="text-2xl sm:text-3xl font-bold" style={{ color: COLORS.espresso }}>{stats.recentCount}</p>
                    </div>
                    <div className="p-3 rounded-xl" style={{ backgroundColor: COLORS.lightBeige }}>
                      <Calendar style={{ color: COLORS.espresso }} className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}

        {/* Action Bar */}
        <motion.div 
          className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center mb-8 p-6 backdrop-blur-sm rounded-2xl border shadow-sm"
          style={{ 
            backgroundColor: `${COLORS.white}99`,
            borderColor: COLORS.beige 
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            {/* Search Bar */}
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: COLORS.darkBeige }} />
              <Input
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 focus:border-gray-400 transition-colors w-full sm:w-64"
                style={{ 
                  backgroundColor: COLORS.white,
                  borderColor: COLORS.beige 
                }}
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                onClick={() => setFilter('all')}
                style={filter === 'all' ? 
                  { backgroundColor: COLORS.espresso, color: COLORS.white, borderColor: COLORS.espresso } : 
                  { borderColor: COLORS.beige, color: COLORS.espresso, backgroundColor: 'transparent' }
                }
                className="transition-all hover:opacity-90"
              >
                <Filter className="w-4 h-4 mr-2" />
                All
              </Button>
              <Button
                variant={filter === 'public' ? 'default' : 'outline'}
                onClick={() => setFilter('public')}
                style={filter === 'public' ? 
                  { backgroundColor: COLORS.espresso, color: COLORS.white, borderColor: COLORS.espresso } : 
                  { borderColor: COLORS.beige, color: COLORS.espresso, backgroundColor: 'transparent' }
                }
                className="transition-all hover:opacity-90"
              >
                <Globe className="w-4 h-4 mr-2" />
                Public
              </Button>
              <Button
                variant={filter === 'private' ? 'default' : 'outline'}
                onClick={() => setFilter('private')}
                style={filter === 'private' ? 
                  { backgroundColor: COLORS.espresso, color: COLORS.white, borderColor: COLORS.espresso } : 
                  { borderColor: COLORS.beige, color: COLORS.espresso, backgroundColor: 'transparent' }
                }
                className="transition-all hover:opacity-90"
              >
                <Lock className="w-4 h-4 mr-2" />
                Private
              </Button>
            </div>
          </div>

          {/* Create Project Button - Enhanced */}
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <motion.div
                variants={buttonGlowVariants}
                initial="initial"
                whileHover="hover"
                whileTap="tap"
                className="w-full lg:w-auto relative"
              >
                {/* Animated background glow */}
                <motion.div
                  className="absolute inset-0 rounded-lg blur-md opacity-50"
                  style={{ backgroundColor: COLORS.espresso }}
                  animate={{
                    opacity: [0.3, 0.6, 0.3],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
                
                <Button
                  data-testid="create-project-btn"
                  className="w-full lg:w-auto text-white relative overflow-hidden group px-6 py-3 text-base font-semibold"
                  style={{ 
                    backgroundColor: COLORS.espresso,
                    backgroundImage: `linear-gradient(135deg, ${COLORS.espresso} 0%, #4A3329 50%, ${COLORS.espresso} 100%)`,
                    backgroundSize: '200% 200%',
                    border: `2px solid ${COLORS.espresso}`
                  }}
                  onClick={() => setDialogOpen(true)}
                >
                  {/* Shine effect */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
                    initial={{ x: '-100%' }}
                    whileHover={{ x: '200%' }}
                    transition={{ duration: 0.8, ease: "easeInOut" }}
                  />
                  
                  <motion.div
                    className="flex items-center space-x-2 relative z-10"
                    whileHover={{ scale: 1.05 }}
                  >
                    <Rocket className="w-5 h-5" />
                    <Plus className="w-5 h-5" />
                    <span className="font-bold">New Project</span>
                  </motion.div>
                </Button>
              </motion.div>
            </DialogTrigger>
            <DialogContent 
              className="max-w-md sm:max-w-lg rounded-2xl"
              style={{ 
                backgroundColor: COLORS.white,
                borderColor: COLORS.beige 
              }}
            >
              <DialogHeader>
                <DialogTitle className="text-xl" style={{ color: COLORS.espresso }}>Create New Project</DialogTitle>
                <DialogDescription style={{ color: COLORS.espresso }}>
                  Start a new research literature review project
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateProject}>
                <div className="space-y-4 py-4">
                  <div>
                    <Label htmlFor="project-name" className="font-medium" style={{ color: COLORS.espresso }}>Project Name *</Label>
                    <Input
                      data-testid="project-name-input"
                      id="project-name"
                      value={newProject.name}
                      onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                      className="focus:border-gray-400 transition-colors mt-2"
                      style={{ 
                        backgroundColor: COLORS.lightBeige,
                        borderColor: COLORS.beige 
                      }}
                      placeholder="Enter project name..."
                    />
                  </div>
                  <div>
                    <Label htmlFor="project-desc" className="font-medium" style={{ color: COLORS.espresso }}>Description (Optional)</Label>
                    <Textarea
                      data-testid="project-desc-input"
                      id="project-desc"
                      value={newProject.description}
                      onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                      className="focus:border-gray-400 transition-colors mt-2 min-h-[100px]"
                      style={{ 
                        backgroundColor: COLORS.lightBeige,
                        borderColor: COLORS.beige 
                      }}
                      placeholder="Describe your project..."
                    />
                  </div>
                  <div 
                    className="p-4 rounded-xl border"
                    style={{ 
                      background: `linear-gradient(to right, ${COLORS.lightBeige}, ${COLORS.cream})`,
                      borderColor: COLORS.beige 
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="p-2 rounded-lg"
                          style={{ backgroundColor: COLORS.lightBeige }}
                        >
                          {newProject.isPublic ? 
                            <Globe style={{ color: COLORS.espresso }} className="w-5 h-5" /> : 
                            <Lock style={{ color: COLORS.espresso }} className="w-5 h-5" />
                          }
                        </div>
                        <div>
                          <Label className="font-semibold" style={{ color: COLORS.espresso }}>
                            {newProject.isPublic ? 'Public Project' : 'Private Project'}
                          </Label>
                          <p className="text-sm" style={{ color: COLORS.espresso }}>
                            {newProject.isPublic ? 
                              'Anyone can view this project' : 
                              'Only you can access this project'
                            }
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={newProject.isPublic}
                        onCheckedChange={(checked) => setNewProject({ ...newProject, isPublic: checked })}
                        style={{ 
                          backgroundColor: newProject.isPublic ? COLORS.espresso : COLORS.darkBeige
                        }}
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full"
                  >
                    <Button
                      type="submit"
                      data-testid="create-project-submit-btn"
                      disabled={isCreating || !newProject.name.trim()}
                      className="w-full text-white transition-all duration-300 disabled:from-gray-400 disabled:to-gray-500 relative overflow-hidden group"
                      style={!isCreating && newProject.name.trim() ? 
                        { 
                          background: `linear-gradient(135deg, ${COLORS.espresso}, #4A3329)`,
                          border: `2px solid ${COLORS.espresso}`
                        } : {}
                      }
                    >
                      {/* Shine effect for submit button */}
                      {!isCreating && newProject.name.trim() && (
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
                          initial={{ x: '-100%' }}
                          whileHover={{ x: '200%' }}
                          transition={{ duration: 0.8, ease: "easeInOut" }}
                        />
                      )}
                      
                      <div className="relative z-10 flex items-center justify-center space-x-2">
                        {isCreating ? (
                          <>
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                              className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                            />
                            <span>Creating Project...</span>
                          </>
                        ) : (
                          <>
                            <Rocket className="w-4 h-4" />
                            <span className="font-semibold">Create Project</span>
                          </>
                        )}
                      </div>
                    </Button>
                  </motion.div>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </motion.div>

        {/* Projects Grid */}
        {loading ? (
          <motion.div 
            className="text-center py-16 sm:py-24"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              animate={{ rotate: 360, scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-16 h-16 border-4 rounded-full mx-auto mb-6"
              style={{ 
                borderColor: COLORS.beige,
                borderTopColor: COLORS.espresso 
              }}
            />
            <p className="text-lg font-medium" style={{ color: COLORS.espresso }}>Loading your projects...</p>
            <p className="mt-2" style={{ color: COLORS.espresso }}>Getting everything ready for you</p>
          </motion.div>
        ) : filteredProjects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="text-center py-16 sm:py-24"
          >
            <motion.div
              animate={{ 
                y: [0, -10, 0],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ 
                duration: 4, 
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="w-24 h-24 mx-auto mb-6 rounded-3xl flex items-center justify-center"
              style={{ 
                background: `linear-gradient(to bottom right, ${COLORS.lightBeige}, ${COLORS.cream})`
              }}
            >
              <FolderOpen className="w-12 h-12" style={{ color: COLORS.darkBeige }} />
            </motion.div>
            <h3 className="text-2xl font-bold mb-3" style={{ color: COLORS.espresso }}>
              {projects.length === 0 ? 'No Projects Yet' : 'No Projects Found'}
            </h3>
            <p className="max-w-md mx-auto mb-8" style={{ color: COLORS.espresso }}>
              {projects.length === 0 
                ? 'Start your research journey by creating your first project. Organize your literature reviews and collaborate with peers.'
                : 'No projects match your search criteria. Try adjusting your filters or search terms.'
              }
            </p>
            <motion.div
              variants={buttonGlowVariants}
              initial="initial"
              whileHover="hover"
              whileTap="tap"
              className="inline-block relative"
            >
              {/* Animated background glow */}
              <motion.div
                className="absolute inset-0 rounded-lg blur-md opacity-50"
                style={{ backgroundColor: COLORS.espresso }}
                animate={{
                  opacity: [0.3, 0.6, 0.3],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              
              <Button
                onClick={() => setDialogOpen(true)}
                className="text-white shadow-lg px-8 py-4 text-lg font-semibold relative overflow-hidden group"
                style={{ 
                  backgroundColor: COLORS.espresso,
                  backgroundImage: `linear-gradient(135deg, ${COLORS.espresso} 0%, #4A3329 50%, ${COLORS.espresso} 100%)`,
                  backgroundSize: '200% 200%',
                  border: `2px solid ${COLORS.espresso}`
                }}
              >
                {/* Shine effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
                  initial={{ x: '-100%' }}
                  whileHover={{ x: '200%' }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                />
                
                <div className="flex items-center space-x-2 relative z-10">
                  <Rocket className="w-6 h-6" />
                  <Plus className="w-6 h-6" />
                  <span className="font-bold">Create Your First Project</span>
                </div>
              </Button>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 auto-rows-fr"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <AnimatePresence>
              {filteredProjects.map((project, index) => (
                <motion.div
                  key={project.id}
                  variants={itemVariants}
                  layout
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.3 } }}
                  transition={{ delay: index * 0.1 }}
                  className="flex"
                >
                  <motion.div
                    variants={cardHoverVariants}
                    initial="rest"
                    whileHover="hover"
                    whileTap={{ scale: 0.98 }}
                    className="flex-1"
                  >
                    <Card
                      className="cursor-pointer transition-all duration-300 h-full backdrop-blur-sm hover:shadow-xl group flex flex-col"
                      style={{ 
                        backgroundColor: `${COLORS.white}CC`,
                        borderColor: COLORS.beige 
                      }}
                      onClick={() => navigate(`/projects/${project.id}`)}
                      data-testid={`project-card-${project.id}`}
                    >
                      <CardHeader className="pb-4 flex-shrink-0">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center space-x-2 max-w-[70%]">
                            <CardTitle 
                              className="truncate text-lg font-bold transition-colors"
                              style={{ color: COLORS.espresso }}
                              title={project.name}
                            >
                              {project.name}
                            </CardTitle>
                            <Badge 
                              variant={project.isPublic ? "default" : "secondary"}
                              style={{ 
                                backgroundColor: COLORS.lightBeige,
                                color: COLORS.espresso
                              }}
                            >
                              {project.isPublic ? 
                                <Globe className="w-3 h-3 mr-1" /> : 
                                <Lock className="w-3 h-3 mr-1" />
                              }
                              {project.isPublic ? 'Public' : 'Private'}
                            </Badge>
                          </div>
                          <motion.div
                            whileHover={{ scale: 1.1, color: "#DC2626" }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteProject(project.id, project.name);
                              }}
                              data-testid={`delete-project-${project.id}`}
                              className="transition-colors"
                              style={{ 
                                color: COLORS.darkBeige,
                                backgroundColor: 'transparent'
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </motion.div>
                        </div>
                        <CardDescription 
                          className="line-clamp-3 transition-colors min-h-[60px]"
                          style={{ color: COLORS.espresso }}
                        >
                          {project.description || 'No description provided. Click to add more details about your research project.'}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex-shrink-0 mt-auto">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center space-x-4" style={{ color: COLORS.espresso }}>
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-4 h-4" />
                              <span>{new Date(project.created_at).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4" />
                              <span>{new Date(project.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                          </div>
                          <motion.div
                            whileHover={{ scale: 1.05 }}
                            className="transition-colors"
                            style={{ color: COLORS.darkBeige }}
                          >
                            <BarChart3 className="w-4 h-4" />
                          </motion.div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Quick Tips Section for Empty Space */}
        {!loading && filteredProjects.length > 0 && filteredProjects.length < 4 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <Card style={{ 
              background: `linear-gradient(to bottom right, ${COLORS.lightBeige}, ${COLORS.cream})`,
              borderColor: COLORS.beige 
            }}>
              <CardContent className="p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="p-2 rounded-lg" style={{ backgroundColor: COLORS.lightBeige }}>
                    <Users className="w-5 h-5" style={{ color: COLORS.espresso }} />
                  </div>
                  <h4 className="font-semibold" style={{ color: COLORS.espresso }}>Collaborate</h4>
                </div>
                <p className="text-sm" style={{ color: COLORS.espresso }}>Invite team members to work together on research projects</p>
              </CardContent>
            </Card>

            <Card style={{ 
              background: `linear-gradient(to bottom right, ${COLORS.lightBeige}, ${COLORS.cream})`,
              borderColor: COLORS.beige 
            }}>
              <CardContent className="p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="p-2 rounded-lg" style={{ backgroundColor: COLORS.lightBeige }}>
                    <BarChart3 className="w-5 h-5" style={{ color: COLORS.espresso }} />
                  </div>
                  <h4 className="font-semibold" style={{ color: COLORS.espresso }}>Analyze</h4>
                </div>
                <p className="text-sm" style={{ color: COLORS.espresso }}>Use advanced analytics to gain insights from your research data</p>
              </CardContent>
            </Card>

            <Card style={{ 
              background: `linear-gradient(to bottom right, ${COLORS.lightBeige}, ${COLORS.cream})`,
              borderColor: COLORS.beige 
            }}>
              <CardContent className="p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="p-2 rounded-lg" style={{ backgroundColor: COLORS.lightBeige }}>
                    <Sparkles className="w-5 h-5" style={{ color: COLORS.espresso }} />
                  </div>
                  <h4 className="font-semibold" style={{ color: COLORS.espresso }}>Discover</h4>
                </div>
                <p className="text-sm" style={{ color: COLORS.espresso }}>Find patterns and connections across your research projects</p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>

      {/* Footer Section */}
      <footer 
        className="border-t py-4 mt-auto"
        style={{ 
          backgroundColor: COLORS.white,
          borderColor: COLORS.beige 
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Brain style={{ color: COLORS.espresso }} className="w-5 h-5" />
              <span className="text-sm" style={{ color: COLORS.espresso }}>
                CogniScope Research Platform
              </span>
            </div>
            <div className="text-sm" style={{ color: COLORS.espresso }}>
              © 2024 All rights reserved
            </div>
          </div>
        </div>
      </footer>

      {/* Footer Notification - Now at the bottom of the page */}
      <AnimatePresence>
        {notification.show && (
          <motion.div
            variants={notificationVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`fixed bottom-20 left-1/2 transform -translate-x-1/2 z-50 px-6 py-4 rounded-xl shadow-2xl border-2 backdrop-blur-sm max-w-md w-full mx-4 ${
              notification.type === 'error' 
                ? 'bg-red-50 border-red-200 text-red-800' 
                : 'bg-green-50 border-green-200 text-green-800'
            }`}
            style={{
              bottom: '80px' // Position above the footer
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  notification.type === 'error' ? 'bg-red-100' : 'bg-green-100'
                }`}>
                  {notification.type === 'error' ? '⚠️' : '✅'}
                </div>
                <span className="font-semibold">{notification.message}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setNotification(prev => ({ ...prev, show: false }))}
                className={`hover:bg-opacity-20 ${
                  notification.type === 'error' ? 'text-red-600 hover:bg-red-100' : 'text-green-600 hover:bg-green-100'
                }`}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};