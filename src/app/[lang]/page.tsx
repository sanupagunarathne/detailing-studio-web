import { notFound } from "next/navigation";
import { SelectionProvider } from "@/components/selection/SelectionProvider";
import { BeforeAfterSection } from "@/components/sections/BeforeAfterSection";
import { Booking } from "@/components/sections/Booking";
import { Equipment } from "@/components/sections/Equipment";
import { Hero } from "@/components/sections/Hero";
import { Kurunegala } from "@/components/sections/Kurunegala";
import { Questions } from "@/components/sections/Questions";
import { ServicePicker } from "@/components/sections/ServicePicker";
import { LocalBusinessData } from "@/components/sections/LocalBusinessData";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { SiteHeader } from "@/components/sections/SiteHeader";
import { StorySection } from "@/components/sections/StorySection";
import { StudioStage } from "@/components/sections/StudioStage";
import { Wash } from "@/components/sections/Wash";
import { ScrollDirector } from "@/components/three/ScrollDirector";
import { isLocale } from "@/config/locales";
import { getDictionary } from "@/i18n";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <>
      <SiteHeader dict={dict} lang={lang} />
      <SelectionProvider>
        <main id="main" className="pt-[var(--header-h)] lg:pt-0">
          {/* Sections 1–6 share one pinned studio scene on black */}
          <div className="relative bg-ink">
            <StudioStage dict={dict} />
            <ScrollDirector />
            <Hero dict={dict} />
            <Wash dict={dict} />
            <StorySection id="polish" {...dict.polish} />
            <StorySection id="ceramic" {...dict.ceramic} />
            <StorySection id="ppf" {...dict.ppf} />
            <ServicePicker
              t={{
                picker: dict.picker,
                serviceTypes: dict.serviceTypes,
                groups: dict.groups,
                options: dict.options,
                vehicles: dict.vehicles,
              }}
            />
          </div>
          <BeforeAfterSection dict={dict} />
          <Equipment dict={dict} />
          <Kurunegala dict={dict} />
          <Booking dict={dict} />
          <Questions dict={dict} />
        </main>
      </SelectionProvider>
      <SiteFooter dict={dict} lang={lang} />
      <LocalBusinessData lang={lang} description={dict.meta.description} />
    </>
  );
}
