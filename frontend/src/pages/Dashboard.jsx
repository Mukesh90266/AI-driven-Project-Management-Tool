import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Chip,
  Button,
  LinearProgress,
} from '@mui/material';
import {
  Assignment as TaskIcon,
  Schedule as DeadlineIcon,
  TrendingUp as TrendingIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import { useQuery } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

import { userService } from '../services/userService';
import { taskService } from '../services/taskService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import StatusChip from '../components/common/StatusChip';
import PriorityChip from '../components/common/PriorityChip';
import SmartInsightsPanel from '../components/AI/SmartInsightsPanel';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const Dashboard = () => {
  const navigate = useNavigate();

  const { data: dashboardData, isLoading: dashboardLoading, error: dashboardError } = useQuery(
    'userDashboard',
    userService.getUserDashboard
  );

  const { data: teamData, isLoading: teamLoading } = useQuery(
    'teamDashboard',
    userService.getTeamDashboard
  );

  const { data: taskStats } = useQuery(
    'taskStats',
    taskService.getTaskStats
  );

  if (dashboardLoading) {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  if (dashboardError) {
    return <ErrorMessage message="Failed to load dashboard data" />;
  }

  const dashboard = dashboardData?.data;
  const team = teamData?.data;
  const stats = taskStats?.data?.stats;

  // Prepare chart data
  const taskStatusData = dashboard?.taskStats?.map(stat => ({
    name: stat._id,
    value: stat.count,
    label: stat._id === 'todo' ? 'To Do' : stat._id === 'in-progress' ? 'In Progress' : 'Done'
  })) || [];

  const workloadData = team?.taskDistribution?.map(member => ({
    name: member.name,
    current: member.totalHours,
    capacity: member.capacity || 40
  })) || [];

  const StatCard = ({ title, value, icon, color = 'primary', subtitle }) => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar sx={{ bgcolor: `${color}.main`, mr: 2 }}>
            {icon}
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h4" component="div">
              {value}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      <Grid container spacing={3}>
        {/* Stats Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="My Tasks"
            value={dashboard?.taskStats?.reduce((sum, stat) => sum + stat.count, 0) || 0}
            icon={<TaskIcon />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Overdue Tasks"
            value={dashboard?.overdueTasks || 0}
            icon={<DeadlineIcon />}
            color="error"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Workload"
            value={`${dashboard?.workload?.current || 0}h`}
            icon={<TrendingIcon />}
            color="warning"
            subtitle={`of ${dashboard?.workload?.capacity || 40}h capacity`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Team Members"
            value={team?.teamMembers?.length || 0}
            icon={<PeopleIcon />}
            color="success"
          />
        </Grid>

        {/* Task Status Chart */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                My Task Status
              </Typography>
              {taskStatusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={taskStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {taskStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="text.secondary">No task data available</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Team Workload Chart */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Team Workload
              </Typography>
              {workloadData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={workloadData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="current" fill="#8884d8" name="Current Hours" />
                    <Bar dataKey="capacity" fill="#82ca9d" name="Capacity" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="text.secondary">No workload data available</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Tasks */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Recent Tasks
                </Typography>
                <Button
                  size="small"
                  onClick={() => navigate('/tasks')}
                >
                  View All
                </Button>
              </Box>
              <List>
                {dashboard?.recentTasks?.slice(0, 5).map((task) => (
                  <ListItem
                    key={task._id}
                    sx={{ px: 0, cursor: 'pointer' }}
                    onClick={() => navigate(`/tasks/${task._id}`)}
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        <TaskIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={task.title}
                      secondary={
                        <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                          <StatusChip status={task.status} size="small" />
                          <PriorityChip priority={task.priority} size="small" />
                        </Box>
                      }
                    />
                  </ListItem>
                ))}
                {(!dashboard?.recentTasks || dashboard.recentTasks.length === 0) && (
                  <Box sx={{ textAlign: 'center', py: 2 }}>
                    <Typography color="text.secondary">No recent tasks</Typography>
                  </Box>
                )}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Upcoming Deadlines */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Upcoming Deadlines
              </Typography>
              <List>
                {dashboard?.upcomingDeadlines?.map((task) => (
                  <ListItem
                    key={task._id}
                    sx={{ px: 0, cursor: 'pointer' }}
                    onClick={() => navigate(`/tasks/${task._id}`)}
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'warning.main' }}>
                        <DeadlineIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={task.title}
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Due: {format(new Date(task.deadline), 'MMM dd, yyyy')}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                            <StatusChip status={task.status} size="small" />
                            <PriorityChip priority={task.priority} size="small" />
                          </Box>
                        </Box>
                      }
                    />
                  </ListItem>
                ))}
                {(!dashboard?.upcomingDeadlines || dashboard.upcomingDeadlines.length === 0) && (
                  <Box sx={{ textAlign: 'center', py: 2 }}>
                    <Typography color="text.secondary">No upcoming deadlines</Typography>
                  </Box>
                )}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* AI Smart Insights */}
        <Grid item xs={12}>
          <SmartInsightsPanel
            onInsightApplied={() => {
              // Handle insight application
            }}
          />
        </Grid>

        {/* Workload Progress */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                My Workload Progress
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">
                    Current: {dashboard?.workload?.current || 0} hours
                  </Typography>
                  <Typography variant="body2">
                    Capacity: {dashboard?.workload?.capacity || 40} hours
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(
                    ((dashboard?.workload?.current || 0) / (dashboard?.workload?.capacity || 40)) * 100,
                    100
                  )}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;