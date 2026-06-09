import { TanStackDevtools } from "@tanstack/react-devtools"
import type { QueryClient } from "@tanstack/react-query"
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router"
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools"
import Header from "../components/Header"

// import PostHogProvider from "../integrations/posthog/provider"
// import WorkOSProvider from "../integrations/workos/provider"
import TanStackQueryDevtools from "../lib/tanstack-query/devtools"
import TanStackQueryProvider from "../lib/tanstack-query/root-provider"
import appCss from "../styles.css?url"

interface MyRouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "Image Resizer",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument() {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-gray-950 text-gray-100 antialiased">
        {/*<WorkOSProvider>
          <PostHogProvider>*/}
        <TanStackQueryProvider>
          <Header />
          <main className="mx-auto max-w-7xl px-6 py-8">
            <Outlet />
          </main>
          <TanStackDevtools
            config={{
              position: "bottom-right",
            }}
            plugins={[
              {
                name: "Tanstack Router",
                render: <TanStackRouterDevtoolsPanel />,
              },
              TanStackQueryDevtools,
            ]}
          />
        </TanStackQueryProvider>
        {/*</PostHogProvider>
        </WorkOSProvider>*/}
        <Scripts />
      </body>
    </html>
  )
}
