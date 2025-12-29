# Shopify to MongoDB Migration Guide

This document outlines the migration from Shopify Storefront API to MongoDB for product data and a quote-based checkout system.

## Overview of Changes

### What Changed

1. **Data Source**: Products and collections now come from MongoDB instead of Shopify
2. **Checkout Flow**: Removed Shopify checkout; implemented quote-based checkout form
3. **Payment**: No payment processing - orders are submitted as quote requests
4. **Webhooks**: Orders trigger webhook to your external server instead of Shopify checkout

### What Stayed the Same

- Product display and browsing experience
- Cart functionality (now client-side managed)
- Responsive UI and styling
- Search and filtering

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
# or
pnpm install
```

### 2. Configure Environment Variables

Update your `.env.local` file:

```env
COMPANY_NAME="Dinge"
SITE_NAME="Dinge"
MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority"
MONGODB_DB="dinge"
WEBHOOK_URL="https://your-server.com/api/orders"
WEBHOOK_SECRET="your-secret-key-for-hmac-signing"
```

**Required:**
- `MONGODB_URI`: Your MongoDB connection string
- `MONGODB_DB`: Database name

**Optional:**
- `WEBHOOK_URL`: External server URL to send orders to
- `WEBHOOK_SECRET`: Secret for HMAC signature verification

### 3. Seed MongoDB

Add sample data to your MongoDB:

```bash
npx ts-node scripts/seed-mongodb.ts
```

This creates:
- 3 sample products
- 3 collections (including hidden homepage collections)

### 4. Update Your MongoDB

You'll need to:

1. Create a MongoDB instance (free tier at mongodb.com/cloud/atlas)
2. Populate it with your products using the schema below

## Database Schema

### Products Collection

```json
{
  "_id": ObjectId,
  "handle": "product-slug",
  "title": "Product Title",
  "description": "Product description",
  "descriptionHtml": "<p>HTML description</p>",
  "featuredImage": {
    "url": "https://...",
    "altText": "Image alt text"
  },
  "images": [
    {
      "url": "https://...",
      "altText": "Image alt text"
    }
  ],
  "variants": [
    {
      "id": "variant-id",
      "title": "Default Title",
      "availableForSale": true,
      "selectedOptions": [
        {
          "name": "Option Name",
          "value": "Option Value"
        }
      ]
    }
  ],
  "collections": ["collection-handle-1", "collection-handle-2"],
  "tags": ["tag1", "tag2"],
  "seo": {
    "title": "SEO Title",
    "description": "SEO Description"
  },
  "availableForSale": true,
  "updatedAt": "2024-01-15T10:00:00Z",
  "createdAt": "2024-01-15T10:00:00Z"
}
```

### Collections Collection

```json
{
  "_id": ObjectId,
  "handle": "collection-slug",
  "title": "Collection Title",
  "description": "Collection description",
  "seo": {
    "title": "SEO Title",
    "description": "SEO Description"
  },
  "updatedAt": "2024-01-15T10:00:00Z"
}
```

### Quotes Collection

```json
{
  "_id": ObjectId,
  "id": "uuid",
  "type": "quote.requested",
  "timestamp": "2024-01-15T10:00:00Z",
  "data": {
    "cart": [
      {
        "productHandle": "product-slug",
        "productTitle": "Product Title",
        "variantTitle": "Variant Name",
        "quantity": 2,
        "selectedOptions": []
      }
    ],
    "customer": {
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "company": "Company Name",
      "address": "123 Main St",
      "city": "City",
      "state": "ST",
      "zipCode": "12345",
      "country": "Country",
      "message": "Custom message"
    }
  },
  "status": "pending",
  "createdAt": "2024-01-15T10:00:00Z"
}
```

## File Structure

### New Files

- `lib/mongodb.ts` - MongoDB connection helper
- `lib/products.ts` - Product data access layer
- `lib/cart-store.ts` - Client-side cart management utilities
- `app/checkout/page.tsx` - Quote-based checkout form
- `app/checkout/success/page.tsx` - Success page after quote submission
- `app/api/orders/route.ts` - API endpoint for quote submission

### Modified Files

- `package.json` - Added `mongodb` dependency
- `.env.example` - Updated environment variables
- `app/layout.tsx` - Removed Shopify cart initialization
- `app/product/[handle]/page.tsx` - Using `lib/products` instead of `lib/shopify`
- `app/search/[collection]/page.tsx` - Using `lib/products`
- `app/search/page.tsx` - Using `lib/products`
- `app/sitemap.ts` - Removed pages functionality
- `components/cart/actions.ts` - Simplified for local cart management
- Various product display components - Removed price display
- All product grid components - Display "Request Quote" instead of prices

## Checkout Flow

1. User adds products to cart (stored client-side)
2. User clicks "Proceed to Checkout"
3. User is taken to `/checkout` page
4. User fills out quote request form with:
   - Personal information (first name, last name, email, phone)
   - Company information
   - Shipping address
   - Optional message
5. Form is submitted to `/api/orders`
6. Order data is sent to webhook URL (if configured)
7. User is redirected to success page

## Webhook Format

When an order is placed, a webhook is sent to `WEBHOOK_URL`:

```json
{
  "id": "uuid",
  "type": "quote.requested",
  "timestamp": "2024-01-15T10:00:00Z",
  "data": {
    "cart": [...],
    "customer": {...}
  }
}
```

**Headers:**
- `Content-Type: application/json`
- `X-Webhook-Signature: sha256=<hmac_signature>` (if WEBHOOK_SECRET is configured)

To verify the signature:
```javascript
const crypto = require('crypto');
const signature = crypto
  .createHmac('sha256', WEBHOOK_SECRET)
  .update(JSON.stringify(body))
  .digest('hex');

// Verify: 'sha256=' + signature === 'X-Webhook-Signature' header
```

## Hidden Collections

Collections starting with `hidden-` are hidden from the search page but can be displayed elsewhere:

- `hidden-homepage-featured-items` - Featured items on homepage
- `hidden-homepage-carousel` - Carousel products on homepage

Add products to these collections to customize homepage displays.

## Features Removed

- Shopify Storefront API integration
- Shopify checkout
- Price display and currency conversion
- Tax calculation
- Shipping calculation
- Inventory management (can be added via MongoDB)
- Recommendations engine (can be implemented with tags/categories)

## Features Retained

- Product search and filtering
- Collections/categories
- Product variants and options
- SEO optimization
- Image gallery
- Responsive design
- Cart management (client-side)

## Next Steps

1. Create MongoDB Atlas account (mongodb.com/cloud/atlas)
2. Set up database and collections
3. Import your products into MongoDB
4. Set up webhook receiver on your backend server
5. Configure environment variables
6. Test the checkout flow

## Troubleshooting

### Products not showing
- Check MongoDB connection string in `.env.local`
- Verify database name matches `MONGODB_DB`
- Ensure products exist in MongoDB with correct schema

### Webhook not being delivered
- Check `WEBHOOK_URL` is correct and accessible
- Verify server is accepting POST requests
- Check logs on your webhook receiver for errors

### Cart not persisting
- Note: Cart is now stored in browser session only
- Cart data is cleared when browser is closed
- To add persistent cart, implement session storage

## Database Migration Tips

### Importing from Shopify

If you need to migrate your existing Shopify data:

```javascript
// Example script to convert Shopify GraphQL response to MongoDB format
const shopifyProducts = [...]; // Your GraphQL response

const mongoProducts = shopifyProducts.map(product => ({
  handle: product.handle,
  title: product.title,
  description: product.description,
  descriptionHtml: product.descriptionHtml,
  featuredImage: {
    url: product.featuredImage.url,
    altText: product.featuredImage.altText
  },
  images: product.images.edges.map(edge => ({
    url: edge.node.url,
    altText: edge.node.altText
  })),
  variants: product.variants.edges.map(edge => ({
    id: edge.node.id,
    title: edge.node.title,
    availableForSale: edge.node.availableForSale,
    selectedOptions: edge.node.selectedOptions
  })),
  collections: [], // Populate manually or via separate mapping
  tags: product.tags,
  seo: product.seo,
  availableForSale: product.availableForSale,
  updatedAt: new Date().toISOString(),
  createdAt: product.createdAt
}));
```

## Performance Optimization

To improve MongoDB query performance:

```javascript
// Create indexes in MongoDB
db.products.createIndex({ "handle": 1 })
db.products.createIndex({ "collections": 1 })
db.products.createIndex({ "title": "text", "description": "text" })
db.collections.createIndex({ "handle": 1 })
```

## Support

For issues or questions:
1. Check this guide's troubleshooting section
2. Review MongoDB documentation: https://docs.mongodb.com
3. Check Next.js documentation: https://nextjs.org/docs
