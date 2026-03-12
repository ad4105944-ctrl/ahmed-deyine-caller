# 📱 Saad Al-Jah App - تطبيق سعد الجاه

> **حقك محفوظ وحسابك مضبوط**

تطبيق جوال ذكي لتنظيم ومراقبة المعاملات المالية من خلال تحليل صور الإيصالات باستخدام الذكاء الاصطناعي.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Platform](https://img.shields.io/badge/platform-Android-brightgreen)
![React Native](https://img.shields.io/badge/React%20Native-0.81.5-blue)

---

## 🎯 الميزات الرئيسية

### 🧠 تحليل ذكي للإيصالات
- تحليل تلقائي لصور الإيصالات باستخدام **Google Gemini AI**
- استخراج المبلغ والتاريخ والوقت تلقائياً
- دقة عالية في التعرف على البيانات

### 💾 إدارة البيانات
- تخزين آمن للمعاملات المالية محلياً
- قاعدة بيانات MySQL متقدمة
- نسخ احتياطي تلقائي للبيانات

### 📊 إحصائيات وتقارير
- عرض الإجمالي الشهري والسنوي
- رسوم بيانية توضيحية
- فلترة متقدمة حسب التاريخ والمتجر

### 🔍 البحث والفلترة
- البحث السريع بالكلمات المفتاحية
- فلترة حسب الفترة الزمنية
- تصنيف حسب المتجر

### 🌙 تصميم حديث
- واجهة مستخدم جميلة وسهلة الاستخدام
- دعم الوضع الليلي والنهاري
- تصميم متجاوب يعمل على جميع الأجهزة

---

## 🚀 البدء السريع

### المتطلبات
- **Node.js** 18+ 
- **pnpm** 9+
- **Git**
- **Expo CLI** (اختياري)

### التثبيت

```bash
# استنساخ المشروع
git clone https://github.com/ad4105944-ctrl/saad-al-jah-app.git
cd saad-al-jah-app

# تثبيت المكتبات
pnpm install

# إعداد متغيرات البيئة
cp .env.example .env
# أضف مفتاح Gemini API إلى .env
```

### تشغيل التطبيق

```bash
# تشغيل خادم التطوير
pnpm dev

# تشغيل على Android (إذا كان Android Studio مثبتاً)
pnpm android

# تشغيل على iOS (على Mac فقط)
pnpm ios

# تشغيل على الويب
pnpm web
```

### بناء APK للإنتاج

```bash
# بناء APK للأجهزة الفعلية
eas build --platform android --profile production

# أو استخدام Expo Go للاختبار السريع
pnpm qr
```

---

## 📋 متطلبات البيئة

### متغيرات البيئة المطلوبة

```env
# Google Gemini API Key
GEMINI_API_KEY=your_gemini_api_key_here

# قاعدة البيانات (يتم تعيينها تلقائياً)
DATABASE_URL=mysql://user:password@host:port/database

# OAuth (يتم تعيينها تلقائياً)
MANUS_OAUTH_CLIENT_ID=your_client_id
MANUS_OAUTH_CLIENT_SECRET=your_client_secret
```

### الحصول على مفتاح Gemini API

1. اذهب إلى [Google AI Studio](https://aistudio.google.com)
2. انقر على "Create API Key"
3. انسخ المفتاح وضعه في ملف `.env`

---

## 📁 هيكل المشروع

```
saad-al-jah-app/
├── app/                    # شاشات التطبيق (Expo Router)
│   ├── (tabs)/            # شاشات التبويبات
│   │   ├── _layout.tsx    # تخطيط التبويبات
│   │   └── index.tsx      # الشاشة الرئيسية
│   ├── _layout.tsx        # التخطيط الرئيسي
│   └── oauth/             # معالجة OAuth
├── components/            # مكونات قابلة لإعادة الاستخدام
│   ├── screen-container.tsx
│   ├── themed-view.tsx
│   └── ui/
├── hooks/                 # Hooks مخصصة
│   ├── use-auth.ts       # إدارة المصادقة
│   ├── use-colors.ts     # إدارة الألوان
│   └── use-color-scheme.ts
├── lib/                   # مكتبات مساعدة
│   ├── trpc.ts           # عميل tRPC
│   └── utils.ts          # دوال مساعدة
├── server/                # الخادم الخلفي
│   ├── db.ts             # دوال قاعدة البيانات
│   ├── routers.ts        # API routes
│   ├── storage.ts        # إدارة S3
│   └── _core/            # أساسيات الخادم
├── drizzle/               # قاعدة البيانات
│   ├── schema.ts         # تعريف الجداول
│   └── migrations/       # ملفات الترحيل
├── tests/                 # الاختبارات
│   └── gemini.test.ts    # اختبارات Gemini
├── assets/                # الصور والرموز
│   └── images/
├── app.config.ts          # إعدادات Expo
├── tailwind.config.js     # إعدادات Tailwind
├── theme.config.js        # إعدادات الألوان
├── package.json           # المكتبات
├── tsconfig.json          # إعدادات TypeScript
├── design.md              # خطة التصميم
├── todo.md                # قائمة المهام
├── IMPLEMENTATION_STATUS.md # حالة التنفيذ
└── README.md              # هذا الملف
```

---

## 🔌 API Endpoints

### الحانوت (Shops)
```
GET    /api/trpc/shops.list           - عرض قائمة الحانوت
POST   /api/trpc/shops.create         - إضافة حانوت جديد
PATCH  /api/trpc/shops.update         - تعديل حانوت
DELETE /api/trpc/shops.delete         - حذف حانوت
```

### المعاملات (Payments)
```
GET    /api/trpc/payments.list        - عرض المعاملات
GET    /api/trpc/payments.getById     - عرض معاملة محددة
GET    /api/trpc/payments.listByDateRange - فلترة حسب التاريخ
GET    /api/trpc/payments.listByShop  - فلترة حسب المتجر
POST   /api/trpc/payments.create      - إضافة معاملة جديدة
PATCH  /api/trpc/payments.update      - تعديل معاملة
DELETE /api/trpc/payments.delete      - حذف معاملة
```

### الإحصائيات (Statistics)
```
GET    /api/trpc/statistics.getTotalAmount  - الإجمالي
GET    /api/trpc/statistics.getPaymentCount - عد المعاملات
```

### تحليل الصور (OCR)
```
POST   /api/trpc/ocr.analyzeReceipt   - تحليل صورة الإيصال
```

---

## 🧪 الاختبارات

```bash
# تشغيل جميع الاختبارات
pnpm test

# تشغيل اختبارات Gemini
pnpm test tests/gemini.test.ts

# تشغيل الاختبارات مع التغطية
pnpm test --coverage
```

---

## 🎨 التصميم والألوان

### لوحة الألوان الرئيسية
- **الأزرق الأساسي:** `#1E88E5`
- **الأخضر:** `#43A047`
- **البرتقالي:** `#FB8C00`
- **الخلفية (فاتح):** `#FFFFFF`
- **الخلفية (غامق):** `#121212`

### الخطوط
- **الخط الرئيسي:** Roboto (نظام)
- **حجم الخط الأساسي:** 14px
- **حجم الخط الكبير:** 24px+

---

## 📱 التوافقية

| النظام | الإصدار الأدنى | الحالة |
|--------|---------------|--------|
| Android | 7.0 (API 24) | ✅ مدعوم |
| iOS | 13.0 | ✅ مدعوم |
| Web | جميع المتصفحات | ✅ مدعوم |
| Huawei Pura 60 | EMUI 14 | ✅ مدعوم |

---

## 🔐 الأمان والخصوصية

- ✅ جميع البيانات المالية تُخزن محلياً على الجهاز
- ✅ الاتصال الآمن مع الخادم (HTTPS)
- ✅ المصادقة عبر OAuth
- ✅ تشفير البيانات الحساسة
- ✅ لا يتم مشاركة البيانات مع أطراف ثالثة

---

## 🐛 الإبلاغ عن الأخطاء

إذا وجدت خطأ أو مشكلة، يرجى:

1. فتح issue على GitHub
2. وصف المشكلة بالتفصيل
3. إرفاق لقطات شاشة إن أمكن
4. ذكر الجهاز والإصدار المستخدم

---

## 🤝 المساهمة

نرحب بمساهماتك! يرجى:

1. Fork المشروع
2. إنشاء فرع جديد (`git checkout -b feature/amazing-feature`)
3. Commit التغييرات (`git commit -m 'Add amazing feature'`)
4. Push إلى الفرع (`git push origin feature/amazing-feature`)
5. فتح Pull Request

---

## 📚 الموارد والمراجع

- [Expo Documentation](https://docs.expo.dev)
- [React Native Documentation](https://reactnative.dev)
- [tRPC Documentation](https://trpc.io)
- [Google Gemini API](https://ai.google.dev)
- [NativeWind (Tailwind CSS)](https://www.nativewind.dev)
- [Drizzle ORM](https://orm.drizzle.team)

---

## 📄 الترخيص

هذا المشروع مرخص تحت رخصة MIT - انظر ملف [LICENSE](LICENSE) للتفاصيل.

---

## 👨‍💻 المطور

**Manus AI Agent**  
تم إنشاء هذا المشروع بواسطة Manus AI في 12 مارس 2026

---

## 📞 التواصل والدعم

للحصول على الدعم أو الأسئلة:
- 📧 البريد الإلكتروني: support@example.com
- 🐙 GitHub Issues: [saad-al-jah-app/issues](https://github.com/ad4105944-ctrl/saad-al-jah-app/issues)
- 💬 Discussions: [saad-al-jah-app/discussions](https://github.com/ad4105944-ctrl/saad-al-jah-app/discussions)

---

## 🙏 شكر وتقدير

شكراً لاستخدامك Saad Al-Jah App. نتمنى أن يساعدك التطبيق في تنظيم معاملاتك المالية بشكل أفضل.

**حقك محفوظ وحسابك مضبوط** ✨

---

**آخر تحديث:** 12 مارس 2026  
**الإصدار:** 1.0.0  
**الحالة:** قيد التطوير النشط
