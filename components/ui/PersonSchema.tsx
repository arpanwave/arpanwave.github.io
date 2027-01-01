import { site } from "@/lib/site";

const schema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Arpan Verma",
  jobTitle: "Software Engineer",
  description: site.description,
  url: `${site.url}/`,
  sameAs: [site.github, "https://www.linkedin.com/in/arpan99"],
};

export default function PersonSchema() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}
