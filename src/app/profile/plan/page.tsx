import type { Metadata } from "next";
import { SITE_TITLE } from "@/lib/site";
import { ProfileShell } from "@/components/profile/ProfileShell";
import { PromoCodeForm } from "@/components/profile/PromoCodeForm";

export const metadata: Metadata = { title: `Upgrade account on ${SITE_TITLE}` };

// Port of views/auth/change-plan.html. The plan comparison table is entirely
// static in the legacy app (hardcoded copy + /subscribe?plan_id links); only the
// promo-code form is dynamic.
export default function ChangePlanPage() {
  return (
    <ProfileShell>
      <div className="change-plan">
        <h1>Select a plan</h1>
        <table id="plans-table">
          <tbody>
            <tr>
              <th className="big">Basic</th>
              <th className="big">Extended</th>
              <th className="big">Premium</th>
            </tr>
            <tr>
              <td className="small">Free plan for acquaintance.</td>
              <td className="small">Most popular plan with 24 hours for music.</td>
              <td className="small">Maximal plan optimized for multiple radio stations.</td>
            </tr>
            <tr>
              <td style={{ verticalAlign: "middle" }}>
                <span className="big">Free</span>
              </td>
              <td style={{ verticalAlign: "middle" }}>
                <span className="big">
                  $2<sup>50</sup>
                </span>{" "}
                per month
              </td>
              <td style={{ verticalAlign: "middle" }}>
                <span className="big">
                  $5<sup>00</sup>
                </span>{" "}
                per month
              </td>
            </tr>
            <tr>
              <td className="small">
                1 Radio Station, 20 Listeners, 8 Hours For Audio Content, Up To 128K Playback
                Quality.
              </td>
              <td className="small">
                2 Radio Stations, 100 Listeners, 24 Hours For Audio Content, Up To 320K Playback
                Quality.
              </td>
              <td className="small">
                5 Radio Stations, 500 Listeners, 120 Hours For Audio Content, Up To 320K Playback
                Quality.
              </td>
            </tr>
            <tr>
              <td style={{ paddingTop: 16 }}></td>
              <td style={{ paddingTop: 16 }}>
                <a target="_blank" className="submit" href="/subscribe?plan_id=2" rel="noreferrer">
                  Select
                </a>
              </td>
              <td style={{ paddingTop: 16 }}>
                <a target="_blank" className="submit" href="/subscribe?plan_id=4" rel="noreferrer">
                  Select
                </a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <PromoCodeForm />
    </ProfileShell>
  );
}
