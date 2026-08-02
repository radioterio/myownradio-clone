// Port of views/footer.html (mounted inside the legacy <footer> element).
import Link from "next/link";
import { T } from "@/lib/i18n/T";

export function Footer() {
  return (
    <footer>
      <div className="footer-background">
        <div className="footer-content fixed-width">
          <ul className="footer-content-list">
            <li>
              <Link href="/">
                <T k="FR_HOME" />
              </Link>{" "}
              |{" "}
              <Link href="/streams/">
                <T k="FR_BROWSE_CHANNELS" />
              </Link>{" "}
              |{" "}
              <a href="mailto:support@radioter.io">
                <T k="FR_REPORT_QUESTION" />
              </a>{" "}
              | <a>Radioterio (ex. myownradio.biz) &copy; 2014-2023</a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
