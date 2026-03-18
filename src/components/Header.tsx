import { useState, useEffect } from 'react';
import { navigation } from '../data/bio';
import { getCurrentTime } from '../hooks/useUserTime';

type NavGroupProps = {
  links: string[];
  align?: 'left' | 'right';
};

const NavGroup = ({ links, align = 'left' }: NavGroupProps) => (
  <div className="w-[90%] border-b-[3px] border-black pb-4 sm:pb-3 md:pb-1 px-2">
    <div className={`flex gap-x-5 md:gap-12 ${align === 'right' ? 'justify-end' : 'justify-start'}`}>
      {links.map((text: string) => (
        <a
          key={text}
          href={`#${text.toLowerCase().replace(' ', '-')}`}
          className="text-black font-kurale text-[12px] md:text-[16px] leading-none hover:opacity-70"
        >
          {text}
        </a>
      ))}
    </div>
  </div>
);

export default function Header() {
  const [time, setTime] = useState(getCurrentTime());

  useEffect(() => {
    const interval = setInterval(() => setTime(getCurrentTime()), 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="grid grid-cols-[1fr_auto_1fr] items-end gap-3 md:gap-5 w-full py-4 md:py-6 px-1 z-10 relative">
      {/* Left Nav Group with single underline */}
      <NavGroup links={navigation.left} align="left" />

      {/* Center Time */}
      <div className="font-kurale text-[14px] md:text-[16px] pb-4 sm:pb-3 md:pb-1 px-2 text-black whitespace-nowrap">
        {time}
      </div>

      {/* Right Nav Group with single underline */}
      <NavGroup links={navigation.right} align="right" />
    </header>
  );
}