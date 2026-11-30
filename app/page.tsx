import { redirect } from "next/navigation";

// The public site comes next; for now the root opens the Studio.
export default function Home() {
  redirect("/studio");
}
