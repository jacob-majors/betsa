import { auth } from "@clerk/nextjs/server";

import { ProfileHub } from "@/components/profile-hub";

export default async function ProfilePage() {
  const { userId } = await auth();

  return <ProfileHub userId={userId} />;
}
