export const EQUIPMENT_STATUSES = ['Available', 'In Use', 'Maintenance'];

export const SUGGESTED_EQUIPMENT_TYPES = [
  'ROV',
  'Sonar',
  'Camera',
  'Tether',
  'Sensor',
  'Manipulator',
  'Lighting',
  'Power Supply',
  'Controller',
  'Other',
];

export const STATUS_CONFIG = {
  Available: {
    label: 'Available',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    ringClass: 'focus:ring-emerald-500/20 focus:border-emerald-500',
    cardAccent: 'text-emerald-600 bg-emerald-50 border-emerald-100',
  },
  'In Use': {
    label: 'In Use',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-500',
    ringClass: 'focus:ring-blue-500/20 focus:border-blue-500',
    cardAccent: 'text-blue-600 bg-blue-50 border-blue-100',
  },
  Maintenance: {
    label: 'Maintenance',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
    ringClass: 'focus:ring-amber-500/20 focus:border-amber-500',
    cardAccent: 'text-amber-600 bg-amber-50 border-amber-100',
  },
};

export const SOCKET_EVENTS = {
  CREATED: 'equipment:created',
  UPDATED: 'equipment:updated',
  DELETED: 'equipment:deleted',
};

export const VIEW_CONFIG = {
  dashboard: {
    title: 'Equipment Dashboard',
    subtitle: 'Real-time overview of EyeROV fleet and subsea equipment',
    statusPreset: 'All',
  },
  all: {
    title: 'All Equipment',
    subtitle: 'Complete inventory across every operational status',
    statusPreset: 'All',
  },
  available: {
    title: 'Available Equipment',
    subtitle: 'Ready-to-deploy units cleared for field operations',
    statusPreset: 'Available',
  },
  'in-use': {
    title: 'Equipment In Use',
    subtitle: 'Units currently deployed on active marine missions',
    statusPreset: 'In Use',
  },
  maintenance: {
    title: 'Under Maintenance',
    subtitle: 'Units undergoing inspection, calibration, or repair',
    statusPreset: 'Maintenance',
  },
};
