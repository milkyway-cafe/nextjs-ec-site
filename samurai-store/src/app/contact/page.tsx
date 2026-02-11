'use client';

import ContactForm from '@/components/ContactForm';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function  ContactPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('')

    const formData = new FormData(e.currentTarget);
    const name    = formData.get('name') as string;
    const email   = formData.get('email') as string;
    const message = formData.get('message') as string;

    if ( !name?.trim() || !email?.trim() || !message?.trim() ) {
      setErrorMessage('必須項目を入力してください。');
      return;
    }

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        body: JSON.stringify({ name, email, message }),
        headers: { 'Content-Type': 'application/json' }
      });

      if (res.ok) {
        router.push('/?contact-sent=1');
        router.refresh();
      } else {
        const data = await res.json();
        setErrorMessage(data.message || '送信に失敗しました。');
      }   
    } catch {
      setErrorMessage('通信エラーが発生しました。');
    }
  };

  return (
    <main className="max-w-md mx-auto py-10">
      <Link href="/" className="text-indigo-600 hover:underline">
      ←ホームに戻る
      </Link>
      <h1 className='text-center mb-4'>お問い合わせ</h1>
      {errorMessage && (
        <p className='text-red-600 text-center mt-8'>{errorMessage}</p>
      )}
      <ContactForm
        onSubmit={handleSubmit}
        submitLabel="送信"
      />
    </main>
  )
}