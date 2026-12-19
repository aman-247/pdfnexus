# PDFNEXUS

A privacy-conscious PDF utility workspace built with Next.js, React, TypeScript and pdf-lib.

## Included features

- Merge multiple PDFs in the selected order
- Extract selected pages or page ranges into a new PDF
- Rotate all pages in a PDF
- Drag-and-drop and file picker upload
- File removal, validation, processing feedback and automatic download
- Responsive interface with keyboard-accessible controls
- PDF processing happens locally in the browser for the included tools

## Requirements

- Node.js 20.9 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production build

```bash
npm run build
npm start
```

## Deploy to Vercel

1. Push this project to a GitHub repository.
2. Import the repository in Vercel.
3. Keep the framework preset as Next.js.
4. Deploy. No environment variables are required for the current browser-only tools.

## Project structure

```text
src/
  app/
    globals.css
    layout.tsx
    page.tsx
  components/
    workspace.tsx
  lib/
    pdf.ts
```

## Current scope and limitations

This is the first functional MVP. Merge, split-page extraction and page rotation are implemented. Compression, image conversion, password workflows, accounts, cloud history and server-side processing are not included yet.

Encrypted PDFs may fail to open depending on their encryption settings. Large documents can consume significant device memory because processing is local. The app does not currently provide PDF malware scanning or a server-side file inspection pipeline.

## Security notes

The current app has no authentication, database or upload API. Do not add secrets to client-side code. If server-side processing or accounts are introduced, add request size limits, rate limiting, authorization, secure temporary-file handling and a documented retention policy.
