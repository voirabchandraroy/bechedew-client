const SECTIONS = [
  {
    title: "1. Using Bechedaw.com",
    body: "Bechedaw.com is a community marketplace for pre-owned goods. By creating an account you agree to provide accurate information, keep your login credentials safe, and use the platform only for lawful buying and selling.",
  },
  {
    title: "2. Seller accounts",
    body: "Seller accounts require admin approval. Sellers must describe items honestly, including condition and any defects, use their own photos, and ship sold items promptly. Misleading listings may be removed and accounts may be suspended.",
  },
  {
    title: "3. Listings & moderation",
    body: "All listings are moderated before they appear publicly. Prohibited items, counterfeit goods and illegal products are not allowed. We may edit, reject or remove listings that break these rules.",
  },
  {
    title: "4. Orders & payments",
    body: "Payments are processed securely through Stripe. An order is confirmed once payment succeeds. Buyers should confirm delivery in their dashboard after receiving the item; sellers should mark orders as shipped with accurate information.",
  },
  {
    title: "5. Cancellations & refunds",
    body: "Orders can be cancelled before shipment. If an item is not delivered or is materially different from its description, contact support — eligible orders may be refunded by the admin team to the original payment method.",
  },
  {
    title: "6. Reviews",
    body: "Buyers may review sellers after delivery. Reviews must be honest and respectful. Abusive or fake reviews may be removed by the admin team.",
  },
  {
    title: "7. Account suspension",
    body: "We may ban accounts that violate these terms, attempt fraud, or harm other community members. Banned users lose access to buying and selling features.",
  },
  {
    title: "8. Changes to these terms",
    body: "We may update these terms as the platform grows. Continued use of Bechedaw.com after changes means you accept the updated terms.",
  },
];

export default function TermsPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-bold lg:text-4xl">Terms &amp; Conditions</h1>
      <p className="mt-2 text-base-content/60">
        Please read these terms before buying or selling on Bechedaw.com.
      </p>
      <div className="mt-8 space-y-6 rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm lg:p-8">
        {SECTIONS.map((section) => (
          <div key={section.title}>
            <h2 className="font-semibold">{section.title}</h2>
            <p className="mt-1.5 leading-relaxed text-base-content/70">{section.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
