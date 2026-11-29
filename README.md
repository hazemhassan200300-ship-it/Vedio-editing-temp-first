# مونتاج الفيديوهات — قالب Remotion

قالب ثابت لمونتاج فيديوهات التيك توك والريلز بنفس الشكل كل مرة.

- **البراند** (الاسم، اليوزر، اللوجو، الألوان، الموسيقى): `src/brand.ts`
- **كل فيديو**: ملف `edits/<id>/edit.source.json` (الكلام، الهوك، الستيكرات، الكروت...)
- **خطوات العمل** بالتفصيل: `CLAUDE.md`

```bash
npm i
python3 scripts/prepare.py my-video.mp4 my-video   # تنضيف الصوت + تفريغ الكلام
# اكتب edits/my-video/edit.source.json
python3 scripts/build_edit.py my-video             # القص
scripts/render.sh my-video                         # 9:16 + 1:1 + صورة الغلاف
```
