import React, { useState } from 'react';
import { Image } from 'react-native';
import type { ImageProps, ImageSourcePropType } from 'react-native';

type Props = Omit<ImageProps, 'source'> & {
  source: ImageSourcePropType;
  // Width divided by height. Set this with a width to size the image.
  aspectRatio?: number;
  // Shown if the main image fails to load.
  defaultImage?: ImageSourcePropType;
};

// The app's image component. Images fit inside their box by default.
export default function ImageComponent({
  source,
  aspectRatio,
  defaultImage,
  resizeMode = 'contain',
  style,
  onError,
  ...rest
}: Props) {
  const [hasFailed, setHasFailed] = useState(false);

  return (
    <Image
      source={hasFailed && defaultImage ? defaultImage : source}
      resizeMode={resizeMode}
      // Without height: undefined, a bundled image keeps its full pixel height.
      style={[aspectRatio ? { aspectRatio, height: undefined } : null, style]}
      onError={event => {
        setHasFailed(true);
        onError?.(event);
      }}
      {...rest}
    />
  );
}
