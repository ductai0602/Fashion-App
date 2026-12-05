import { useWindowDimensions } from 'react-native';

export function useBreakpoint() {
  const { width } = useWindowDimensions();
  return { width, wide: width >= 900, tablet: width >= 600 };
}
