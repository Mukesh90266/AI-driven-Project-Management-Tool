import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Avatar,
  Button,
  Divider,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { format } from 'date-fns';
import { Edit as EditIcon, ArrowBack as BackIcon } from '@mui/icons-material';

import { taskService } from '../services/taskService';
import { aiService } from '../services/aiService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import StatusChip from '../components/common/StatusChip';
import PriorityChip from '../components/common/PriorityChip';
import AISuggestionsPanel from '../components/AI/AISuggestionsPanel';
import SmartInsightsPanel from '../components/AI/SmartInsightsPanel';

const TaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: taskData, isLoading, error } = useQuery(
    ['task', id],
    () => taskService.getTaskById(id)
  );

  const { data: suggestionsData } = useQuery(
    ['aiSuggestions', id],
    () => aiService.getAllSuggestions(id),
    {
      enabled: !!id,
    }
  );

  if (isLoading) {
    return <LoadingSpinner message="Loading task details..." />;
  }

  if (error) {
    return <ErrorMessage message="Failed to load task details" />;
  }

  const task = taskData?.data?.task;
  const suggestions = suggestionsData?.data?.suggestions;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/tasks')}
          sx={{ mr: 2 }}
        >
          Back to Tasks
        </Button>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          {task?.title}
        </Typography>
        <Button
          variant="contained"
          startIcon={<EditIcon />}
          onClick={() => navigate(`/tasks/${id}/edit`)}
        >
          Edit Task
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* Task Details */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Description
                </Typography>
                <Typography variant="body1" paragraph>
                  {task?.description}
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Status
                  </Typography>
                  <StatusChip status={task?.status} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Priority
                  </Typography>
                  <PriorityChip priority={task?.priority} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Deadline
                  </Typography>
                  <Typography variant="body2">
                    {task?.deadline ? format(new Date(task.deadline), 'PPP') : 'Not set'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Estimated Hours
                  </Typography>
                  <Typography variant="body2">
                    {task?.estimatedHours || 0} hours
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Assigned To
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                    {task?.assignedTo?.map((user) => (
                      <Chip
                        key={user._id}
                        avatar={<Avatar src={user.avatar}>{user.name?.charAt(0)}</Avatar>}
                        label={user.name}
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </Grid>
                {task?.tags?.length > 0 && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Tags
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                      {task.tags.map((tag, index) => (
                        <Chip key={index} label={tag} size="small" />
                      ))}
                    </Box>
                  </Grid>
                )}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* AI Suggestions Panel */}
        <Grid item xs={12} md={4}>
          <AISuggestionsPanel
            taskId={id}
            suggestions={suggestions}
            onSuggestionApplied={() => {
              // Refresh task data when suggestion is applied
              // This will be handled by react-query cache invalidation
            }}
          />
        </Grid>

        {/* Smart Insights Panel */}
        <Grid item xs={12} md={8}>
          <SmartInsightsPanel
            taskId={id}
            onInsightApplied={() => {
              // Handle insight application
            }}
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default TaskDetail;