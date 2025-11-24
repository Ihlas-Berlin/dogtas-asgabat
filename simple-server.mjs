import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import http from 'http';
import https from 'https';
import zlib from 'zlib';
import { createWriteStream } from 'fs';
import { pipeline } from 'stream';
import { promisify } from 'util';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3001;
const DATA_FILE = path.join(__dirname, 'data.json');
const UPLOADS_DIR = path.join(__dirname, 'public', 'uploads');

// Create uploads directory if it doesn't exist
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Initial data
const initialData = {
  categories: [],
  subcategories: [],
  sets: [],
  products: [],
  sales: []
};

// Helper functions
const readData = () => {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading data file:', error);
  }
  return initialData;
};

const writeData = (data) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing data file:', error);
    return false;
  }
};

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Content-Type': 'application/json'
};

// Helper function to parse multipart form data
const parseMultipartData = (body, boundary) => {
  // Ensure body is a Buffer
  const bodyBuffer = Buffer.isBuffer(body) ? body : Buffer.from(body, 'binary');
  const boundaryBuffer = Buffer.from(`--${boundary}`, 'utf8');
  const parts = [];
  
  // Split by boundary
  let start = 0;
  while (true) {
    const boundaryIndex = bodyBuffer.indexOf(boundaryBuffer, start);
    if (boundaryIndex === -1) break;
    
    if (start > 0) {
      // Extract part between boundaries
      const partData = bodyBuffer.slice(start, boundaryIndex);
      parts.push(partData);
    }
    
    start = boundaryIndex + boundaryBuffer.length;
    // Skip CRLF after boundary
    if (start < bodyBuffer.length && bodyBuffer[start] === 0x0D && bodyBuffer[start + 1] === 0x0A) {
      start += 2;
    } else if (start < bodyBuffer.length && bodyBuffer[start] === 0x0A) {
      start += 1;
    }
  }
  
  const result = {};
  const crlfCrlf = Buffer.from('\r\n\r\n');
  
  for (const part of parts) {
    // Find header end (double CRLF)
    const headerEnd = part.indexOf(crlfCrlf);
    if (headerEnd === -1) continue;
    
    const header = part.slice(0, headerEnd).toString('utf8');
    const content = part.slice(headerEnd + 4);
    
    // Remove trailing CRLF
    let actualContent = content;
    const contentEnd = content.length;
    if (contentEnd >= 2 && content[contentEnd - 2] === 0x0D && content[contentEnd - 1] === 0x0A) {
      actualContent = content.slice(0, contentEnd - 2);
    } else if (contentEnd >= 1 && content[contentEnd - 1] === 0x0A) {
      actualContent = content.slice(0, contentEnd - 1);
    }
    
    const nameMatch = header.match(/name="([^"]+)"/);
    const filenameMatch = header.match(/filename="([^"]+)"/);
    
    if (nameMatch) {
      const name = nameMatch[1];
      
      if (filenameMatch) {
        result[name] = {
          filename: filenameMatch[1],
          data: actualContent // Keep as Buffer for binary data
        };
      } else {
        result[name] = actualContent.toString('utf8');
      }
    }
  }
  
  return result;
};

// Create server
const server = http.createServer((req, res) => {
  // Set CORS headers
  Object.entries(corsHeaders).forEach(([key, value]) => {
    res.setHeader(key, value);
  });

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;
  const method = req.method;

  // Handle upload endpoint separately (needs binary data)
  if (pathname === '/api/upload' && method === 'POST') {
    const contentType = req.headers['content-type'] || '';
    const boundary = contentType.split('boundary=')[1];
    
    if (!boundary) {
      res.writeHead(400);
      res.end(JSON.stringify({ error: 'No boundary found' }));
      return;
    }
    
    const chunks = [];
    req.on('data', chunk => {
      chunks.push(chunk);
    });
    
    req.on('end', () => {
      try {
        const body = Buffer.concat(chunks);
        const formData = parseMultipartData(body, boundary);
        
        const file = formData.image;
        
        if (!file || !file.filename) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: 'No file provided' }));
          return;
        }
        
        // Generate unique filename
        const timestamp = Date.now();
        const extension = path.extname(file.filename);
        const filename = `product_${timestamp}${extension}`;
        const filepath = path.join(UPLOADS_DIR, filename);
        
        // Save file (file.data is already a Buffer)
        fs.writeFileSync(filepath, file.data);
        
        // Return the URL
        const fileUrl = `/uploads/${filename}`;
        res.writeHead(200);
        res.end(JSON.stringify({ url: fileUrl }));
      } catch (error) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'Upload failed: ' + error.message }));
      }
    });
    return;
  }

  // Parse JSON body for POST/PUT requests (non-upload endpoints)
  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
  });

  req.on('end', () => {
    let requestData = {};
    if (body && (method === 'POST' || method === 'PUT')) {
      try {
        requestData = JSON.parse(body);
      } catch (error) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
        return;
      }
    }

    // Route handlers
    if (pathname === '/api/scrape' && method === 'POST') {
      const targetUrl = (requestData.url || '').toString();
      if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Invalid URL' }));
        return;
      }

      const client = targetUrl.startsWith('https') ? https : http;
      const reqOptions = new URL(targetUrl);
      reqOptions.headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Referer': 'https://www.google.com/'
      };

      const rreq = client.request(reqOptions, (r) => {
        const encoding = (r.headers['content-encoding'] || '').toLowerCase();
        let stream = r;
        if (encoding.includes('br')) stream = r.pipe(zlib.createBrotliDecompress());
        else if (encoding.includes('gzip')) stream = r.pipe(zlib.createGunzip());
        else if (encoding.includes('deflate')) stream = r.pipe(zlib.createInflate());

        let html = '';
        stream.on('data', (chunk) => (html += chunk.toString('utf8')))
         .on('end', () => {
           try {
             const og = (prop) => {
               const m = html.match(new RegExp(`<meta[^>]+property=[\\"']og:${prop}[\\"'][^>]+content=[\\"']([^\\"']+)[\\"']`, 'i'));
               return m ? m[1] : '';
             };
             const ldjsonMatches = [...html.matchAll(/<script[^>]+type=['"]application\/ld\+json['"][^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
             let productFromLd = null;
             for (const block of ldjsonMatches) {
               try {
                 const data = JSON.parse(block.trim());
                 const arr = Array.isArray(data) ? data : [data];
                 for (const item of arr) {
                   if (item['@type'] && (item['@type'] === 'Product' || (Array.isArray(item['@type']) && item['@type'].includes('Product')))) {
                     productFromLd = item;
                     break;
                   }
                 }
                 if (productFromLd) break;
               } catch {}
             }

             const nameFromLd = productFromLd?.name || '';
             const priceFromLd = (() => {
               const offers = productFromLd?.offers;
               if (!offers) return 0;
               if (Array.isArray(offers)) {
                 const first = offers[0];
                 return Number((first?.price || '').toString().replace(/[^0-9.]/g, '')) || 0;
               }
               return Number((offers.price || '').toString().replace(/[^0-9.]/g, '')) || 0;
             })();
             const imgFromLd = Array.isArray(productFromLd?.image) ? productFromLd.image[0] : (productFromLd?.image || '');

             const nameFromOg = og('title');
             const imgFromOg = og('image');

             const nameFromH1Match = html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
             const nameFromH1 = nameFromH1Match ? nameFromH1Match[1].trim() : '';

             const name = nameFromLd || nameFromOg || nameFromH1 || '';
             // Don't use image from OG or JSON-LD - only use carousel-outer images
             let price = priceFromLd;
             if (!price) {
               const priceTextMatch = html.match(/(?:price|amount|fiyat)[^0-9]{0,20}([0-9][0-9.,]+)/i);
               price = priceTextMatch ? Number(priceTextMatch[1].replace(/[^0-9.]/g, '')) : 0;
             }
             const description = name || 'Imported from URL';

            // Extract specs from attribute-items structure
            // <div class="attribute-items"><div class="name">Weight (g)</div><div class="value d-flex"><div class="value">85500 gr</div></div></div>
            let width, depth, height, weight, material;
            let allAttributes = {}; // Store all attributes
            
            // Find all attribute-items divs - use a more specific pattern
            const attributeItemsMatches = [...html.matchAll(/<div[^>]*class=["'][^"']*attribute-items[^"']*["'][^>]*>[\s\S]*?<div[^>]*class=["'][^"']*name[^"']*["'][^>]*>([^<]+)<\/div>[\s\S]*?<div[^>]*class=["'][^"']*value[^"']*["'][^>]*>([^<]+)<\/div>[\s\S]*?<\/div>/gi)];
            console.log('Found', attributeItemsMatches.length, 'attribute-items');
            
            for (const match of attributeItemsMatches) {
              const name = match[1].trim();
              const value = match[2].trim();
              console.log('Found attribute:', name, '=', value);
              
              // Store all attributes
              allAttributes[name] = value;
              
              // Extract numeric value for specific specs
              const numericValue = value.match(/([0-9][0-9.,]*)/);
              const num = numericValue ? Number(numericValue[1].replace(/\./g, '').replace(/,/g, '.')) : null;
                
              // Match by name patterns for specific specs
              if (name.match(/(?:Width|Genişlik)/i)) {
                width = num;
                if (value.match(/cm/i)) width *= 10; // Convert cm to mm
              } else if (name.match(/(?:Depth|Derinlik)/i)) {
                depth = num;
                if (value.match(/cm/i)) depth *= 10; // Convert cm to mm
              } else if (name.match(/(?:Height|Yükseklik)/i)) {
                height = num;
                if (value.match(/cm/i)) height *= 10; // Convert cm to mm
              } else if (name.match(/(?:Weight|Ağırlık|Net\s*Ağırlık|Brüt\s*Ağırlık)/i)) {
                weight = num;
                if (value.match(/kg/i)) weight *= 1000; // Convert kg to g
              } else if (name.match(/(?:Material|Malzeme)/i)) {
                material = value;
              }
            }
            
            console.log('Final extracted specs:', { width, depth, height, weight, material });
            console.log('All attributes:', allAttributes);

             // Extract product images from Doğtaş website
             let imageCandidates = [];
             
             // Method 1: Look for product images in the main content area
             // Based on the actual Doğtaş website structure
             const productImageMatches = [...html.matchAll(/<img[^>]+src=["']([^"']*percdn\.com[^"']*)["'][^>]*>/gi)];
             console.log('Found', productImageMatches.length, 'percdn.com images');
             
             for (const match of productImageMatches) {
               const imageUrl = match[1];
               // Filter for product images (not icons, logos, etc.)
               if (imageUrl && 
                   !imageUrl.includes('icon') && 
                   !imageUrl.includes('logo') && 
                   !imageUrl.includes('placeholder') &&
                   (imageUrl.includes('.webp') || imageUrl.includes('.jpg') || imageUrl.includes('.png'))) {
                 imageCandidates.push(imageUrl);
               }
             }
             
             // Method 2: Look for images in carousel or gallery structures
             const carouselMatches = [...html.matchAll(/<div[^>]*class=["'][^"']*carousel[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi)];
             console.log('Found', carouselMatches.length, 'carousel elements');
             
             for (const carouselMatch of carouselMatches) {
               const carouselHtml = carouselMatch[1];
               const carouselImages = [...carouselHtml.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi)].map(m=>m[1]);
               imageCandidates = [...imageCandidates, ...carouselImages];
             }
             
             // Method 3: Look for images in product gallery or similar structures
             const galleryMatches = [...html.matchAll(/<div[^>]*class=["'][^"']*gallery[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi)];
             console.log('Found', galleryMatches.length, 'gallery elements');
             
             for (const galleryMatch of galleryMatches) {
               const galleryHtml = galleryMatch[1];
               const galleryImages = [...galleryHtml.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi)].map(m=>m[1]);
               imageCandidates = [...imageCandidates, ...galleryImages];
             }
             
             console.log('Total image candidates found:', imageCandidates.length);
             
             // Convert to absolute URLs and filter
             const toAbsolute = (u) => {
               try { return new URL(u, `${url}`).toString(); } catch { return u; }
             };
             
             const allImages = imageCandidates.map(toAbsolute).filter(url => {
               return url && (
                 url.includes('percdn.com') || 
                 url.includes('dogtas.com') ||
                 /\.(jpg|jpeg|png|webp)(\?|$)/i.test(url)
               ) && !/icon|logo|placeholder|banner|header|footer/i.test(url);
             });
             
             const uniqueImages = [...new Set(allImages)];
             console.log('Unique filtered images:', uniqueImages.length);

             const payload = {
               name,
               price,
               image: uniqueImages[0] || '', // Only use carousel-outer images
               images: uniqueImages.slice(0, 5),
               description,
               width,
               depth,
               height,
               weight,
               material,
               attributes: allAttributes, // Include all attributes
               inStock: true,
               isActive: true,
             };
             res.writeHead(200);
             res.end(JSON.stringify(payload));
           } catch (e) {
             res.writeHead(500);
             res.end(JSON.stringify({ error: 'Failed to parse content', details: e?.message || '' }));
           }
         })
         .on('error', (err) => {
           res.writeHead(500);
           res.end(JSON.stringify({ error: 'Failed to fetch URL', details: err?.message || '' }));
         });
      });
      rreq.on('error', () => {
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'Fetch error' }));
      });
      rreq.end();
      return;
    }
    if (pathname === '/api/health') {
      res.writeHead(200);
      res.end(JSON.stringify({ status: 'OK', timestamp: new Date().toISOString() }));
    }
    else if (pathname === '/api/categories' && method === 'GET') {
      const data = readData();
      // Recalculate product counts for all categories
      const categories = (data.categories || []).map(category => ({
        ...category,
        productCount: (data.products || []).filter(p => (p.categoryId || p.category) === category.id && p.isActive).length
      }));
      res.writeHead(200);
      res.end(JSON.stringify(categories));
    }
    else if (pathname === '/api/categories' && method === 'POST') {
      const data = readData();
      const newCategory = {
        ...requestData,
        id: requestData.name.toLowerCase().replace(/\s+/g, '-'),
        productCount: 0
      };
      data.categories.push(newCategory);
      
      if (writeData(data)) {
        res.writeHead(200);
        res.end(JSON.stringify(newCategory));
      } else {
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'Failed to save category' }));
      }
    }
    else if (pathname.startsWith('/api/categories/') && method === 'PUT') {
      const categoryId = pathname.split('/')[3];
      const data = readData();
      const index = data.categories.findIndex(cat => cat.id === categoryId);
      
      if (index !== -1) {
        data.categories[index] = { ...data.categories[index], ...requestData };
        
        if (writeData(data)) {
          res.writeHead(200);
          res.end(JSON.stringify(data.categories[index]));
        } else {
          res.writeHead(500);
          res.end(JSON.stringify({ error: 'Failed to update category' }));
        }
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Category not found' }));
      }
    }
    else if (pathname.startsWith('/api/categories/') && method === 'DELETE') {
      const categoryId = pathname.split('/')[3];
      const data = readData();
      const category = data.categories.find(cat => cat.id === categoryId);
      
      if (category && category.productCount === 0) {
        data.categories = data.categories.filter(cat => cat.id !== categoryId);
        
        if (writeData(data)) {
          res.writeHead(200);
          res.end(JSON.stringify({ success: true }));
        } else {
          res.writeHead(500);
          res.end(JSON.stringify({ error: 'Failed to delete category' }));
        }
      } else if (category && category.productCount > 0) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Cannot delete category with existing products' }));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Category not found' }));
      }
    }
    else if (pathname === '/api/products' && method === 'GET') {
      const data = readData();
      res.writeHead(200);
      res.end(JSON.stringify(data.products));
    }
    else if (pathname.startsWith('/api/products/') && method === 'GET') {
      const productId = pathname.split('/')[3];
      const data = readData();
      const product = data.products.find(p => p.id === productId);
      
      if (product) {
        res.writeHead(200);
        res.end(JSON.stringify(product));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Product not found' }));
      }
    }
    else if (pathname === '/api/products' && method === 'POST') {
      const data = readData();
      const newProduct = {
        ...requestData,
        id: Date.now().toString()
      };
      data.products.push(newProduct);
      
      // Update category product count
      const category = data.categories.find(cat => cat.id === (newProduct.categoryId || newProduct.category));
      if (category) {
        category.productCount = (data.products || []).filter(p => (p.categoryId || p.category) === category.id && p.isActive).length;
      }
      
      // Update subcategory product count if applicable
      if (newProduct.subcategoryId) {
        const subcategory = data.subcategories.find(sub => sub.id === newProduct.subcategoryId);
        if (subcategory) {
          subcategory.productCount = (data.products || []).filter(p => p.subcategoryId === subcategory.id && p.isActive).length;
        }
      }
      
      if (writeData(data)) {
        res.writeHead(200);
        res.end(JSON.stringify(newProduct));
      } else {
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'Failed to save product' }));
      }
    }
    else if (pathname.startsWith('/api/products/') && method === 'PUT') {
      const productId = pathname.split('/')[3];
      const data = readData();
      const index = data.products.findIndex(p => p.id === productId);
      
      if (index !== -1) {
        const oldProduct = data.products[index];
        data.products[index] = { ...data.products[index], ...requestData };
        
        // Update category counts if category changed
        const oldCategoryId = oldProduct.categoryId || oldProduct.category;
        const newCategoryId = requestData.categoryId || requestData.category;
        
        if (newCategoryId && newCategoryId !== oldCategoryId) {
          // Update old category count
          if (oldCategoryId) {
            const oldCategory = data.categories.find(cat => cat.id === oldCategoryId);
            if (oldCategory) {
              oldCategory.productCount = (data.products || []).filter(p => (p.categoryId || p.category) === oldCategoryId && p.isActive && p.id !== productId).length;
            }
          }
          
          // Update new category count
          const newCategory = data.categories.find(cat => cat.id === newCategoryId);
          if (newCategory) {
            newCategory.productCount = (data.products || []).filter(p => (p.categoryId || p.category) === newCategoryId && p.isActive).length;
          }
        } else if (oldCategoryId) {
          // Recalculate count for the same category
          const category = data.categories.find(cat => cat.id === oldCategoryId);
          if (category) {
            category.productCount = (data.products || []).filter(p => (p.categoryId || p.category) === oldCategoryId && p.isActive).length;
          }
        }
        
        // Update subcategory counts if subcategory changed
        const oldSubcategoryId = oldProduct.subcategoryId;
        const newSubcategoryId = requestData.subcategoryId;
        
        if (newSubcategoryId !== oldSubcategoryId) {
          // Update old subcategory count
          if (oldSubcategoryId) {
            const oldSubcategory = data.subcategories.find(sub => sub.id === oldSubcategoryId);
            if (oldSubcategory) {
              oldSubcategory.productCount = (data.products || []).filter(p => p.subcategoryId === oldSubcategoryId && p.isActive && p.id !== productId).length;
            }
          }
          
          // Update new subcategory count
          if (newSubcategoryId) {
            const newSubcategory = data.subcategories.find(sub => sub.id === newSubcategoryId);
            if (newSubcategory) {
              newSubcategory.productCount = (data.products || []).filter(p => p.subcategoryId === newSubcategoryId && p.isActive).length;
            }
          }
        } else if (oldSubcategoryId) {
          // Recalculate count for the same subcategory
          const subcategory = data.subcategories.find(sub => sub.id === oldSubcategoryId);
          if (subcategory) {
            subcategory.productCount = (data.products || []).filter(p => p.subcategoryId === oldSubcategoryId && p.isActive).length;
          }
        }
        
        if (writeData(data)) {
          res.writeHead(200);
          res.end(JSON.stringify(data.products[index]));
        } else {
          res.writeHead(500);
          res.end(JSON.stringify({ error: 'Failed to update product' }));
        }
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Product not found' }));
      }
    }
    else if (pathname.startsWith('/api/products/') && method === 'DELETE') {
      const productId = pathname.split('/')[3];
      const data = readData();
      const index = data.products.findIndex(p => p.id === productId);
      
      if (index !== -1) {
        const product = data.products[index];
        data.products.splice(index, 1);
        
        // Update category product count
        const categoryId = product.categoryId || product.category;
        if (categoryId) {
          const category = data.categories.find(cat => cat.id === categoryId);
          if (category) {
            category.productCount = (data.products || []).filter(p => (p.categoryId || p.category) === categoryId && p.isActive).length;
          }
        }
        
        // Update subcategory product count
        if (product.subcategoryId) {
          const subcategory = data.subcategories.find(sub => sub.id === product.subcategoryId);
          if (subcategory) {
            subcategory.productCount = (data.products || []).filter(p => p.subcategoryId === product.subcategoryId && p.isActive).length;
          }
        }
        
        if (writeData(data)) {
          res.writeHead(200);
          res.end(JSON.stringify({ success: true }));
        } else {
          res.writeHead(500);
          res.end(JSON.stringify({ error: 'Failed to delete product' }));
        }
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Product not found' }));
      }
    }
    else if (pathname === '/api/sales' && method === 'GET') {
      const data = readData();
      res.writeHead(200);
      res.end(JSON.stringify(data.sales || []));
    }
    else if (pathname === '/api/sales' && method === 'POST') {
      const data = readData();
      if (!data.sales) data.sales = [];
      const newSale = {
        ...requestData,
        id: Date.now().toString()
      };
      data.sales.push(newSale);
      
      if (writeData(data)) {
        res.writeHead(200);
        res.end(JSON.stringify(newSale));
      } else {
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'Failed to save sale' }));
      }
    }
    else if (pathname.startsWith('/api/sales/') && method === 'PUT') {
      const saleId = pathname.split('/')[3];
      const data = readData();
      if (!data.sales) data.sales = [];
      const index = data.sales.findIndex(sale => sale.id === saleId);
      
      if (index !== -1) {
        data.sales[index] = { ...data.sales[index], ...requestData };
        
        if (writeData(data)) {
          res.writeHead(200);
          res.end(JSON.stringify(data.sales[index]));
        } else {
          res.writeHead(500);
          res.end(JSON.stringify({ error: 'Failed to update sale' }));
        }
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Sale not found' }));
      }
    }
    else if (pathname.startsWith('/api/sales/') && method === 'DELETE') {
      const saleId = pathname.split('/')[3];
      const data = readData();
      if (!data.sales) data.sales = [];
      const index = data.sales.findIndex(sale => sale.id === saleId);
      
      if (index !== -1) {
        data.sales.splice(index, 1);
        
        if (writeData(data)) {
          res.writeHead(200);
          res.end(JSON.stringify({ success: true }));
        } else {
          res.writeHead(500);
          res.end(JSON.stringify({ error: 'Failed to delete sale' }));
        }
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Sale not found' }));
      }
    }
    // Subcategory endpoints
    else if (pathname === '/api/subcategories' && method === 'GET') {
      const data = readData();
      // Recalculate product counts for all subcategories
      const subcategories = (data.subcategories || []).map(subcategory => {
        // Count products that belong to this subcategory and are active (or isActive is undefined/null, treat as active)
        const allProducts = data.products || [];
        const matchingProducts = allProducts.filter(p => {
          // Check if subcategoryId matches (handle both string and number comparison)
          const subcategoryIdMatch = String(p.subcategoryId) === String(subcategory.id) || p.subcategoryId === subcategory.id;
          // Treat undefined/null isActive as active
          const isActive = p.isActive !== false;
          return subcategoryIdMatch && isActive;
        });
        const productCount = matchingProducts.length;
        
        // Debug logging for troubleshooting - log all subcategories with their counts
        if (productCount > 0 || allProducts.some(p => String(p.subcategoryId) === String(subcategory.id))) {
          const allMatching = allProducts.filter(p => String(p.subcategoryId) === String(subcategory.id));
          console.log(`[DEBUG] Subcategory "${subcategory.nameRu || subcategory.name}" (${subcategory.id}): ${productCount} active products out of ${allMatching.length} total matching products`);
          if (allMatching.length > 0 && productCount === 0) {
            console.log(`  Products:`, allMatching.map(p => ({ 
              id: p.id, 
              subcategoryId: p.subcategoryId, 
              subcategoryIdType: typeof p.subcategoryId,
              isActive: p.isActive,
              name: p.nameRu || p.name 
            })));
          }
        }
        
        return {
          ...subcategory,
          productCount: productCount
        };
      });
      res.writeHead(200);
      res.end(JSON.stringify(subcategories));
    }
    else if (pathname === '/api/subcategories' && method === 'POST') {
      const data = readData();
      if (!data.subcategories) data.subcategories = [];
      const newSubcategory = {
        ...requestData,
        id: Date.now().toString(),
        productCount: 0
      };
      data.subcategories.push(newSubcategory);
      
      if (writeData(data)) {
        res.writeHead(200);
        res.end(JSON.stringify(newSubcategory));
      } else {
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'Failed to save subcategory' }));
      }
    }
    else if (pathname.startsWith('/api/subcategories/') && method === 'GET') {
      const subcategoryId = pathname.split('/')[3];
      const data = readData();
      const subcategory = (data.subcategories || []).find(s => s.id === subcategoryId);
      
      if (subcategory) {
        res.writeHead(200);
        res.end(JSON.stringify(subcategory));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Subcategory not found' }));
      }
    }
    else if (pathname.startsWith('/api/subcategories/') && method === 'PUT') {
      const subcategoryId = pathname.split('/')[3];
      const data = readData();
      if (!data.subcategories) data.subcategories = [];
      const index = data.subcategories.findIndex(s => s.id === subcategoryId);
      
      if (index !== -1) {
        data.subcategories[index] = { ...data.subcategories[index], ...requestData };
        
        if (writeData(data)) {
          res.writeHead(200);
          res.end(JSON.stringify(data.subcategories[index]));
        } else {
          res.writeHead(500);
          res.end(JSON.stringify({ error: 'Failed to update subcategory' }));
        }
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Subcategory not found' }));
      }
    }
    else if (pathname.startsWith('/api/subcategories/') && method === 'DELETE') {
      const subcategoryId = pathname.split('/')[3];
      const data = readData();
      if (!data.subcategories) data.subcategories = [];
      const subcategory = data.subcategories.find(s => s.id === subcategoryId);
      
      if (subcategory && (!subcategory.productCount || subcategory.productCount === 0)) {
        data.subcategories = data.subcategories.filter(s => s.id !== subcategoryId);
        
        if (writeData(data)) {
          res.writeHead(200);
          res.end(JSON.stringify({ success: true }));
        } else {
          res.writeHead(500);
          res.end(JSON.stringify({ error: 'Failed to delete subcategory' }));
        }
      } else if (subcategory && subcategory.productCount > 0) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Cannot delete subcategory with existing products' }));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Subcategory not found' }));
      }
    }
    // Set endpoints
    else if (pathname === '/api/sets' && method === 'GET') {
      const data = readData();
      res.writeHead(200);
      res.end(JSON.stringify(data.sets || []));
    }
    else if (pathname === '/api/sets' && method === 'POST') {
      const data = readData();
      if (!data.sets) data.sets = [];
      const newSet = {
        ...requestData,
        id: Date.now().toString(),
        productCount: 0
      };
      data.sets.push(newSet);
      
      if (writeData(data)) {
        res.writeHead(200);
        res.end(JSON.stringify(newSet));
      } else {
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'Failed to save set' }));
      }
    }
    else if (pathname.startsWith('/api/sets/') && method === 'GET') {
      const setId = pathname.split('/')[3];
      const data = readData();
      const set = (data.sets || []).find(s => s.id === setId);
      
      if (set) {
        res.writeHead(200);
        res.end(JSON.stringify(set));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Set not found' }));
      }
    }
    else if (pathname.startsWith('/api/sets/') && method === 'PUT') {
      const setId = pathname.split('/')[3];
      const data = readData();
      if (!data.sets) data.sets = [];
      const index = data.sets.findIndex(s => s.id === setId);
      
      if (index !== -1) {
        data.sets[index] = { ...data.sets[index], ...requestData };
        
        if (writeData(data)) {
          res.writeHead(200);
          res.end(JSON.stringify(data.sets[index]));
        } else {
          res.writeHead(500);
          res.end(JSON.stringify({ error: 'Failed to update set' }));
        }
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Set not found' }));
      }
    }
    else if (pathname.startsWith('/api/sets/') && method === 'DELETE') {
      const setId = pathname.split('/')[3];
      const data = readData();
      if (!data.sets) data.sets = [];
      const index = data.sets.findIndex(s => s.id === setId);
      
      if (index !== -1) {
        data.sets.splice(index, 1);
        
        if (writeData(data)) {
          res.writeHead(200);
          res.end(JSON.stringify({ success: true }));
        } else {
          res.writeHead(500);
          res.end(JSON.stringify({ error: 'Failed to delete set' }));
        }
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Set not found' }));
      }
    }
    else if (pathname === '/api/reset' && method === 'POST') {
      if (writeData(initialData)) {
        res.writeHead(200);
        res.end(JSON.stringify({ success: true }));
      } else {
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'Failed to reset data' }));
      }
    }
    else if (pathname.startsWith('/uploads/')) {
      // Serve uploaded images
      const filename = pathname.replace('/uploads/', '');
      const filepath = path.join(UPLOADS_DIR, filename);
      
      if (fs.existsSync(filepath)) {
        const ext = path.extname(filename).toLowerCase();
        const mimeTypes = {
          '.jpg': 'image/jpeg',
          '.jpeg': 'image/jpeg',
          '.png': 'image/png',
          '.gif': 'image/gif',
          '.webp': 'image/webp'
        };
        
        const contentType = mimeTypes[ext] || 'application/octet-stream';
        
        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'public, max-age=31536000');
        
        const fileStream = fs.createReadStream(filepath);
        fileStream.pipe(res);
      } else {
        res.writeHead(404);
        res.end('File not found');
      }
    }
    else {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'Not found' }));
    }
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Dogtas Furniture Store Server running on port ${PORT}`);
  console.log(`📊 API endpoints available at: http://localhost:${PORT}/api`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📁 Data file: ${DATA_FILE}`);
  console.log('');
  console.log('Press Ctrl+C to stop the server');
});