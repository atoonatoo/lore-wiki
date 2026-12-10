import { redirect } from "next/navigation";
import { FRONT_PAGE, wikiPath } from "@/lib/title";

export default function HomePage() {
  redirect(wikiPath(FRONT_PAGE));
}
