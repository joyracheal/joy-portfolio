import { bio, researchInterests } from '../data/bio';

export default function Sidebar() {
  return (
    <aside className="w-[280px] flex flex-col gap-10 relative z-10">
      {/* Profile Image Area */}
      <div className="flex flex-col gap-4">
        <div className="w-full aspect-4/5 relative overflow-hidden bg-white/20">
          <img 
            src={bio.profileImage} 
            alt={bio.name}
            className="w-full h-full object-cover mix-blend-multiply contrast-125 grayscale hover:grayscale-0 transition-all duration-700"
          />
        </div>
        
        <div className="relative">
          <p className="font-kurale text-lg text-black">
            {bio.title}
          </p>
          {/* Decorative Wavy Underline */}
          <svg className="w-full h-3 mt-1" viewBox="0 0 200 9" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 4.5C20 4.5 20 8.5 40 8.5C60 8.5 60 4.5 80 4.5C100 4.5 100 8.5 120 8.5C140 8.5 140 4.5 160 4.5C180 4.5 180 8.5 200 8.5" stroke="black" strokeWidth="1"/>
          </svg>
        </div>
      </div>

      {/* Vertical Name Rotated */}
      <div className="absolute right-[-40px] top-[150px] origin-top-right rotate-90 whitespace-nowrap">
        <span className="font-kurale text-4xl text-black/80 tracking-wide">
          {bio.name}
        </span>
      </div>
    </aside>
  );
}