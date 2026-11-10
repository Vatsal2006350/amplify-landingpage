import { RvLine } from "./heading";

/**
 * The product in three cards, placed right after the film so a brand manager
 * gets the whole idea before the detail. Every line is existing site copy;
 * each card jumps to the section that explains it.
 */
export function ProductOverview() {
  return (
    <section className="lq-ov" aria-labelledby="lq-ov-title">
      <h2 id="lq-ov-title" className="lq-ov-title">
        <RvLine>
          <em>{"One connected workflow."}</em>
        </RvLine>
      </h2>
      <div className="lq-ov-grid" data-lq-carousel>
        <a className="lq-ov-card" href="#images-ads">
          <div className="lq-ov-art lq-ov-art-ads" aria-hidden="true">
            <img className="lq-ov-photo lq-ov-photo-a" src="/images/products/source-shoe-boot.jpg" alt="" loading="lazy" />
            <img className="lq-ov-photo lq-ov-photo-b" src="/images/ads/boot-cafe.jpg" alt="" loading="lazy" />
            <span className="lq-ov-spark">✦</span>
          </div>
          <span className="lq-ov-kicker">{"Images & ads"}</span>
          <h3>{"Turn catalog photos into ads."}</h3>
          <span className="lq-ov-go" aria-hidden="true">↓</span>
        </a>

        <a className="lq-ov-card" href="#listings">
          <div className="lq-ov-art lq-ov-art-listing" aria-hidden="true">
            <div className="lq-ov-sheet">
              <i /><i /><i /><i />
            </div>
            <div className="lq-ov-chips">
              <span><img src="/logos/platforms/shopify.svg" alt="" /></span>
              <span><img src="/logos/platforms/amazon.svg" alt="" /></span>
              <span><img src="/logos/platforms/flipkart.svg" alt="" /></span>
            </div>
          </div>
          <span className="lq-ov-kicker">{"Listings"}</span>
          <h3>{"Listings shoppers can understand."}</h3>
          <span className="lq-ov-go" aria-hidden="true">↓</span>
        </a>

        <a className="lq-ov-card" href="#inventory">
          <div className="lq-ov-art lq-ov-art-sales" aria-hidden="true">
            <div className="lq-ov-bars">
              <i /><i /><i /><i /><i /><i />
            </div>
          </div>
          <span className="lq-ov-kicker">{"Sales & inventory"}</span>
          <h3>{"Use sales and stock to decide what to promote next."}</h3>
          <span className="lq-ov-go" aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  );
}
