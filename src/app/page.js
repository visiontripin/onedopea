import { basePath } from '@/lib/site-path';

export default function HomePage() {
  return <iframe className="home-landing-frame" src={`${basePath}/pills-home.html`} title="ONEDOPEA — главная страница" />;
}
