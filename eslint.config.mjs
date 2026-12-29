import next from "eslint-config-next/core-web-vitals";

const config = [
  ...next,
  // shadcn/ui primitives are generated; the wordmark and data-URI images deliberately use <img>.
  // /api/export/* links are file downloads, so they must be plain anchors.
  { rules: { "@next/next/no-img-element": "off", "@next/next/no-html-link-for-pages": "off" } },
  { ignores: [".next/**", "next-env.d.ts", "src/components/ui/**"] },
];

export default config;
