import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy Policy · My Tracker" };

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="mb-2 mt-8 font-display text-[22px] font-extrabold">{children}</h2>;
const P = ({ children }: { children: React.ReactNode }) => <p className="mb-4 text-[#d0d0d0]">{children}</p>;

export default function Privacy() {
  return (
    <main className="mx-auto max-w-[720px] px-5 pb-24 pt-10 text-[17px] leading-relaxed sm:pt-16">
      <h1 className="mb-2 font-display text-[34px] font-extrabold leading-tight sm:text-[44px]">Privacy Policy</h1>
      <p className="mb-6 text-[15px] text-mute">My Tracker · Last updated 2 December 2026</p>
      <P>My Tracker is a personal tracker for expenses, income, EMIs, schedule and to-do lists. This page explains what information it collects and how it is used.</P>

      <H2>What we collect</H2>
      <ul className="mb-4 list-disc space-y-2 pl-5 text-[#d0d0d0]">
        <li><b className="text-ink">Your Google account details:</b> when you sign in with Google, we receive your name, email address and a unique account ID. We never receive your Google password.</li>
        <li><b className="text-ink">What you enter:</b> the expenses, income, EMIs and bills, schedule items, tasks and settings you add to the tracker.</li>
      </ul>

      <H2>How it is used</H2>
      <P>Your information is used only to sign you in and to show you your own tracker on any device. It is not sold, shared with advertisers or used for marketing.</P>

      <H2>Where it is stored</H2>
      <P>Data is stored with Supabase, our database provider, and the website is hosted by Netlify. Each account can only read and change its own entries. The site owner can technically access the database for maintenance.</P>

      <H2>Deleting your data</H2>
      <P>You can delete individual entries at any time from inside the tracker. To delete your account and all of your data, email the address below and it will be removed.</P>

      <H2>Contact</H2>
      <P>Questions or deletion requests: <a className="underline" href="mailto:nithinpadamnur@gmail.com">nithinpadamnur@gmail.com</a></P>

      <p className="mt-8 text-[15px] text-mute"><Link href="/" className="underline">← Back to My Tracker</Link></p>
    </main>
  );
}
