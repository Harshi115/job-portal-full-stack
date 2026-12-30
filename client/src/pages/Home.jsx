import {Link} from 'react-router-dom';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import JobListing from '../components/JobListing';
import Footer from '../components/Footer';
export default function Home(){return <><Navbar/><main className="portal-main"><Hero/><JobListing/><section className="portal-demo-callout"><div><h2>Explore TalentLane without signing in</h2><p>Try a sample application and recruiter workflow in the separate practice workspace.</p></div><Link className="portal-primary" to="/demo">Try interactive demo →</Link></section></main><Footer/></>}
