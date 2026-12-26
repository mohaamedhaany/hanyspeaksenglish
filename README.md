# Hany Speaks English — الموقع التفاعلي

موقع ستاتيك لكتاب **Hany Speaks English**: الكتاب كامل (٢٥٧ صفحة) يتقرأ على الموقع، اختبار لكل قالب، خطة ٣٠ يوم، و١٠٠ شانك.

## التشغيل

- **من غير سيرفر:** افتح `index.html` مباشرة — كل حاجة بتشتغل من الفولدر.
- **بسيرفر:** `python3 -m http.server` وبعدين افتح `http://localhost:8000`.
- **على GitHub Pages:** ارفع محتوى الفولدر زي ما هو (root أو /docs) وفعّل Pages.

## إضافة أو تعديل محتوى

كل المحتوى في `/data` كملفات `.js` بسيطة (مش محتاج build):

| ملف | فيه إيه |
|---|---|
| `data/site.js` | اسم الموقع، الهيدلاين، وصفحة «عني» |
| `data/book/index.js` | الأجزاء والفصول (العناوين ورقم الصفحة) |
| `data/book/<chapter>.js` | محتوى فصل واحد كبلوكات |
| `data/quiz/index.js` | لستة الاختبارات |
| `data/quiz/<quiz>.js` | أسئلة اختبار واحد |
| `data/plan.js` | خطة الـ٣٠ يوم (كلمات وشانك كل يوم) |
| `data/chunks.js` | الـ١٠٠ شانك |
| `data/search.js` | فهرس البحث |

### شكل البلوكات

```js
{ "t": "p",       "v": "فقرة عادية" }
{ "t": "h2",      "v": "عنوان فرعي" }
{ "t": "note",    "v": "تنبيه" }
{ "t": "drill",   "v": "English sentence to say out loud" }
{ "t": "pairs",   "items": [{ "n": "1", "en": "I'm tired.", "ar": "تعبان" }] }
{ "t": "dialogue","items": [{ "who": "A", "en": "…", "ar": "…" }] }
{ "t": "list",    "items": [{ "n": "1", "text": "…" }] }
```

فصل جديد: ضيف ملف في `data/book/` بنفس الشكل، وسطر في `data/book/index.js`.

### شكل السؤال

```js
{ "type": "mcq", "kindLabel": "معنى الجملة", "prompt": "…",
  "options": [{ "text": "…", "en": 1 }], "answer": 0,
  "explain": "الشرح", "model": "الجملة الصح" }
{ "type": "text", "prompt": "…", "answer": "…", "accept": ["…"] }
```

## التقدم

التقدم (الفصول المقروءة، نتايج الاختبارات، خطة الـ٣٠ يوم، الشانك المحفوظة) بيتحفظ في `localStorage` من خلال ملف واحد بس: `assets/js/store.js`. شكل البيانات اللي بيتخزن متطابق مع شكل صف في داتابيز، فلو حبيت تنقلها لـ Supabase بعدين، بتغيّر الملف ده بس.

## بناء المحتوى من الـPDF

سكربتات الاستخراج في `/build` (مش محتاجة تشتغل عشان تعدّل المحتوى):

```
python3 build/extract.py  book.pdf /tmp/book.json    # نص الكتاب بالترتيب الصح
python3 build/structure.py /tmp/book.json /tmp/pages.json
python3 build/pack.py                                # data/book + data/search
python3 build/plan.py                                # data/plan + data/chunks
python3 build/quiz.py                                # data/quiz
```
