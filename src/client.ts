import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const client = new Client({ name: 'DocumentMCPClient', version: '0.0.1' });

const main = async (): Promise<void> => {
  const transport = new StdioClientTransport({
    command: 'node',
    args: ['build/server.js'],
  });
  await client.connect(transport);
  console.error('Document MCP Client connected to server.');
}

main().catch((error) => {
  console.error('Fatal error in main():', error);
  process.exit(1);
});
