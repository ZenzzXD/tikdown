import { createToken } from "@/lib/csrf";
import HomeClient from "@/components/HomeClient";

export const dynamic = 'force-dynamic';

export default function Page() {
  const initialToken = createToken();
  return <HomeClient initialToken={initialToken} />;
}
