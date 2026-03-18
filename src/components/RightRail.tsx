import { bio } from '../data/bio';

export default function RightRail() {
  return (
    <div className="relative h-full w-15 ml-20 flex justify-center">
      {/* The Vertical Divider Line */}
      <div className="absolute left-0 top-[10%] bottom-[10%] w-1 bg-black opacity-80 z-0"></div>

      {/* The Vertical Name */}
      <div 
        className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 rotate-90 whitespace-nowrap origin-center z-10"
      >
        <span className="font-kurale text-[30px] tracking-widest text-black opacity-90">
          {bio.name}
        </span>
      </div>
    </div>
  );
}