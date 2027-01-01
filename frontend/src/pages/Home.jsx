import { ArrowRight, Layers, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-copy">
          <span className="home-eyebrow"><Sparkles size={14} /> YOUR IDEAS, IN SLIDES</span>
          <h1>Make your next<br /><em>big idea</em> a great deck.</h1>
          <p>Find a design that feels right, then turn your thoughts into a presentation with a little help from AI.</p>
          <div className="home-actions">
            <Link to="/templates" className="btn btn-primary btn-lg">
              Explore templates <ArrowRight size={17} />
            </Link>
            <Link to="/create" className="home-text-link">Start with a prompt</Link>
          </div>
          <div className="home-proof">
            <span className="home-proof-icon"><Layers size={15} /></span>
            <span>Thoughtful templates. Your story.</span>
          </div>
        </div>
        <div className="home-showcase" aria-label="Presentation design preview">
          <div className="showcase-paper showcase-paper--back">
            <div className="showcase-back-mark" />
            <span>IDEAS IN MOTION</span>
            <div className="showcase-back-lines"><i /><i /><i /></div>
          </div>
          <div className="showcase-paper showcase-paper--front">
            <div className="showcase-front-top"><span>FIELD NOTES / VOL. 01</span><i /></div>
            <div className="showcase-front-title">A brighter<br />way forward.</div>
            <div className="showcase-front-caption">A new perspective on what comes next.</div>
            <div className="showcase-front-art"><i /><i /><i /></div>
            <div className="showcase-front-bottom"><span>STRATEGY & CULTURE</span><span>01 — 12</span></div>
          </div>
          <div className="showcase-caption">A canvas for your next chapter</div>
        </div>
      </section>
      <section className="home-bottom">
        <span>MAKE IT YOURS</span>
        <p>Browse original designs made for business, bold ideas, learning, and everything in between.</p>
        <Link to="/templates">See the template gallery <ArrowRight size={15} /></Link>
      </section>
    </div>
  );
}

export default Home;
