import React from "react";
import PageLayout from "./PageLayout";

export default function SupportPage({ onNavigate }) {
  return (
    <PageLayout
      title="Support"
      description="Get help with your DryPad account or the notes app."
      onNavigate={onNavigate}
    >
      <section>
        <h2 className="text-lg font-semibold">Contact support</h2>
        <p className="mt-2 text-sm text-gray-300">
          Email{" "}
          <a
            href="mailto:satyamtripathipm@gmail.com"
            className="text-[#0177db] hover:underline"
          >
            satyamtripathipm@gmail.com
          </a>{" "}
          and include a description of the issue and the device or browser
          you&apos;re using.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Keep your account safe</h2>
        <p className="mt-2 text-sm text-gray-300">
          Do not include your password, verification code, backup code, or
          device PIN in a support email.
        </p>
      </section>
    </PageLayout>
  );
}
