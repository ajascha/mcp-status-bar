import * as vscode from "vscode";
import * as fs from "fs";
import * as path from "path";

interface MCPServer {
  name: string;
  enabled: boolean;
  disabled: boolean; // Explicitly disabled in UI
  status: "green" | "red" | "unknown";
  toolsEnabled: number;
}

export function activate(context: vscode.ExtensionContext) {
  console.log("MCP Status Bar extension is now active!");

  // Create status bar item
  const statusBarItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100
  );
  statusBarItem.command = "mcp-status.openSettings";
  context.subscriptions.push(statusBarItem);

  // Register command to open MCP settings
  const openSettingsCommand = vscode.commands.registerCommand(
    "mcp-status.openSettings",
    async () => {
      // Use the exact command from Cursor's codebase
      try {
        await vscode.commands.executeCommand(
          "workbench.action.openMCPSettings"
        );
      } catch (error) {
        console.error("Failed to open MCP settings:", error);
      }
    }
  );
  context.subscriptions.push(openSettingsCommand);

  // Note: Cursor's MCP status commands are internal and not accessible to extensions
  // We can only read the configuration file to show what's configured

  // Function to get MCP server status
  async function getMCPServers(): Promise<MCPServer[]> {
    const servers: MCPServer[] = [];

    try {
      // Read MCP configuration from Cursor's mcp.json file
      const mcpConfigPath = path.join(
        process.env.HOME || "",
        ".cursor",
        "mcp.json"
      );

      if (fs.existsSync(mcpConfigPath)) {
        try {
          const configContent = fs.readFileSync(mcpConfigPath, "utf8");
          const config = JSON.parse(configContent);

          if (config.mcpServers) {
            console.log(`Found MCP config at: ${mcpConfigPath}`);

            // Parse MCP servers from configuration
            for (const [name, serverConfig] of Object.entries(
              config.mcpServers as Record<string, any>
            )) {
              // Check if server is configured (has command or url)
              const hasCommand = serverConfig.command !== undefined;
              const hasUrl = serverConfig.url !== undefined;
              const isConfigured = hasCommand || hasUrl;

              servers.push({
                name: name,
                enabled: isConfigured,
                disabled: false,
                status: isConfigured ? "green" : "red",
                toolsEnabled: 0,
              });
            }
            console.log(`Parsed ${servers.length} MCP servers from config`);
          }
        } catch (error) {
          console.log(`Error reading MCP config at ${mcpConfigPath}:`, error);
        }
      } else {
        console.log("MCP configuration file not found at:", mcpConfigPath);
      }
    } catch (error) {
      console.error("Error reading MCP configuration:", error);
    }

    return servers;
  }

  // Function to update status bar
  async function updateMCPStatus() {
    try {
      const servers = await getMCPServers();
      const totalServers = servers.length;

      if (totalServers === 0) {
        statusBarItem.text = "$(question) MCP";
        statusBarItem.tooltip = "No MCP servers configured\nClick to configure";
        statusBarItem.color = "orange";
      } else {
        const serverList = servers.map((s) => s.name).join(", ");
        statusBarItem.text = `$(server) MCP: ${totalServers}`;
        statusBarItem.tooltip = `${totalServers} server${
          totalServers === 1 ? "" : "s"
        }: ${serverList}\n\nClick to view status and manage`;
        statusBarItem.color = undefined;
      }

      statusBarItem.show();
    } catch (error) {
      console.error("Error updating MCP status:", error);
      statusBarItem.text = "$(error) MCP: Error";
      statusBarItem.tooltip = "Error reading MCP status";
      statusBarItem.color = "red";
      statusBarItem.show();
    }
  }

  // Update status on startup
  updateMCPStatus();

  // Update status every 30 seconds
  const interval = setInterval(updateMCPStatus, 30000);
  context.subscriptions.push({ dispose: () => clearInterval(interval) });

  // Update status when configuration changes
  const configWatcher = vscode.workspace.onDidChangeConfiguration((e) => {
    if (e.affectsConfiguration("mcp")) {
      updateMCPStatus();
    }
  });
  context.subscriptions.push(configWatcher);

  // Watch the mcp.json file for changes
  const mcpConfigPath = path.join(
    process.env.HOME || "",
    ".cursor",
    "mcp.json"
  );
  if (fs.existsSync(mcpConfigPath)) {
    const fileWatcher = fs.watch(mcpConfigPath, (eventType) => {
      console.log(`MCP config file changed: ${eventType}`);
      updateMCPStatus();
    });
    context.subscriptions.push({ dispose: () => fileWatcher.close() });
  }
}

export function deactivate() {
  console.log("MCP Status Bar extension is now deactivated");
}
