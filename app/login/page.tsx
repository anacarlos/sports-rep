import { permanentRedirect } from "next/navigation";

// The old sign-in address: send people to the Clerk sign-in page.
export default function LoginPage() {
  permanentRedirect("/sign-in");
}
