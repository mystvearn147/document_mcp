import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import type { ListToolsResult, ListPromptsResult, GetPromptResult } from '@modelcontextprotocol/sdk/types';

const listTools = async (mcp: Client): Promise<ListToolsResult['tools']> => {
  const result = await mcp.listTools();
  return result.tools;
};

const callTool = async (mcp: Client, toolName: string, toolInput: { [key: string]: string }) =>
  mcp.callTool({ name: toolName, arguments: toolInput });

const readResource = async (mcp: Client, uri: string): Promise<string | object | null> => {
  const result = await mcp.readResource({ uri });
  const resource = result.contents[0];
  if (!resource || !Object.hasOwn(resource, 'text')) {
    return null;
  }

  const text = Object.getOwnPropertyDescriptor(resource, 'text')?.value as string | undefined;
  if (!text) {
    return null;
  }

  return resource.mimeType === 'application/json' ? JSON.parse(text) : text;
};

const listPrompts = async (mcp: Client): Promise<ListPromptsResult['prompts']> => {
  const result = await mcp.listPrompts();
  return result.prompts;
};

const getPrompt = async (mcp: Client, promptName: string, args?: { [key: string]: string }):
  Promise<GetPromptResult['messages']> => {
  const result = await mcp.getPrompt({ name: promptName, arguments: args });
  return result.messages;
};

const main = async (): Promise<void> => {
  const client = new Client({ name: 'DocumentMCPClient', version: '0.0.1' });
  const transport = new StdioClientTransport({
    command: 'node',
    args: ['build/server.js'],
  });
  await client.connect(transport);
  console.error('Document MCP Client connected to server.');

  const listToolsResult = await listTools(client);
  console.log('Available tools:', listToolsResult);

  const callToolResult = await callTool(client, 'read_doc_contents', { docId: 'deposition.md' });
  console.log('Tool result:', callToolResult);

  const listDocsResourceResult = await readResource(client, 'docs://documents');
  console.log('List docs result:', listDocsResourceResult);

  const fetchDocResourceResult = await readResource(client, 'docs://documents/deposition.md');
  console.log('Fetch doc result:', fetchDocResourceResult);

  const listPromptsResult = await listPrompts(client);
  console.log('List prompts result:', listPromptsResult);

  const getPromptResult = await getPrompt(client, 'format', { docId: 'deposition.md' });
  console.log('Get prompt result:', getPromptResult);

  await client.close();
  console.error('Document MCP Client disconnected.');
}

main().catch((error) => {
  console.error('Fatal error in main():', error);
  process.exit(1);
});
