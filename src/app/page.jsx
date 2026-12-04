'use client'

import FullPageLoader from '../components/loaders/FullPageLoader'
import SmoothScrollProvider from '../components/landing/SmoothScrollProvider'
import EditorialNavbar from '../components/landing/EditorialNavbar'
import EditorialHero from '../components/landing/EditorialHero'
import StudentTeacherShowcase from '../components/landing/StudentTeacherShowcase'
import CraftCollageShowcase from '../components/landing/CraftCollageShowcase'
import OpenNotebookStudio from '../components/landing/OpenNotebookStudio'
import ClassroomPostcards from '../components/landing/ClassroomPostcards'
import EditorialFooter from '../components/landing/EditorialFooter'

export default function HomePage() {
  return (
    <>
      <FullPageLoader />
      <SmoothScrollProvider>
        <div className="aura-editorial-root min-h-screen overflow-x-clip selection:bg-[#E4EDE5] selection:text-[#132A1E]">
          <EditorialNavbar />

          <main>
            <EditorialHero />
            <StudentTeacherShowcase />
            <CraftCollageShowcase />
            <OpenNotebookStudio />
            <ClassroomPostcards />
          </main>

          <EditorialFooter />
        </div>
      </SmoothScrollProvider>
    </>
  )
}
