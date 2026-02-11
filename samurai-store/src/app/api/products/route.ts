import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { writeFile } from 'fs/promises'
import { executeQuery } from '@/lib/db';
import { type ProductData } from '@/types/product';

type Product = Omit<ProductData, 'description'>;

export async function GET(request: NextRequest) {

  try {
    const { searchParams } = new URL(request.url);

    let page    = Number(searchParams.get('page')) || 1;
    let perPage = Number(searchParams.get('perPage')) || 16;

    page    = Math.max(1, Math.min(page, 1000));
    perPage = Math.max(1, Math.min(perPage, 100));

    const offset = (page - 1) * perPage;

    const sort = searchParams.get('sort')  ?? 'new';

    let order = '';
    switch (sort) {
      case 'priceAsc':
        order = 'ORDER BY price ASC';
        break;
      case 'new':
      default:
        order = 'ORDER BY created_at DESC';
        break;
    }

    const keyword = searchParams.get('keyword')?.trim() || '';

    const where = keyword
    ? 'WHERE (name LIKE ? OR description LIKE ?)'
    : '';

    const whereParams = keyword
    ? [`%${keyword}%`, `%${keyword}%`]
    : [];

    const productsParams = [...whereParams, perPage, offset];
    const countParams = [...whereParams];

    const [products, totalItemsResult] = await Promise.all([

      executeQuery<Product[]>(`
        SELECT *
        FROM products
        ${where}
        ${order}
        LIMIT ?
        OFFSET ?
        ;`, productsParams
      ),

      executeQuery<{ count: number}>(`
        SELECT COUNT(*) AS count
        FROM products
        ${where}
        ;`, countParams)
    ]);
    const totalItems = totalItemsResult[0].count;

    const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

    return NextResponse.json({
      products,
      pagination: { currentPage: page, perPage, totalItems, totalPages },
    });

  } catch (err) {
    console.error('商品取得エラー:', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。'}, { status: 500 });
  }
}

export async function POST(request:NextRequest) {
  try {
    const formData = await request.formData();
    const name = formData.get('name')?.toString().trim() || '';
    const file = formData.get('imageFile') as File;
    const description = formData.get('description')?.toString().trim() || '商品の説明がありません。';
    const price = Number(formData.get('price'));
    const stock = Number(formData.get('stock'));
    const isFeatured = formData.get('isFeatured') === 'on';

    if (!name?.trim() || !file || isNaN(price) || isNaN(stock)) {
      return NextResponse.json({ message: '必須項目が不足しています。' }, {status: 400});
    }

    const ext = file.name.split('.').pop();
    if (!ext || !['jpg', 'jpeg', 'png'].includes(ext.toLowerCase())) {
      return NextResponse.json({ message: '対応していないファイル形式です。 '}, { status: 400 });
    }

    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const fileName = `${timestamp}_${random}.${ext}`;

    const filePath = path.join(process.cwd(), 'public/uploads', fileName);

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, buffer);

    await executeQuery(`
      INSERT INTO products (name, image_url, description, price, stock, is_featured)
      VALUES (?, ?, ?, ?, ?, ?)
      `,[name, fileName, description, price, stock, isFeatured ? 1 : 0]);

    return NextResponse.json({ message: '商品を登録しました。' }, { status: 201 })
  } catch (err) {
  console.error('商品登録エラー：', err);
  return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, {status: 500 })
  }
} 