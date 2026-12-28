# EverBloom Studio

A workflow for Claude Desktop and claude.ai. Start with a short comparison, give one sentence of feedback and let Claude turn it into the next playable experiment.

**[Choose the look](everbloom-director/ART.md)** · **[Read the roadmap](everbloom-director/ROADMAP.md)** · **[Connect tools](everbloom-director/CONNECTIONS.md)** · [Review the instructions](everbloom-director/SKILL.md)

## Pick one way to start

| Where you work | First step | What you get |
| --- | --- | --- |
| Claude Desktop | [Download EverBloom-Studio.mcpb](https://github.com/Breinzy/everbloom/raw/refs/heads/everbloom-studio/studio/EverBloom-Studio.mcpb) and open with Claude Desktop. Review the [source](desktop) first. | Includes the roadmap, private decision log and optional local tools. Blank settings work for design. |
| Claude web or Desktop | [Download EverBloom-Director.zip](https://github.com/Breinzy/everbloom/raw/refs/heads/everbloom-studio/studio/EverBloom-Director.zip) and upload the intact ZIP in [Plugins](https://claude.ai/plugins) → Add → Upload plugin. | Reusable design instructions and setup guide, with the two practice sheets and no local code. |
| An existing Claude chat | Add files from GitHub using `Breinzy/everbloom` → `everbloom-studio` → `studio/everbloom-director`. | The same instructions as plain text. Attach PNGs separately if needed. Tell Claude to follow SKILL.md. |

**First message to Claude**

> Start EverBloom Studio. Use eb_start if available or follow the EverBloom director instructions. Check the tools you can actually access without spending credits. Read the art guide. Use my current build for scale. Plan the Honey Bun shot and compare the quiet path with the new poses. Show any missing art inputs. Wait for my pick before expanding. Keep main and co-op untouched.

On Windows the [full branch ZIP](https://github.com/Breinzy/everbloom/archive/refs/heads/everbloom-studio.zip) includes an optional local test installer. Extract it, open the studio folder and run `Setup-Windows.cmd`. The prompt offers a separate Playwright setup and then opens the extension. The guide explains OAuth, request headers and how to check connections. No key belongs in this repository.

## What gets automated

| Tool in Desktop | Operation | Prerequisite |
| --- | --- | --- |
| eb_start, eb_connections | Restore decisions and handoff, report capabilities and explain setup. | None |
| eb_art, eb_references | Load the visual brief and practice PNGs or inspect selected private art. | No provider key |
| eb_compose | Assemble a layered bakery scene in Aseprite with a PNG preview. | Local tools enabled, Aseprite, four native PNG files |
| eb_decide | Append an explicit design choice locally. | A real choice from the user |
| eb_assets, eb_balance | Read current sprite contracts and check first-bloom odds against the recognized formula. | Local EverBloom folder |
| eb_preview, eb_checks | Capture a portrait screenshot or run selected existing tests. | Trusted folder, local tools enabled, Node and Playwright |
| eb_export | Export a fixed Aseprite or Tiled source to a fresh private staging folder. | Local tools enabled and relevant app installed |
| eb_review | Request a read-only review of current tracked changes. | Trusted folder, opt-in and signed-in Codex CLI |
| eb_concept | Request one concept image from OpenAI with separate API billing. | Optional sensitive key and approval |

Remote accounts are configured in Claude. Instructions guide spending and publication decisions. They do not enforce provider-side quotas. Keep approvals enabled. Local tests run checkout code as you. Only enable them on a checkout you trust. Decisions and generated assets stay in the user's home folder unless you choose to share them. Tool results are visible in the requesting chat.

## Maintenance

This folder is independent of game runtime, saves, builds, co-op, CI and deployment settings. No release or automatic merge is part of the workflow. Source changes and generated bundles are kept together on the handoff branch.

Run from the repository root with Node 20+ and Python 3.9+.

```sh
node --test studio/tests/studio.test.cjs
python3 studio/pack.py
python3 studio/pack.py --check
```

The tests use a temporary home and synthetic processes. No account, token or browser launch is required. Verify live provider sign-in and the actual iPhone separately. After a bundle update, reinstall the corresponding package in Claude. For removal and data locations see the [connection guide](everbloom-director/CONNECTIONS.md).
