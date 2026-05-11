# document_mcp

A learning project for building [Model Context Protocol (MCP)](https://modelcontextprotocol.io) servers and clients in TypeScript.

## What is MCP?

The Model Context Protocol is an open standard that lets AI models (like Claude) communicate with external tools and data sources through a structured interface. An MCP server exposes **tools**, **resources**, and **prompts**; an MCP client connects to a server and uses those capabilities.

## What This Project Covers

This project implements a simple document management system to learn the core MCP primitives:

| Primitive | Description | Example in this project |
|-----------|-------------|------------------------|
| **Tools** | Functions the AI can call | `read_doc_contents`, `edit_document` |
| **Resources** | Data sources the AI can read | `docs://documents`, `docs://documents/{docId}` |
| **Prompts** | Reusable prompt templates | `format` (rewrites a doc as Markdown) |

## Project Structure

```
src/
├── server.ts   # MCP server — exposes tools, resources, and prompts
└── client.ts   # MCP client — discovers and calls server capabilities
```

## Server (`src/server.ts`)

The server manages an in-memory document store and exposes it over stdio transport.

### Tools

**`read_doc_contents`** — returns the full text of a document
```json
{ "docId": "deposition.md" }
```

**`edit_document`** — replaces a substring within a document
```json
{ "docId": "report.pdf", "oldStr": "draft", "newStr": "final" }
```

### Resources

**`docs://documents`** — lists all documents as a JSON array

**`docs://documents/{docId}`** — returns a single document by ID

### Prompts

**`format`** — generates a prompt that asks the model to rewrite a document in Markdown, using the `edit_document` tool to save the result

## Client (`src/client.ts`)

The client spawns the server as a child process, connects over stdio, and demonstrates each MCP capability:

1. List available tools
2. Call `read_doc_contents` on a document
3. Read the `docs://documents` resource
4. Read a specific document via the resource template
5. List available prompts
6. Retrieve the `format` prompt with arguments

## Getting Started

**Requirements:** Node 24 (see `.nvmrc`), npm

```bash
# Install dependencies
npm install

# Build both server and client
npm run build

# Run the client (it spawns the server automatically)
node build/client.js
```

## Key Dependencies

| Package | Purpose |
|---------|---------|
| `@modelcontextprotocol/sdk` | Official MCP SDK — server/client base classes and transports |
| `zod` | Runtime schema validation for tool inputs |
| `typescript` | Type safety and modern ESNext compilation |

## Concepts Explored

- **Stdio transport** — simplest way to connect a client and server; the client spawns the server as a child process and communicates over stdin/stdout
- **Zod schemas** — defining and validating tool input shapes at runtime
- **Resource templates** — URI patterns like `docs://documents/{docId}` that expose parameterized data
- **Prompts with arguments** — reusable, parameterized prompt templates the model can request
- **ES Modules + TypeScript** — modern Node.js module system with strict type checking

## Next Steps to Explore

- Persist documents to disk instead of keeping them in memory
- Add an HTTP/SSE transport so the server can run as a standalone process
- Connect the server to Claude Desktop or another MCP host
- Add authentication to the server
- Write tests using the MCP in-process transport
