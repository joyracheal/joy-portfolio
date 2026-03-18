import { ReactNode } from 'react';
import DendritesField from './DendritesField';

export default function About({ children }: { children: ReactNode }) {
  return (
    <div className="magazine-stage">
    <div
      className="magazine-canvas relative overflow-x-hidden overflow-y-auto bg-[#f9f9f9] touch-pan-y"
    >

      <DendritesField
        className="z-10"
      />

      <div className="relative z-30 w-full h-screen">
        {children}
      </div>
    </div>
    </div>
  );
}