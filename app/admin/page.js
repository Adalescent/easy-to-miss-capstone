import AdminClient from "./AdminClient";
import "../experiences/experiences.css";
import "./admin.css";

export const metadata = {
  title: "Site owner",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <section className="section">
      <div className="wrap">
        <AdminClient />
      </div>
    </section>
  );
}
