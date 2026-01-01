import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  Button,
  Grid,
  Chip,
} from '@mui/material';
import { Edit as EditIcon } from '@mui/icons-material';

import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Profile
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Avatar
                  src={user?.avatar}
                  alt={user?.name}
                  sx={{ width: 80, height: 80, mr: 3 }}
                >
                  {user?.name?.charAt(0)}
                </Avatar>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="h5">{user?.name}</Typography>
                  <Typography variant="body1" color="text.secondary">
                    {user?.email}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {user?.role === 'admin' ? 'Administrator' : 'Team Member'}
                  </Typography>
                </Box>
                <Button variant="outlined" startIcon={<EditIcon />}>
                  Edit Profile
                </Button>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="subtitle1" gutterBottom>
                    Skills
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {user?.skills?.length > 0 ? (
                      user.skills.map((skill, index) => (
                        <Chip key={index} label={skill} />
                      ))
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        No skills added yet
                      </Typography>
                    )}
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle1" gutterBottom>
                    Workload Capacity
                  </Typography>
                  <Typography variant="body1">
                    {user?.workload?.capacity || 40} hours/week
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle1" gutterBottom>
                    Current Workload
                  </Typography>
                  <Typography variant="body1">
                    {user?.workload?.current || 0} hours
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle1" gutterBottom>
                    Performance Stats
                  </Typography>
                  <Typography variant="body2">
                    Completed Tasks: {user?.performance?.completedTasks || 0}
                  </Typography>
                  <Typography variant="body2">
                    Average Completion Time: {user?.performance?.averageCompletionTime || 0} hours
                  </Typography>
                  <Typography variant="body2">
                    On-time Delivery: {user?.performance?.onTimeDelivery || 100}%
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Profile;