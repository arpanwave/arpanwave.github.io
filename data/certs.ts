export type Certificate = {
  id: number;
  src: string;
  title: string;
  issuer: string;
  date: string;
  width: number;
  height: number;
};

const dir = "/images/certificates";

/** Newest first. */
export const certificates: Certificate[] = [
  { id: 4, src: `${dir}/cert-4.webp`, title: "Artificial Intelligence and Machine Learning", issuer: "Techonet", date: "July 2026", width: 558, height: 787 },
  { id: 8, src: `${dir}/cert-8.webp`, title: "Python", issuer: "Techonet", date: "August 2025", width: 601, height: 846 },
  { id: 2, src: `${dir}/cert-2.webp`, title: "Assets, Threats, and Vulnerabilities", issuer: "Google", date: "May 2024", width: 1111, height: 862 },
  { id: 9, src: `${dir}/cert-9.webp`, title: "Tools of the Trade: Linux and SQL", issuer: "Google", date: "May 2024", width: 1116, height: 861 },
  { id: 3, src: `${dir}/cert-3.webp`, title: "API Fundamentals Student Expert", issuer: "Postman", date: "April 2024", width: 1143, height: 813 },
  { id: 5, src: `${dir}/cert-5.webp`, title: "Connect and Protect: Networks and Network Security", issuer: "Google", date: "April 2024", width: 1115, height: 861 },
  { id: 7, src: `${dir}/cert-7.webp`, title: "Play It Safe: Manage Security Risks", issuer: "Google", date: "February 2024", width: 1115, height: 861 },
  { id: 6, src: `${dir}/cert-6.webp`, title: "Foundations of Cybersecurity", issuer: "Google", date: "January 2024", width: 1116, height: 857 },
  { id: 1, src: `${dir}/cert-1.webp`, title: "Geoprocessing using Python", issuer: "ISRO (IIRS)", date: "August 2023", width: 1218, height: 863 },
];
