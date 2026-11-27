import { AuthForm } from "@/components/auth-form";

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string; invite_hash?: string }> }) {
  const { next = "/dashboard", invite_hash: inviteHash = "" } = await searchParams;
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  return <AuthForm variant="signup" nextPath={safeNext} inviteHash={inviteHash}/>;
}
