import { PaperTexture } from '@paper-design/shaders-react';
import { useEffect, useState } from 'react';
import About from './components/ui/About';
import { academicBackground, academicInterest, bio, biography, navigation, researchInterests, socialLinks } from './data/bio';
import { getCurrentTime } from './hooks/useUserTime';
import './index.css';

const PAPER_TEXTURE_IMAGE = 'https://workers.paper.design/file-assets/01KBNX2BKHHJVG4HQ0ZQKR5XGM/01KBPGF2YSP27SV2SC4SXKFPQV.jpg';
const PORTRAIT_IMAGE = 'https://workers.paper.design/file-assets/01KBNX2BKHHJVG4HQ0ZQKR5XGM/01KKWF5Y8M9BEE09JK7B7AZS08.png';
const MOBILE_BASE_WIDTH = 813;
const MOBILE_BASE_HEIGHT = 1406;
const WEB_BASE_WIDTH = 1024;
const WEB_BASE_HEIGHT = 1464;

function App() {
  const [time, setTime] = useState(getCurrentTime());
  const [isWeb, setIsWeb] = useState(window.innerWidth >= 1024);

  useEffect(() => {
    const setScale = () => {
      const layoutWidth = window.innerWidth;
      const layoutHeight = window.innerHeight;
      const visualWidth = window.visualViewport?.width || layoutWidth;
      const visualHeight = window.visualViewport?.height || layoutHeight;
      const webMode = layoutWidth >= 1024;

      setIsWeb(webMode);

      if (!webMode) {
        const uniformScale = Math.min(
          visualWidth / MOBILE_BASE_WIDTH,
          Math.max(0, (visualHeight - 0.5) / MOBILE_BASE_HEIGHT)
        );
        const fittedBaseHeight = Math.max(MOBILE_BASE_HEIGHT, (visualHeight / Math.max(uniformScale, 0.0001)) + 1);
        document.documentElement.style.setProperty('--paper-scale-x', String(uniformScale));
        document.documentElement.style.setProperty('--paper-scale-y', String(uniformScale));
        document.documentElement.style.setProperty('--paper-base-width', `${MOBILE_BASE_WIDTH}px`);
        document.documentElement.style.setProperty('--paper-base-height', `${fittedBaseHeight}px`);
        document.documentElement.style.setProperty('--paper-frame-top', '0px');
        document.documentElement.style.setProperty('--paper-translate-y', '0px');
        document.documentElement.style.setProperty('--paper-origin-y', '0%');
        return;
      }

      const scale = layoutWidth / WEB_BASE_WIDTH;
      document.documentElement.style.setProperty('--paper-scale-x', String(scale));
      document.documentElement.style.setProperty('--paper-scale-y', String(scale));
      document.documentElement.style.setProperty('--paper-base-width', `${WEB_BASE_WIDTH}px`);
      document.documentElement.style.setProperty('--paper-base-height', `${WEB_BASE_HEIGHT}px`);
      document.documentElement.style.setProperty('--paper-frame-top', '0px');
      document.documentElement.style.setProperty('--paper-translate-y', '0px');
      document.documentElement.style.setProperty('--paper-origin-y', '0%');
    };

    setScale();
    window.addEventListener('resize', setScale);
    window.visualViewport?.addEventListener('resize', setScale);

    const intervalId = window.setInterval(() => {
      setTime(getCurrentTime());
    }, 60000);

    return () => {
      window.removeEventListener('resize', setScale);
      window.visualViewport?.removeEventListener('resize', setScale);
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <About>
      <main className="paper-layout-shell">
        <div className="paper-layout-frame">
          <div className="paper-layout [font-synthesis:none] antialiased">
            {isWeb ? (
              <>
                <PaperTexture
                  contrast={0.38}
                  roughness={0.41}
                  fiber={0.4}
                  fiberSize={0.2}
                  crumples={0.42}
                  crumpleSize={0.46}
                  folds={0.32}
                  foldCount={6}
                  fade={0.07}
                  drops={0.2}
                  seed={17}
                  image={PAPER_TEXTURE_IMAGE}
                  scale={1}
                  fit="cover"
                  colorBack="#00000000"
                  colorFront="#9FADBC"
                  className="absolute left-1/2 top-0 h-[1513px] w-full -translate-x-1/2 mix-blend-difference bg-white"
                />

                <div className="absolute left-1/2 top-[83px] -translate-x-1/2 text-[#111010] font-['OPTIEngraversOldEnglish',system-ui,sans-serif] text-[124px] leading-[150px] tracking-[-0.03em]">
                  about me
                </div>

                <a className="paper-nav left-6 top-[21px]" href={navigation.left[0].href} target={navigation.left[0].href?.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{navigation.left[0].label}</a>
                <a className="paper-nav left-[105px] top-[21px]" href={navigation.left[1].href} target={navigation.left[1].href?.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{navigation.left[1].label}</a>
                <a className="paper-nav left-[821px] top-[21px]" href={navigation.right[0].href} target="_blank" rel="noopener noreferrer">{navigation.right[0].label}</a>
                <a className="paper-nav left-[895px] top-[21px]" href={navigation.right[1].href} target="_blank" rel="noopener noreferrer">{navigation.right[1].label}</a>
                <div className="paper-time paper-time-centered top-[39px]">{time}</div>

                <div className="absolute left-3 top-[49px] h-1 w-[281px] bg-[#111010]" />
                <div className="absolute left-[731px] top-[49px] h-1 w-[281px] bg-[#111010]" />

                <div className="absolute left-1/2 top-[257px] h-1 w-[1028px] -translate-x-1/2 bg-[#111010]" />
                <div className="absolute left-1/2 top-[275px] h-4 w-[1031px] -translate-x-1/2 bg-[#111010]" />

                <img src={PORTRAIT_IMAGE} alt={bio.name} className="absolute left-[123px] top-[392px] h-[391px] w-[323px] object-cover mix-blend-darken" />

                <div className="paper-right-scroll-panel paper-right-scroll-panel-web no-scrollbar">
                  <section id="biography" className="paper-scroll-section">
                    <div className="paper-scroll-subheading paper-title-optical-match">{biography.heading}</div>
                    <div className="paper-scroll-copy paper-scroll-copy-web">{biography.text}</div>
                  </section>

                  <section className="paper-scroll-section">
                    <div className="paper-scroll-subheading paper-title-optical-match">{academicInterest.heading}</div>
                    <div className="paper-scroll-copy paper-scroll-copy-web">{academicInterest.text}</div>
                  </section>

                  <section className="paper-scroll-section">
                    <div className="paper-scroll-subheading paper-title-optical-match">Academic Background</div>
                    <div className="paper-scroll-copy paper-scroll-copy-web paper-scroll-block-gap">
                      {`${academicBackground[0].degree}, ${academicBackground[0].year}\n${academicBackground[0].institution}`}
                    </div>
                    <div className="paper-scroll-copy paper-scroll-copy-web paper-scroll-block-gap">
                      {`${academicBackground[1].season}. ${academicBackground[1].program}, ${academicBackground[1].year}\n${academicBackground[1].institution}`}
                    </div>
                    <div className="paper-scroll-copy paper-scroll-copy-web paper-scroll-block-gap">
                      {`${academicBackground[2].season}. Advanced Research Compuing (ARC),\nHigh Performance Computing (HPC),\nResearch Data Management (RDM), ${academicBackground[2].year}\n${academicBackground[2].institution}`}
                    </div>
                    <div className="paper-scroll-copy paper-scroll-copy-web">
                      {`${academicBackground[3].season}. ISRC-CN3 Summer School\n(Computational Neuroscience, Neurotechnology & AI), ${academicBackground[3].year}\n${academicBackground[3].institution}`}
                    </div>
                  </section>
                </div>

                <div className="absolute left-[123px] top-[947px] flex flex-col gap-4">
                  <div className="paper-title-optical-match text-[#111010] text-[23px] leading-7 font-['Kurale',system-ui,sans-serif]">Research Interest</div>
                  <div className="w-[279px] text-[#3F3F3E] text-[15px] leading-[23px] tracking-[-0.02em] font-['Kurale',system-ui,sans-serif]">
                    {researchInterests.map((interest) => (
                      <div key={interest} className="leading-[23px]">
                        {interest}
                      </div>
                    ))}
                  </div>
                </div>


                <div className="absolute left-[942px] top-[419px] h-[598px] w-0.5 bg-[#3F3F3E]" />
                <div className="absolute left-[1007px] top-[553.5px] origin-top-left rotate-90 whitespace-nowrap text-[#3F3F3E] text-[37px] leading-[46px] font-['Kurale',system-ui,sans-serif]">
                  {bio.name}
                </div>
                <div className="absolute left-[147px] top-[799px] whitespace-nowrap text-[#3F3F3E] text-[16px] leading-5 font-['Kurale',system-ui,sans-serif]">
                  {bio.title}
                </div>

                <div className="web-footer-rule" />

                <div className="absolute left-[123px] top-[1313px] text-[#3F3F3E] text-[23px] leading-7 font-['Kurale',system-ui,sans-serif]">built with love</div>
                <a className="absolute left-[471px] top-[1313px] text-[#3F3F3E] text-[23px] leading-7 font-['Kurale',system-ui,sans-serif]" href={socialLinks[0].url} target="_blank" rel="noopener noreferrer">{socialLinks[0].label}</a>
                <a className="absolute left-[471px] top-[1342px] text-[#3F3F3E] text-[23px] leading-7 font-['Kurale',system-ui,sans-serif]" href={socialLinks[1].url} target="_blank" rel="noopener noreferrer">{socialLinks[1].label}</a>
                <a className="absolute left-[471px] top-[1371px] text-[#3F3F3E] text-[23px] leading-7 font-['Kurale',system-ui,sans-serif]" href={socialLinks[2].url} target="_blank" rel="noopener noreferrer">{socialLinks[2].label}</a>
                <a className="absolute left-[471px] top-[1400px] text-[#3F3F3E] text-[23px] leading-7 font-['Kurale',system-ui,sans-serif]" href={socialLinks[3].url} target="_blank" rel="noopener noreferrer">{socialLinks[3].label}</a>
              </>
            ) : (
              <>
                <PaperTexture
                  contrast={0.38}
                  roughness={0.41}
                  fiber={0.4}
                  fiberSize={0.2}
                  crumples={0.42}
                  crumpleSize={0.46}
                  folds={0.32}
                  foldCount={6}
                  fade={0.07}
                  drops={0.2}
                  seed={17}
                  image={PAPER_TEXTURE_IMAGE}
                  scale={1}
                  fit="cover"
                  colorBack="#00000000"
                  colorFront="#9FADBC"
                  className="mix-blend-difference left-0 -top-px absolute bg-white size-full"
                />

                <a className="paper-nav left-6 top-[21px]" href={navigation.left[0].href} target={navigation.left[0].href?.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{navigation.left[0].label}</a>
                <a className="paper-nav left-[105px] top-[21px]" href={navigation.left[1].href} target={navigation.left[1].href?.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{navigation.left[1].label}</a>
                <div className="paper-time paper-time-centered">{time}</div>
                <a className="paper-nav left-[589px] top-[21px]" href={navigation.right[0].href} target="_blank" rel="noopener noreferrer">{navigation.right[0].label}</a>
                <a className="paper-nav left-[663px] top-[21px]" href={navigation.right[1].href} target="_blank" rel="noopener noreferrer">{navigation.right[1].label}</a>

                <div className="paper-nav-rule left-3" />
                <div className="paper-nav-rule left-[499px]" />

                <div className="absolute left-1/2 top-[83px] -translate-x-1/2">
                  <div className="paper-title">about me</div>
                </div>

                <div className="paper-divider-thin" />
                <div className="paper-divider-thick" />

                <div className="paper-subsection-title paper-title-optical-match left-9 top-[930px]">Research Interest</div>

                <img src={PORTRAIT_IMAGE} alt={bio.name} className="paper-portrait" />

                <div className="paper-right-scroll-panel paper-right-scroll-panel-mobile no-scrollbar">
                  <section className="paper-scroll-section">
                    <div className="paper-scroll-subheading paper-title-optical-match">{biography.heading}</div>
                    <div className="paper-mobile-body paper-scroll-copy">{biography.text}</div>
                  </section>

                  <section className="paper-scroll-section">
                    <div className="paper-scroll-subheading paper-title-optical-match">{academicInterest.heading}</div>
                    <div className="paper-mobile-body paper-scroll-copy">{academicInterest.text}</div>
                  </section>

                  <section className="paper-scroll-section">
                    <div className="paper-scroll-subheading paper-title-optical-match">Academic Background</div>
                    <div className="paper-mobile-body paper-scroll-copy paper-scroll-block-gap">
                      {`${academicBackground[0].degree}, ${academicBackground[0].year}\n${academicBackground[0].institution}`}
                    </div>
                    <div className="paper-mobile-body paper-scroll-copy paper-scroll-block-gap">
                      {`${academicBackground[1].season}. ${academicBackground[1].program}, ${academicBackground[1].year}\n${academicBackground[1].institution}`}
                    </div>
                    <div className="paper-mobile-body paper-scroll-copy paper-scroll-block-gap">
                      {`${academicBackground[2].season}. Advanced Research Compuing (ARC),\nHigh Performance Computing (HPC),\nResearch Data Management (RDM), ${academicBackground[2].year}\n${academicBackground[2].institution}`}
                    </div>
                    <div className="paper-mobile-body paper-scroll-copy">
                      {`${academicBackground[3].season}. ISRC-CN3 Summer School\n(Computational Neuroscience, Neurotechnology & AI), ${academicBackground[3].year}\n${academicBackground[3].institution}`}
                    </div>
                  </section>
                </div>

                <div className="paper-body left-9 top-[974px] w-[279px] text-[15px] leading-[23px] tracking-[-0.02em]">
                  {researchInterests.map((interest) => (
                    <div key={interest} className="leading-[23px]">
                      {interest}
                    </div>
                  ))}
                </div>

                <div className="paper-vertical-rule" />
                <div className="mobile-footer-rule" />
                <div className="paper-name-rail">{bio.name}</div>
                <div className="paper-caption">{bio.title}</div>

                <div className="paper-footer-label left-[23px] top-[1241px]">built with love</div>
                <a className="paper-footer-label left-[383px] top-[1241px]" href={socialLinks[0].url} target="_blank" rel="noopener noreferrer">{socialLinks[0].label}</a>
                <a className="paper-footer-label left-[383px] top-[1270px]" href={socialLinks[1].url} target="_blank" rel="noopener noreferrer">{socialLinks[1].label}</a>
                <a className="paper-footer-label left-[383px] top-[1299px]" href={socialLinks[2].url} target="_blank" rel="noopener noreferrer">{socialLinks[2].label}</a>
                <a className="paper-footer-label left-[383px] top-[1328px]" href={socialLinks[3].url} target="_blank" rel="noopener noreferrer">{socialLinks[3].label}</a>

              </>
            )}
          </div>
        </div>
      </main>
    </About>
  );
}

export default App;