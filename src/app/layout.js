import './globals.css';

export const metadata = {
  title: 'ONEDOPEA — цифровые продукты',
  description: 'Портфолио ONEDOPEA: веб-сервисы, Telegram-платформа BotControl, ТИТАН, Vision Audio, Подработка.МСК, Лесное·Афиша, Перекур+, музыка и интерактивные эксперименты.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `(()=>{if(!/\\/experience\\/?$/.test(location.pathname))return;const s=new URLSearchParams(location.search).get('style');const t=['matrix','one','red'].includes(s)?'red':['dope','feed','antigravity','blue'].includes(s)?'blue':['universe','silver','gray','black'].includes(s)?'silver':null;if(t)document.documentElement.dataset.experienceTheme=t;})();`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
