import connectToDatabase from './mongodb';
import { ObjectId } from 'mongodb';

export interface ProductImage {
  url: string;
  altText: string;
  width?: number;
  height?: number;
}

export interface ProductVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: {
    name: string;
    value: string;
  }[];
}

export interface Product {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  featuredImage: ProductImage;
  images: ProductImage[];
  variants: ProductVariant[];
  tags: string[];
  seo?: {
    title: string;
    description: string;
  };
  updatedAt: string;
  availableForSale: boolean;
}

export interface Collection {
  id: string;
  handle: string;
  title: string;
  description: string;
  seo?: {
    title: string;
    description: string;
  };
  path: string;
  updatedAt: string;
}

export async function getProduct(handle: string): Promise<Product | undefined> {
  try {
    const { db } = await connectToDatabase();
    const product = await db.collection('products').findOne({ handle });
    
    if (!product) {
      return undefined;
    }

    return formatProduct(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    return undefined;
  }
}

export async function getProducts({
  query,
  reverse,
  sortKey
}: {
  query?: string;
  reverse?: boolean;
  sortKey?: string;
}): Promise<Product[]> {
  try {
    const { db } = await connectToDatabase();
    const collection = db.collection('products');
    
    let filter: any = {};
    if (query) {
      filter = {
        $or: [
          { title: { $regex: query, $options: 'i' } },
          { description: { $regex: query, $options: 'i' } },
          { tags: { $regex: query, $options: 'i' } }
        ]
      };
    }

    let sort: any = { _id: -1 };
    if (sortKey === 'CREATED_AT' || sortKey === 'CREATED') {
      sort = { createdAt: reverse ? -1 : 1 };
    } else if (sortKey === 'TITLE') {
      sort = { title: reverse ? -1 : 1 };
    }

    const products = await collection
      .find(filter)
      .sort(sort)
      .toArray();

    return products.map(formatProduct);
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

export async function getCollectionProducts({
  collection: collectionHandle,
  reverse,
  sortKey
}: {
  collection: string;
  reverse?: boolean;
  sortKey?: string;
}): Promise<Product[]> {
  try {
    const { db } = await connectToDatabase();
    const filter: any = { collections: collectionHandle };

    let sort: any = { _id: -1 };
    if (sortKey === 'CREATED_AT' || sortKey === 'CREATED') {
      sort = { createdAt: reverse ? -1 : 1 };
    } else if (sortKey === 'TITLE') {
      sort = { title: reverse ? -1 : 1 };
    }

    const products = await db
      .collection('products')
      .find(filter)
      .sort(sort)
      .toArray();

    return products.map(formatProduct);
  } catch (error) {
    console.error('Error fetching collection products:', error);
    return [];
  }
}

export async function getCollection(
  handle: string
): Promise<Collection | undefined> {
  try {
    const { db } = await connectToDatabase();
    const collection = await db.collection('collections').findOne({ handle });

    if (!collection) {
      return undefined;
    }

    return formatCollection(collection);
  } catch (error) {
    console.error('Error fetching collection:', error);
    return undefined;
  }
}

export async function getCollections(): Promise<Collection[]> {
  try {
    const { db } = await connectToDatabase();
    const collections = await db
      .collection('collections')
      .find({})
      .toArray();

    const formatted = collections.map(formatCollection);
    
    return [
      {
        id: 'all',
        handle: '',
        title: 'All',
        description: 'All products',
        seo: {
          title: 'All',
          description: 'All products'
        },
        path: '/search',
        updatedAt: new Date().toISOString()
      },
      ...formatted.filter((c) => !c.handle.startsWith('hidden'))
    ];
  } catch (error) {
    console.error('Error fetching collections:', error);
    return [
      {
        id: 'all',
        handle: '',
        title: 'All',
        description: 'All products',
        seo: {
          title: 'All',
          description: 'All products'
        },
        path: '/search',
        updatedAt: new Date().toISOString()
      }
    ];
  }
}

function formatProduct(doc: any): Product {
  return {
    id: doc._id?.toString() || '',
    handle: doc.handle,
    title: doc.title,
    description: doc.description,
    descriptionHtml: doc.descriptionHtml || doc.description,
    featuredImage: doc.featuredImage,
    images: doc.images || [doc.featuredImage],
    variants: doc.variants || [],
    tags: doc.tags || [],
    seo: doc.seo,
    updatedAt: doc.updatedAt || new Date().toISOString(),
    availableForSale: doc.availableForSale !== false
  };
}

function formatCollection(doc: any): Collection {
  return {
    id: doc._id?.toString() || '',
    handle: doc.handle,
    title: doc.title,
    description: doc.description,
    seo: doc.seo,
    path: `/search/${doc.handle}`,
    updatedAt: doc.updatedAt || new Date().toISOString()
  };
}
