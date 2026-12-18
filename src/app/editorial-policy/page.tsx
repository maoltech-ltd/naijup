import type { Metadata } from "next";
import Link from "next/link";
import PolicyPage from "@/src/components/Elements/PolicyPage";
import siteMetadata from "@/src/utils/sitemetadata";

// TODO(owner): review and edit this text so it matches how the newsroom really
// works: name the editor(s), describe fact-checking and the use of AI tools if
// any, and add the ownership/funding details. Then update UPDATED below.
const UPDATED = "18 December 2026";
const url = `${siteMetadata.siteUrl}/editorial-policy`;
const description =
  "How NaijUp researches, writes, edits and corrects its Nigerian finance news and analysis, and how we keep advertising separate from editorial content.";

export const metadata: Metadata = {
  title: "Editorial Policy",
  description,
  alternates: { canonical: url },
  openGraph: { title: "Editorial Policy | NaijUp", description, url, type: "website" },
};

export default function EditorialPolicyPage() {
  return (
    <PolicyPage title="Editorial Policy" updated={UPDATED}>
      <p>
        {siteMetadata.siteName} covers Nigerian finance, markets, the economy, business and
        startups. This page explains the standards our writers and editors follow.
      </p>

      <h2>Accuracy and sourcing</h2>
      <p>
        We base our reporting on primary sources wherever possible: official statements and data
        from bodies such as the Central Bank of Nigeria, the National Bureau of Statistics, the
        Nigerian Exchange and company filings. We link to or name our sources so readers can check
        them. Figures are checked before publication.
      </p>

      <h2>Independence</h2>
      <p>
        Our coverage is not for sale. Advertisers and partners have no say in what we write.
        Sponsored or paid content, if we publish any, is clearly labelled as such.
      </p>

      <h2>Analysis and opinion</h2>
      <p>
        Analysis pieces, including stock reviews with ratings or price targets, reflect the
        writer&apos;s view and are labelled as analysis. They are not personal financial advice;
        see our <Link href="/disclaimer">disclaimer</Link>. Writers must disclose any holdings in
        or relationship with a company they rate.
      </p>

      <h2>Authors</h2>
      <p>
        Every article carries the name of its author, linked to an author page. Articles are
        reviewed by an editor before publication.
      </p>

      <h2>Corrections</h2>
      <p>
        When we get something wrong, we fix it promptly and, for significant errors, note the
        correction on the article. To report an error, use our{" "}
        <Link href="/contact">contact page</Link> or email{" "}
        <a href={`mailto:${siteMetadata.email}`}>{siteMetadata.email}</a>.
      </p>

      <h2>Updates</h2>
      <p>
        Market-moving stories may be updated as new information arrives. The date an article was
        last updated is shown in its page data.
      </p>
    </PolicyPage>
  );
}
