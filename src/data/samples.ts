export interface Sample {
  id: string;
  label: string;
  text: string;
}

/** The five public samples from the build spec. Also used by the test suite. */
export const SAMPLES: Sample[] = [
  {
    id: "website-quick",
    label: "1. A vague website request",
    text: "Build a modern website quickly",
  },
  {
    id: "website-five-page",
    label: "2. A five-page website with details",
    text: "I need a 5-page website - Home, About, Services, Gallery, Contact - with a contact form. I will provide all text and photos. Need it live by 20 January.",
  },
  {
    id: "logo-bakery",
    label: "3. A logo with a low budget",
    text: "Make a logo for my bakery, something premium and attractive, low budget",
  },
  {
    id: "instagram",
    label: "4. Daily Instagram posts",
    text: "Post daily on Instagram for my shop, good quality reels etc.",
  },
  {
    id: "whatsapp-app",
    label: "5. An app like WhatsApp",
    text: "Build an app like WhatsApp but simple, ASAP",
  },
];

/** Demo runs these three in order - each scores and risks differently. */
export const DEMO_REQUESTS: string[] = [
  "Build a modern website quickly",
  "Need a logo for my bakery, make it premium and cheap, need it by tomorrow",
  "Build an app for food delivery in Bagalkot with login, payment and tracking, budget 50000",
];

export interface SamplePrompt {
  id: string;
  label: string;
  text: string;
}

/** The four chips in the Paste card. Text only - results always come from analyse(). */
export const SAMPLE_PROMPTS: SamplePrompt[] = [
  {
    id: "website",
    label: "Website",
    text: "Build a modern website quickly",
  },
  {
    id: "saas",
    label: "SaaS",
    text: "Build a SaaS dashboard for our analytics product, modern and professional, simple to use",
  },
  {
    id: "landing",
    label: "Landing",
    text: "I need a landing page for our product launch, clean and professional, live by next Friday",
  },
  {
    id: "ecommerce",
    label: "E-commerce",
    text: "Build an e-commerce store with 20 products, online payment and a contact form, budget Rs. 40,000, live by 15 March",
  },
];
