import { Link } from 'react-router-dom';
import { Addons, MehendiCatalogue, Packages, PortfolioGrid, Process } from '../components/sections';
import { SectionTitle } from '../components/ui';

export function Services() {
  return (
    <>
      <Packages />
      <Process />
      <Addons />
      <div className="pb-8 text-center"><Link to="/book" className="btn btn-gold">Book your date</Link></div>
    </>
  );
}

export function Portfolio() {
  return (
    <>
      <section className="container-x pt-16">
        <SectionTitle eyebrow="The brides" intro="Tap a look to open it. Use the arrows or your keyboard to browse.">
          Our <em>portfolio.</em>
        </SectionTitle>
        <PortfolioGrid />
      </section>
    </>
  );
}

export function Mehendi() {
  return (
    <section className="container-x pt-16">
      <SectionTitle eyebrow="Mehendi catalogue" intro="Filter by style and tap a design to view it larger. Love one? Mention it when you book.">
        Henna <em>designs.</em>
      </SectionTitle>
      <MehendiCatalogue />
      <div className="mt-12 text-center"><Link to="/book?package=Bridal%20Mehendi" className="btn btn-gold">Book mehendi</Link></div>
    </section>
  );
}
