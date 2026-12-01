import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../layouts/app-layout'
import { HomePage } from '../pages/home-page'
import { ModulePage } from '../pages/module-page'
import { NotFoundPage } from '../pages/not-found-page'
import { navSections } from '../lib/navigation'

const modulePaths = navSections.flatMap((section) =>
  section.items.map((item) => item.to),
)

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        {modulePaths.map((path) => (
          <Route key={path} path={path} element={<ModulePage />} />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
