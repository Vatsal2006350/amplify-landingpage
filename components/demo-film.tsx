import { DemoFilmPlayer } from "./demo-film-player";

export function DemoFilm() {
  return (
    <section className="demo-film-section" aria-label="Amplify product film">
      <div className="demo-film-inner">
        <span className="demo-film-halo" aria-hidden="true" />
        <div className="demo-film-player">
          <div className="demo-film-chrome" aria-hidden="true">
            <div className="demo-film-dots">
              <span />
              <span />
              <span />
            </div>
            <span>AMPLIFY · PRODUCT FILM</span>
            <span className="demo-film-quality">FULL WALKTHROUGH ↗</span>
          </div>
          <DemoFilmPlayer />
        </div>
      </div>
    </section>
  );
}
