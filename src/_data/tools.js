// The list of tools. The home page builds one panel per entry.
// To add a tool, add one entry at the end with the next number.
// The first link is shown as the main button.
export default [
  {
    number: 1,
    name: "hk-open-data-skills",
    description:
      "28 agent skills that teach an AI agent to query Hong Kong's public open data, such as weather, buses, MTR, parking and A&E waiting times. No API key and no server needed.",
    links: [{ label: "GitHub", href: "https://github.com/samsonllam/hk-open-data-skills" }],
  },
  {
    number: 2,
    name: "fgakit",
    description: "A Google Docs-style sharing UI for React that runs on OpenFGA or SpiceDB.",
    links: [
      { label: "GitHub", href: "https://github.com/samsonllam/fgakit" },
      {
        label: "Try it in your browser (simulated engine)",
        href: "https://samsonllam.github.io/fgakit/demo/",
      },
    ],
  },
];
