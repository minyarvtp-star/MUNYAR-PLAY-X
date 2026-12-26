# MUNYAR JACKAROO

لعبة جاكارو عربية بتصميم Mobile-first. المشروع يتكون من واجهة ويب وخادم Node.js واتصال WebSocket وقاعدة Supabase.

## البنية المعتمدة
- Render Free: استضافة خادم Node.js وWebSocket.
- Supabase Free: Auth + PostgreSQL لتخزين الغرف وسجل الأحداث.
- GitHub: المستودع ومصدر النشر.

## تجهيز Supabase
1. أنشئ مشروعاً جديداً في https://supabase.com.
2. افتح SQL Editor وشغّل الملف `supabase/schema.sql`.
3. من Project Settings > API انسخ Project URL و anon/public key و service_role key.
4. فعّل Anonymous Sign-ins من Authentication > Providers > Anonymous إذا رغبت في السماح بالدخول كضيف.
5. لا تضع service_role key في الواجهة أو GitHub أو أي ملف يبدأ بـ public.

## تجهيز Render
1. افتح https://render.com وأنشئ Web Service جديداً من مستودع `minyarvtp-star/MUNYAR-PLAY-X`.
2. Runtime: Node، Build: `npm install`، Start: `npm start`.
3. أضف متغيرات البيئة من لوحة Render:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (سري، للخادم فقط)
   - `CLIENT_ORIGIN` رابط خدمة Render النهائي، أو رابط الواجهة المسموح
   - `ADMIN_BOOTSTRAP_EMAIL` بريد حساب المشرف الأول
4. يمكن استخدام ملف `render.yaml` كـ Blueprint.

## ما تم تأسيسه في هذا التحديث
- API لإنشاء الغرف والانضمام إليها.
- WebSocket موثق برمز Supabase access token.
- حالة المقاعد، الجاهزية، بدء الغرفة، ودردشة الغرفة.
- سجل أحداث مركزي في Supabase.
- واجهات API إدارية محمية بعضوية جدول game_admins.
- مخطط SQL بسياسات RLS مغلقة افتراضياً.
- فحص صحة الخدمة على `/health`.

## حالة التطوير بصراحة
هذا التحديث يجهز طبقة الخادم والغرف والاتصال والتدقيق. لا يزال محرك جاكارو التنافسي (التوزيع الكامل، قانون كل ورقة، 7 المقسمة، 4 للخلف، J للتبديل، الحماية، مسارات الجحر، والتحقق من الفوز) بحاجة إلى تنفيذه واختباره قبل فتح استقبال الحركات أونلاين. الخادم يرفض حالياً رسائل الحركة بدلاً من قبول أوامر غير متحققة. واجهة اللعبة الحالية ما زالت تعمل محلياً إلى أن تكتمل واجهة الغرف والربط.

## ملاحظات الخطة المجانية
خادم Render المجاني قد يدخل في وضع السكون عند عدم الاستخدام، لذلك قد ينقطع اتصال WebSocket وتحتاج الغرفة إلى إعادة اتصال. لا تعتبر الخطة المجانية ضماناً لتشغيل تنافسي متواصل. راجع حدود المزود قبل الإطلاق العام.

## تشغيل محلي
```bash
cp .env.example .env
npm install
npm start
```
