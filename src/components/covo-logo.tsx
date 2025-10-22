import type { FC } from 'react';

const CovoLogo: FC<{ className?: string }> = ({ className }) => (
  <div className={`font-extrabold text-2xl tracking-tighter ${className}`}>
    <span className="neon-primary">Covo</span>
  </div>
);

export default CovoLogo;
