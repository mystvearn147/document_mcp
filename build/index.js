import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
const server = new McpServer({
    version: '0.0.1',
    name: 'document',
});
const main = async () => {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('Document MCP Server running on stdio');
};
main().catch((error) => {
    console.error('Fatal error in main():', error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map