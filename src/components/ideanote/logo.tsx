import * as React from 'react';

export const Logo = ({ size = 28 }: { size?: number }) => (
  <img
    src="/favicon.ico"
    alt="IdeaNote Logo"
    width={size}
    height={size}
    className="object-contain"
  />
);
