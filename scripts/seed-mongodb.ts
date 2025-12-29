
import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const MONGODB_DB = process.env.MONGODB_DB || 'dinge';

async function seedDatabase() {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    const db = client.db(MONGODB_DB);

    console.log('Clearing existing collections...');
    await db.collection('products').deleteMany({});
    await db.collection('collections').deleteMany({});
    await db.collection('quotes').deleteMany({});

    console.log('Creating collections...');
    const collections = [
      {
        handle: 'hidden-homepage-featured-items',
        title: 'Featured Items',
        description: 'Featured products for homepage',
        seo: {
          title: 'Featured Items',
          description: 'Check out our featured products'
        },
        updatedAt: new Date().toISOString()
      },
      {
        handle: 'hidden-homepage-carousel',
        title: 'Carousel Products',
        description: 'Products to display in homepage carousel',
        seo: {
          title: 'Carousel Products',
          description: 'Browse our carousel products'
        },
        updatedAt: new Date().toISOString()
      },
      {
        handle: 'electronics',
        title: 'Electronics',
        description: 'Electronic products and devices',
        seo: {
          title: 'Electronics',
          description: 'Browse our electronic products'
        },
        updatedAt: new Date().toISOString()
      }
    ];

    await db.collection('collections').insertMany(collections);

    console.log('Creating products...');
    const products = [
      {
        handle: 'product-1',
        title: 'Premium Product 1',
        description: 'This is a high-quality product',
        descriptionHtml: '<p>This is a high-quality product with excellent features.</p>',
        featuredImage: {
          url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop',
          altText: 'Premium Product 1'
        },
        images: [
          {
            url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop',
            altText: 'Premium Product 1 - Front'
          }
        ],
        variants: [
          {
            id: 'var-1-default',
            title: 'Default Title',
            availableForSale: true,
            selectedOptions: [
              {
                name: 'Title',
                value: 'Default Title'
              }
            ]
          }
        ],
        collections: ['hidden-homepage-featured-items', 'hidden-homepage-carousel', 'electronics'],
        tags: ['featured', 'electronics'],
        seo: {
          title: 'Premium Product 1',
          description: 'High-quality product'
        },
        availableForSale: true,
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString()
      },
      {
        handle: 'product-2',
        title: 'Standard Product 2',
        description: 'A reliable and durable product',
        descriptionHtml: '<p>Reliable and durable product built to last.</p>',
        featuredImage: {
          url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop',
          altText: 'Standard Product 2'
        },
        images: [
          {
            url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop',
            altText: 'Standard Product 2 - Front'
          }
        ],
        variants: [
          {
            id: 'var-2-default',
            title: 'Default Title',
            availableForSale: true,
            selectedOptions: [
              {
                name: 'Title',
                value: 'Default Title'
              }
            ]
          }
        ],
        collections: ['hidden-homepage-featured-items', 'hidden-homepage-carousel'],
        tags: ['standard'],
        seo: {
          title: 'Standard Product 2',
          description: 'Reliable product'
        },
        availableForSale: true,
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString()
      },
      {
        handle: 'product-3',
        title: 'Deluxe Product 3',
        description: 'Premium deluxe version',
        descriptionHtml: '<p>Our premium deluxe version with all the features.</p>',
        featuredImage: {
          url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&h=500&fit=crop',
          altText: 'Deluxe Product 3'
        },
        images: [
          {
            url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&h=500&fit=crop',
            altText: 'Deluxe Product 3 - Front'
          }
        ],
        variants: [
          {
            id: 'var-3-default',
            title: 'Default Title',
            availableForSale: true,
            selectedOptions: [
              {
                name: 'Title',
                value: 'Default Title'
              }
            ]
          }
        ],
        collections: ['hidden-homepage-carousel', 'electronics'],
        tags: ['deluxe', 'premium'],
        seo: {
          title: 'Deluxe Product 3',
          description: 'Premium deluxe version'
        },
        availableForSale: true,
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString()
      }
    ];

    const result = await db.collection('products').insertMany(products);

    console.log('✅ Database seeding complete!');
    console.log(`   - ${collections.length} collections created`);
    console.log(`   - ${Object.keys(result.insertedIds).length} products created`);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seedDatabase();
