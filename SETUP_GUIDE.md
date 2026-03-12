# 🚀 دليل إعداد Saad Al-Jah App

هذا الدليل يشرح خطوة بخطوة كيفية إعداد وتشغيل تطبيق Saad Al-Jah على جهازك.

---

## 📋 المتطلبات الأساسية

قبل البدء، تأكد من تثبيت:

- **Node.js** 18+ ([تحميل](https://nodejs.org))
- **Git** ([تحميل](https://git-scm.com))
- **pnpm** 9+ (يمكن تثبيته عبر: `npm install -g pnpm`)
- **Android Studio** (اختياري - للاختبار على Android)
- **Xcode** (اختياري - للاختبار على iOS)

---

## 1️⃣ استنساخ المشروع

```bash
# استنساخ المشروع من GitHub
git clone https://github.com/ad4105944-ctrl/saad-al-jah-app.git

# الدخول إلى مجلد المشروع
cd saad-al-jah-app
```

---

## 2️⃣ تثبيت المكتبات

```bash
# تثبيت جميع المكتبات المطلوبة
pnpm install

# أو استخدم npm إذا لم تكن pnpm مثبتة
npm install
```

**ملاحظة:** قد يستغرق التثبيت بعض الوقت (5-10 دقائق) اعتماداً على سرعة الإنترنت.

---

## 3️⃣ إعداد متغيرات البيئة

### الحصول على مفتاح Gemini API

1. اذهب إلى [Google AI Studio](https://aistudio.google.com)
2. انقر على **"Create API Key"**
3. انسخ المفتاح

### تعيين المفتاح

```bash
# إنشاء ملف .env
echo "GEMINI_API_KEY=your_key_here" > .env

# أو قم بتعديل الملف يدوياً
nano .env
```

**مثال على محتوى .env:**
```env
GEMINI_API_KEY=AIzaSyDxxx...
NODE_ENV=development
PORT=3000
EXPO_PORT=8081
```

---

## 4️⃣ تشغيل خادم التطوير

```bash
# تشغيل الخادم والتطبيق
pnpm dev
```

**سيظهر شيء مشابه لهذا:**
```
✓ Metro Bundler started
✓ API server running on http://localhost:3000
✓ Expo dev server running on http://localhost:8081
✓ Scan this QR code with Expo Go app
```

---

## 5️⃣ تشغيل التطبيق

### الخيار 1: استخدام Expo Go (الأسهل)

1. **على الهاتف:**
   - حمّل تطبيق **Expo Go** من:
     - [App Store](https://apps.apple.com/app/expo-go/id982107779) (iOS)
     - [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent) (Android)

2. **امسح رمز QR:**
   - افتح Expo Go
   - امسح رمز QR الذي ظهر في Terminal
   - سيتم تحميل التطبيق تلقائياً

### الخيار 2: تشغيل على Android Emulator

```bash
# تأكد من أن Android Studio مثبت وتشغيل Emulator
pnpm android
```

### الخيار 3: تشغيل على iOS Simulator (Mac فقط)

```bash
pnpm ios
```

### الخيار 4: تشغيل على الويب

```bash
pnpm web
```

---

## 6️⃣ اختبار التطبيق

### تشغيل الاختبارات

```bash
# تشغيل جميع الاختبارات
pnpm test

# تشغيل اختبارات محددة
pnpm test tests/gemini.test.ts

# تشغيل الاختبارات مع المراقبة
pnpm test --watch
```

### التحقق من الأخطاء

```bash
# فحص TypeScript
pnpm check

# فحص Linting
pnpm lint

# إصلاح الأخطاء تلقائياً
pnpm format
```

---

## 7️⃣ بناء APK للإنتاج

### الطريقة 1: استخدام EAS (موصى به)

```bash
# تثبيت EAS CLI
npm install -g eas-cli

# تسجيل الدخول
eas login

# بناء APK
eas build --platform android --profile production
```

### الطريقة 2: بناء محلي

```bash
# بناء APK محلياً (يتطلب Android Studio)
pnpm android --release
```

---

## 🔧 استكشاف الأخطاء

### المشكلة: "Module not found"

```bash
# حل: إعادة تثبيت المكتبات
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### المشكلة: "GEMINI_API_KEY is not set"

```bash
# تأكد من تعيين المفتاح في .env
echo "GEMINI_API_KEY=your_key" >> .env
```

### المشكلة: "Port 3000 is already in use"

```bash
# تغيير المنفذ
PORT=3001 pnpm dev
```

### المشكلة: "Metro Bundler crashed"

```bash
# حل: مسح الذاكرة المؤقتة
pnpm start --reset-cache
```

---

## 📱 اختبار على Huawei Pura 60

### المتطلبات
- Huawei Pura 60 بنظام EMUI 14+
- كابل USB
- تفعيل وضع المطور

### الخطوات

1. **تفعيل وضع المطور:**
   - اذهب إلى الإعدادات
   - ابحث عن "حول الهاتف"
   - اضغط على "رقم الإصدار" 7 مرات
   - عد إلى الإعدادات وافتح "خيارات المطور"
   - فعّل "تصحيح USB"

2. **توصيل الهاتف:**
   ```bash
   # تحقق من الاتصال
   adb devices
   ```

3. **تثبيت Expo Go:**
   ```bash
   # تثبيت Expo Go على الجهاز
   adb install -r path/to/ExpoGo.apk
   ```

4. **تشغيل التطبيق:**
   ```bash
   # امسح رمز QR من Terminal
   pnpm dev
   ```

---

## 📚 الملفات المهمة

| الملف | الوصف |
|------|-------|
| `README.md` | دليل المشروع الرئيسي |
| `IMPLEMENTATION_STATUS.md` | حالة التنفيذ والخطوات المكتملة |
| `design.md` | خطة التصميم والواجهات |
| `todo.md` | قائمة المهام المتبقية |
| `app.config.ts` | إعدادات Expo |
| `package.json` | المكتبات والنصوص |
| `drizzle/schema.ts` | قاعدة البيانات |
| `server/routers.ts` | API routes |

---

## 🎯 الخطوات التالية

بعد إعداد المشروع:

1. ✅ اختبر الشاشة الرئيسية
2. ✅ جرّب إضافة معاملة جديدة
3. ✅ اختبر تحليل الصور مع Gemini
4. ✅ تحقق من قاعدة البيانات
5. ✅ جرّب الفلترة والإحصائيات

---

## 💡 نصائح مفيدة

### تسريع التطوير
```bash
# استخدم --reset-cache لحل مشاكل الذاكرة المؤقتة
pnpm dev --reset-cache

# استخدم --clear لمسح جميع البيانات
pnpm dev --clear
```

### تصحيح الأخطاء
```bash
# استخدم React DevTools
pnpm dev --dev-client

# شاهد السجلات
pnpm dev --verbose
```

### تحسين الأداء
```bash
# استخدم production build
NODE_ENV=production pnpm dev
```

---

## 🆘 الحصول على الدعم

إذا واجهت مشكلة:

1. **تحقق من السجلات:**
   ```bash
   # انظر إلى رسائل الخطأ في Terminal
   pnpm dev
   ```

2. **ابحث عن الحل:**
   - [Expo Documentation](https://docs.expo.dev)
   - [React Native Documentation](https://reactnative.dev)
   - [GitHub Issues](https://github.com/ad4105944-ctrl/saad-al-jah-app/issues)

3. **اطلب المساعدة:**
   - فتح issue على GitHub
   - وصف المشكلة بالتفصيل
   - إرفاق السجلات والصور

---

## ✨ تهانينا!

تم إعداد المشروع بنجاح! 🎉

الآن يمكنك:
- ✅ تطوير التطبيق
- ✅ اختبار الميزات
- ✅ بناء APK للإنتاج

---

**آخر تحديث:** 12 مارس 2026  
**الإصدار:** 1.0.0

حقك محفوظ وحسابك مضبوط ✨
