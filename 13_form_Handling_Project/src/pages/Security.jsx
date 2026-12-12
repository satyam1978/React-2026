import React from "react";
import PageLayout from "./PageLayout";

export default function SecurityPage({ onNavigate }) {
  return (
    <PageLayout
      title="Security"
      description="An overview of security features available in DryPad."
      onNavigate={onNavigate}
    >
      <section>
        <h2 className="text-lg font-semibold">Account verification</h2>
        <p className="mt-2 text-sm text-gray-300">
          DryPad supports email verification codes during account and sign-in
          flows, and backup codes for accounts with two-factor verification
          enabled.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Optional device PIN</h2>
        <p className="mt-2 text-sm text-gray-300">
          When configured, a device PIN can encrypt notes on the client before
          they are saved. Without a PIN, this client-side encryption is not
          applied.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Report a security concern</h2>
        <p className="mt-2 text-sm text-gray-300">
          If you believe you have found a security issue, email{" "}
          <a
            href="mailto:satyamtripathipm@gmail.com"
            className="text-[#0177db] hover:underline"
          >
            satyamtripathipm@gmail.com
          </a>{" "}
          with a concise description. Do not include real passwords, tokens, or
          private note content.
        </p>
      </section>
    </PageLayout>
  );
}
