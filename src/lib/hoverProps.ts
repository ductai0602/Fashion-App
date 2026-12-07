import { Platform } from 'react-native';

// Sự kiện rê chuột chỉ dành cho web, gắn vào <View> thường.
export function webHover(onEnter?: () => void, onLeave?: () => void): object {
  return Platform.OS === 'web' ? { onMouseEnter: onEnter, onMouseLeave: onLeave } : {};
}