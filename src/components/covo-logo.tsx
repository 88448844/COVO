import type { FC } from 'react';

const CovoLogo: FC<{ className?: string }> = ({ className }) => (
  <div className={`font-cursive text-4xl text-black ${className}`}>
    <span>COVO</span>
  </div>
);

export default CovoLogo;
