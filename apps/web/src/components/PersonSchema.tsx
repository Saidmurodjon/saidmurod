// JSON-LD Person entity, rendered once on the homepage so Google can tie
// saidmurod.com and its profile links (GitHub, LinkedIn, Scholar, ORCID,
// Scopus, Web of Science) together as one entity — the basis for a
// knowledge-panel-style rich result on brand-name searches.
const PERSON_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Saidmurod Hamdam",
  url: "https://saidmurod.com",
  jobTitle: ["Full-stack developer", "Energy auditor", "Power-engineering researcher"],
  email: "mailto:info@saidmurod.com",
  telephone: "+998911312071",
  sameAs: [
    "https://github.com/Saidmurodjon",
    "https://www.linkedin.com/in/saidmurodjon/",
    "https://www.instagram.com/saidmurodjon.khamdamov/",
    "https://t.me/saidmurod_hamdam",
    "https://scholar.google.com/citations?user=BaANHkUAAAAJ&hl=en",
    "https://orcid.org/0009-0001-5136-5830",
    "https://www.scopus.com/authid/detail.uri?authorId=59227849800",
    "https://www.webofscience.com/wos/author/record/QQC-3251-2026",
    "https://blog.saidmurod.com",
  ],
};

export function PersonSchema() {
  return <script type="application/ld+json">{JSON.stringify(PERSON_SCHEMA)}</script>;
}
