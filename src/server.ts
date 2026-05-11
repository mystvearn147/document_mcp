import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import zod from 'zod';
import type {
  ToolCallback,
  ReadResourceCallback,
  ReadResourceTemplateCallback,
  PromptCallback,
} from '@modelcontextprotocol/sdk/server/mcp';

const server = new McpServer({ version: '0.0.1', name: 'DocumentMCPServer' });

const docs = {
  'deposition.md': 'This deposition covers the testimony of Angela Smith, P.E.',
  'report.pdf': 'The report details the state of a 20m condenser tower.',
  'financials.docx': 'These financials outline the project\'s budget and expenditures.',
  'outlook.pdf': 'This document presents the projected future performance of the system.',
  'plan.md': 'The plan outlines the steps for the project\'s implementation.',
  'spec.txt': 'These specifications define the technical requirements for the equipment.',
};

const readDocumentToolInputSchema = zod.object({
  docId: zod.string().describe('Id of the document to read.').transform((id) => id as keyof typeof docs),
});

const editDocumentToolInputSchema = zod.object({
  docId: zod.string().describe('Id of the document that will be edited.').transform((id) => id as keyof typeof docs),
  oldStr: zod.string().describe('The text to replace. Must match exactly, including whitespace.'),
  newStr: zod.string().describe('The new text to insert in place of the old text.'),
});

const formatPromptArgsSchema = zod.object({
  docId: zod.string().describe('Id of the document to format.').transform((id) => id as keyof typeof docs),
});

const readDocumentTool: ToolCallback<typeof readDocumentToolInputSchema> = ({ docId }) => {
  if (!Object.hasOwn(docs, docId)) {
    throw new Error(`Doc with id '${docId}' not found.`);
  }

  return {
    content: [
      { type: 'text', text: docs[docId] },
    ],
  };
};

const editDocumentTool: ToolCallback<typeof editDocumentToolInputSchema> = ({ docId, oldStr, newStr }) => {
  if (!Object.hasOwn(docs, docId)) {
    throw new Error(`Doc with id '${docId}' not found.`);
  }

  docs[docId] = docs[docId].replace(oldStr, newStr);

  return {
    content: [
      { type: 'text', text: `Document '${docId}' edited successfully.` },
    ],
  };
};

const listDocsResource: ReadResourceCallback = (uri) => ({
  contents: [
    { uri: uri.href, text: JSON.stringify(Object.keys(docs)), mimeType: 'application/json' },
  ],
});

const fetchDocResource: ReadResourceTemplateCallback = (uri, variables) => {
  const docId = variables.docId as keyof typeof docs;
  if (!docId || !Object.hasOwn(docs, docId)) {
    throw new Error(`Doc with id '${docId}' not found.`);
  }

  return {
    contents: [
      { uri: uri.href, text: docs[docId], mimeType: 'text/plain' },
    ],
  };
};

const formatDocumentPrompt: PromptCallback<typeof formatPromptArgsSchema.shape> = ({ docId }) => ({
  messages: [
    {
      role: 'user',
      content: {
        type: 'text',
        text: `Your goal is to reformat a document to be written with markdown syntax.

The id of the document you need to reformat is:
<document_id>
${docId}
</document_id>

Add in headers, bullet points, tables, etc as necessary. Feel free to add in extra text, but don't change the meaning of the report.
Use the 'edit_document' tool to edit the document. After the document has been edited, respond with the final version of the doc. Don't explain your changes.`,
      },
    },
  ],
});

server.registerTool(
  'read_doc_contents',
  {
    description: 'Read the contents of a document and return it as a string.',
    inputSchema: readDocumentToolInputSchema,
  },
  readDocumentTool,
);

server.registerTool(
  'edit_document',
  {
    description: 'Edit a document by replacing a string in the documents content with a new string',
    inputSchema: editDocumentToolInputSchema,
  },
  editDocumentTool,
);

server.registerResource(
  'list_docs',
  'docs://documents',
  {},
  listDocsResource,
);

server.registerResource(
  'fetch_doc',
  new ResourceTemplate("docs://documents/{docId}", { list: undefined }),
  {},
  fetchDocResource,
);

server.registerPrompt(
  'format',
  {
    description: 'Rewrites the contents of the document in Markdown format.',
    argsSchema: formatPromptArgsSchema.shape
  },
  formatDocumentPrompt,
);

const main = async (): Promise<void> => {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Document MCP Server running on stdio.');
}

main().catch((error) => {
  console.error('Fatal error in main():', error);
  process.exit(1);
});
