import React from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  Stack,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Psychology as AIIcon,
  Dashboard as DashboardIcon,
  People as TeamIcon,
  Assignment as TaskIcon,
  TrendingUp as AnalyticsIcon,
  Notifications as NotificationIcon,
  Security as SecurityIcon,
  Speed as SpeedIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();

  const features = [
    {
      icon: <AIIcon />,
      title: 'AI-Powered Suggestions',
      description: 'Smart task assignment, deadline prediction, and priority recommendations powered by OpenAI.',
      color: 'primary'
    },
    {
      icon: <DashboardIcon />,
      title: 'Interactive Dashboard',
      description: 'Real-time insights with beautiful charts and analytics to track team performance.',
      color: 'secondary'
    },
    {
      icon: <TeamIcon />,
      title: 'Team Management',
      description: 'Manage workloads, track performance, and optimize team productivity effortlessly.',
      color: 'success'
    },
    {
      icon: <TaskIcon />,
      title: 'Smart Task Management',
      description: 'Create, assign, and track tasks with intelligent automation and workflow optimization.',
      color: 'warning'
    },
    {
      icon: <NotificationIcon />,
      title: 'Real-time Notifications',
      description: 'Stay updated with instant notifications for task updates, deadlines, and team activities.',
      color: 'info'
    },
    {
      icon: <SecurityIcon />,
      title: 'Enterprise Security',
      description: 'JWT-based authentication, role-based access control, and secure data handling.',
      color: 'error'
    }
  ];

  const benefits = [
    'Reduce project planning time by 60%',
    'Improve team productivity by 40%',
    'AI-driven decision making',
    'Real-time collaboration',
    'Advanced analytics & reporting',
    'Mobile-responsive design'
  ];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Header */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          bgcolor: alpha(theme.palette.background.paper, 0.8),
          backdropFilter: 'blur(10px)',
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              py: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ bgcolor: 'primary.main' }}>
                <AIIcon />
              </Avatar>
              <Typography variant="h6" fontWeight="bold">
                AI Project Management
              </Typography>
            </Box>
            <Stack direction="row" spacing={2}>
              <Button
                variant="outlined"
                onClick={() => navigate('/login')}
              >
                Log In
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate('/register')}
              >
                Get Started
              </Button>
            </Stack>
          </Box>
        </Container>
      </Box>

      {/* Hero Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '2.5rem', md: '3.5rem', lg: '4rem' },
              fontWeight: 'bold',
              mb: 3,
              background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            The Ultimate AI-Powered Project Management
            <Box component="span" sx={{ display: 'block', mt: 1 }}>
              <Chip
                label="OS"
                sx={{
                  fontSize: '2rem',
                  height: 'auto',
                  px: 2,
                  py: 1,
                  background: `linear-gradient(45deg, ${theme.palette.info.main}, ${theme.palette.success.main})`,
                  color: 'white',
                  fontWeight: 'bold',
                }}
              />
            </Box>
          </Typography>
          
          <Typography
            variant="h5"
            color="text.secondary"
            sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}
          >
            Stop switching between Roadmaps, Tasks, Docs, Chats, & other tools.
            Our AI unites your teams, goals, and processes.
          </Typography>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            justifyContent="center"
            sx={{ mb: 2 }}
          >
            <Button
              variant="contained"
              size="large"
              startIcon={<StarIcon />}
              onClick={() => navigate('/register')}
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
              }}
            >
              Get Started for Free
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/login')}
              sx={{ px: 4, py: 1.5, fontSize: '1.1rem' }}
            >
              Watch Demo
            </Button>
          </Stack>
          
          <Typography variant="body2" color="text.secondary">
            Free forever. No credit card needed.
          </Typography>
        </Box>

        {/* Features Grid */}
        <Grid container spacing={4} sx={{ mb: 8 }}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={6} lg={4} key={index}>
              <Card
                sx={{
                  height: '100%',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[8],
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Avatar
                    sx={{
                      bgcolor: `${feature.color}.main`,
                      mb: 2,
                      width: 56,
                      height: 56,
                    }}
                  >
                    {feature.icon}
                  </Avatar>
                  <Typography variant="h6" gutterBottom fontWeight="bold">
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Benefits Section */}
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography variant="h3" gutterBottom fontWeight="bold">
            Why Choose Our Platform?
          </Typography>
          <Grid container spacing={2} justifyContent="center" sx={{ mt: 4 }}>
            {benefits.map((benefit, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Chip
                  label={benefit}
                  variant="outlined"
                  sx={{
                    py: 2,
                    px: 1,
                    height: 'auto',
                    '& .MuiChip-label': {
                      display: 'block',
                      whiteSpace: 'normal',
                    },
                  }}
                />
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* CTA Section */}
        <Box
          sx={{
            textAlign: 'center',
            py: 8,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)}, ${alpha(theme.palette.secondary.main, 0.1)})`,
            borderRadius: 4,
          }}
        >
          <Typography variant="h3" gutterBottom fontWeight="bold">
            Ready to Transform Your Project Management?
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
            Join thousands of teams already using AI to boost their productivity
          </Typography>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            justifyContent="center"
          >
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/register')}
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
              }}
            >
              Start Free Trial
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/login')}
              sx={{ px: 4, py: 1.5, fontSize: '1.1rem' }}
            >
              Sign In
            </Button>
          </Stack>
        </Box>
      </Container>

      {/* Footer */}
      <Box
        sx={{
          bgcolor: alpha(theme.palette.background.paper, 0.8),
          borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          py: 4,
          mt: 8,
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <AIIcon />
                </Avatar>
                <Typography variant="h6" fontWeight="bold">
                  AI Project Management
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                The ultimate AI-powered project management solution for modern teams.
                Boost productivity, streamline workflows, and make data-driven decisions.
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Features
              </Typography>
              <Stack spacing={1}>
                <Typography variant="body2" color="text.secondary">
                  • AI Task Assignment
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • Smart Analytics
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • Team Collaboration
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • Real-time Notifications
                </Typography>
              </Stack>
            </Grid>
          </Grid>
          <Box sx={{ textAlign: 'center', mt: 4, pt: 4, borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}>
            <Typography variant="body2" color="text.secondary">
              © 2024 AI Project Management. Built with ❤️ using React, Node.js, MongoDB, and OpenAI.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;