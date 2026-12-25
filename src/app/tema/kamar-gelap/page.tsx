import { ThemeHomePage, homeMetadata } from '@/themes/home-page';
import { DarkroomHome } from '@/themes/kamar-gelap/DarkroomHome';

/*
 * Only reached through the middleware's rewrite of `/`, so the browser shows `/`.
 * Opening this address directly is redirected to `/` by the middleware.
 */

export const metadata = homeMetadata;
export const revalidate = 300;

export default function DarkroomPage() {
  return <ThemeHomePage Home={DarkroomHome} />;
}
