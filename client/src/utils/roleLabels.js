export const ROLE_LABELS = {
  citizen: 'Resident',
  center: 'Collection Center',
  admin: 'Platform Admin',
};

export const PORTAL_TITLES = {
  citizen: 'Resident Pickup Portal',
  center: 'Collection Center Portal',
  admin: 'Platform Admin Portal',
};

export const getRoleLabel = (role) => ROLE_LABELS[role] || role || 'Member';

export const getPortalTitle = (role) => PORTAL_TITLES[role] || 'ReCircuit Portal';
