import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { getAdminSession } from "@/lib/auth";
import {
  getAllReviews,
  getAllServices,
  getBusinessSettings,
  getGalleryItems,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [settings, services, galleryItems, reviews] = await Promise.all([
    getBusinessSettings(),
    getAllServices(),
    getGalleryItems(),
    getAllReviews(),
  ]);

  return (
    <AdminDashboardClient
      adminEmail={session.email}
      initialSettings={settings}
      initialServices={services}
      initialGallery={galleryItems}
      initialReviews={reviews}
    />
  );
}
