# Bee SDK Notes

Checked on 2026-04-29.

## Bee Computer

Bee Computer's developer docs do not currently publish a separate application SDK. The supported integration surfaces are:

- `@beeai/cli` npm package, latest verified version: `0.6.0`
- `bee proxy`, the local HTTP API exposed by the CLI
- Bee Skill: `npx skills add bee-computer/bee-skill`

This desktop tool should keep using the CLI/proxy path for Bee Computer personal memory data.

## BeeAI SDK

There is a separate BeeAI/ACP SDK ecosystem. It is related to building and sharing agents, not directly to Bee Computer personal memory.

Verified packages:

- npm `@i-am-bee/beeai-sdk`: latest `0.0.22`
- PyPI `beeai-sdk`: latest `0.3.7`
- PyPI `beeai-cli`: latest `0.2.14`

The npm SDK `0.0.22` installs and imports, but the root package exports no public top-level API. Usable Node exports are subpaths such as:

```js
import { runAgentProvider } from "@i-am-bee/beeai-sdk/providers/agent";
```

The npm SDK also depends on deprecated `@i-am-bee/acp-sdk@0.0.6`, so it should not replace the Bee CLI integration for this tool.

## Current Pin

`package.json` pins:

```json
"@i-am-bee/beeai-sdk": "^0.0.22"
```

If this dependency causes install or runtime trouble, remove it first. The desktop tool does not require it for Bee Computer workflows.
