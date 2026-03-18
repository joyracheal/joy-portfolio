export default function Hero() {
  return (
    <section className="w-screen relative left-[50%] right-[50%] -ml-[50vw] -mr-[50vw] text-center py-3 md:py-4 z-10">
      <h1 className="font-blackletter text-[58px] sm:text-[74px] md:text-[110px] leading-[0.9] text-black mb-5 md:mb-10 px-6 sm:px-8 md:px-14">
        about me
      </h1>
      <div className="flex flex-col gap-2 md:gap-3 w-full">
        <div className="w-full h-[3px] bg-black"></div>
        <div className="w-full h-2.5 bg-black"></div>
      </div>
    </section>
  );
}