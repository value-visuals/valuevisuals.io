"use client";



import { Hero } from "@/components/hero/hero";

{/**import { useRedirectWarning } from "@/lib/redirect"; 
  import { FAQs } from "@/components/faqs/faqs";
import { Features } from "@/components/features/features";
import { Footer } from "@/components/footer/footer";
import { Quote } from "@/components/quote/quote";
import { Showcase } from "@/components/showcase/showcase";
import { Testimonials } from "@/components/testimonials/testimonials";
  */}

export default function Home() {
  {/**useRedirectWarning();**/}

  return (
    <>
      <Hero />
      {/**<Showcase />
      <Quote />
      <Features />
      <Testimonials />
      <FAQs />
      <Footer />**/}
    </>
  );
}
