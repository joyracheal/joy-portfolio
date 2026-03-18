
import { bio, researchInterests } from '../data/bio';
export default function LeftColumn() {
  return (
    <div className="flex flex-col gap-12 pt-2">
      {/* Photo Section */}
      <div className="flex flex-col gap-4">
        <div className="w-full aspect-[4/5] relative overflow-hidden bg-white/20">
          <img 
            src={bio.profileImage} 
            alt={bio.name}
            className="w-full h-full object-cover mix-blend-multiply contrast-125 grayscale"
          />
        </div>
        
        <div className="relative">
          <p className="font-kurale text-lg text-black">
            {bio.title}
          </p>
          {/* Decorative Wavy Underline */}
          <svg className="w-full h-3 mt-1" viewBox="0 0 200 9" fill="none">
            <path d="M0 4.5C20 4.5 20 8.5 40 8.5C60 8.5 60 4.5 80 4.5C100 4.5 100 8.5 120 8.5C140 8.5 140 4.5 160 4.5C180 4.5 180 8.5 200 8.5" stroke="black" strokeWidth="1"/>
          </svg>
        </div>
      </div>

      {/* Research Interest Section */}
<div className="mt-auto pb-2">
            <h3 className="font-kurale text-2xl mb-4 text-black">Research Interest</h3>
        <ul className="flex flex-col gap-1">
          {researchInterests.map((interest, idx) => (
            <li key={idx} className="font-kurale text-[15px] leading-snug text-black opacity-90">
              {interest}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}