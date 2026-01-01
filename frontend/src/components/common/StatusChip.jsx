import React from 'react';
import { Chip } from '@mui/material';
import {
  RadioButtonUnchecked as TodoIcon,
  PlayArrow as InProgressIcon,
  CheckCircle as DoneIcon,
} from '@mui/icons-material';

const StatusChip = ({ status, size = 'small' }) => {
  const getStatusConfig = (status) => {
    switch (status?.toLowerCase()) {
      case 'todo':
        return {
          label: 'To Do',
          color: 'default',
          icon: <TodoIcon />,
        };
      case 'in-progress':
        return {
          label: 'In Progress',
          color: 'primary',
          icon: <InProgressIcon />,
        };
      case 'done':
        return {
          label: 'Done',
          color: 'success',
          icon: <DoneIcon />,
        };
      default:
        return {
          label: 'Unknown',
          color: 'default',
          icon: <TodoIcon />,
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <Chip
      label={config.label}
      color={config.color}
      size={size}
      icon={config.icon}
      variant="filled"
    />
  );
};

export default StatusChip;