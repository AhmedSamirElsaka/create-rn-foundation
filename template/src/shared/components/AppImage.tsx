import FastImage, {
  type FastImageProps,
} from '@d11/react-native-fast-image';

export type AppImageProps = FastImageProps;

export function AppImage(props: AppImageProps) {
  return <FastImage {...props} />;
}
