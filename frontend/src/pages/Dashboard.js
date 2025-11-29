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
import { Brain, Plus, FolderOpen, LogOut, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });

  useEffect(() => {
    if (!user) {
      navigate('/auth?mode=login');
      return;
    }
    loadProjects();
  }, [user, navigate]);

  const loadProjects = async () => {
    try {
      const data = await projectsAPI.getAll();
      setProjects(data);
    } catch (error) {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async () => {
    if (!newProject.name.trim()) {
      toast.error('Project name is required');
      return;
    }

    try {
      await projectsAPI.create(newProject);
      toast.success('Project created successfully');
      setDialogOpen(false);
      setNewProject({ name: '', description: '' });
      loadProjects();
    } catch (error) {
      toast.error('Failed to create project');
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    
    try {
      await projectsAPI.delete(projectId);
      toast.success('Project deleted');
      loadProjects();
    } catch (error) {
      toast.error('Failed to delete project');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FFF9E8' }}>
      {/* Navbar */}
      <nav className="border-b" style={{ borderColor: '#D4C5B9', backgroundColor: '#FFFFFF' }}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Brain className="w-8 h-8" style={{ color: '#2C1A13' }} />
            <h1 className="text-2xl font-bold" style={{ color: '#2C1A13' }}>CogniScope</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span style={{ color: '#4B2E2F' }}>Welcome, {user?.name}</span>
            <Button
              data-testid="dashboard-logout-btn"
              variant="ghost"
              onClick={handleLogout}
              style={{ color: '#4B2E2F' }}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-4xl font-bold" style={{ color: '#2C1A13' }}>Your Projects</h2>
            <p className="mt-2" style={{ color: '#4B2E2F' }}>Manage your research projects</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                data-testid="create-project-btn"
                className="hover-lift"
                style={{
                  backgroundColor: '#2C1A13',
                  color: '#FFF9E8'
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                New Project
              </Button>
            </DialogTrigger>
            <DialogContent style={{ backgroundColor: '#FFFFFF', borderColor: '#D4C5B9' }}>
              <DialogHeader>
                <DialogTitle style={{ color: '#2C1A13' }}>Create New Project</DialogTitle>
                <DialogDescription style={{ color: '#4B2E2F' }}>
                  Start a new research literature review project
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="project-name" style={{ color: '#4B2E2F' }}>Project Name</Label>
                  <Input
                    data-testid="project-name-input"
                    id="project-name"
                    value={newProject.name}
                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    style={{ borderColor: '#D4C5B9', backgroundColor: '#FFF9E8' }}
                  />
                </div>
                <div>
                  <Label htmlFor="project-desc" style={{ color: '#4B2E2F' }}>Description (Optional)</Label>
                  <Textarea
                    data-testid="project-desc-input"
                    id="project-desc"
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    style={{ borderColor: '#D4C5B9', backgroundColor: '#FFF9E8' }}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  data-testid="create-project-submit-btn"
                  onClick={handleCreateProject}
                  style={{ backgroundColor: '#2C1A13', color: '#FFF9E8' }}
                >
                  Create Project
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <p style={{ color: '#4B2E2F' }}>Loading projects...</p>
          </div>
        ) : projects.length === 0 ? (
          <Card style={{ backgroundColor: '#FFFFFF', borderColor: '#D4C5B9' }}>
            <CardContent className="py-20 text-center">
              <FolderOpen className="w-16 h-16 mx-auto mb-4" style={{ color: '#4B2E2F' }} />
              <p className="text-lg" style={{ color: '#4B2E2F' }}>No projects yet</p>
              <p className="mt-2" style={{ color: '#4B2E2F' }}>Create your first project to get started</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card
                  className="hover-lift cursor-pointer"
                  style={{ backgroundColor: '#FFFFFF', borderColor: '#D4C5B9' }}
                  onClick={() => navigate(`/projects/${project.id}`)}
                  data-testid={`project-card-${project.id}`}
                >
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle style={{ color: '#2C1A13' }}>{project.name}</CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteProject(project.id);
                        }}
                        data-testid={`delete-project-${project.id}`}
                      >
                        <Trash2 className="w-4 h-4" style={{ color: '#4B2E2F' }} />
                      </Button>
                    </div>
                    <CardDescription style={{ color: '#4B2E2F' }}>
                      {project.description || 'No description'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm" style={{ color: '#4B2E2F' }}>
                      Created {new Date(project.created_at).toLocaleDateString()}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};