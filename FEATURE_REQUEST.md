# Feature Request: Expose MCP Server Status API to Extensions

## Summary

Request to expose Cursor's internal MCP server status information through the VS Code Extension API, enabling extensions to build tooling around MCP server monitoring and management.

## Background

I've built a VS Code extension that displays MCP server information in the status bar as a quick way to access MCP settings. However, the extension is currently limited to only showing **configured** servers by reading `~/.cursor/mcp.json`, without access to actual **runtime status** information.

## Current Implementation

The extension currently:

- ✅ Reads `~/.cursor/mcp.json` to list configured servers
- ✅ Displays server count in status bar (e.g., "MCP: 4")
- ✅ Shows server names in tooltip
- ✅ Opens MCP settings when clicked via `workbench.action.openMCPSettings`
- ✅ Watches mcp.json for configuration changes

## What's Not Possible (But Would Be Useful)

The extension **cannot** access the following information that Cursor tracks internally:

### 1. **Server Health Status**

- Which servers are currently enabled/disabled (toggled in UI)
- Which servers are successfully connected vs. failing
- Connection error details for failed servers

### 2. **Tool & Resource Counts**

- Number of tools provided by each server
- Number of prompts available per server
- Number of resources exposed per server
- Total count across all working servers

### 3. **Real-time Status Updates**

- When a server connection is established or lost
- When a server is enabled/disabled by the user
- When tool lists change

## Requested API

### Option 1: VS Code Commands (Simplest)

Expose the internal MCP commands as public extension API commands:

```typescript
// Get overview status
await vscode.commands.executeCommand("mcp.getStatus");
// Returns: {
//   servers: [
//     {
//       name: "Playwright",
//       enabled: true,
//       connected: true,
//       toolCount: 21,
//       promptCount: 0,
//       resourceCount: 0,
//       error: null
//     },
//     {
//       name: "anytype",
//       enabled: true,
//       connected: false,
//       toolCount: 0,
//       promptCount: 0,
//       resourceCount: 0,
//       error: "Connection timeout"
//     }
//   ],
//   totalServers: 4,
//   connectedServers: 3,
//   totalTools: 48
// }

// Get status for specific server
await vscode.commands.executeCommand("mcp.getServerStatus", "Linear");

// Listen for status changes
vscode.commands.executeCommand("mcp.onDidChangeStatus", callback);
```

### Option 2: Context Keys (Alternative)

Expose status via context keys that extensions can read:

```
mcp.serverCount
mcp.connectedServerCount
mcp.totalToolCount
mcp.hasErrors
mcp.servers (JSON array of server info)
```

## Use Cases

With this API, extensions could:

1. **Status Bar Monitoring**

   - Show "✓ MCP: 3/4" when one server is down
   - Display warning icon when servers have errors
   - Quick visual feedback without opening settings

2. **Health Checks & Alerts**

   - Notify when critical MCP servers disconnect
   - Auto-retry failed connections
   - Log connection issues for debugging

3. **Tool Discovery**

   - List all available MCP tools across servers
   - Search/filter tools by server or capability
   - Show tool documentation inline

4. **Developer Productivity**

   - Quick-switch between MCP server configurations
   - Workspace-specific MCP profiles
   - Share MCP setups across teams

5. **Testing & Development**
   - Automated testing of MCP server implementations
   - CI/CD health checks for MCP services
   - Development mode indicators

## Technical Notes

I found these internal commands in Cursor's codebase but they're not registered as public VS Code commands:

```javascript
// Internal commands that exist but aren't accessible:
mcp.serverCount;
mcp.toolsCount;
mcp.hasServersWithErrors;
mcp.updateStatus;
mcp.needsAuth;
mcp.reloadClient;
mcp.toolListChanged;
```

Making even a subset of these available would enable significant extension development around MCP tooling.

## Benefits for Cursor

- **Ecosystem Growth**: Enable community-built tools and monitoring solutions
- **User Experience**: Better visibility into MCP status without opening settings
- **Developer Tools**: Enable workspace automation and testing frameworks
- **Reduced Support**: Users can build custom debugging/logging tools
- **Enterprise Features**: Enable IT teams to monitor MCP deployments

## Minimal Implementation

Even just exposing **read-only status** via a single command would be incredibly valuable:

```typescript
vscode.commands.executeCommand("mcp.getStatus");
```

No need for write operations, server management, or complex APIs initially - just visibility into what Cursor already knows internally.

---

## Related

**Extension Repository**: https://github.com/ajascha/mcp-status-bar  
**Demo Extension**: Functional status bar extension showing what's currently possible

Built by [@ajascha](https://github.com/ajascha) - Available for feedback/testing if this feature is considered.
