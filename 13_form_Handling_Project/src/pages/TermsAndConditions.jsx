import React from "react";
import PageLayout from "./PageLayout";

export default function TermsAndConditionsPage({ onNavigate }) {
  return (
    <PageLayout
      title="Terms & Conditions"
      description="A draft overview of using DryPad. Review and adapt these terms for your service and jurisdiction before publication."
      onNavigate={onNavigate}
    >
      <section>
        <h2 className="text-lg font-semibold">Using DryPad</h2>
        <p className="mt-2 text-sm text-gray-300">
          Use DryPad lawfully and do not interfere with the service or attempt
          to access another person&apos;s account. You are responsible for
          keeping your account credentials and device PIN private.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Your content</h2>
        <p className="mt-2 text-sm text-gray-300">
          You remain responsible for the notes and other information you add to
          DryPad, including ensuring you have the right to store or share it.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Service and updates</h2>
        <p className="mt-2 text-sm text-gray-300">
          Features may change as DryPad is developed. This draft does not
          define service availability, warranties, liability, dispute
          resolution, or governing law; add terms that reflect the actual
          service before relying on this page as a legal agreement.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Contact</h2>
        <p className="mt-2 text-sm text-gray-300">
          Contact{" "}
          <a
            href="mailto:satyamtripathipm@gmail.com"
            className="text-[#0177db] hover:underline"
          >
            satyamtripathipm@gmail.com
          </a>{" "}
          with questions about these terms.
        </p>
      </section>
    </PageLayout>
  );
}
