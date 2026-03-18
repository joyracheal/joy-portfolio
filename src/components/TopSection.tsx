import { bio, biography, academicInterest } from '../data/bio';

export default function TopSection() {
  return (
    <div className="flex flex-col md:flex-row gap-8 md:gap-8 items-start mb-8 md:mb-8 mt-[50px]">
      {/* LEFT: Profile Image Area (Fixed Width) */}
      <div className="w-full md:w-[280px] shrink-0 flex flex-col gap-4">
        <div
          className="profile-girl-image w-full max-w-[280px] md:max-w-none h-[391px] mix-blend-darken overflow-clip bg-cover bg-center mx-auto md:mx-0"
          role="img"
          aria-label={bio.name}
        />
      
        <div className="relative w-full text-center md:text-center">
          <p className="font-kurale text-base text-black">
            {bio.title}
          </p>

        </div>
      </div>

      {/* RIGHT: Bio & Academic Interest Text */}
      <div className="flex-1 pt-0 w-full">
        <section className="mb-10">
          <h2 className="font-kurale text-[24px] md:text-[28px] mb-3 text-black text-center md:text-left">{biography.heading}</h2>
          <p className="font-kurale text-[15px] md:text-[13px] leading-[1.45] md:leading-[1.35] text-black text-justify">
            {biography.text}
          </p>
        </section>

        <section>
          <h2 className="font-kurale text-[24px] md:text-[28px] mb-3 text-black text-center md:text-left">{academicInterest.heading}</h2>
          <p className="font-kurale text-[15px] md:text-[13px] leading-[1.45] md:leading-[1.35] text-black text-justify">
            {academicInterest.text}
          </p>
        </section>
      </div>
    </div>
  );
}