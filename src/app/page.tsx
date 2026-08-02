// Port of views/home.html — the landing hero. The photo background comes from
// body.image (common.css), set by the layout/BodyClass for "/" only.
import { HomeCta } from "@/components/home/HomeCta";

export default function HomePage() {
  return (
    <div className="hello-page">
      <div className="fixed-width">
        <div className="big-description">
          <div className="dark-background">
            Create your own web radio station or discover dozens of existing.
          </div>
          <HomeCta />
        </div>
      </div>
    </div>
  );
}
