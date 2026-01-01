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
} from '@mui/material';
import {
  Psychology as AIIcon,
  ThumbUp as AcceptIcon,
  ThumbDown as RejectIcon,
  ExpandMore as ExpandIcon,
  ExpandLess as CollapseIcon,
  Person as PersonIcon,
  Schedule as DeadlineIcon,
  Flag as PriorityIcon,
} from '@mui/icons-material';
import { useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

import { aiService } from '../../services/aiService';
import PriorityChip from '../common/PriorityChip';

const AISuggestionsPanel = ({ taskId, suggestions, onSuggestionApplied }) => {
  const [expanded, setExpanded] = useState(true);
  const queryClient = useQueryClient();

  const applySuggestionMutation = useMutation(
    ({ suggestionId, taskId }) => aiService.applySuggestion(suggestionId, taskId),
    {
      onSuccess: (data) => {
        toast.success('AI suggestion applied successfully!');
        queryClient.invalidateQueries(['task', taskId]);
        queryClient.invalidateQueries(['tasks']);
        if (onSuggestionApplied) {
          onSuggestionApplied(data.data);
        }
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to apply suggestion');
      },
    }
  );

  const rejectSuggestionMutation = useMutation(
    (suggestionId) => aiService.rejectSuggestion(suggestionId),
    {
      onSuccess: () => {
        toast.success('Suggestion rejected');
        queryClient.invalidateQueries(['aiSuggestions', taskId]);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to reject suggestion');
      },
    }
  );

  const handleApplySuggestion = (suggestionId) => {
    applySuggestionMutation.mutate({ suggestionId, taskId });
  };

  const handleRejectSuggestion = (suggestionId) => {
    rejectSuggestionMutation.mutate(suggestionId);
  };

  const renderSuggestion = (suggestion, type) => {
    if (!suggestion) return null;

    const getIcon = () => {
      switch (type) {
        case 'assignment':
          return <PersonIcon />;
        case 'deadline':
          return <DeadlineIcon />;
        case 'priority':
          return <PriorityIcon />;
        default:
          return <AIIcon />;
      }
    };

    const getTitle = () => {
      switch (type) {
        case 'assignment':
          return 'Suggested Assignee';
        case 'deadline':
          return 'Suggested Deadline';
        case 'priority':
          return 'Suggested Priority';
        default:
          return 'AI Suggestion';
      }
    };

    const getSuggestionValue = () => {
      switch (type) {
        case 'assignment':
          return suggestion.recommendedUser?.name || 'Unknown User';
        case 'deadline':
          return format(new Date(suggestion.recommendedDeadline), 'MMM dd, yyyy');
        case 'priority':
          return <PriorityChip priority={suggestion.recommendedPriority} />;
        default:
          return 'Unknown';
      }
    };

    return (
      <Box key={type} sx={{ mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          {getIcon()}
          <Typography variant="subtitle2" sx={{ ml: 1, flexGrow: 1 }}>
            {getTitle()}
          </Typography>
          <Chip
            label={`${suggestion.confidence}% confident`}
            size="small"
            color={suggestion.confidence > 80 ? 'success' : suggestion.confidence > 60 ? 'warning' : 'default'}
          />
        </Box>

        <Box sx={{ ml: 3, mb: 2 }}>
          <Typography variant="body1" sx={{ mb: 1 }}>
            {getSuggestionValue()}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {suggestion.reasoning}
          </Typography>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              size="small"
              variant="contained"
              color="primary"
              startIcon={<AcceptIcon />}
              onClick={() => handleApplySuggestion(suggestion.suggestionId)}
              disabled={applySuggestionMutation.isLoading}
            >
              Apply
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              startIcon={<RejectIcon />}
              onClick={() => handleRejectSuggestion(suggestion.suggestionId)}
              disabled={rejectSuggestionMutation.isLoading}
            >
              Reject
            </Button>
          </Box>
        </Box>
        <Divider />
      </Box>
    );
  };

  if (!suggestions) {
    return (
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={24} sx={{ mr: 2 }} />
            <Typography>Loading AI suggestions...</Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  const hasSuggestions = suggestions.assignment || suggestions.deadline || suggestions.priority;

  return (
    <Card>
      <CardHeader
        avatar={
          <Avatar sx={{ bgcolor: 'primary.main' }}>
            <AIIcon />
          </Avatar>
        }
        title="AI Suggestions"
        subheader="Intelligent recommendations for your task"
        action={
          <IconButton onClick={() => setExpanded(!expanded)}>
            {expanded ? <CollapseIcon /> : <ExpandIcon />}
          </IconButton>
        }
      />
      
      <Collapse in={expanded}>
        <CardContent>
          {!hasSuggestions ? (
            <Alert severity="info">
              No AI suggestions available for this task.
            </Alert>
          ) : (
            <Box>
              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  Our AI has analyzed your task and team data to provide these recommendations. 
                  You can accept, modify, or reject any suggestion.
                </Typography>
              </Alert>

              {suggestions.assignment && renderSuggestion(suggestions.assignment, 'assignment')}
              {suggestions.deadline && renderSuggestion(suggestions.deadline, 'deadline')}
              {suggestions.priority && renderSuggestion(suggestions.priority, 'priority')}
            </Box>
          )}
        </CardContent>
      </Collapse>
    </Card>
  );
};

export default AISuggestionsPanel;