import { Discovery, Finale, Footer } from './Closing'
import { Collection } from './Collection'
import { Editorial } from './Editorial'
import { Finder } from './Finder'
import { Grooming } from './Grooming'
import { Hero } from './Hero'
import { Notes } from './Notes'
import { Statement } from './Statement'

export const Page = () => (
  <>
    <main>
      <Hero />
      <Collection />
      <Notes />
      <Grooming />
      <Statement />
      <Finder />
      <Editorial />
      <Discovery />
      <Finale />
    </main>
    <Footer />
  </>
)
