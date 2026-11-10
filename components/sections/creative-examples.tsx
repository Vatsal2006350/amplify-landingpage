import { RvLine } from "../liquid/heading";
import { PhotoStory } from "../liquid/photo-story";

export function CreativeExamples() {
  return (
    <section id="images-ads" className="scroll-mt-[80px]">
      <div className="mx-auto max-w-[1200px] px-4 pt-16 sm:px-6 sm:pt-24">
        <p className="eyebrow">Product Studio & AI Ads</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 className="type-h2 text-[34px] sm:text-[50px] lg:col-span-7">
            <RvLine>One product photo.</RvLine>
            <RvLine>
              <em>More ways to sell it.</em>
            </RvLine>
          </h2>
          <p className="creative-lede text-[15px] leading-[1.7] text-[var(--ink-muted)] lg:col-span-5">
            Create product images and campaign variations from photos you
            already have, without arranging a new shoot for every campaign.
            Review your assets before publishing.
          </p>
        </div>
      </div>
      <PhotoStory />
    </section>
  );
}
