import Link from 'next/link';
import { type ContactData } from '@/types/contact';
import { cn } from '@/lib/utils'

interface ContactPageData {
  contact: ContactData[];
}

export default async function AdminContactPage({
  searchParams,
  } : {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined}>
  }) {
  const sp = await searchParams;
  

  const res = await fetch(`${process.env.BASE_URL}/api/inquiries`,
    {cache: 'no-store'
  })

  //配列の箱取得
  const data: ContactPageData = await res.json();

  // 配列のを取得
  const contact = data.contact;

  if (!Array.isArray(contact)) {
    console.error('お問い合わせデータの取得に失敗しました。');
    return <p className="text-center text-gray-500 text-lg py-10">お問い合わせデータの取得に失敗しました。</p>
  }

  const tableStyle = 'px-5 py-3 border-b border-gray-300';

  return (
  <>
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-center">お問い合わせ一覧</h1>
    
      <Link href="/admin/products" 
          className={
            cn("bg-indigo-400 hover:bg-indigo-600", 
            "text-white py-2 px-4 rounded-sm font-semibold"
          )}
      >
        商品一覧
      </Link>
      <Link href="/admin/inquiries" 
        className={
          cn("bg-indigo-500 hover:bg-slate-600",
          "text-white py-2 px-4 rounded-sm font-semibold"
        )}
      >
        お問い合わせ一覧
      </Link>
      <div className="shadow-lg rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse text-sm">
            <thead>
              <tr className="bg-gray-200 text-gray-700 text-left">
                <th className={tableStyle}>ID</th>
                <th className={tableStyle}>氏名</th>
                <th className={tableStyle}>メールアドレス</th>
                <th className={tableStyle}>お問い合わせ内容</th>
                <th className={tableStyle}>送信日時</th>
                <th className={tableStyle}></th>
              </tr>
            </thead>
            <tbody>
              {contact.length === 0 ? (
                <tr>
                  <td colSpan={6} className={`${tableStyle} text-center text-gray-500`}>
                  お問い合わせがありません。
                  </td>
                </tr>
              ) : (
                  contact.map((contact) => (
                    <tr key={contact.id} className="hover:bg-gray-100">
                      <td className={tableStyle}>{contact.id}</td>
                      <td className={tableStyle}>{contact.name}</td>
                      <td className={tableStyle}>{contact.email}</td>
                      <td className={tableStyle}>{contact.message}</td>
                      <td className={tableStyle}>
                        {contact.created_at ? new Date(contact.created_at).toLocaleDateString() : '-'}
                      </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </>
)}
