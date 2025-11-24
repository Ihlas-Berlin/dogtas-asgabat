# Doğtaş - Modern Furniture & Home Decor

A modern e-commerce platform for Doğtaş furniture collections, built with React, TypeScript, and Tailwind CSS.

## Features

- **Product Catalog**: Browse furniture by categories (Living Room, Bedroom, Dining Room, Outdoor)
- **Product Details**: View detailed product information with image galleries
- **Search Functionality**: Search products by name, description, or category
- **Multi-language Support**: English, Turkish, and Russian translations
- **Admin Dashboard**: Manage products and categories with URL-based product scraping
- **Responsive Design**: Optimized for mobile, tablet, and desktop devices

## Technologies

- **Vite** - Build tool and dev server
- **React** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **React Router** - Client-side routing

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

```sh
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/          # Page components
├── contexts/       # React contexts (Search, Language)
├── lib/            # API store and utilities
├── hooks/          # Custom React hooks
└── utils/          # Utility functions and translations
```

## Development

The development server runs on `http://localhost:8080` by default.

For backend API, see `simple-server.mjs` for server setup instructions.

## Deployment

Build the project for production:

```sh
npm run build
```

The `dist/` directory contains the production-ready files.

## License

Private project - All rights reserved.
