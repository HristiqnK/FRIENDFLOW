export const getInitials = (name = '') => name.split(' ').map((x) => x[0] ?? '').join('').toUpperCase();
