
import { NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/db";
import { type ContactData } from '@/types/contact';

export const runtime = "nodejs";


export async function GET () {

  try {
    const ContactList = await(executeQuery<ContactData[]>
      (`SELECT id, name, email, message, created_at
        FROM inquiries
        ORDER BY created_at DESC
      `)
    );

    return NextResponse.json({ contact: ContactList });
  } catch (err) {
    console.error('お問い合わせ取得エラー:', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try{
    const { name, email, message, createdAt} = await request.json();

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json({ message:'すべての項目を入力してください。' }, { status: 400 });
    }

    const emailPattern=/^[a-zA-Z0-9.]+@[a-zA-Z0-9.]+$/;
    if (!emailPattern.test(email)) {
      return NextResponse.json({ message: '正しいメールアドレスの形式で入力してください。'}, { status: 400 });
    }
    await executeQuery(`
      INSERT INTO inquiries (name, email, message, created_at)
      VALUES (?, ?, ?, NOW());
      `, [name, email, message]
    );

    return NextResponse.json({ message: 'お問い合わせを送信しました。ご返信までしばらくお待ちください。'})
  } catch (err) {
    console.error('お問い合わせ送信エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 })
   
  }
}