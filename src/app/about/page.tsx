import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Nithin · My Tracker",
  description: "Nithin P, Senior Software Engineer: React, TypeScript, Node.js, GCP and AI/LLM systems.",
};

const SKILLS: [string, string[]][] = [
  ["AI / LLM", ["LLM orchestration (Claude, GPT via OpenRouter)", "Structured data extraction", "Speech-to-text", "Prompt engineering", "Human-in-the-loop automation"]],
  ["Frontend", ["TypeScript", "JavaScript (ES6+)", "React.js", "Next.js (SSR)", "HTML5", "CSS3", "Tailwind CSS"]],
  ["Backend", ["Node.js", "Express.js", "REST", "GraphQL", "OAuth 2.0", "Webhooks"]],
  ["Cloud", ["Cloud Run", "Cloud Functions", "Pub/Sub", "Cloud Tasks", "Cloud Storage", "Firebase"]],
  ["Databases", ["PostgreSQL", "Firestore", "MongoDB"]],
  ["DevOps", ["Git", "Docker", "GitHub Actions", "Google Cloud Build"]],
];

const WORK = [
  "Work with LLMs (Claude and GPT via OpenRouter) to turn free-form text and voice input into structured data, with automated follow-ups for missing details.",
  "Designed an end-to-end conversational workflow on Cloud Run and Cloud Tasks, from chat-based requests through to payments and fulfilment, with human escalation for high-risk cases.",
  "Engineered a reliable webhook layer with signature verification, idempotent processing and async job scheduling for retries and timeouts.",
  "Implemented compliance checks and an append-only audit trail in PostgreSQL for full traceability.",
  "Led the migration of the customer-facing website and admin CMS from Vue.js to a server-rendered React / Next.js architecture, improving initial page load performance.",
  "Built serverless Node.js services on Google Cloud Functions with Pub/Sub and Cloud Tasks for scalable workflow automation.",
  "Automated invoice generation with the Zoho Books API using OAuth 2.0 and webhooks for real-time financial sync.",
  "Integrated Razorpay, WATI (WhatsApp), Exotel (SMS) and SendGrid (email) into a unified payment and notification pipeline with retry handling.",
  "Built CI/CD pipelines with GitHub Actions and Google Cloud Build for automated testing, linting and deployments.",
];

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="mb-3 font-display text-xl font-extrabold sm:mb-4 sm:text-2xl">{children}</h2>;
const Section = ({ children }: { children: React.ReactNode }) => <section className="mt-6 border-t border-[#262626] pt-6 sm:mt-8 sm:pt-8">{children}</section>;

export default function About() {
  return (
    <>
      <main className="mx-auto max-w-[820px] px-4 pb-6 pt-7 sm:px-5 sm:pt-20">
        <div className="mb-5 flex items-center gap-4 sm:mb-7 sm:flex-wrap sm:gap-x-8 sm:gap-y-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/nithin.jpg" alt="Photo of Nithin P" className="size-[84px] shrink-0 rounded-full border-2 border-ink object-cover grayscale sm:size-[132px]" />
          <div>
            <h1 className="font-display text-[28px] font-extrabold leading-none sm:text-[56px]">Nithin P</h1>
            <p className="mt-1.5 text-[15px] font-semibold sm:mt-2 sm:text-[19px]">Senior Software Engineer at Hype Luxury</p>
            <p className="text-sm text-mute sm:text-[15px]">Karkala, Karnataka, India</p>
          </div>
        </div>

        <p className="mb-5 max-w-[66ch] text-base text-[#e6e6e6] sm:mb-6 sm:text-xl">
          Software engineer with 3+ years of experience building event-driven, serverless systems on Google Cloud and server-rendered frontends with
          React and Next.js. I work with LLM pipelines and human-in-the-loop automation in AI-driven platforms, with a focus on idempotent API design,
          async processing and secure third-party integrations.
        </p>

        <div className="flex flex-wrap gap-2.5">
          <a className="btn btn-primary min-h-11 px-5 sm:min-h-12 sm:px-6" href="https://www.linkedin.com/in/nithin-p-874361153/" target="_blank" rel="noopener noreferrer">
            Connect on LinkedIn
          </a>
          <a className="btn min-h-11 border border-[#444] bg-transparent px-5 sm:min-h-12 sm:px-6" href="mailto:nithinpacharya@gmail.com">Email me</a>
        </div>
        <p className="mt-1.5 text-sm text-mute">nithinpacharya@gmail.com</p>

        <Section>
          <H2>Skills</H2>
          <dl className="grid gap-x-5 gap-y-2 sm:grid-cols-[8.5em_minmax(0,1fr)]">
            {SKILLS.map(([group, items]) => (
              <div key={group} className="contents">
                <dt className="pt-1 text-[15px] text-mute">{group}</dt>
                <dd className="mb-2.5 flex flex-wrap gap-1.5">
                  {items.map((s) => <span key={s} className="whitespace-nowrap rounded-full border border-[#3a3a3a] px-3 py-0.5 text-sm">{s}</span>)}
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section>
          <H2>Experience</H2>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 className="font-display text-lg font-semibold sm:text-xl">Senior Software Engineer</h3>
            <span className="text-[15px] text-mute">Feb 2023 – Present</span>
          </div>
          <p className="text-[#bdbdbd]">Hype Luxury</p>
          <ul className="mt-4 list-disc pl-5 marker:text-[#666]">
            {WORK.map((w) => <li key={w} className="mb-2 text-[#d0d0d0]">{w}</li>)}
          </ul>
        </Section>

        <Section>
          <H2>Education</H2>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 className="font-display text-lg font-semibold sm:text-xl">B.Tech in Civil Engineering</h3>
            <span className="text-[15px] text-mute">2018 – 2022</span>
          </div>
          <p className="text-[#bdbdbd]">NMAM Institute of Technology · CGPA 8.38</p>
        </Section>

        <Section>
          <H2>About this app</H2>
          <p className="text-mute">I built My Tracker as one simple place to keep expenses, income, EMIs, schedule, to-dos and workouts, private to each account and available on any device.</p>
          <Link href="/" className="btn mt-4 border border-[#444] bg-transparent">Open My Tracker</Link>
        </Section>
      </main>
      <footer className="px-4 pb-24 pt-8 text-center text-[13px] text-[#777]">
        <Link href="/" className="text-[#aaa] underline underline-offset-4">My Tracker</Link> ·{" "}
        <Link href="/privacy" className="text-[#aaa] underline underline-offset-4">Privacy policy</Link>
      </footer>
    </>
  );
}
