# خطوات الربط والنشر — MUNYAR JACKAROO

## 1) Supabase
- أنشئ مشروعاً جديداً.
- شغّل `supabase/schema.sql` كاملاً في SQL Editor.
- Authentication > Providers: فعّل Anonymous sign-in (للدخول كضيف).
- انسخ Project URL و anon key و service_role key.

## 2) Render
- New > Web Service > اربط GitHub repository.
- اختَر `minyarvtp-star/MUNYAR-PLAY-X` والفرع `main`.
- Build Command: `npm ci`
- Start Command: `npm start`
- أضف متغيرات البيئة المذكورة في README_AR.md.
- لا تشارك service_role key في المحادثة أو في GitHub.

## 3) أول مشرف
- سجّل الدخول في تطبيق Supabase Auth بالحساب الذي يطابق ADMIN_BOOTSTRAP_EMAIL.
- أول طلب إلى /api/admin/overview بهذا الحساب يمنحه دور super_admin تلقائياً.
- بعد ذلك احذف ADMIN_BOOTSTRAP_EMAIL من Render لتجنب أي منح تلقائي مستقبلي.
- أضف مشرفين آخرين من SQL Editor يدوياً بعد التحقق من UUID الخاص بحساباتهم.

## 4) اختبار الاتصال
- افتح `https://YOUR-SERVICE.onrender.com/health` ويجب أن ترى `ok: true`.
- افتح `/api/config` ويجب أن تكون `onlineReady: true` بعد إدخال مفاتيح Supabase.
- أنشئ مستخدماً ضيفاً من Supabase Auth ثم اختبر API.
