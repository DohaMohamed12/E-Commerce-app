# eCommerce Backend

A backend API for a simple eCommerce application. It manages two resources,
**Products** and **Carts**, and includes a small demo storefront so the API
can be exercised from a browser as well as from Postman.

## What it does

* Browse, add, update, and delete products.
* Create a cart, fetch it with product details populated, and add or remove
  items by product reference and quantity.
* Every error, whether a missing record or bad input, is returned in one
  consistent JSON shape by a central error handler.

## Install

```bash
npm install
```

Copy the environment file and point it at a local MongoDB instance
(MongoDB Community Server must be installed and running):

```bash
cp .env.example .env
```

Seed the database with sample products:

```bash
npm run seed
```

## Run

```bash
npm start
```

Or, with auto-restart on file changes:

```bash
npm run dev
```

The API runs at `http://localhost:3000/api`, and the demo storefront is
served at `http://localhost:3000`.

## API reference

### Products

| Method | Route              | Description             |
|--------|--------------------|--------------------------|
| GET    | `/api/products`     | List all products (supports `?category=`) |
| GET    | `/api/products/:id` | Get a single product    |
| POST   | `/api/products`     | Create a product        |
| PUT    | `/api/products/:id` | Update a product        |
| DELETE | `/api/products/:id` | Delete a product        |

### Carts

| Method | Route                              | Description                          |
|--------|-------------------------------------|---------------------------------------|
| POST   | `/api/carts`                        | Create a new, empty cart              |
| GET    | `/api/carts/:id`                    | Get a cart with product details filled in |
| POST   | `/api/carts/:id/items`              | Add an item (`{ productId, quantity }`) |
| DELETE | `/api/carts/:id/items/:productId`   | Remove an item from a cart            |

A Postman collection covering all of the above lives in
`postman/ecommerce-backend.postman_collection.json`.

## Project structure

```
server.js               entry point
src/
  config/db.js           database connection
  models/                Mongoose schemas (Product, Cart)
  controllers/            request/response handling
  services/                reusable database logic
  routes/                  URL → controller mappings
  middleware/               AppError + central error handler
seed/
  data.js                 sample product records
  seed.js                  seed script
public/                  demo storefront (static HTML/CSS/JS)
```

## Tech stack

Node.js, Express, MongoDB, Mongoose, dotenv, cors. The demo frontend is
vanilla HTML/CSS/JS served as static files, with no build step.
