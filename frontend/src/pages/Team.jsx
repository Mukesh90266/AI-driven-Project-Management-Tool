import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Avatar,
  Chip,
  LinearProgress,
} from '@mui/material';
import { useQuery } from 'react-query';

import { userService } from '../services/userService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';

const Team = () => {
  const { data: teamData, isLoading, error } = useQuery(
    'teamDashboard',
    userService.getTeamDashboard
  );

  if (isLoading) {
    return <LoadingSpinner message="Loading team data..." />;
  }

  if (error) {
    return <ErrorMessage message="Failed to load team data" />;
  }

  const team = teamData?.data;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Team Dashboard
      </Typography>

      <Grid container spacing={3}>
        {team?.teamMembers?.map((member) => {
          const workloadData = team.taskDistribution?.find(
            (dist) => dist.userId === member._id
          );
          const workloadPercentage = workloadData
            ? (workloadData.totalHours / (member.workload?.capacity || 40)) * 100
            : 0;

          return (
            <Grid item xs={12} sm={6} md={4} key={member._id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar
                      src={member.avatar}
                      alt={member.name}
                      sx={{ width: 56, height: 56, mr: 2 }}
                    >
                      {member.name?.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="h6">{member.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {member.role === 'admin' ? 'Administrator' : 'Team Member'}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Skills
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {member.skills?.length > 0 ? (
                        member.skills.map((skill, index) => (
                          <Chip key={index} label={skill} size="small" />
                        ))
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          No skills listed
                        </Typography>
                      )}
                    </Box>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Current Workload
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">
                        {workloadData?.totalHours || 0}h / {member.workload?.capacity || 40}h
                      </Typography>
                      <Typography variant="body2">
                        {Math.round(workloadPercentage)}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(workloadPercentage, 100)}
                      color={workloadPercentage > 90 ? 'error' : workloadPercentage > 70 ? 'warning' : 'primary'}
                    />
                  </Box>

                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Performance
                    </Typography>
                    <Typography variant="body2">
                      Completed: {member.performance?.completedTasks || 0} tasks
                    </Typography>
                    <Typography variant="body2">
                      On-time delivery: {member.performance?.onTimeDelivery || 100}%
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

export default Team;