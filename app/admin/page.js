import AdminClient from "./AdminClient";
import "./admin.css";

export const metadata = {
  title: "Site owner",
  robots: { index: false, follow: false },
};

// The dashboard takes over the whole screen (admin.css hides the site's own menu,
// footer and fun-mode extras while it is open).
export default function AdminPage() {
  return (
    <>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600&display=swap" precedence="default" />
      <AdminClient />
    </>
  );
}
