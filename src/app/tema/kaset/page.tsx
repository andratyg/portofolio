import { ThemeHomePage, homeMetadata } from '@/themes/home-page';
import TamanHome from '@/themes/kaset/Home';

/*
 * Only reached through the middleware's rewrite of `/`, so the browser shows `/`.
 * Opening this address directly is redirected to `/` by the middleware.
 */

export const metadata = homeMetadata;
export const revalidate = 300;

export default function TamanPage() {
  return <ThemeHomePage Home={TamanHome} />;
}
