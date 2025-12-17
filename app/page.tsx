import Orb from "./components/Orb"

export default function Page() {
  return (
    <main className="relative min-h-screen text-white">
      <nav className="fixed top-0 left-0 w-full p-6 z-10">
        <h1 className="text-2xl font-bold">Radhe</h1>
      </nav>

      <Orb />

      <footer className="fixed bottom-0 left-0 w-full p-6 text-center z-10">
        <p className="opacity-80">[ Ideas to Reality ]</p>
      </footer>
    </main>
  )
}
