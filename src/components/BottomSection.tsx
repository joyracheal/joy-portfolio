import { researchInterests, academicBackground } from '../data/bio';

export default function BottomSection() {
  return (
    // mt-auto ensures this entire row sits at the bottom of the available space
    <div className="flex flex-col md:flex-row gap-8 items-start mt-0 pt-2 pb-2">
      
      {/* LEFT: Research Interest (Fixed Width to match Image above) */}
      <div className="w-full md:w-[280px] shrink-0">
        <h3 className="font-kurale text-[22px] md:text-[24px] mb-3 text-black text-center md:text-left">Research Interest</h3>
        <ul className="flex flex-col gap-1">
          {researchInterests.map((interest, idx) => (
            <li key={idx} className="font-kurale text-[15px] md:text-[13px] leading-snug text-black opacity-90">
              {interest}
            </li>
          ))}
        </ul>
      </div>

      {/* RIGHT: Academic Background */}
      <div className="flex-1 w-full">
        <h2 className="font-kurale text-[24px] md:text-[28px] mb-3 text-black text-center md:text-left">Academic Background</h2>
        <div className="flex flex-col gap-3">
          {academicBackground.map((item, index) => (
            <div key={index} className="font-kurale text-black">
              <div className="text-[14px] md:text-[12px] font-medium opacity-90">
                {item.degree ? item.degree : `${item.season}. ${item.program}`}
              </div>
              <div className="text-[14px] md:text-[12px] opacity-75 mt-0.5">
                {item.institution}
                {item.year && <span className="ml-1">, {item.year}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}