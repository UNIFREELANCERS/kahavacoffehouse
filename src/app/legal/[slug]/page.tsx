import { notFound } from "next/navigation";

const pages = {
  privacy: {
    title: "Privacy",
    body: "This demonstration stores cart selections locally in your browser. It does not transmit payment or personal data to a server.",
  },
  terms: {
    title: "Terms",
    body: "This Kahava website is a fictional brand demonstration. Prices and availability are illustrative.",
  },
};

export function generateStaticParams() {
  return [{ slug: "privacy" }, { slug: "terms" }];
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug !== "privacy" && slug !== "terms") notFound();
  const page = pages[slug];
  return (
    <main className="inner-page legal-page">
      <p className="eyebrow eyebrow--gold">Kahava Coffee House</p>
      <h1>{page.title}</h1>
      <p>{page.body}</p>
    </main>
  );
}
