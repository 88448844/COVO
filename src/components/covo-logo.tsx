import type { FC } from 'react';

const CovoLogo: FC<{ className?: string }> = ({ className }) => (
  <div className={`font-cursive text-3xl ${className}`}>
    <span>Covo</span>
  </div>
);

export default CovoLogo;
