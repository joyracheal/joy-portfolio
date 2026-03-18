import { biography, academicInterest, academicBackground } from '../data/bio';

const SectionHeading = ({ children }) => (
  <h2 className="font-kurale text-[32px] mb-4 text-black">{children}</h2>
);

const Paragraph = ({ children }) => (
  <p className="font-kurale text-[16px] leading-[1.5] text-black text-justify mb-10">
    {children}
  </p>
);

export default function MiddleColumn() {
  return (
    <div className="flex flex-col pt-2 px-6">
      {/* Biography */}
      <section>
        <SectionHeading>{biography.heading}</SectionHeading>
        <Paragraph>{biography.text}</Paragraph>
      </section>

      {/* Academic Interest */}
      <section>
        <SectionHeading>{academicInterest.heading}</SectionHeading>
        <Paragraph>{academicInterest.text}</Paragraph>
      </section>

      {/* Academic Background - Aligned roughly with Research Interest on the left */}
      {/* <section className="mt-auto pb-2">
        <SectionHeading>Academic Background</SectionHeading>
        <div className="flex flex-col gap-3">
          {academicBackground.map((item, index) => (
            <div key={index} className="font-kurale text-black">
              <div className="text-[15px] font-medium opacity-90">
                {item.degree ? item.degree : `${item.season}. ${item.program}`}
              </div>
              <div className="text-[15px] opacity-75 mt-0.5">
                {item.institution}
                {item.year && <span className="ml-1">, {item.year}</span>}
              </div>
            </div>
          ))}
        </div>
      </section> */}
    </div>
  );
}