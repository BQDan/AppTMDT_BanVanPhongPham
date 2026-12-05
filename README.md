# AppTMDT_BanVanPhongPham

Ứng dụng thương mại điện tử hỗ trợ quản lý và kinh doanh văn phòng phẩm trực tuyến.

## React + Vite

This project uses React and Vite to provide a fast development environment with Hot Module Replacement (HMR).

Currently, two official React plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs).
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/).

## React Compiler

The React Compiler is not enabled by default because of its impact on development and build performance.

To enable it, see the [React Compiler documentation](https://react.dev/learn/react-compiler/installation).

## Oxlint Configuration

This project uses Oxlint for code linting and quality checking.

For production applications, consider using TypeScript with type-aware lint rules.

See the [TypeScript React template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for more information.

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Start the mock product API in a separate terminal:

```bash
npm run server
```

The API serves the product catalog at `http://localhost:3001/products`. Start it before opening the product list, product details, cart, or checkout pages.

Build the project:

```bash
npm run build
```
