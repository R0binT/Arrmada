import { Image, type ImageProps } from "expo-image";

import { useArrClients } from "@/hooks/use-arr-clients";
import { buildArrImageSource } from "@/lib/arr-image-source";

type ArrRemoteImageProps = Omit<ImageProps, "source"> & {
  readonly uri: string;
};

/** Remote poster/cast image; Arr MediaCover URLs get the access-key header. */
export const ArrRemoteImage = ({ uri, ...props }: ArrRemoteImageProps) => {
  const { config } = useArrClients();
  return <Image {...props} source={buildArrImageSource(uri, config)} />;
};
