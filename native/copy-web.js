// 웹 index.html을 앱 안에 넣을 www 폴더로 복사하고, 앱 전용 연결(bridge.js)을 넣어요.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..'), out = path.join(__dirname, 'www');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
const swap = (from, to) => {
  if (!html.includes(from)) throw new Error('index.html에서 찾지 못함: ' + from);
  html = html.split(from).join(to);
};
// index.html은 바깥 껍데기 문서 안에 진짜 게임 문서가 들어 있어요 → 게임 문서만 꺼내요.
const start = html.indexOf('<!DOCTYPE html>'), end = html.lastIndexOf('</html>', html.lastIndexOf('</html>') - 1);
if (start < 0 || end < start) throw new Error('게임 문서를 찾지 못함');
html = html.slice(start, end + '</html>'.length);
// 글꼴(Jua)을 인터넷 없이도 쓰도록 앱 안에 넣어요.
html = html.replace(/<link rel="preconnect"[^>]*>\s*/g, '');
swap('<link href="https://fonts.googleapis.com/css2?family=Jua&display=swap" rel="stylesheet">',
  '<style>@font-face{font-family:"Jua";src:url(fonts/Jua.ttf) format("truetype");font-display:swap}</style>');
// 안드로이드 상태바·내비게이션 바에 가리지 않게 (Capacitor가 --safe-area-inset-* 값을 넣어줘요)
html = html.replace(/env\(safe-area-inset-(top|bottom|left|right),0px\)/g,
  (m, s) => `max(env(safe-area-inset-${s},0px),var(--safe-area-inset-${s},0px))`);
// 출시 전에 없애기로 한 "테스트용 이동"(제목 1.5초 누르기)을 앱에서는 꺼요.
swap("let lpT=0;$('#titleBtn').addEventListener('pointerdown',()=>{lpT=setTimeout(",
  "let lpT=0;false&&$('#titleBtn').addEventListener('pointerdown',()=>{lpT=setTimeout(");
// bridge.js는 게임 코드보다 먼저 불러요.
swap('</head>', '<script src="bridge.js"></script>\n</head>');
// 앱 시작 로딩 화면(검정 배경 + 작은 로고 + 5칸 로딩바)을 <body> 바로 뒤에 넣어요. 안드로이드 앱에서만 보여요.
if (!/<body[^>]*>/.test(html)) throw new Error('index.html에서 <body>를 찾지 못함');
html = html.replace(/<body[^>]*>/, m => m + '\n' + fs.readFileSync(path.join(__dirname, 'splash-loader.html'), 'utf8'));
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.copyFileSync(path.join(__dirname, 'splash-logo.png'), path.join(out, 'splash-logo.png'));
fs.copyFileSync(path.join(__dirname, 'bridge.js'), path.join(out, 'bridge.js'));
fs.mkdirSync(path.join(out, 'fonts'));
fs.copyFileSync(path.join(__dirname, 'fonts', 'Jua.ttf'), path.join(out, 'fonts', 'Jua.ttf'));
console.log('copied web files to native/www');
