import React from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Autocomplete,
  Grid,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { taskService } from '../services/taskService';
import { userService } from '../services/userService';

const schema = yup.object({
  title: yup.string().required('Title is required'),
  description: yup.string().required('Description is required'),
  priority: yup.string().required('Priority is required'),
  deadline: yup.string().required('Deadline is required'),
  estimatedHours: yup.number().min(0, 'Hours must be positive'),
  complexity: yup.string().required('Complexity is required'),
});

const CreateTask = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: usersData, isLoading: usersLoading, error: usersError } = useQuery('users', () => userService.getAllUsers());

  console.log('Users data:', usersData);
  console.log('Users loading:', usersLoading);
  console.log('Users error:', usersError);

  const createTaskMutation = useMutation(
    (taskData) => taskService.createTask(taskData),
    {
      onSuccess: () => {
        toast.success('Task created successfully!');
        queryClient.invalidateQueries('tasks');
        navigate('/tasks');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create task');
      },
    }
  );

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      priority: 'medium',
      complexity: 'moderate',
      estimatedHours: 8,
      tags: [],
      assignedTo: [],
    },
  });

  const onSubmit = (data) => {
    console.log('Form data before processing:', data);
    
    const taskData = {
      ...data,
      assignedTo: data.assignedTo?.map(user => user._id) || [],
      deadline: new Date(data.deadline).toISOString(),
    };
    
    console.log('Task data being sent:', taskData);
    createTaskMutation.mutate(taskData);
  };

  const users = usersData?.data?.users || [];

  console.log('Available users for assignment:', users);

  if (usersLoading) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>
          Create New Task
        </Typography>
        <Card>
          <CardContent>
            <Typography>Loading users...</Typography>
          </CardContent>
        </Card>
      </Box>
    );
  }

  if (usersError) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>
          Create New Task
        </Typography>
        <Card>
          <CardContent>
            <Typography color="error">
              Error loading users: {usersError.message}
            </Typography>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Create New Task
      </Typography>

      <Card>
        <CardContent>
          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Task Title"
                  {...register('title')}
                  error={!!errors.title}
                  helperText={errors.title?.message}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Description"
                  {...register('description')}
                  error={!!errors.description}
                  helperText={errors.description?.message}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={!!errors.priority}>
                  <InputLabel>Priority</InputLabel>
                  <Select
                    {...register('priority')}
                    label="Priority"
                  >
                    <MenuItem value="low">Low</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="high">High</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={!!errors.complexity}>
                  <InputLabel>Complexity</InputLabel>
                  <Select
                    {...register('complexity')}
                    label="Complexity"
                  >
                    <MenuItem value="simple">Simple</MenuItem>
                    <MenuItem value="moderate">Moderate</MenuItem>
                    <MenuItem value="complex">Complex</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="datetime-local"
                  label="Deadline"
                  {...register('deadline')}
                  error={!!errors.deadline}
                  helperText={errors.deadline?.message}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Estimated Hours"
                  {...register('estimatedHours')}
                  error={!!errors.estimatedHours}
                  helperText={errors.estimatedHours?.message}
                />
              </Grid>

              <Grid item xs={12}>
                <Controller
                  name="assignedTo"
                  control={control}
                  defaultValue={[]}
                  render={({ field: { onChange, value, ...field } }) => (
                    <Autocomplete
                      {...field}
                      multiple
                      options={users}
                      value={value || []}
                      getOptionLabel={(option) => option.name || ''}
                      isOptionEqualToValue={(option, value) => option._id === value._id}
                      onChange={(_, newValue) => {
                        console.log('Autocomplete onChange:', newValue);
                        onChange(newValue);
                      }}
                      renderTags={(value, getTagProps) =>
                        value.map((option, index) => (
                          <Chip
                            variant="outlined"
                            label={option.name}
                            size="small"
                            color="primary"
                            {...getTagProps({ index })}
                            key={option._id}
                            sx={{ 
                              margin: '2px 4px 2px 0',
                              '& .MuiChip-deleteIcon': {
                                fontSize: '16px'
                              }
                            }}
                          />
                        ))
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Assign To"
                          placeholder="Select team members"
                          helperText={`${users.length} team members available`}
                        />
                      )}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Controller
                  name="tags"
                  control={control}
                  render={({ field }) => (
                    <Autocomplete
                      {...field}
                      multiple
                      freeSolo
                      options={[]}
                      onChange={(_, value) => field.onChange(value)}
                      renderTags={(value, getTagProps) =>
                        value.map((option, index) => (
                          <Chip
                            variant="outlined"
                            label={option}
                            size="small"
                            color="secondary"
                            {...getTagProps({ index })}
                            key={index}
                            sx={{ 
                              margin: '2px 4px 2px 0',
                              '& .MuiChip-deleteIcon': {
                                fontSize: '16px'
                              }
                            }}
                          />
                        ))
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Tags"
                          placeholder="Add tags (press Enter)"
                        />
                      )}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                  <Button
                    variant="outlined"
                    onClick={() => navigate('/tasks')}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={createTaskMutation.isLoading}
                  >
                    {createTaskMutation.isLoading ? 'Creating...' : 'Create Task'}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CreateTask;