import { redirect } from "next/navigation";

/** Old address of the profile screen (kept for saved links). */
export default function Page() {
  redirect("/profile");
}
