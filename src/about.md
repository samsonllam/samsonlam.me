---
layout: layouts/page.njk
permalink: /about/
title: About
photo: true
templateEngineOverride: njk,md
---

## Tools

{% toolTag 1 %}

Tool #1 is hk-open-data-skills. It is a set of 28 agent skills that teach an AI agent to query Hong Kong's public open data, such as weather, buses, MTR, parking and A&E waiting times. I put it on GitHub in February 2026 and released v1.0.0 in December 2026.

{% toolTag 2 %}

Tool #2 is fgakit. It is a Google Docs-style sharing UI for React that runs on OpenFGA or SpiceDB. I launched it in December 2026 with zero users. I am giving it 8 weeks to find out if anyone needs it, and I will post the numbers on LinkedIn.

For fgakit, I wrote the spec and made the design decisions. AI coding agents wrote most of the code, against tests that run on real OpenFGA and SpiceDB.

{% toolTag 3 %}

Tool #3 is claude-agent-sentry. It sends Claude Agent SDK runs to Sentry as agent traces: every model call, tool call and subagent becomes a span, with tokens and cost. I built it in December 2026 for Sentry's agent tracing challenge on DEV, because Sentry's JavaScript SDK has no instrumentation for that SDK. It is a community package, not affiliated with Sentry or Anthropic, and it is not on npm yet.

I debugged it with its own traces. They showed one model request in every run that never appears in the SDK's message stream: the request that writes the session title. The write-up with the Sentry screenshots is [on DEV](https://dev.to/samsonllam/sentry-had-no-tracing-for-the-claude-agent-sdk-i-built-it-and-the-traces-caught-my-agent-passing-3kj3).

## Background

I studied Computer Science at The University of Hong Kong and have worked as a software engineer since 2020, in Hong Kong and in Canada. I have done quant work throughout. In recent years I have been a tech lead in crypto, building a bank-grade wallet platform that manages money. I have always worked remotely.

Between 2016 and 2020 I received 30 honors and awards, most of them from hackathons and competitions. The full list is on [my LinkedIn profile](https://www.linkedin.com/in/samson-fp-lam/).

At university I built a tool that helped classmates find exam papers. I built it once and did not build more, because I was entering two to three competitions a month. My workload is lighter now and AI has made building tools much easier, so I am building them again.

## Why

I want to show that one person with one computer and AI can build their own things, from anywhere in the world.

## Links

- [hk-open-data-skills on GitHub](https://github.com/samsonllam/hk-open-data-skills)
- [fgakit on GitHub](https://github.com/samsonllam/fgakit)
- [Try fgakit in your browser (simulated engine)](https://samsonllam.github.io/fgakit/demo/)
- [claude-agent-sentry on GitHub](https://github.com/samsonllam/claude-agent-sentry)
- [The claude-agent-sentry write-up on DEV](https://dev.to/samsonllam/sentry-had-no-tracing-for-the-claude-agent-sdk-i-built-it-and-the-traces-caught-my-agent-passing-3kj3)
