import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import JobListing from '../components/JobListing'
import { Link } from 'react-router-dom'
import Footer from '../components/Footer'

const Home = () => {
  return (
    <div>
      <Navbar />
      <Hero />
      <JobListing />
      <section className='container mx-auto px-4 2xl:px-20 my-12'><div className='bg-violet-50 rounded-xl p-6 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4'><div><h2 className='font-semibold text-2xl'>Explore the portfolio demo</h2><p className='text-gray-600 mt-2'>Try job discovery, saved jobs and practice applications without signing in.</p></div><Link className='bg-purple-800 text-white rounded-lg px-5 py-3' to='/demo'>Try sample jobs</Link></div></section>
      <Footer />
    </div>
  )
}

export default Home