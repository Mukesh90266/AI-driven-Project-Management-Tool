import React from 'react';
import { Chip } from '@mui/material';
import {
  KeyboardArrowUp as HighIcon,
  Remove as MediumIcon,
  KeyboardArrowDown as LowIcon,
} from '@mui/icons-material';

const PriorityChip = ({ priority, size = 'small' }) => {
  const getPriorityConfig = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return {
          label: 'High',
          color: 'error',
          icon: <HighIcon />,
        };
      case 'medium':
        return {
          label: 'Medium',
          color: 'warning',
          icon: <MediumIcon />,
        };
      case 'low':
        return {
          label: 'Low',
          color: 'success',
          icon: <LowIcon />,
        };
      default:
        return {
          label: 'Unknown',
          color: 'default',
          icon: <MediumIcon />,
        };
    }
  };

  const config = getPriorityConfig(priority);

  return (
    <Chip
      label={config.label}
      color={config.color}
      size={size}
      icon={config.icon}
      variant="outlined"
    />
  );
};

export default PriorityChip;