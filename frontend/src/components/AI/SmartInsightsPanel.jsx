import React, { useState } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Box,
  Typography,
  Button,
  Chip,
  Divider,
  Alert,
  CircularProgress,
  Avatar,
  IconButton,
  Collapse,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Psychology as AIIcon,
  ExpandMore as ExpandIcon,
  ExpandLess as CollapseIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  CheckCircle as SuccessIcon,
  TrendingUp as InsightIcon,
  Assignment as TaskIcon,
  Speed as OptimizeIcon,
  Security as RiskIcon,
  Lightbulb as IdeaIcon,
} from '@mui/icons-material';
import { useQuery, useMutation } from 'react-query';
import { toast } from 'react-toastify';

import { aiService } from '../../services/aiService';

const SmartInsightsPanel = ({ taskId, onInsightApplied }) => {
  const [expanded, setExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState(0);

  const { data: insights, isLoading: insightsLoading } = useQuery(
    'smartInsights',
    () => aiService.getSmartInsights(),
    {
      refetchInterval: 300000, // Refresh every 5 minutes
    }
  );

  const taskBreakdownMutation = useMutation(
    (taskId) => aiService.suggestTaskBreakdown(taskId),
    {
      onSuccess: (data) => {
        toast.success('Task breakdown generated!');
        if (onInsightApplied) {
          onInsightApplied(data.data);
        }
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to generate breakdown');
      },
    }
  );

  const optimizationMutation = useMutation(
    (projectId) => aiService.suggestTaskOptimization(projectId),
    {
      onSuccess: (data) => {
        toast.success('Optimization suggestions generated!');
        if (onInsightApplied) {
          onInsightApplied(data.data);
        }
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to generate optimization');
      },
    }
  );

  const riskAnalysisMutation = useMutation(
    ({ taskId, projectContext }) => aiService.analyzeTaskRisks(taskId, projectContext),
    {
      onSuccess: (data) => {
        toast.success('Risk analysis completed!');
        if (onInsightApplied) {
          onInsightApplied(data.data);
        }
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to analyze risks');
      },
    }
  );

  const getInsightIcon = (type) => {
    switch (type) {
      case 'warning':
        return <WarningIcon color="warning" />;
      case 'info':
        return <InfoIcon color="info" />;
      case 'success':
        return <SuccessIcon color="success" />;
      default:
        return <InsightIcon color="primary" />;
    }
  };

  const getInsightColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'primary';
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );

  return (
    <Card>
      <CardHeader
        avatar={
          <Avatar sx={{ bgcolor: 'primary.main' }}>
            <AIIcon />
          </Avatar>
        }
        title="AI Smart Insights"
        subheader="Intelligent recommendations and analysis"
        action={
          <IconButton onClick={() => setExpanded(!expanded)}>
            {expanded ? <CollapseIcon /> : <ExpandIcon />}
          </IconButton>
        }
      />
      
      <Collapse in={expanded}>
        <CardContent>
          <Tabs value={activeTab} onChange={handleTabChange} variant="scrollable">
            <Tab label="Insights" icon={<InsightIcon />} />
            <Tab label="Breakdown" icon={<TaskIcon />} />
            <Tab label="Optimize" icon={<OptimizeIcon />} />
            <Tab label="Risks" icon={<RiskIcon />} />
          </Tabs>

          {/* Smart Insights Tab */}
          <TabPanel value={activeTab} index={0}>
            {insightsLoading ? (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4 }}>
                <CircularProgress size={24} sx={{ mr: 2 }} />
                <Typography>Analyzing your work patterns...</Typography>
              </Box>
            ) : insights?.data?.insights?.length > 0 ? (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Personalized Insights
                </Typography>
                <List>
                  {insights.data.insights.map((insight, index) => (
                    <ListItem key={index} sx={{ px: 0 }}>
                      <ListItemIcon>
                        {getInsightIcon(insight.type)}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="subtitle2">
                              {insight.title}
                            </Typography>
                            <Chip
                              label={insight.priority}
                              size="small"
                              color={getInsightColor(insight.priority)}
                            />
                          </Box>
                        }
                        secondary={insight.message}
                      />
                    </ListItem>
                  ))}
                </List>

                {insights.data.summary && (
                  <Box sx={{ mt: 2, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Quick Stats
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                      <Chip label={`${insights.data.summary.totalTasks} Total Tasks`} />
                      <Chip label={`${insights.data.summary.workloadUtilization}% Capacity`} />
                      <Chip label={`${insights.data.summary.completedThisWeek} Completed This Week`} />
                    </Box>
                  </Box>
                )}
              </Box>
            ) : (
              <Alert severity="info">
                No insights available yet. Complete some tasks to get personalized recommendations.
              </Alert>
            )}
          </TabPanel>

          {/* Task Breakdown Tab */}
          <TabPanel value={activeTab} index={1}>
            <Box>
              <Typography variant="h6" gutterBottom>
                Task Breakdown Assistant
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Break down complex tasks into manageable subtasks with AI assistance.
              </Typography>
              
              {taskId ? (
                <Button
                  variant="contained"
                  startIcon={<TaskIcon />}
                  onClick={() => taskBreakdownMutation.mutate(taskId)}
                  disabled={taskBreakdownMutation.isLoading}
                  fullWidth
                >
                  {taskBreakdownMutation.isLoading ? 'Analyzing Task...' : 'Generate Subtasks'}
                </Button>
              ) : (
                <Alert severity="info">
                  Select a task to get AI-powered breakdown suggestions.
                </Alert>
              )}
            </Box>
          </TabPanel>

          {/* Optimization Tab */}
          <TabPanel value={activeTab} index={2}>
            <Box>
              <Typography variant="h6" gutterBottom>
                Workflow Optimization
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Get AI suggestions to optimize your team's task distribution and productivity.
              </Typography>
              
              <Button
                variant="contained"
                startIcon={<OptimizeIcon />}
                onClick={() => optimizationMutation.mutate()}
                disabled={optimizationMutation.isLoading}
                fullWidth
              >
                {optimizationMutation.isLoading ? 'Analyzing Workflow...' : 'Optimize Tasks'}
              </Button>
            </Box>
          </TabPanel>

          {/* Risk Analysis Tab */}
          <TabPanel value={activeTab} index={3}>
            <Box>
              <Typography variant="h6" gutterBottom>
                Risk Analysis
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Identify potential risks and get mitigation strategies for your tasks.
              </Typography>
              
              {taskId ? (
                <Button
                  variant="contained"
                  startIcon={<RiskIcon />}
                  onClick={() => riskAnalysisMutation.mutate({ taskId, projectContext: {} })}
                  disabled={riskAnalysisMutation.isLoading}
                  fullWidth
                >
                  {riskAnalysisMutation.isLoading ? 'Analyzing Risks...' : 'Analyze Task Risks'}
                </Button>
              ) : (
                <Alert severity="info">
                  Select a task to get AI-powered risk analysis.
                </Alert>
              )}
            </Box>
          </TabPanel>
        </CardContent>
      </Collapse>
    </Card>
  );
};

export default SmartInsightsPanel;