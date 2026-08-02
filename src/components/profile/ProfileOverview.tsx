"use client";

// PROFILE OVERVIEW (views/auth/profile.html): three label/value tables fed by
// the account context + the reference collection.

import { humanTime, mediumDate } from "@/lib/format/filters";
import { useAccount } from "@/components/shell/AccountProvider";

type CountryRow = Record<string, unknown>;
type PlanData = { plan_name?: string; streams_max?: number; time_max?: number } | null;

export function ProfileOverview({ countries }: { countries: CountryRow[] }) {
  const account = useAccount();
  const user = account.user;
  if (!user) return null;

  const planData = (user.plan_data ?? null) as PlanData;
  // Legacy quirk: index-based lookup countries[country_id - 1].
  const countryName =
    user.country_id !== null && user.country_id !== undefined
      ? String(countries[Number(user.country_id) - 1]?.country_name ?? "")
      : "Unspecified";

  return (
    <>
      <h1>
        <i className="icon-account-child"></i>{" "}
        PROFILE OVERVIEW
      </h1>
      <div className="profile-info">
        <h2>
          USER INFORMATION
        </h2>
        <table className="basic-info">
          <tbody>
            <tr>
              <td>
                Your name:
              </td>
              <td>{user.name}</td>
            </tr>
            <tr>
              <td>
                Your login:
              </td>
              <td>{user.login}</td>
            </tr>
            <tr>
              <td>
                You are from:
              </td>
              <td>{countryName}</td>
            </tr>
            <tr>
              <td>
                Information:
              </td>
              <td>{user.info}</td>
            </tr>
          </tbody>
        </table>
        <h2>
          MEDIA INFORMATION
        </h2>
        <table className="basic-info">
          <tbody>
            <tr>
              <td>
                Total tracks
              </td>
              <td>{user.tracks_count}</td>
            </tr>
            <tr>
              <td>
                Total radio stations
              </td>
              <td>
                {user.streams_count}
                {planData?.streams_max ? <span> of {planData.streams_max}</span> : null}
              </td>
            </tr>
            <tr>
              <td>
                Your tracks duration
              </td>
              <td>{humanTime(user.tracks_duration ?? 0)}</td>
            </tr>
          </tbody>
        </table>
        <h2>
          ACCOUNT INFORMATION
        </h2>
        <table className="basic-info">
          <tbody>
            <tr>
              <td>
                Current account plan
              </td>
              <td>
                {planData?.plan_name}
                <small style={{ paddingLeft: 4 }}>
                  <a
                    href="/profile/plan"
                    dangerouslySetInnerHTML={{ __html: "Change" }}
                  />
                </small>
              </td>
            </tr>
            <tr>
              <td>
                Expires
              </td>
              <td>
                {user.plan_expires ? (
                  <span>{mediumDate(user.plan_expires * 1000)}</span>
                ) : (
                  <span dangerouslySetInnerHTML={{ __html: "Never" }} />
                )}
              </td>
            </tr>
            <tr>
              <td>
                Time left for tracks
              </td>
              <td>{humanTime((planData?.time_max ?? 0) - (user.tracks_duration ?? 0))}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
