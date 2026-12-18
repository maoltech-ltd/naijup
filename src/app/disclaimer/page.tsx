import type { Metadata } from "next";
import Link from "next/link";
import PolicyPage from "@/src/components/Elements/PolicyPage";
import siteMetadata from "@/src/utils/sitemetadata";

// TODO(owner): review and edit this text (ideally with a lawyer) before relying
// on it. Add the company's legal name, registration details and any analyst
// holdings/conflict-of-interest policy, then update UPDATED below.
const UPDATED = "18 December 2026";
const url = `${siteMetadata.siteUrl}/disclaimer`;
const description =
  "NaijUp publishes financial news and analysis for information only. It is not investment advice. Read our full disclaimer before acting on any content.";

export const metadata: Metadata = {
  title: "Disclaimer",
  description,
  alternates: { canonical: url },
  openGraph: { title: "Disclaimer | NaijUp", description, url, type: "website" },
};

export default function DisclaimerPage() {
  return (
    <PolicyPage title="Disclaimer" updated={UPDATED}>
      <h2>Not financial advice</h2>
      <p>
        Everything published on {siteMetadata.siteName} — news, analysis, stock reviews, ratings,
        price targets, calculators and market data — is for general information and education only.
        It is not investment, financial, tax or legal advice, and it is not a recommendation or
        offer to buy or sell any security, currency or other asset.
      </p>
      <p>
        We do not know your personal circumstances, goals or risk tolerance. Before making any
        financial decision, do your own research and consider speaking with a licensed financial
        adviser or a broker registered with the Securities and Exchange Commission (SEC) Nigeria.
      </p>

      <h2>Ratings and price targets</h2>
      <p>
        Where an article gives a rating (such as &ldquo;buy&rdquo;, &ldquo;hold&rdquo; or
        &ldquo;sell&rdquo;) or a price target, it is the opinion of the writer at the time of
        publication, based on information available then. Opinions can change without notice and
        may turn out to be wrong. {siteMetadata.siteName} is not registered with the SEC as an
        investment adviser.
      </p>

      <h2>Risk</h2>
      <p>
        Investing involves risk, including the loss of the money you invest. Past performance does
        not guarantee future returns. Cryptocurrencies and foreign-exchange markets are especially
        volatile.
      </p>

      <h2>Accuracy of information</h2>
      <p>
        We work to keep our content accurate and up to date, but we cannot guarantee that every
        figure, rate or price is complete, current or error-free. Market data may be delayed.
        Calculator results are estimates based on the inputs you give. If you spot an error,
        please tell us through our <Link href="/contact">contact page</Link>; see our{" "}
        <Link href="/editorial-policy">editorial policy</Link> for how corrections are handled.
      </p>

      <h2>Third-party links and advertising</h2>
      <p>
        Our pages may contain advertising and links to other websites. We are not responsible for
        the content, products or services of third parties, and a link or an advertisement is not
        an endorsement.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this disclaimer can be sent to{" "}
        <a href={`mailto:${siteMetadata.email}`}>{siteMetadata.email}</a>.
      </p>
    </PolicyPage>
  );
}
