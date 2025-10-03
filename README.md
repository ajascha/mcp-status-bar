# MCP Status Bar for Cursor

A VS Code extension that displays MCP (Model Context Protocol) server information in Cursor's status bar, providing quick access to MCP settings.

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

## ⚠️ Current Limitations

This extension currently only shows **configured** MCP servers by reading `~/.cursor/mcp.json`. It **cannot** access runtime status information (enabled/disabled state, connection health, tool counts) because Cursor's internal MCP API is not exposed to extensions.

**See [FEATURE_REQUEST.md](./FEATURE_REQUEST.md)** for details on what could be possible with an exposed API.

## Features

✅ **What Works Now:**
- Displays count of configured MCP servers in status bar (e.g., "MCP: 4")
- Shows server names in tooltip
- Clickable to open Cursor's MCP settings
- Auto-updates when mcp.json changes
- Lightweight and fast

❌ **What Doesn't Work (Yet):**
- Can't detect which servers are enabled/disabled in Cursor UI
- Can't show connection status or health
- Can't display tool/prompt/resource counts
- Can't detect runtime errors

## Installation

### From Release
1. Download the latest `.vsix` file from [Releases](https://github.com/ajascha/mcp-status-bar/releases)
2. Install in Cursor:
   ```bash
   code --install-extension mcp-status-bar-0.0.1.vsix
   ```
3. Reload Cursor

### From Source
```bash
git clone https://github.com/ajascha/mcp-status-bar.git
cd mcp-status-bar
npm install
npm run compile
npx vsce package
code --install-extension mcp-status-bar-0.0.1.vsix
```

## Usage

The status bar shows:
- `$(server) MCP: 4` - 4 MCP servers configured
- `$(question) MCP` - No servers configured

**Tooltip** lists all configured servers (e.g., "4 servers: Playwright, anytype, Linear, Bright Data")

**Click** the status bar item to open Cursor's MCP settings where you can see actual runtime status.

## How It Works

1. Reads `~/.cursor/mcp.json` to discover configured servers
2. Watches the file for changes
3. Displays count in status bar with server names in tooltip
4. Opens `workbench.action.openMCPSettings` when clicked

That's it! No magic - just a convenient shortcut to MCP settings with a count of what's configured.

## Why Not Show More?

I'd love to show server health, connection status, and tool counts, but Cursor's internal MCP commands (`mcp.serverCount`, `mcp.toolsCount`, `mcp.hasServersWithErrors`) aren't registered as public VS Code commands that extensions can access.

**Want to help?** 👍 the feature request: [FEATURE_REQUEST.md](./FEATURE_REQUEST.md)

## Development

```bash
npm install
npm run compile    # Compile TypeScript
npm run watch      # Watch mode for development
npx vsce package   # Package extension
```

Press F5 in VS Code to launch Extension Development Host.

## Contributing

Pull requests welcome! Especially if you find clever ways to extract more MCP status information.

## License

MIT - See [LICENSE](./LICENSE)

## Related

- [Cursor](https://cursor.com) - The AI-first code editor
- [Model Context Protocol](https://modelcontextprotocol.io) - MCP specification
