import { Link } from "@tanstack/react-router"

export function Nav() {
  return (
    <nav className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="text-xl font-bold text-white">
          Image Resizer
        </Link>
        <div className="flex gap-6">
          <Link
            to="/"
            className="text-gray-300 transition-colors hover:text-white [&.active]:text-primary"
          >
            Upload
          </Link>
          <Link
            to="/gallery"
            search={{ page: 1 }}
            className="text-gray-300 transition-colors hover:text-white [&.active]:text-primary"
          >
            Gallery
          </Link>
        </div>
      </div>
    </nav>
  )
}
