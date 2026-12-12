import React from "react";
import PageLayout from "./PageLayout";

export default function PrivacyPolicyPage({ onNavigate }) {
  return (
    <PageLayout
      title="Privacy Policy"
      description="An overview of privacy topics for DryPad users. Confirm the details of your deployed service before publishing this as a final policy."
      onNavigate={onNavigate}
    >
      <section>
        <h2 className="text-lg font-semibold">Information used by DryPad</h2>
        <p className="mt-2 text-sm text-gray-300">
          Creating an account can involve your name, email address, phone
          number, and account credentials. DryPad also processes the notes and
          account information needed to provide its features.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Notes and device PIN</h2>
        <p className="mt-2 text-sm text-gray-300">
          A device PIN can enable client-side encryption for notes. Without a
          PIN, that additional client-side encryption is not applied. Review
          your settings before saving sensitive information.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Storage and retention</h2>
        <p className="mt-2 text-sm text-gray-300">
          Storage, retention, deletion, and any third-party processing depend
          on the server and hosting configuration used by your DryPad
          deployment. Those practices should be documented here before this
          policy is treated as complete.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Questions</h2>
        <p className="mt-2 text-sm text-gray-300">
          For privacy questions, contact{" "}
          <a
            href="mailto:satyamtripathipm@gmail.com"
            className="text-[#0177db] hover:underline"
          >
            satyamtripathipm@gmail.com
          </a>
          .
        </p>
      </section>
    </PageLayout>
  );
}
