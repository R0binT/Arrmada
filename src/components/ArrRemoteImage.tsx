import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Image, type ImageProps } from "expo-image";
import { type StyleProp, type ViewStyle } from "react-native";

import { useArrClients } from "@/hooks/use-arr-clients";
import { buildArrImageSource } from "@/lib/arr-image-source";
import { motion } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useReduceMotion } from "@/ui/motion/use-reduce-motion";

type ArrRemoteImageProps = Omit<ImageProps, "source"> & {
  readonly uri: string;
};

/**
 * Remote poster/cast image on a dark placeholder surface, fading in on load.
 * Reduce-motion renders it fully opaque immediately. Starts slightly dim
 * (0.55) so a failed load never hides the image completely.
 * Arr MediaCover URLs get the access-key header.
 */
export const ArrRemoteImage = ({
  uri,
  style: consumerStyle,
  ...props
}: ArrRemoteImageProps) => {
  const { config } = useArrClients();
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();

  const opacity = useSharedValue(reduceMotion ? 1 : 0.55);

  const handleLoad: ImageProps["onLoad"] = (event) => {
    opacity.value = reduceMotion
      ? 1
      : withTiming(1, { duration: motion.duration.slow });
    props.onLoad?.(event);
  };

  // reduceMotion is read in the style worklet so toggling it mid-session
  // flips the image to fully opaque without mutating the shared value.
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: reduceMotion ? 1 : opacity.value,
  }));

  // Consumer styles are ImageStyle-shaped but only use ViewStyle-compatible
  // keys (size, radius, margin), so they are safe on the wrapper View.
  const wrapperStyle = consumerStyle as StyleProp<ViewStyle>;

  return (
    <Animated.View
      style={[
        { backgroundColor: colors.surface, overflow: "hidden" },
        wrapperStyle,
        animatedStyle,
      ]}
    >
      <Image
        {...props}
        onLoad={handleLoad}
        source={buildArrImageSource(uri, config)}
        style={[{ height: "100%", width: "100%" }]}
      />
    </Animated.View>
  );
};