This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

Deployed app: [https://kerkaa-nutikas-react-app.proxy.itcollege.ee](https://kerkaa-nutikas-react-app.proxy.itcollege.ee)

## Getting Started

First off, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Tile map (Leaflet) — optional

This project can use a tile-based map using `react-leaflet` + Leaflet (OpenStreetMap tiles).

Install the packages:

```bash
npm install react-leaflet leaflet
# or
# yarn add react-leaflet leaflet
```

Import Leaflet CSS once (for example in a top-level client component or `src/components/LeafletMap.tsx`):

```ts
import 'leaflet/dist/leaflet.css';
```

Usage: the project includes a placeholder `src/components/LeafletMap.tsx` which will render a tile map when the `Use tile map (Leaflet)` toggle is enabled on the contest map page. After installing the packages, the map should display tiles, markers and polylines automatically.

Notes:
- Tile usage is subject to OpenStreetMap tile usage policy — for production use consider a tile provider or self-hosted tiles.
- If markers don't appear, ensure Leaflet images are available to the bundler; the repository sets icon URLs inside the component to work with common bundlers.
