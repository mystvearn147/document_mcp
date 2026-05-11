import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const client = new Client({ name: 'DocumentMCPClient', version: '0.0.1' });

const listTools = async (): Promise<Awaited<ReturnType<typeof client.listTools>>['tools']> => {
  const result = await client.listTools();
  return result.tools;
};

const callTool = async (toolName: string, toolInput: { [key: string]: string }) =>
  client.callTool({ name: toolName, arguments: toolInput });

const main = async (): Promise<void> => {
  const transport = new StdioClientTransport({
    command: 'node',
    args: ['build/server.js'],
  });
  await client.connect(transport);
  console.error('Document MCP Client connected to server.');

  const tools = await listTools();
  console.log('Available tools:', tools);
  
  // Example: Call a tool
  const result = await callTool('read_doc_contents', { docId: 'deposition.md' });
  console.log('Tool result:', result);
}

main().catch((error) => {
  console.error('Fatal error in main():', error);
  process.exit(1);
});
