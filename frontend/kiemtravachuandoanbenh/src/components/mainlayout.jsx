import Navbar from '../components/navbar';

export default function MainLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="max-w-6xl mx-auto p-4 md:p-6">{children}</main>
    </>
  );
}
