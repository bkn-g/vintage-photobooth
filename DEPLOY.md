# «Агшин»-ийг холбоосоор нээх

Апп нь статик файлуудтай. Камер ашиглах бол **HTTPS** холбоос эсвэл тухайн төхөөрөмжийн `localhost` хаяг хэрэгтэй. Компьютерийн дотоод сүлжээний энгийн HTTP хаягийг утсан дээр ашиглахгүй.

## GitHub

1. [Шинэ сан](https://github.com/new) руу нэвтэрч Repository name талбарт `agshin` гэж бич. Public эсвэл Private сонгоно. Нээлттэй сангийн код ба commit-ийн түүх нийтэд харагдана.
2. README, .gitignore, license нэмж үүсгэхгүйгээр **Create repository** дар. Хэрэв нэр давхцвал шинэ нэр сонго. Өмнөх санг дарж бичихгүй.
3. **Quick setup → HTTPS** хаягийг хуул. Энэ төслийн `package.json` харагдаж байгаа хавтсыг File Explorer дээр нээж, хаягийн мөрөнд `powershell` гэж бичиж Enter дар.
4. Дараахыг ажиллуул. Хоёр дахь мөрийн асуултад хуулсан хаягаа оруулаад Enter дар.

```powershell
git status
$repo = Read-Host 'GitHub HTTPS URL'
git remote add origin $repo
git push -u origin main
```

Хэрэв `git remote -v` аль хэдийн зөв хаяг харуулж байгаа бол зөвхөн `git push -u origin main` ажиллуул. GitHub-ийн нэвтрэх цонх гарвал өөрийн хөтөч дээр зөвшөөр. Нууц үг, токен, нэг удаагийн кодыг чатад өгөхгүй.

## Cloudflare Pages

1. [Cloudflare](https://dash.cloudflare.com/) дээр бүртгэлээрээ нэвтэр. Анх удаа бол **Sign up** хийж имэйлээ баталгаажуул.
2. **Workers & Pages → Create application** дар. Доод хэсгийн **Pages → Get started** эсвэл **Continue to Pages** сонго. **Import an existing Git repository → GitHub** дар.
3. GitHub зөвшөөрөл асуувал **Only select repositories** сонгож зөвхөн шинэ санг заа. **Install & Authorize** дар. Cloudflare руу буцаад сангаа сонгон **Begin setup** дар.
4. Production branch талбарт `main`, build command талбарт `npm run build`, output directory талбарт `dist` тавь. Root directory-г хоосон үлдээ. Node хувилбарыг `.node-version`-оос авна.
5. **Save and Deploy** дар. Амжилттай болсон үед харагдах HTTPS `.pages.dev` холбоосыг хуулж iPhone дээр Safari, Android дээр Chrome, компьютер дээр Chrome эсвэл Edge-д нээ.
6. Нүүр дэлгэц ачаалж, **Эхлэх** товч дарсны дараа дөрвөн загвар харагдаж байгаа эсэхийг шалга. Дараагийн өөрчлөлтийг `main` руу түлхэхэд Pages автоматаар дахин бүтээнэ.

Хэрэв компьютер дээр Git, Node байхгүй бол [Git for Windows](https://git-scm.com/downloads/win) болон [Node.js 24 LTS](https://nodejs.org/en/download) суулгаж терминалаа шинээр нээ.

[GitHub-ийн заавар](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github) · [Cloudflare Git холболт](https://developers.cloudflare.com/pages/get-started/git-integration/) · [Бүтээх тохиргоо](https://developers.cloudflare.com/pages/configuration/build-configuration/)
