import { Dimensions } from 'react-native';
import {
  heightPercentageToDP,
  widthPercentageToDP,
} from 'react-native-responsive-screen';

const isTablet = () => {
  const { width, height } = Dimensions.get('window');
  const shorter = Math.min(width, height);
  const aspectRatio = Math.max(width, height) / shorter;
  return shorter >= 600 && aspectRatio < 1.6;
};

export const wp = (width) => {
  return isTablet() ? heightPercentageToDP(width * 0.46) : widthPercentageToDP(width);
};

export const hp = (height) => {
  return heightPercentageToDP(height);
};

export const trunc = (text, length) => {
  if (!text) return '';
  return text.length > length ? `${text.slice(0, length)}...` : text;
};

export const getInitials = (name) => {
  if (!name) return 'C';
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const formatTime = (ms) => {
  const total = Math.max(0, Math.floor((ms || 0) / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export const newId = (prefix = 'id') =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
