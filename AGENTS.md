# Агшин

- Node 24. `npm ci`, `npx playwright install chromium webkit`, `npm run dev`.
- `npm run check` = ESLint, strict TypeScript, Vitest, production build. Дараа нь `npm run test:e2e`. WebKit-ийг `npm run test:webkit` командаар тусад нь шалгана. Windows Application Control хориглосон үед хамгаалалтыг өөрчлөхгүй. GitHub Actions дээр Linux-ийн үр дүнг шалгана.
- src/brand.ts ба public/logo.svg-д брэнд, src/i18n/mn.ts-д интерфэйсийн үгс байна. src/state нь useReducer, src/screens нь дэлгэцүүд, src/canvas нь зургийн боловсруулалт. tests/ нь unit ба e2e.
- Зураг зөвхөн төхөөрөмж дээр. Сервер, хэмжилт, нэвтрэлт, гадаад фонт оруулахгүй. Тогтвортой, нийцтэй багц сонгож албан заавар шалган lockfile хадгал.
- Алдааг дарах, any, @ts-ignore, тест алгасах, lint унтраах, --force, --legacy-peer-deps, TODO, ажиллахгүй товч хориглоно.
- Үе бүрт хоёр шалгалт ногоон, консол алдаагүй, 390×844 болон 1440×900 зураг хянасан, засварууд commit хийгдсэн байна. Давтагдсан алдааг энд тэмдэглэ.
- Монгол хэлээр хийсэн зүйл, шалгалт, бодит төхөөрөмжийн алхам ба хүлээгдэх үр дүн, үлдсэн хязгаарлалтыг тайлагна. Эзэмшигчийн хамгийн сүүлийн заавраар 7 үеийг тасралтгүй гүйцэтгэ. Бодитоор шалгаагүй зүйлээ баталж болохгүй.
