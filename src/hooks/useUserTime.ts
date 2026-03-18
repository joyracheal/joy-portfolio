import { format } from 'date-fns';

export const getCurrentTime = () => {
  return format(new Date(), 'h:mm a').toLowerCase();
};