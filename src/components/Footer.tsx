import { socialLinks } from '../data/bio';

export default function Footer() {
  return (
    <footer className="w-full pt-3 pb-4 grid grid-cols-1 md:grid-cols-[280px_1fr_60px] gap-4 md:gap-8 items-start relative shrink-0">
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -translate-x-1/2 w-screen h-[3px] bg-black"
      />
      {/* Left Side: Aligns with Profile Image & Research Interest */}
      <div className="w-full md:w-[280px] shrink-0 font-kurale text-[16px] leading-tight text-black text-center md:text-left">
        built with love
      </div>
      
      {/* Right Side: Aligns with Bio & Academic Background */}
      <div className="flex flex-col gap-0 text-center md:text-left">
        {socialLinks.map((link) => (
          <a 
            key={link.label}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-kurale text-[16px] leading-tight text-black hover:opacity-70 transition-opacity"
          >
            {link.label}
          </a>
        ))}
      </div>
      <div aria-hidden="true" className="hidden md:block" />
    </footer>
  );
}