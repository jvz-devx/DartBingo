# Dart Bingo

A small side project created at the request of friends for a more interactive dart experience.

Play it here: [dart.tunetap.xyz](https://dart.tunetap.xyz)

## Features

- **Randomized Boards**: Generates unique bingo boards featuring various dart targets (Singles, Doubles, Triples, and Bullseyes).
- **Interactive UI**: Easily toggle cells as you hit your targets.
- **Win Detection**: Automatically checks for wins in rows, columns, and diagonals.
- **Confetti Celebration**: Triggers a confetti effect when you hit a bingo!
- **Persistent State**: Your game progress is saved locally in your browser.
- **Responsive Design**: Optimized for various screen sizes using Tailwind CSS 4.

## Tech Stack

- **Framework**: [Svelte 5](https://svelte.dev/) with [SvelteKit](https://kit.svelte.dev/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Icons**: [Lucide Svelte](https://lucide.dev/)
- **Effects**: [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti)
- **Tooling**: [Vite](https://vitejs.dev/), [TypeScript](https://www.typescriptlang.org/), [ESLint](https://eslint.org/), [Prettier](https://prettier.io/)

## Getting Started

### Prerequisites

- Node.js (v20 or later)
- npm

### Local Development

1. Install dependencies:

   ```sh
   npm install
   ```

2. Start the development server:

   ```sh
   npm run dev
   ```

3. Open your browser to `http://localhost:5173`.

### Building for Production

To create a production version of the app:

```sh
npm run build
```

You can preview the production build with:

```sh
npm run preview
```

## Docker

You can also run Dart Bingo using Docker:

1. Build the image:

   ```sh
   docker build -t dart-bingo .
   ```

2. Run the container:
   ```sh
   docker run -p 3000:3000 dart-bingo
   ```

Access the app at `http://localhost:3000`.
