import { ThemeHomePage, homeMetadata } from '@/themes/home-page';
import { MejaHome } from '@/themes/meja/Home';

export const metadata = homeMetadata;

// ISR: revalidasi halaman di background setiap 5 menit (dengan on-demand revalidation instan)
export const revalidate = 300;

/** The default theme. Visitors who picked another theme get src/app/tema/<id> here instead (see middleware). */
export default function Home() {
  return <ThemeHomePage Home={MejaHome} />;
}
